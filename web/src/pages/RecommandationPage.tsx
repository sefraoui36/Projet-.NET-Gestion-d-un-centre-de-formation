import { useState } from "react";

const API_BASE = "https://localhost:7026/api";

interface EtapeParcours {
  ordre: number;
  formationId: number;
  nom: string;
  dureeHeures: number;
  scorePourcentage: number;
  lacunesCouvertes: string[];
  estPrerequis: boolean;
}

interface RecommandationResult {
  etudiantId: number;
  etudiantNom: string;
  metierVise: string;
  compatibiliteAvantPourcent: number;
  compatibiliteApresPourcent: number;
  lacunesInitiales: string[];
  dureeTotaleHeures: number;
  parcours: EtapeParcours[];
}

interface HistoriqueItem {
  historiqueId: number;
  etudiantId: number;
  metierVise: string;
  compatibiliteAvant: number;
  compatibiliteApres: number;
  dureeTotaleHeures: number;
  dateGeneration: string;
}

interface ProfilSimilaire {
  etudiantId: number;
  nom: string;
  competencesCommunes: number;
}

export function RecommandationPage() {
  const [etudiantId, setEtudiantId] = useState("1");
  const [rec, setRec] = useState<RecommandationResult | null>(null);
  const [historique, setHistorique] = useState<HistoriqueItem[]>([]);
  const [similaires, setSimilaires] = useState<ProfilSimilaire[]>([]);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const chargerTout = async (idOverride?: string) => {
    const id = idOverride ?? etudiantId;
    if (idOverride) setEtudiantId(idOverride);

    setMessage("");
    setLoading(true);
    try {
      const [recRes, histRes, simRes] = await Promise.all([
        fetch(`${API_BASE}/recommandation/etudiants/${id}`),
        fetch(`${API_BASE}/parcours/etudiants/${id}/historique`),
        fetch(`${API_BASE}/graphe/etudiants/${id}/similaires`),
      ]);

      if (!recRes.ok) {
        setRec(null);
        setHistorique([]);
        setSimilaires([]);
        setMessage("Étudiant ou métier visé introuvable.");
        return;
      }

      setRec(await recRes.json());
      if (histRes.ok) setHistorique(await histRes.json());
      if (simRes.ok) setSimilaires(await simRes.json());
    } catch (e) {
      setMessage(`Erreur de connexion à l'API : ${(e as Error).message}`);
    } finally {
      setLoading(false);
    }
  };

  const sauvegarder = async () => {
    const res = await fetch(`${API_BASE}/parcours/etudiants/${etudiantId}/sauvegarder`, {
      method: "POST",
    });
    if (res.ok) {
      setMessage("Recommandation sauvegardée dans l'historique !");
      const histRes = await fetch(`${API_BASE}/parcours/etudiants/${etudiantId}/historique`);
      if (histRes.ok) setHistorique(await histRes.json());
    }
  };

  return (
    <div className="page">
      <div style={{ marginBottom: 24 }}>
        <h1 className="page-title">Recommandation de Parcours</h1>
        <p className="page-subtitle">
          Analysez les compétences d'un étudiant, identifiez ses lacunes et générez un parcours optimisé.
        </p>
      </div>

      {/* Barre de recherche dans une carte */}
      <div className="card" style={{ marginBottom: 24 }}>
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            gap: 12,
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div style={{ display: "flex", flexWrap: "wrap", gap: 10, alignItems: "center" }}>
            <label style={{ color: "var(--muted)", fontSize: 13, fontWeight: 600 }}>
              ID Étudiant
            </label>
            <input
              type="number"
              min={1}
              value={etudiantId}
              onChange={(e) => setEtudiantId(e.target.value)}
              style={{ width: 85 }}
            />
            <button className="btn-primary" onClick={() => chargerTout()} disabled={loading}>
              {loading ? "Analyse en cours..." : "Analyser le profil"}
            </button>

            <span style={{ color: "var(--border)", margin: "0 4px" }}>|</span>
            <span style={{ color: "var(--muted)", fontSize: 12 }}>Accès rapide :</span>
            {[
              { id: "1", nom: "Yassine" },
              { id: "2", nom: "Sara" },
              { id: "3", nom: "Omar" },
            ].map((e) => (
              <button
                key={e.id}
                onClick={() => chargerTout(e.id)}
                style={{ padding: "6px 10px", fontSize: 12 }}
              >
                #{e.id} {e.nom}
              </button>
            ))}
          </div>

          {rec && (
            <div style={{ display: "flex", gap: 10 }}>
              <button onClick={sauvegarder}>Sauvegarder</button>
              <a
                className="btn-primary"
                href={`${API_BASE}/parcours/etudiants/${etudiantId}/pdf`}
                target="_blank"
                rel="noreferrer"
              >
                Télécharger PDF
              </a>
            </div>
          )}
        </div>
      </div>

      {message && <div className="alert">{message}</div>}

      {/* État vide avant la première analyse */}
      {!rec && !loading && (
        <div
          className="card"
          style={{
            textAlign: "center",
            padding: "56px 24px",
            borderStyle: "dashed",
          }}
        >
          <div style={{ fontSize: 32, marginBottom: 12 }}>🎯</div>
          <h3 style={{ margin: "0 0 8px", fontSize: 18 }}>Prêt à analyser un profil</h3>
          <p style={{ color: "var(--muted)", maxWidth: 420, margin: "0 auto 20px", fontSize: 14 }}>
            Saisissez un identifiant d'étudiant ci-dessus ou cliquez sur un accès rapide pour calculer
            sa compatibilité métier et le parcours idéal.
          </p>
          <button className="btn-primary" onClick={() => chargerTout("1")}>
            Lancer un exemple avec Yassine (#1)
          </button>
        </div>
      )}

      {/* Résultats de l'analyse */}
      {rec && (
        <div style={{ display: "grid", gap: 20 }}>
          {/* Cartes KPI */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
              gap: 16,
            }}
          >
            <div className="card">
              <div style={{ color: "var(--muted)", fontSize: 12, marginBottom: 6 }}>
                ÉTUDIANT & MÉTIER VISÉ
              </div>
              <div style={{ fontSize: 20, fontWeight: 700 }}>{rec.etudiantNom}</div>
              <div style={{ color: "#a5b4fc", fontSize: 13, marginTop: 4 }}>{rec.metierVise}</div>
            </div>

            <div className="card">
              <div style={{ color: "var(--muted)", fontSize: 12, marginBottom: 6 }}>
                COMPATIBILITÉ
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <span style={{ fontSize: 20, fontWeight: 700 }}>
                  {rec.compatibiliteAvantPourcent}%
                </span>
                <span style={{ color: "var(--muted)" }}>→</span>
                <span className="badge-success" style={{ fontSize: 15 }}>
                  {rec.compatibiliteApresPourcent}%
                </span>
              </div>
              <div
                style={{
                  height: 6,
                  background: "var(--bg)",
                  borderRadius: 999,
                  marginTop: 12,
                  overflow: "hidden",
                }}
              >
                <div
                  style={{
                    height: "100%",
                    width: `${rec.compatibiliteApresPourcent}%`,
                    background: "linear-gradient(90deg, #6366f1, #10b981)",
                    borderRadius: 999,
                    transition: "width 0.4s ease",
                  }}
                />
              </div>
            </div>

            <div className="card">
              <div style={{ color: "var(--muted)", fontSize: 12, marginBottom: 6 }}>
                DURÉE TOTALE ESTIMÉE
              </div>
              <div style={{ fontSize: 22, fontWeight: 700 }}>{rec.dureeTotaleHeures} h</div>
              <div style={{ color: "var(--muted)", fontSize: 12, marginTop: 4 }}>
                {rec.parcours.length} étape(s) recommandée(s)
              </div>
            </div>
          </div>

          {/* Lacunes initiales */}
          <div className="card">
            <div style={{ fontSize: 13, color: "var(--muted)", fontWeight: 600, marginBottom: 10 }}>
              LACUNES INITIALES IDENTIFIÉES ({rec.lacunesInitiales.length})
            </div>
            {rec.lacunesInitiales.length === 0 ? (
              <span className="badge-success">Aucune lacune — profil déjà complet !</span>
            ) : (
              <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                {rec.lacunesInitiales.map((l) => (
                  <span
                    key={l}
                    style={{
                      padding: "5px 12px",
                      borderRadius: 999,
                      background: "rgba(245, 158, 11, 0.14)",
                      border: "1px solid rgba(245, 158, 11, 0.35)",
                      color: "#fbbf24",
                      fontSize: 13,
                      fontWeight: 600,
                    }}
                  >
                    {l}
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Tableau du parcours */}
          <div className="card">
            <h2 style={{ margin: "0 0 14px", fontSize: 18 }}>Parcours de formation recommandé</h2>
            <div style={{ overflowX: "auto" }}>
              <table>
                <thead>
                  <tr>
                    <th style={{ width: 50 }}>#</th>
                    <th>Formation</th>
                    <th>Durée</th>
                    <th>Score</th>
                    <th>Lacunes couvertes</th>
                  </tr>
                </thead>
                <tbody>
                  {rec.parcours.map((etape) => (
                    <tr key={etape.formationId}>
                      <td style={{ color: "var(--muted)", fontWeight: 700 }}>{etape.ordre}</td>
                      <td style={{ fontWeight: 600 }}>{etape.nom}</td>
                      <td>{etape.dureeHeures} h</td>
                      <td>
                        <span className="badge-success">{etape.scorePourcentage}%</span>
                      </td>
                      <td style={{ color: "var(--muted)" }}>
                        {etape.lacunesCouvertes.length > 0
                          ? etape.lacunesCouvertes.join(", ")
                          : etape.estPrerequis
                          ? "Prérequis"
                          : "-"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Profils similaires & Historique */}
          <div className="grid-2">
            <div className="card">
              <h2 style={{ margin: "0 0 12px", fontSize: 17 }}>
                Profils similaires ({similaires.length})
              </h2>
              {similaires.length === 0 ? (
                <p style={{ color: "var(--muted)", fontSize: 14, margin: 0 }}>
                  Aucun profil similaire trouvé.
                </p>
              ) : (
                <ul>
                  {similaires.map((s) => (
                    <li
                      key={s.etudiantId}
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                      }}
                    >
                      <span>
                        <strong>{s.nom}</strong>{" "}
                        <span style={{ color: "var(--muted)", fontSize: 12 }}>
                          (ID {s.etudiantId})
                        </span>
                      </span>
                      <span
                        style={{
                          fontSize: 12,
                          color: "#a5b4fc",
                          background: "var(--info-bg)",
                          padding: "3px 9px",
                          borderRadius: 999,
                        }}
                      >
                        {s.competencesCommunes} en commun
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="card">
              <h2 style={{ margin: "0 0 12px", fontSize: 17 }}>
                Historique sauvegardé ({historique.length})
              </h2>
              {historique.length === 0 ? (
                <p style={{ color: "var(--muted)", fontSize: 14, margin: 0 }}>
                  Aucune sauvegarde pour cet étudiant. Cliquez sur « Sauvegarder » pour archiver ce
                  parcours.
                </p>
              ) : (
                <ul>
                  {historique.map((h) => (
                    <li
                      key={h.historiqueId}
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        gap: 10,
                      }}
                    >
                      <span style={{ color: "var(--muted)", fontSize: 13 }}>
                        {new Date(h.dateGeneration).toLocaleString()}
                      </span>
                      <span className="badge-success" style={{ fontSize: 12 }}>
                        {h.compatibiliteAvant}% → {h.compatibiliteApres}% · {h.dureeTotaleHeures} h
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
