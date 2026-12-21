using System.Text.Json;
using Dapper;
using Microsoft.Data.SqlClient;
using QuestPDF.Fluent;
using QuestPDF.Helpers;
using QuestPDF.Infrastructure;

namespace Parcours.Api.Services;

public record HistoriqueItem(
    int HistoriqueId,
    int EtudiantId,
    string MetierVise,
    int CompatibiliteAvant,
    int CompatibiliteApres,
    int DureeTotaleHeures,
    string ParcoursJson,
    DateTime DateGeneration);

public class HistoriquePdfService(IConfiguration config)
{
    private SqlConnection Ouvrir() => new(config.GetConnectionString("Graphe"));

    public async Task<int> EnregistrerAsync(RecommandationResult r)
    {
        using var db = Ouvrir();
        var json = JsonSerializer.Serialize(r.Parcours);
        return await db.ExecuteScalarAsync<int>(
            """
            INSERT INTO dbo.HistoriqueRecommandation
                (EtudiantId, MetierVise, CompatibiliteAvant, CompatibiliteApres, DureeTotaleHeures, ParcoursJson)
            OUTPUT INSERTED.HistoriqueId
            VALUES (@EtudiantId, @MetierVise, @CompatibiliteAvantPourcent, @CompatibiliteApresPourcent, @DureeTotaleHeures, @json)
            """,
            new
            {
                r.EtudiantId,
                r.MetierVise,
                r.CompatibiliteAvantPourcent,
                r.CompatibiliteApresPourcent,
                r.DureeTotaleHeures,
                json
            });
    }

    public async Task<IEnumerable<HistoriqueItem>> ListerAsync(int etudiantId)
    {
        using var db = Ouvrir();
        return await db.QueryAsync<HistoriqueItem>(
            """
            SELECT HistoriqueId, EtudiantId, MetierVise, CompatibiliteAvant,
                   CompatibiliteApres, DureeTotaleHeures, ParcoursJson, DateGeneration
            FROM dbo.HistoriqueRecommandation
            WHERE EtudiantId = @etudiantId
            ORDER BY DateGeneration DESC
            """,
            new { etudiantId });
    }

    public byte[] GenererPdf(RecommandationResult r)
    {
        QuestPDF.Settings.License = LicenseType.Community;

        return Document.Create(container =>
        {
            container.Page(page =>
            {
                page.Size(PageSizes.A4);
                page.Margin(35);
                page.DefaultTextStyle(x => x.FontSize(11));

                page.Header().Column(col =>
                {
                    col.Item().Text("Parcours de formation recommandé").FontSize(20).SemiBold().FontColor(Colors.Blue.Darken2);
                    col.Item().Text($"Généré le {DateTime.Now:dd/MM/yyyy à HH:mm}").FontSize(9).FontColor(Colors.Grey.Darken1);
                });

                page.Content().PaddingVertical(15).Column(col =>
                {
                    col.Spacing(10);

                    col.Item().Text($"Étudiant : {r.EtudiantNom} (ID {r.EtudiantId})").SemiBold();
                    col.Item().Text($"Métier visé : {r.MetierVise}");
                    col.Item().Text($"Compatibilité : {r.CompatibiliteAvantPourcent}% → {r.CompatibiliteApresPourcent}%");
                    col.Item().Text($"Durée totale estimée : {r.DureeTotaleHeures} heures").SemiBold();

                    if (r.LacunesInitiales.Count > 0)
                    {
                        col.Item().PaddingTop(5).Text("Lacunes identifiées : " + string.Join(", ", r.LacunesInitiales));
                    }

                    col.Item().PaddingTop(10).Table(table =>
                    {
                        table.ColumnsDefinition(columns =>
                        {
                            columns.ConstantColumn(40);
                            columns.RelativeColumn(3);
                            columns.ConstantColumn(60);
                            columns.ConstantColumn(60);
                            columns.RelativeColumn(3);
                        });

                        table.Header(header =>
                        {
                            header.Cell().Background(Colors.Grey.Lighten3).Padding(5).Text("#").SemiBold();
                            header.Cell().Background(Colors.Grey.Lighten3).Padding(5).Text("Formation").SemiBold();
                            header.Cell().Background(Colors.Grey.Lighten3).Padding(5).Text("Durée").SemiBold();
                            header.Cell().Background(Colors.Grey.Lighten3).Padding(5).Text("Score").SemiBold();
                            header.Cell().Background(Colors.Grey.Lighten3).Padding(5).Text("Lacunes couvertes").SemiBold();
                        });

                        foreach (var etape in r.Parcours)
                        {
                            table.Cell().BorderBottom(1).BorderColor(Colors.Grey.Lighten2).Padding(5).Text(etape.Ordre.ToString());
                            table.Cell().BorderBottom(1).BorderColor(Colors.Grey.Lighten2).Padding(5).Text(etape.Nom);
                            table.Cell().BorderBottom(1).BorderColor(Colors.Grey.Lighten2).Padding(5).Text($"{etape.DureeHeures} h");
                            table.Cell().BorderBottom(1).BorderColor(Colors.Grey.Lighten2).Padding(5).Text($"{etape.ScorePourcentage}%");
                            table.Cell().BorderBottom(1).BorderColor(Colors.Grey.Lighten2).Padding(5).Text(
                                etape.LacunesCouvertes.Count > 0
                                    ? string.Join(", ", etape.LacunesCouvertes)
                                    : (etape.EstPrerequis ? "Prérequis" : "-"));
                        }
                    });
                });

                page.Footer().AlignCenter().Text("Centre de formation — Recommandation intelligente de parcours").FontSize(9).FontColor(Colors.Grey.Medium);
            });
        }).GeneratePdf();
    }
}
