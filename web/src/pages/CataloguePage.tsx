import { useEffect, useState } from "react";
import {
  catalogueApi,
  type Competence,
  type Domaine,
  type Formation,
  type Metier,
} from "../api/catalogue";

export function CataloguePage() {
  const [formations, setFormations] = useState<Formation[]>([]);
  const [competences, setCompetences] = useState<Competence[]>([]);
  const [metiers, setMetiers] = useState<Metier[]>([]);
  const [domaines, setDomaines] = useState<Domaine[]>([]);
  const [message, setMessage] = useState<string>("");

  // Formulaires d'ajout
  const [fNom, setFNom] = useState("");
  const [fDuree, setFDuree] = useState(20);
  const [cNom, setCNom] = useState("");
  const [mNom, setMNom] = useState("");
  const [dNom, setDNom] = useState("");

  // Formulaires de relations
  const [relFormationId, setRelFormationId] = useState("");
  const [relCompetenceId, setRelCompetenceId] = useState("");
  const [relPrerequisId, setRelPrerequisId] = useState("");
  const [relMetierId, setRelMetierId] = useState("");
  const [relImportance, setRelImportance] = useState(3);
  const [relDomaineId, setRelDomaineId] = useState("");

  const chargerTout = async () => {
    try {
      const [f, c, m, d] = await Promise.all([
        catalogueApi.getFormations(),
        catalogueApi.getCompetences(),
        catalogueApi.getMetiers(),
        catalogueApi.getDomaines(),
      ]);
      setFormations(f);
      setCompetences(c);
      setMetiers(m);
      setDomaines(d);
    } catch (e) {
      setMessage(`Erreur de chargement : ${(e as Error).message}`);
    }
  };

  useEffect(() => {
    chargerTout();
  }, []);

  const afficher = (txt: string) => {
    setMessage(txt);
    setTimeout(() => setMessage(""), 3500);
  };

  return (
    <div style={{ maxWidth: 1000, margin: "0 auto", padding: 24, fontFamily: "sans-serif" }}>
      <h1>Catalogue & Relations du Graphe</h1>
      {message && (
        <div style={{ padding: 10, background: "#e0f2fe", borderRadius: 6, marginBottom: 16 }}>
          {message}
        </div>
      )}

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
        {/* FORMATIONS */}
        <section style={{ border: "1px solid #ddd", padding: 16, borderRadius: 8 }}>
          <h2>Formations ({formations.length})</h2>
          <ul>
            {formations.map((f) => (
              <li key={f.formationId}>
                <strong>{f.nom}</strong> — {f.dureeHeures} h (ID {f.formationId})
              </li>
            ))}
          </ul>
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              if (!fNom.trim()) return;
              await catalogueApi.addFormation(fNom.trim(), Number(fDuree));
              setFNom("");
              await chargerTout();
              afficher("Formation ajoutée !");
            }}
          >
            <input
              placeholder="Nom de la formation"
              value={fNom}
              onChange={(e) => setFNom(e.target.value)}
            />{" "}
            <input
              type="number"
              min={1}
              style={{ width: 70 }}
              value={fDuree}
              onChange={(e) => setFDuree(Number(e.target.value))}
            />{" "}
            <button type="submit">Ajouter</button>
          </form>
        </section>

        {/* COMPÉTENCES */}
        <section style={{ border: "1px solid #ddd", padding: 16, borderRadius: 8 }}>
          <h2>Compétences ({competences.length})</h2>
          <ul>
            {competences.map((c) => (
              <li key={c.competenceId}>
                {c.nom} (ID {c.competenceId})
              </li>
            ))}
          </ul>
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              if (!cNom.trim()) return;
              await catalogueApi.addCompetence(cNom.trim());
              setCNom("");
              await chargerTout();
              afficher("Compétence ajoutée !");
            }}
          >
            <input
              placeholder="Nom de la compétence"
              value={cNom}
              onChange={(e) => setCNom(e.target.value)}
            />{" "}
            <button type="submit">Ajouter</button>
          </form>
        </section>

        {/* MÉTIERS */}
        <section style={{ border: "1px solid #ddd", padding: 16, borderRadius: 8 }}>
          <h2>Métiers ({metiers.length})</h2>
          <ul>
            {metiers.map((m) => (
              <li key={m.metierId}>
                {m.nom} (ID {m.metierId})
              </li>
            ))}
          </ul>
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              if (!mNom.trim()) return;
              await catalogueApi.addMetier(mNom.trim());
              setMNom("");
              await chargerTout();
              afficher("Métier ajouté !");
            }}
          >
            <input
              placeholder="Nom du métier"
              value={mNom}
              onChange={(e) => setMNom(e.target.value)}
            />{" "}
            <button type="submit">Ajouter</button>
          </form>
        </section>

        {/* DOMAINES */}
        <section style={{ border: "1px solid #ddd", padding: 16, borderRadius: 8 }}>
          <h2>Domaines ({domaines.length})</h2>
          <ul>
            {domaines.map((d) => (
              <li key={d.domaineId}>
                {d.nom} (ID {d.domaineId})
              </li>
            ))}
          </ul>
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              if (!dNom.trim()) return;
              await catalogueApi.addDomaine(dNom.trim());
              setDNom("");
              await chargerTout();
              afficher("Domaine ajouté !");
            }}
          >
            <input
              placeholder="Nom du domaine"
              value={dNom}
              onChange={(e) => setDNom(e.target.value)}
            />{" "}
            <button type="submit">Ajouter</button>
          </form>
        </section>
      </div>

      {/* RELATIONS */}
      <section style={{ border: "1px solid #ddd", padding: 16, borderRadius: 8, marginTop: 20 }}>
        <h2>Créer des relations</h2>

        <div style={{ display: "grid", gap: 12 }}>
          <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
            <strong>ENSEIGNE :</strong>
            <select value={relFormationId} onChange={(e) => setRelFormationId(e.target.value)}>
              <option value="">-- Formation --</option>
              {formations.map((f) => (
                <option key={f.formationId} value={f.formationId}>{f.nom}</option>
              ))}
            </select>
            <span>→</span>
            <select value={relCompetenceId} onChange={(e) => setRelCompetenceId(e.target.value)}>
              <option value="">-- Compétence --</option>
              {competences.map((c) => (
                <option key={c.competenceId} value={c.competenceId}>{c.nom}</option>
              ))}
            </select>
            <button
              onClick={async () => {
                if (!relFormationId || !relCompetenceId) return;
                await catalogueApi.lierFormationCompetence(Number(relFormationId), Number(relCompetenceId));
                afficher("Relation ENSEIGNE ajoutée !");
              }}
            >
              Lier
            </button>
          </div>

          <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
            <strong>PREREQUIS :</strong>
            <select value={relFormationId} onChange={(e) => setRelFormationId(e.target.value)}>
              <option value="">-- Formation --</option>
              {formations.map((f) => (
                <option key={f.formationId} value={f.formationId}>{f.nom}</option>
              ))}
            </select>
            <span>nécessite →</span>
            <select value={relPrerequisId} onChange={(e) => setRelPrerequisId(e.target.value)}>
              <option value="">-- Prérequis --</option>
              {formations.map((f) => (
                <option key={f.formationId} value={f.formationId}>{f.nom}</option>
              ))}
            </select>
            <button
              onClick={async () => {
                if (!relFormationId || !relPrerequisId) return;
                await catalogueApi.lierPrerequis(Number(relFormationId), Number(relPrerequisId));
                afficher("Relation PREREQUIS ajoutée !");
              }}
            >
              Lier
            </button>
          </div>

          <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
            <strong>EXIGE :</strong>
            <select value={relMetierId} onChange={(e) => setRelMetierId(e.target.value)}>
              <option value="">-- Métier --</option>
              {metiers.map((m) => (
                <option key={m.metierId} value={m.metierId}>{m.nom}</option>
              ))}
            </select>
            <span>→</span>
            <select value={relCompetenceId} onChange={(e) => setRelCompetenceId(e.target.value)}>
              <option value="">-- Compétence --</option>
              {competences.map((c) => (
                <option key={c.competenceId} value={c.competenceId}>{c.nom}</option>
              ))}
            </select>
            <input
              type="number"
              min={1}
              max={5}
              style={{ width: 55 }}
              value={relImportance}
              onChange={(e) => setRelImportance(Number(e.target.value))}
            />
            <button
              onClick={async () => {
                if (!relMetierId || !relCompetenceId) return;
                await catalogueApi.lierMetierCompetence(Number(relMetierId), Number(relCompetenceId), relImportance);
                afficher("Relation EXIGE ajoutée !");
              }}
            >
              Lier
            </button>
          </div>

          <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
            <strong>APPARTIENT_A :</strong>
            <select value={relFormationId} onChange={(e) => setRelFormationId(e.target.value)}>
              <option value="">-- Formation --</option>
              {formations.map((f) => (
                <option key={f.formationId} value={f.formationId}>{f.nom}</option>
              ))}
            </select>
            <span>→</span>
            <select value={relDomaineId} onChange={(e) => setRelDomaineId(e.target.value)}>
              <option value="">-- Domaine --</option>
              {domaines.map((d) => (
                <option key={d.domaineId} value={d.domaineId}>{d.nom}</option>
              ))}
            </select>
            <button
              onClick={async () => {
                if (!relFormationId || !relDomaineId) return;
                await catalogueApi.lierFormationDomaine(Number(relFormationId), Number(relDomaineId));
                afficher("Relation APPARTIENT_A ajoutée !");
              }}
            >
              Lier
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
