import { useEffect, useState } from "react";
import {
  ReactFlow,
  Background,
  Controls,
  type Node,
  type Edge,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";

const API_BASE = "https://localhost:7026/api";

interface GrapheNoeud {
  id: string;
  label: string;
  type: string;
}

interface GrapheLien {
  source: string;
  target: string;
  label: string;
}

interface EtapeParcours {
  formationId: number;
}

const COULEURS: Record<string, string> = {
  Etudiant: "#6366f1",
  Metier: "#a855f7",
  Competence: "#d97706",
  Formation: "#059669",
  Domaine: "#475569",
};

const COLONNE_X: Record<string, number> = {
  Etudiant: 40,
  Metier: 40,
  Competence: 320,
  Formation: 620,
  Domaine: 920,
};

const LEGENDE = [
  { label: "Étudiant", color: COULEURS.Etudiant },
  { label: "Métier", color: COULEURS.Metier },
  { label: "Compétence", color: COULEURS.Competence },
  { label: "Formation", color: COULEURS.Formation },
  { label: "Domaine", color: COULEURS.Domaine },
  { label: "Parcours recommandé", color: "#facc15" },
];

export function GraphePage() {
  const [nodes, setNodes] = useState<Node[]>([]);
  const [edges, setEdges] = useState<Edge[]>([]);
  const [etudiantId, setEtudiantId] = useState("1");
  const [loading, setLoading] = useState(false);

  const chargerGraphe = async (idHighlight?: string) => {
    setLoading(true);
    try {
      const id = idHighlight ?? etudiantId;
      if (idHighlight) setEtudiantId(idHighlight);

      const res = await fetch(`${API_BASE}/graphe/complet`);
      const data: { noeuds: GrapheNoeud[]; liens: GrapheLien[] } = await res.json();

      let formationsSurlignees = new Set<string>();
      if (id) {
        const recRes = await fetch(`${API_BASE}/recommandation/etudiants/${id}`);
        if (recRes.ok) {
          const rec: { parcours: EtapeParcours[] } = await recRes.json();
          formationsSurlignees = new Set(rec.parcours.map((p) => `F_${p.formationId}`));
        }
      }

      const compteurs: Record<string, number> = {};
      const flowNodes: Node[] = data.noeuds.map((n) => {
        const idx = compteurs[n.type] ?? 0;
        compteurs[n.type] = idx + 1;
        const yOffset = n.type === "Metier" ? 310 : 40;
        const estSurligne = formationsSurlignees.has(n.id);

        return {
          id: n.id,
          position: { x: COLONNE_X[n.type] ?? 200, y: yOffset + idx * 82 },
          data: { label: n.label },
          style: {
            background: COULEURS[n.type] ?? "#333",
            color: "#fff",
            border: estSurligne ? "3px solid #facc15" : "1px solid rgba(255,255,255,0.22)",
            borderRadius: 10,
            padding: "8px 12px",
            fontSize: 12,
            fontWeight: estSurligne ? 700 : 500,
            boxShadow: estSurligne
              ? "0 0 18px rgba(250, 204, 21, 0.55)"
              : "0 4px 12px rgba(0,0,0,0.3)",
            minWidth: 130,
            textAlign: "center",
          },
        };
      });

      const flowEdges: Edge[] = data.liens.map((l, i) => {
        const highlight =
          formationsSurlignees.has(l.source) || formationsSurlignees.has(l.target);
        return {
          id: `e_${i}`,
          source: l.source,
          target: l.target,
          label: l.label,
          animated: highlight,
          labelStyle: {
            fill: highlight ? "#fef08a" : "#cbd5e1",
            fontSize: 9,
            fontWeight: 600,
          },
          labelBgStyle: {
            fill: "#0b0f19",
            fillOpacity: 0.85,
          },
          labelBgPadding: [4, 2],
          labelBgBorderRadius: 4,
          style: {
            stroke: highlight ? "#facc15" : "#475569",
            strokeWidth: highlight ? 2.5 : 1.2,
          },
        };
      });

      setNodes(flowNodes);
      setEdges(flowEdges);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    chargerGraphe(etudiantId);
  }, []);

  return (
    <div className="page" style={{ maxWidth: 1280 }}>
      <div style={{ marginBottom: 18 }}>
        <h1 className="page-title">Graphe interactif des compétences</h1>
        <p className="page-subtitle">
          Explorez les relations entre étudiants, métiers, compétences, formations et domaines.
        </p>
      </div>

      {/* Barre d'outils + Légende */}
      <div className="card" style={{ marginBottom: 16, padding: "14px 18px" }}>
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
            <span style={{ color: "var(--muted)", fontSize: 13, fontWeight: 600 }}>
              Surligner le parcours :
            </span>
            <input
              type="number"
              min={1}
              value={etudiantId}
              onChange={(e) => setEtudiantId(e.target.value)}
              style={{ width: 70 }}
            />
            <button className="btn-primary" onClick={() => chargerGraphe()} disabled={loading}>
              {loading ? "Chargement..." : "Mettre à jour"}
            </button>

            <span style={{ color: "var(--border)", margin: "0 4px" }}>|</span>
            {[
              { id: "1", nom: "Yassine" },
              { id: "2", nom: "Sara" },
              { id: "3", nom: "Omar" },
            ].map((e) => (
              <button
                key={e.id}
                onClick={() => chargerGraphe(e.id)}
                style={{ padding: "6px 10px", fontSize: 12 }}
              >
                #{e.id} {e.nom}
              </button>
            ))}
          </div>

          {/* Légende */}
          <div style={{ display: "flex", flexWrap: "wrap", gap: 12, alignItems: "center" }}>
            {LEGENDE.map((item) => (
              <div
                key={item.label}
                style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12 }}
              >
                <span
                  style={{
                    width: 10,
                    height: 10,
                    borderRadius: 999,
                    background: item.color,
                    display: "inline-block",
                  }}
                />
                <span style={{ color: "var(--muted)" }}>{item.label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Zone React Flow */}
      <div
        className="card"
        style={{
          height: "68vh",
          padding: 0,
          overflow: "hidden",
          background: "#090d16",
        }}
      >
        <ReactFlow nodes={nodes} edges={edges} fitView>
          <Background color="#1e293b" gap={22} size={1} />
          <Controls
            style={{
              background: "#111827",
              border: "1px solid #263146",
              borderRadius: 8,
            }}
          />
        </ReactFlow>
      </div>
    </div>
  );
}
