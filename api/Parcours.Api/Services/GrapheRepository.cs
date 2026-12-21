using Dapper;
using Microsoft.Data.SqlClient;

namespace Parcours.Api.Services;

public record Lacune(int CompetenceId, string Nom);
public record Prerequis(string Nom, string Chaine, int Profondeur);
public record ProfilSimilaire(int EtudiantId, string Nom, int CompetencesCommunes);
public record GrapheNoeud(string Id, string Label, string Type);
public record GrapheLien(string Source, string Target, string Label);
public record GrapheComplet(List<GrapheNoeud> Noeuds, List<GrapheLien> Liens);

public class GrapheRepository(IConfiguration config)
{
    private SqlConnection Ouvrir() => new(config.GetConnectionString("Graphe"));

    public async Task<IEnumerable<Lacune>> LacunesAsync(int etudiantId)
    {
        const string sql = """
            SELECT c.CompetenceId, c.Nom
            FROM graphe.Etudiant e, graphe.VISE v, graphe.Metier m, graphe.EXIGE x, graphe.Competence c
            WHERE MATCH(e-(v)->m-(x)->c) AND e.EtudiantId = @etudiantId
              AND c.CompetenceId NOT IN (
                    SELECT c2.CompetenceId
                    FROM graphe.Etudiant e2, graphe.POSSEDE p, graphe.Competence c2
                    WHERE MATCH(e2-(p)->c2) AND e2.EtudiantId = @etudiantId)
            """;
        using var db = Ouvrir();
        return await db.QueryAsync<Lacune>(sql, new { etudiantId });
    }

    public async Task<IEnumerable<Prerequis>> PrerequisAsync(int formationId)
    {
        const string sql = """
            SELECT LAST_VALUE(p.Nom) WITHIN GROUP (GRAPH PATH) AS Nom,
                   STRING_AGG(p.Nom, ' -> ') WITHIN GROUP (GRAPH PATH) AS Chaine,
                   COUNT(p.FormationId) WITHIN GROUP (GRAPH PATH) AS Profondeur
            FROM graphe.Formation f, graphe.PREREQUIS FOR PATH pr, graphe.Formation FOR PATH p
            WHERE MATCH(SHORTEST_PATH(f(-(pr)->p)+)) AND f.FormationId = @formationId
            """;
        using var db = Ouvrir();
        return await db.QueryAsync<Prerequis>(sql, new { formationId });
    }

    public async Task<IEnumerable<ProfilSimilaire>> SimilairesAsync(int etudiantId)
    {
        const string sql = """
            SELECT e2.EtudiantId, e2.Nom, COUNT(*) AS CompetencesCommunes
            FROM graphe.Etudiant e1, graphe.POSSEDE p1, graphe.Competence c, graphe.POSSEDE p2, graphe.Etudiant e2
            WHERE MATCH(e1-(p1)->c<-(p2)-e2)
              AND e1.EtudiantId = @etudiantId AND e2.EtudiantId <> @etudiantId
            GROUP BY e2.EtudiantId, e2.Nom
            ORDER BY CompetencesCommunes DESC
            """;
        using var db = Ouvrir();
        return await db.QueryAsync<ProfilSimilaire>(sql, new { etudiantId });
    }

    public async Task<GrapheComplet> GetGrapheCompletAsync()
    {
        using var db = Ouvrir();
        var noeuds = new List<GrapheNoeud>();
        var liens = new List<GrapheLien>();

        // Nœuds
        var etudiants = await db.QueryAsync<(int Id, string Nom)>("SELECT EtudiantId, Nom FROM graphe.Etudiant");
        noeuds.AddRange(etudiants.Select(e => new GrapheNoeud($"E_{e.Id}", e.Nom, "Etudiant")));

        var competences = await db.QueryAsync<(int Id, string Nom)>("SELECT CompetenceId, Nom FROM graphe.Competence");
        noeuds.AddRange(competences.Select(c => new GrapheNoeud($"C_{c.Id}", c.Nom, "Competence")));

        var formations = await db.QueryAsync<(int Id, string Nom)>("SELECT FormationId, Nom FROM graphe.Formation");
        noeuds.AddRange(formations.Select(f => new GrapheNoeud($"F_{f.Id}", f.Nom, "Formation")));

        var metiers = await db.QueryAsync<(int Id, string Nom)>("SELECT MetierId, Nom FROM graphe.Metier");
        noeuds.AddRange(metiers.Select(m => new GrapheNoeud($"M_{m.Id}", m.Nom, "Metier")));

        var domaines = await db.QueryAsync<(int Id, string Nom)>("SELECT DomaineId, Nom FROM graphe.Domaine");
        noeuds.AddRange(domaines.Select(d => new GrapheNoeud($"D_{d.Id}", d.Nom, "Domaine")));

        // Liens
        var possede = await db.QueryAsync<(int E, int C)>("SELECT e.EtudiantId, c.CompetenceId FROM graphe.Etudiant e, graphe.POSSEDE p, graphe.Competence c WHERE MATCH(e-(p)->c)");
        liens.AddRange(possede.Select(x => new GrapheLien($"E_{x.E}", $"C_{x.C}", "POSSEDE")));

        var vise = await db.QueryAsync<(int E, int M)>("SELECT e.EtudiantId, m.MetierId FROM graphe.Etudiant e, graphe.VISE v, graphe.Metier m WHERE MATCH(e-(v)->m)");
        liens.AddRange(vise.Select(x => new GrapheLien($"E_{x.E}", $"M_{x.M}", "VISE")));

        var exige = await db.QueryAsync<(int M, int C)>("SELECT m.MetierId, c.CompetenceId FROM graphe.Metier m, graphe.EXIGE x, graphe.Competence c WHERE MATCH(m-(x)->c)");
        liens.AddRange(exige.Select(x => new GrapheLien($"M_{x.M}", $"C_{x.C}", "EXIGE")));

        var enseigne = await db.QueryAsync<(int F, int C)>("SELECT f.FormationId, c.CompetenceId FROM graphe.Formation f, graphe.ENSEIGNE en, graphe.Competence c WHERE MATCH(f-(en)->c)");
        liens.AddRange(enseigne.Select(x => new GrapheLien($"F_{x.F}", $"C_{x.C}", "ENSEIGNE")));

        var prereq = await db.QueryAsync<(int F1, int F2)>("SELECT f1.FormationId, f2.FormationId FROM graphe.Formation f1, graphe.PREREQUIS pr, graphe.Formation f2 WHERE MATCH(f1-(pr)->f2)");
        liens.AddRange(prereq.Select(x => new GrapheLien($"F_{x.F1}", $"F_{x.F2}", "PREREQUIS")));

        var appartient = await db.QueryAsync<(int F, int D)>("SELECT f.FormationId, d.DomaineId FROM graphe.Formation f, graphe.APPARTIENT_A a, graphe.Domaine d WHERE MATCH(f-(a)->d)");
        liens.AddRange(appartient.Select(x => new GrapheLien($"F_{x.F}", $"D_{x.D}", "APPARTIENT_A")));

        return new GrapheComplet(noeuds, liens);
    }
}
