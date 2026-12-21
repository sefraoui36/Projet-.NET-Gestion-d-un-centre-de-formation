using Dapper;
using Microsoft.Data.SqlClient;

namespace Parcours.Api.Services;

public record EtapeParcours(
    int Ordre,
    int FormationId,
    string Nom,
    int DureeHeures,
    double ScorePourcentage,
    List<string> LacunesCouvertes,
    bool EstPrerequis);

public record RecommandationResult(
    int EtudiantId,
    string EtudiantNom,
    string MetierVise,
    int CompatibiliteAvantPourcent,
    int CompatibiliteApresPourcent,
    List<string> LacunesInitiales,
    int DureeTotaleHeures,
    List<EtapeParcours> Parcours);

public class RecommandationService(IConfiguration config)
{
    private SqlConnection Ouvrir() => new(config.GetConnectionString("Graphe"));

    private record EtudiantInfo(int EtudiantId, string Nom, string Metier);
    private record CompRow(int CompetenceId, string Nom);
    private record FormCompRow(int FormationId, string Nom, int DureeHeures, int CompetenceId, string CompetenceNom);
    private record PrereqRow(int FormationId, int PrerequisId, string PrerequisNom, int PrerequisDuree);

    public async Task<RecommandationResult?> RecommanderAsync(int etudiantId)
    {
        using var db = Ouvrir();

        // 1. Étudiant et métier visé
        var info = await db.QueryFirstOrDefaultAsync<EtudiantInfo>(
            """
            SELECT e.EtudiantId, e.Nom, m.Nom AS Metier
            FROM graphe.Etudiant e, graphe.VISE v, graphe.Metier m
            WHERE MATCH(e-(v)->m) AND e.EtudiantId = @etudiantId
            """,
            new { etudiantId });

        if (info is null) return null;

        // 2. Compétences exigées par le métier & compétences déjà possédées
        var exigees = (await db.QueryAsync<CompRow>(
            """
            SELECT c.CompetenceId, c.Nom
            FROM graphe.Etudiant e, graphe.VISE v, graphe.Metier m, graphe.EXIGE x, graphe.Competence c
            WHERE MATCH(e-(v)->m-(x)->c) AND e.EtudiantId = @etudiantId
            """,
            new { etudiantId })).ToList();

        var possedeesIds = (await db.QueryAsync<int>(
            """
            SELECT c.CompetenceId
            FROM graphe.Etudiant e, graphe.POSSEDE p, graphe.Competence c
            WHERE MATCH(e-(p)->c) AND e.EtudiantId = @etudiantId
            """,
            new { etudiantId })).ToHashSet();

        var lacunes = exigees.Where(c => !possedeesIds.Contains(c.CompetenceId)).ToList();
        int totalExigees = exigees.Count;
        int compatAvant = totalExigees == 0 ? 100 : (int)Math.Round(100.0 * (totalExigees - lacunes.Count) / totalExigees);

        if (lacunes.Count == 0)
        {
            return new RecommandationResult(
                info.EtudiantId, info.Nom, info.Metier,
                100, 100, new(), 0, new());
        }

        // 3. Formations et compétences qu'elles enseignent
        var formComps = (await db.QueryAsync<FormCompRow>(
            """
            SELECT f.FormationId, f.Nom, f.DureeHeures, c.CompetenceId, c.Nom AS CompetenceNom
            FROM graphe.Formation f, graphe.ENSEIGNE en, graphe.Competence c
            WHERE MATCH(f-(en)->c)
            """)).ToList();

        var formationsParId = formComps
            .GroupBy(fc => new { fc.FormationId, fc.Nom, fc.DureeHeures })
            .ToDictionary(
                g => g.Key.FormationId,
                g => (g.Key.Nom, g.Key.DureeHeures, Competences: g.Select(x => new CompRow(x.CompetenceId, x.CompetenceNom)).ToList()));

        // 4. Sélection gloutonne des formations qui couvrent le plus de lacunes restantes
        var lacunesRestantes = lacunes.Select(l => l.CompetenceId).ToHashSet();
        var selection = new List<(int FormationId, string Nom, int Duree, double Score, List<string> Couvertes, bool EstPrerequis)>();
        var dejaAjoutees = new HashSet<int>();

        while (lacunesRestantes.Count > 0)
        {
            var meilleure = formationsParId
                .Where(kv => !dejaAjoutees.Contains(kv.Key))
                .Select(kv => new
                {
                    FormationId = kv.Key,
                    kv.Value.Nom,
                    kv.Value.DureeHeures,
                    Couvertes = kv.Value.Competences
                        .Where(c => lacunesRestantes.Contains(c.CompetenceId))
                        .ToList()
                })
                .Where(x => x.Couvertes.Count > 0)
                .OrderByDescending(x => x.Couvertes.Count)
                .ThenBy(x => x.DureeHeures)
                .FirstOrDefault();

            if (meilleure is null) break;

            double score = Math.Round(100.0 * meilleure.Couvertes.Count / lacunes.Count, 1);
            selection.Add((
                meilleure.FormationId,
                meilleure.Nom,
                meilleure.DureeHeures,
                score,
                meilleure.Couvertes.Select(c => c.Nom).ToList(),
                false));

            dejaAjoutees.Add(meilleure.FormationId);
            foreach (var c in meilleure.Couvertes)
                lacunesRestantes.Remove(c.CompetenceId);
        }

        // 5. Remonter les prérequis manquants (si l'étudiant n'a pas déjà la compétence du prérequis)
        var prereqs = (await db.QueryAsync<PrereqRow>(
            """
            SELECT f.FormationId, p.FormationId AS PrerequisId, p.Nom AS PrerequisNom, p.DureeHeures AS PrerequisDuree
            FROM graphe.Formation f, graphe.PREREQUIS pr, graphe.Formation p
            WHERE MATCH(f-(pr)->p)
            """)).ToList();

        var prereqsMap = prereqs.GroupBy(p => p.FormationId).ToDictionary(g => g.Key, g => g.ToList());
        var etapesFinales = new List<EtapeParcours>();
        var presentes = new HashSet<int>();

        void AjouterAvecPrerequis(int formationId, string nom, int duree, double score, List<string> couvertes, bool estPrerequis)
        {
            if (presentes.Contains(formationId)) return;

            if (prereqsMap.TryGetValue(formationId, out var reqs))
            {
                foreach (var r in reqs)
                {
                    if (!presentes.Contains(r.PrerequisId) && !dejaAjoutees.Contains(r.PrerequisId))
                    {
                        bool dejaMaitrise = formationsParId.TryGetValue(r.PrerequisId, out var pf)
                            && pf.Competences.All(c => possedeesIds.Contains(c.CompetenceId));

                        if (!dejaMaitrise)
                        {
                            AjouterAvecPrerequis(r.PrerequisId, r.PrerequisNom, r.PrerequisDuree, 0, new(), true);
                        }
                    }
                    else if (dejaAjoutees.Contains(r.PrerequisId) && !presentes.Contains(r.PrerequisId))
                    {
                        var sel = selection.First(s => s.FormationId == r.PrerequisId);
                        AjouterAvecPrerequis(sel.FormationId, sel.Nom, sel.Duree, sel.Score, sel.Couvertes, false);
                    }
                }
            }

            presentes.Add(formationId);
            etapesFinales.Add(new EtapeParcours(
                etapesFinales.Count + 1, formationId, nom, duree, score, couvertes, estPrerequis));
        }

        foreach (var s in selection)
        {
            AjouterAvecPrerequis(s.FormationId, s.Nom, s.Duree, s.Score, s.Couvertes, s.EstPrerequis);
        }

        int compatApres = totalExigees == 0
            ? 100
            : (int)Math.Round(100.0 * (totalExigees - lacunesRestantes.Count) / totalExigees);

        return new RecommandationResult(
            info.EtudiantId,
            info.Nom,
            info.Metier,
            compatAvant,
            compatApres,
            lacunes.Select(l => l.Nom).ToList(),
            etapesFinales.Sum(e => e.DureeHeures),
            etapesFinales);
    }
}
