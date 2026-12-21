using Microsoft.AspNetCore.Mvc;
using Parcours.Api.Services;

namespace Parcours.Api.Controllers;

[ApiController]
[Route("api/recommandation")]
public class RecommandationController(RecommandationService service) : ControllerBase
{
    [HttpGet("etudiants/{id:int}")]
    public async Task<IActionResult> Recommander(int id)
    {
        var result = await service.RecommanderAsync(id);
        if (result is null) return NotFound(new { message = "Étudiant ou métier visé introuvable." });
        return Ok(result);
    }
}
