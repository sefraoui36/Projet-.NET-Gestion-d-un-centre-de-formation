using Microsoft.AspNetCore.Mvc;
using Parcours.Api.Services;

namespace Parcours.Api.Controllers;

public record CreateFormationRequest(string Nom, int DureeHeures);
public record CreateNomRequest(string Nom);
public record CreateExigeRequest(int CompetenceId, byte Importance);

[ApiController]
[Route("api/catalogue")]
public class CatalogueController(CatalogueRepository repo) : ControllerBase
{
    [HttpGet("formations")]
    public async Task<IActionResult> GetFormations() => Ok(await repo.GetFormationsAsync());

    [HttpPost("formations")]
    public async Task<IActionResult> CreateFormation([FromBody] CreateFormationRequest req)
    {
        var id = await repo.AjouterFormationAsync(req.Nom, req.DureeHeures);
        return Ok(new { formationId = id, req.Nom, req.DureeHeures });
    }

    [HttpGet("competences")]
    public async Task<IActionResult> GetCompetences() => Ok(await repo.GetCompetencesAsync());

    [HttpPost("competences")]
    public async Task<IActionResult> CreateCompetence([FromBody] CreateNomRequest req)
    {
        var id = await repo.AjouterCompetenceAsync(req.Nom);
        return Ok(new { competenceId = id, req.Nom });
    }

    [HttpGet("metiers")]
    public async Task<IActionResult> GetMetiers() => Ok(await repo.GetMetiersAsync());

    [HttpPost("metiers")]
    public async Task<IActionResult> CreateMetier([FromBody] CreateNomRequest req)
    {
        var id = await repo.AjouterMetierAsync(req.Nom);
        return Ok(new { metierId = id, req.Nom });
    }

    [HttpGet("domaines")]
    public async Task<IActionResult> GetDomaines() => Ok(await repo.GetDomainesAsync());

    [HttpPost("domaines")]
    public async Task<IActionResult> CreateDomaine([FromBody] CreateNomRequest req)
    {
        var id = await repo.AjouterDomaineAsync(req.Nom);
        return Ok(new { domaineId = id, req.Nom });
    }

    [HttpPost("formations/{formationId:int}/competences/{competenceId:int}")]
    public async Task<IActionResult> LierFormationCompetence(int formationId, int competenceId)
    {
        await repo.LierFormationCompetenceAsync(formationId, competenceId);
        return Ok(new { message = "Relation ENSEIGNE ajoutée" });
    }

    [HttpPost("formations/{formationId:int}/prerequis/{prerequisId:int}")]
    public async Task<IActionResult> LierPrerequis(int formationId, int prerequisId)
    {
        await repo.LierPrerequisAsync(formationId, prerequisId);
        return Ok(new { message = "Relation PREREQUIS ajoutée" });
    }

    [HttpPost("metiers/{metierId:int}/competences")]
    public async Task<IActionResult> LierMetierCompetence(int metierId, [FromBody] CreateExigeRequest req)
    {
        await repo.LierMetierCompetenceAsync(metierId, req.CompetenceId, req.Importance);
        return Ok(new { message = "Relation EXIGE ajoutée" });
    }

    [HttpPost("formations/{formationId:int}/domaines/{domaineId:int}")]
    public async Task<IActionResult> LierFormationDomaine(int formationId, int domaineId)
    {
        await repo.LierFormationDomaineAsync(formationId, domaineId);
        return Ok(new { message = "Relation APPARTIENT_A ajoutée" });
    }
}
