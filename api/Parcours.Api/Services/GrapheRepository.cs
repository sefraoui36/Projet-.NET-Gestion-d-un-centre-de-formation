using Dapper;
using Microsoft.Data.SqlClient;

namespace Parcours.Api.Services;

public record Lacune(int CompetenceId, string Nom);
public record Prerequis(string Nom, string Chaine, int Profondeur);
public record ProfilSimilaire(int EtudiantId, string Nom, int CompetencesCommunes);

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
}
