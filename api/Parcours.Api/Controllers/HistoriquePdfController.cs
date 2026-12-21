using Microsoft.AspNetCore.Mvc;
using Parcours.Api.Services;

namespace Parcours.Api.Controllers;

[ApiController]
[Route("api/parcours")]
public class HistoriquePdfController(
    RecommandationService recommandationService,
    HistoriquePdfService historiquePdfService) : ControllerBase
{
    [HttpPost("etudiants/{id:int}/sauvegarder")]
    public async Task<IActionResult> Sauvegarder(int id)
    {
        var rec = await recommandationService.RecommanderAsync(id);
        if (rec is null) return NotFound(new { message = "Étudiant ou métier visé introuvable." });

        var historiqueId = await historiquePdfService.EnregistrerAsync(rec);
        return Ok(new { historiqueId, message = "Recommandation enregistrée dans l'historique." });
    }

    [HttpGet("etudiants/{id:int}/historique")]
    public async Task<IActionResult> Historique(int id)
    {
        var items = await historiquePdfService.ListerAsync(id);
        return Ok(items);
    }

    [HttpGet("etudiants/{id:int}/pdf")]
    public async Task<IActionResult> ExporterPdf(int id)
    {
        var rec = await recommandationService.RecommanderAsync(id);
        if (rec is null) return NotFound(new { message = "Étudiant ou métier visé introuvable." });

        var pdfBytes = historiquePdfService.GenererPdf(rec);
        return File(pdfBytes, "application/pdf", $"parcours-etudiant-{id}.pdf");
    }
}
