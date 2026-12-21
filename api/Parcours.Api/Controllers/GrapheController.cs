using Microsoft.AspNetCore.Mvc;
using Parcours.Api.Services;

namespace Parcours.Api.Controllers;

[ApiController]
[Route("api/graphe")]
public class GrapheController(GrapheRepository repo) : ControllerBase
{
    [HttpGet("etudiants/{id:int}/lacunes")]
    public async Task<IActionResult> Lacunes(int id) => Ok(await repo.LacunesAsync(id));

    [HttpGet("formations/{id:int}/prerequis")]
    public async Task<IActionResult> Prerequis(int id) => Ok(await repo.PrerequisAsync(id));

    [HttpGet("etudiants/{id:int}/similaires")]
    public async Task<IActionResult> Similaires(int id) => Ok(await repo.SimilairesAsync(id));

    [HttpGet("complet")]
    public async Task<IActionResult> Complet() => Ok(await repo.GetGrapheCompletAsync());
}
