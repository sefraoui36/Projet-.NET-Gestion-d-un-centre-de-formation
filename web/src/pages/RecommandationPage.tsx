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

  const chargerTout = async () => {
    setMessage("");
    try {
      const [recRes, histRes, simRes] = await Promise.all([
        fetch(`${API_BASE}/recommandation/etudiants/${etudiantId}`),
        fetch(`${API_BASE}/parcours/etudiants/${etudiantId}/historique`),
        fetch(`${API_BASE}/graphe/etudiants/${etudiantId}/similaires`),
      ]);

      if (!recRes.ok) {
        setRec(null);
        setMessage("Étudiant ou métier visé introuvable.");
        return;
      }

      setRec(await recRes.json());
      if (histRes.ok) setHistorique(await histRes.json());
      if (simRes.ok) setSimilaires(await simRes.json());
    } catch (e) {
      setMessage(`Erreur : ${(e as Error).message}`);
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
    <div style={{ maxWidth: 1000, margin: "0 auto", padding: 24, fontFamily: "sans-serif" }}>
      <h1>Recommandation de Parcours</h1>

      <div style={{ display: "flex", gap: 10, alignItems: "center", marginBottom: 20 }}>
        <label>
          ID Étudiant :{" "}
          <input
            type="number"
            min={1}
            value={etudiantId}
            onChange={(e) => setEtudiantId(e.target.value)}
            style={{ width: 70 }}
          />
        </label>
        <button onClick={chargerTout}>Analyser le profil</button>
        {rec && (
          <>
            <button onClick={sauvegarder}>Sauvegarder dans l'historique</button>
            <a
              href={`${API_BASE}/parcours/etudiants/${etudiantId}/pdf`}
              target="_blank"
              rel="noreferrer"
              style={{
                padding: "6px 12px",
                background: "#2563eb",
                color: "#fff",
                borderRadius: 4,
                textDecoration: "none",
              }}
            >
              Télécharger PDF
            </a>
          </>
        )}
      </div>

      {message && (
        <div style={{ padding: 10, background: "#1e3a5f", borderRadius: 6, marginBottom: 16 }}>
          {message}
        </div>
      )}

      {rec && (
        <div style={{ display: "grid", gap: 20 }}>
          <section style={{ border: "1px solid #444", padding: 16, borderRadius: 8 }}>
            <h2>
              {rec.etudiantNom} — {rec.metierVise}
            </h2>
            <p>
              <strong>Compatibilité :</strong> {rec.compatibiliteAvantPourcent}% →{" "}
              <span style={{ color: "#22c55e", fontWeight: 700 }}>
                {rec.compatibiliteApresPourcent}%
              </span>
            </p>
            <p>
              <strong>Durée totale :</strong> {rec.dureeTotaleHeures} heures
            </p>
            <p>
              <strong>Lacunes initiales :</strong>{" "}
              {rec.lacunesInitiales.length > 0 ? rec.lacunesInitiales.join(", ") : "Aucune"}
            </p>

            <h3>Parcours recommandé</h3>
            <table style={{ width: "100%", borderCollapse: "collapse", textAlign: "left" }}>
              <thead>
                <tr style={{ borderBottom: "1px solid #666" }}>
                  <th style={{ padding: 8 }}>#</th>
                  <th style={{ padding: 8 }}>Formation</th>
                  <th style={{ padding: 8 }}>Durée</th>
                  <th style={{ padding: 8 }}>Score</th>
                  <th style={{ padding: 8 }}>Lacunes couvertes</th>
                </tr>
              </thead>
              <tbody>
                {rec.parcours.map((etape) => (
                  <tr key={etape.formationId} style={{ borderBottom: "1px solid #333" }}>
                    <td style={{ padding: 8 }}>{etape.ordre}</td>
                    <td style={{ padding: 8 }}>{etape.nom}</td>
                    <td style={{ padding: 8 }}>{etape.dureeHeures} h</td>
                    <td style={{ padding: 8 }}>{etape.scorePourcentage}%</td>
                    <td style={{ padding: 8 }}>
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
          </section>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
            <section style={{ border: "1px solid #444", padding: 16, borderRadius: 8 }}>
              <h2>Profils similaires ({similaires.length})</h2>
              {similaires.length === 0 ? (
                <p>Aucun profil similaire trouvé.</p>
              ) : (
                <ul>
                  {similaires.map((s) => (
                    <li key={s.etudiantId}>
                      <strong>{s.nom}</strong> (ID {s.etudiantId}) — {s.competencesCommunes}{" "}
                      compétence(s) en commun
                    </li>
                  ))}
                </ul>
              )}
            </section>

            <section style={{ border: "1px solid #444", padding: 16, borderRadius: 8 }}>
              <h2>Historique sauvegardé ({historique.length})</h2>
              {historique.length === 0 ? (
                <p>Aucune sauvegarde pour cet étudiant.</p>
              ) : (
                <ul>
                  {historique.map((h) => (
                    <li key={h.historiqueId}>
                      {new Date(h.dateGeneration).toLocaleString()} — {h.compatibiliteAvant}% →{" "}
                      {h.compatibiliteApres}% ({h.dureeTotaleHeures} h)
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>
        </div>
      )}
    </div>
  );
}
