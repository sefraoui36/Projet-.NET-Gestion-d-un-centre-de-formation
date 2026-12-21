using Dapper;
using Microsoft.Data.SqlClient;

namespace Parcours.Api.Services;

public record FormationDto(int FormationId, string Nom, int DureeHeures);
public record CompetenceDto(int CompetenceId, string Nom);
public record MetierDto(int MetierId, string Nom);
public record DomaineDto(int DomaineId, string Nom);

public class CatalogueRepository(IConfiguration config)
{
    private SqlConnection Ouvrir() => new(config.GetConnectionString("Graphe"));

    // --- FORMATIONS ---
    public async Task<IEnumerable<FormationDto>> GetFormationsAsync()
    {
        using var db = Ouvrir();
        return await db.QueryAsync<FormationDto>(
            "SELECT FormationId, Nom, DureeHeures FROM graphe.Formation ORDER BY Nom");
    }

    public async Task<int> AjouterFormationAsync(string nom, int dureeHeures)
    {
        using var db = Ouvrir();
        return await db.ExecuteScalarAsync<int>(
            """
            INSERT INTO graphe.Formation (Nom, DureeHeures)
            OUTPUT INSERTED.FormationId
            VALUES (@nom, @dureeHeures)
            """,
            new { nom, dureeHeures });
    }

    // --- COMPÉTENCES ---
    public async Task<IEnumerable<CompetenceDto>> GetCompetencesAsync()
    {
        using var db = Ouvrir();
        return await db.QueryAsync<CompetenceDto>(
            "SELECT CompetenceId, Nom FROM graphe.Competence ORDER BY Nom");
    }

    public async Task<int> AjouterCompetenceAsync(string nom)
    {
        using var db = Ouvrir();
        return await db.ExecuteScalarAsync<int>(
            """
            INSERT INTO graphe.Competence (Nom)
            OUTPUT INSERTED.CompetenceId
            VALUES (@nom)
            """,
            new { nom });
    }

    // --- MÉTIERS ---
    public async Task<IEnumerable<MetierDto>> GetMetiersAsync()
    {
        using var db = Ouvrir();
        return await db.QueryAsync<MetierDto>(
            "SELECT MetierId, Nom FROM graphe.Metier ORDER BY Nom");
    }

    public async Task<int> AjouterMetierAsync(string nom)
    {
        using var db = Ouvrir();
        return await db.ExecuteScalarAsync<int>(
            """
            INSERT INTO graphe.Metier (Nom)
            OUTPUT INSERTED.MetierId
            VALUES (@nom)
            """,
            new { nom });
    }

    // --- DOMAINES ---
    public async Task<IEnumerable<DomaineDto>> GetDomainesAsync()
    {
        using var db = Ouvrir();
        return await db.QueryAsync<DomaineDto>(
            "SELECT DomaineId, Nom FROM graphe.Domaine ORDER BY Nom");
    }

    public async Task<int> AjouterDomaineAsync(string nom)
    {
        using var db = Ouvrir();
        return await db.ExecuteScalarAsync<int>(
            """
            INSERT INTO graphe.Domaine (Nom)
            OUTPUT INSERTED.DomaineId
            VALUES (@nom)
            """,
            new { nom });
    }

    // --- RELATIONS DANS LE GRAPHE ---
    public async Task LierFormationCompetenceAsync(int formationId, int competenceId)
    {
        using var db = Ouvrir();
        await db.ExecuteAsync(
            """
            INSERT INTO graphe.ENSEIGNE ($from_id, $to_id)
            SELECT f.$node_id, c.$node_id
            FROM graphe.Formation f, graphe.Competence c
            WHERE f.FormationId = @formationId AND c.CompetenceId = @competenceId
            """,
            new { formationId, competenceId });
    }

    public async Task LierPrerequisAsync(int formationId, int prerequisId)
    {
        using var db = Ouvrir();
        await db.ExecuteAsync(
            """
            INSERT INTO graphe.PREREQUIS ($from_id, $to_id)
            SELECT f.$node_id, p.$node_id
            FROM graphe.Formation f, graphe.Formation p
            WHERE f.FormationId = @formationId AND p.FormationId = @prerequisId
            """,
            new { formationId, prerequisId });
    }

    public async Task LierMetierCompetenceAsync(int metierId, int competenceId, byte importance)
    {
        using var db = Ouvrir();
        await db.ExecuteAsync(
            """
            INSERT INTO graphe.EXIGE ($from_id, $to_id, Importance)
            SELECT m.$node_id, c.$node_id, @importance
            FROM graphe.Metier m, graphe.Competence c
            WHERE m.MetierId = @metierId AND c.CompetenceId = @competenceId
            """,
            new { metierId, competenceId, importance });
    }

    public async Task LierFormationDomaineAsync(int formationId, int domaineId)
    {
        using var db = Ouvrir();
        await db.ExecuteAsync(
            """
            INSERT INTO graphe.APPARTIENT_A ($from_id, $to_id)
            SELECT f.$node_id, d.$node_id
            FROM graphe.Formation f, graphe.Domaine d
            WHERE f.FormationId = @formationId AND d.DomaineId = @domaineId
            """,
            new { formationId, domaineId });
    }
}
