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
  Etudiant: "#2563eb",
  Metier: "#7c3aed",
  Competence: "#d97706",
  Formation: "#059669",
  Domaine: "#475569",
};

const COLONNE_X: Record<string, number> = {
  Etudiant: 50,
  Metier: 50,
  Competence: 320,
  Formation: 600,
  Domaine: 880,
};

export function GraphePage() {
  const [nodes, setNodes] = useState<Node[]>([]);
  const [edges, setEdges] = useState<Edge[]>([]);
  const [etudiantId, setEtudiantId] = useState("1");

  const chargerGraphe = async (idHighlight?: string) => {
    const res = await fetch(`${API_BASE}/graphe/complet`);
    const data: { noeuds: GrapheNoeud[]; liens: GrapheLien[] } = await res.json();

    let formationsSurlignees = new Set<string>();
    if (idHighlight) {
      const recRes = await fetch(`${API_BASE}/recommandation/etudiants/${idHighlight}`);
      if (recRes.ok) {
        const rec: { parcours: EtapeParcours[] } = await recRes.json();
        formationsSurlignees = new Set(rec.parcours.map((p) => `F_${p.formationId}`));
      }
    }

    const compteurs: Record<string, number> = {};
    const flowNodes: Node[] = data.noeuds.map((n) => {
      const idx = compteurs[n.type] ?? 0;
      compteurs[n.type] = idx + 1;
      const yOffset = n.type === "Metier" ? 320 : 40;
      const estSurligne = formationsSurlignees.has(n.id);

      return {
        id: n.id,
        position: { x: COLONNE_X[n.type] ?? 200, y: yOffset + idx * 80 },
        data: { label: `${n.label}` },
        style: {
          background: COULEURS[n.type] ?? "#333",
          color: "#fff",
          border: estSurligne ? "4px solid #facc15" : "1px solid #fff",
          borderRadius: 8,
          padding: 8,
          fontWeight: estSurligne ? 700 : 500,
          boxShadow: estSurligne ? "0 0 12px #facc15" : "none",
        },
      };
    });

    const flowEdges: Edge[] = data.liens.map((l, i) => ({
      id: `e_${i}`,
      source: l.source,
      target: l.target,
      label: l.label,
      animated: formationsSurlignees.has(l.source) || formationsSurlignees.has(l.target),
      style: {
        stroke: formationsSurlignees.has(l.source) || formationsSurlignees.has(l.target) ? "#facc15" : "#94a3b8",
        strokeWidth: formationsSurlignees.has(l.source) || formationsSurlignees.has(l.target) ? 3 : 1,
      },
    }));

    setNodes(flowNodes);
    setEdges(flowEdges);
  };

  useEffect(() => {
    chargerGraphe(etudiantId);
  }, []);

  return (
    <div style={{ height: "85vh", width: "100%", fontFamily: "sans-serif" }}>
      <div style={{ padding: 12, display: "flex", gap: 12, alignItems: "center" }}>
        <strong>Visualisation du graphe</strong>
        <label>
          Surligner le parcours de l'étudiant ID :{" "}
          <input
            type="number"
            min={1}
            value={etudiantId}
            onChange={(e) => setEtudiantId(e.target.value)}
            style={{ width: 60 }}
          />
        </label>
        <button onClick={() => chargerGraphe(etudiantId)}>Mettre à jour</button>
      </div>
      <ReactFlow nodes={nodes} edges={edges} fitView>
        <Background />
        <Controls />
      </ReactFlow>
    </div>
  );
}
