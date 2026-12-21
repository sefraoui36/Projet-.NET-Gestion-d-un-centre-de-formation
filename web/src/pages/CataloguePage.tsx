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

  const countBadgeStyle = {
    fontSize: 12,
    padding: "2px 9px",
    borderRadius: 999,
    background: "var(--info-bg)",
    color: "#a5b4fc",
    fontWeight: 700,
  };

  return (
    <div className="page">
      <div style={{ marginBottom: 24 }}>
        <h1 className="page-title">Catalogue & Relations du Graphe</h1>
        <p className="page-subtitle">
          Gérez les formations, compétences, métiers, domaines et créez les liens du graphe SQL Server.
        </p>
      </div>

      {message && <div className="alert">{message}</div>}

      <div className="grid-2">
        {/* FORMATIONS */}
        <section className="card" style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
            <h2 style={{ margin: 0, fontSize: 18 }}>Formations</h2>
            <span style={countBadgeStyle}>{formations.length}</span>
          </div>
          <ul style={{ flex: 1 }}>
            {formations.map((f) => (
              <li key={f.formationId} style={{ display: "flex", justifyContent: "space-between", gap: 10 }}>
                <span>
                  <strong>{f.nom}</strong>{" "}
                  <span style={{ color: "var(--muted)", fontSize: 12 }}>#{f.formationId}</span>
                </span>
                <span className="badge-success" style={{ fontSize: 12 }}>{f.dureeHeures} h</span>
              </li>
            ))}
          </ul>
          <form
            style={{ display: "flex", gap: 8, marginTop: 8 }}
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
              style={{ flex: 1, minWidth: 0 }}
              placeholder="Nom de la formation"
              value={fNom}
              onChange={(e) => setFNom(e.target.value)}
            />
            <input
              type="number"
              min={1}
              style={{ width: 70 }}
              value={fDuree}
              onChange={(e) => setFDuree(Number(e.target.value))}
            />
            <button type="submit" className="btn-primary">Ajouter</button>
          </form>
        </section>

        {/* COMPÉTENCES */}
        <section className="card" style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
            <h2 style={{ margin: 0, fontSize: 18 }}>Compétences</h2>
            <span style={countBadgeStyle}>{competences.length}</span>
          </div>
          <ul style={{ flex: 1 }}>
            {competences.map((c) => (
              <li key={c.competenceId} style={{ display: "flex", justifyContent: "space-between" }}>
                <span>{c.nom}</span>
                <span style={{ color: "var(--muted)", fontSize: 12 }}>#{c.competenceId}</span>
              </li>
            ))}
          </ul>
          <form
            style={{ display: "flex", gap: 8, marginTop: 8 }}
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
              style={{ flex: 1, minWidth: 0 }}
              placeholder="Nom de la compétence"
              value={cNom}
              onChange={(e) => setCNom(e.target.value)}
            />
            <button type="submit" className="btn-primary">Ajouter</button>
          </form>
        </section>

        {/* MÉTIERS */}
        <section className="card" style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
            <h2 style={{ margin: 0, fontSize: 18 }}>Métiers</h2>
            <span style={countBadgeStyle}>{metiers.length}</span>
          </div>
          <ul style={{ flex: 1 }}>
            {metiers.map((m) => (
              <li key={m.metierId} style={{ display: "flex", justifyContent: "space-between" }}>
                <span>{m.nom}</span>
                <span style={{ color: "var(--muted)", fontSize: 12 }}>#{m.metierId}</span>
              </li>
            ))}
          </ul>
          <form
            style={{ display: "flex", gap: 8, marginTop: 8 }}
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
              style={{ flex: 1, minWidth: 0 }}
              placeholder="Nom du métier"
              value={mNom}
              onChange={(e) => setMNom(e.target.value)}
            />
            <button type="submit" className="btn-primary">Ajouter</button>
          </form>
        </section>

        {/* DOMAINES */}
        <section className="card" style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
            <h2 style={{ margin: 0, fontSize: 18 }}>Domaines</h2>
            <span style={countBadgeStyle}>{domaines.length}</span>
          </div>
          <ul style={{ flex: 1 }}>
            {domaines.map((d) => (
              <li key={d.domaineId} style={{ display: "flex", justifyContent: "space-between" }}>
                <span>{d.nom}</span>
                <span style={{ color: "var(--muted)", fontSize: 12 }}>#{d.domaineId}</span>
              </li>
            ))}
          </ul>
          <form
            style={{ display: "flex", gap: 8, marginTop: 8 }}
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
              style={{ flex: 1, minWidth: 0 }}
              placeholder="Nom du domaine"
              value={dNom}
              onChange={(e) => setDNom(e.target.value)}
            />
            <button type="submit" className="btn-primary">Ajouter</button>
          </form>
        </section>
      </div>

      {/* RELATIONS */}
      <section className="card" style={{ marginTop: 20 }}>
        <h2 style={{ margin: "0 0 16px", fontSize: 18 }}>Créer des relations dans le graphe</h2>

        <div className="grid-2" style={{ gap: 16 }}>
          {/* ENSEIGNE */}
          <div style={{ background: "var(--surface-2)", padding: 14, borderRadius: 10, border: "1px solid var(--border)" }}>
            <div style={{ fontSize: 12, fontWeight: 700, color: "#a5b4fc", marginBottom: 10 }}>
              ENSEIGNE (Formation → Compétence)
            </div>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              <select style={{ flex: 1, minWidth: 120 }} value={relFormationId} onChange={(e) => setRelFormationId(e.target.value)}>
                <option value="">-- Formation --</option>
                {formations.map((f) => (
                  <option key={f.formationId} value={f.formationId}>{f.nom}</option>
                ))}
              </select>
              <select style={{ flex: 1, minWidth: 120 }} value={relCompetenceId} onChange={(e) => setRelCompetenceId(e.target.value)}>
                <option value="">-- Compétence --</option>
                {competences.map((c) => (
                  <option key={c.competenceId} value={c.competenceId}>{c.nom}</option>
                ))}
              </select>
              <button
                className="btn-primary"
                onClick={async () => {
                  if (!relFormationId || !relCompetenceId) return;
                  await catalogueApi.lierFormationCompetence(Number(relFormationId), Number(relCompetenceId));
                  afficher("Relation ENSEIGNE ajoutée !");
                }}
              >
                Lier
              </button>
            </div>
          </div>

          {/* PREREQUIS */}
          <div style={{ background: "var(--surface-2)", padding: 14, borderRadius: 10, border: "1px solid var(--border)" }}>
            <div style={{ fontSize: 12, fontWeight: 700, color: "#a5b4fc", marginBottom: 10 }}>
              PREREQUIS (Formation nécessite → Formation)
            </div>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              <select style={{ flex: 1, minWidth: 120 }} value={relFormationId} onChange={(e) => setRelFormationId(e.target.value)}>
                <option value="">-- Formation --</option>
                {formations.map((f) => (
                  <option key={f.formationId} value={f.formationId}>{f.nom}</option>
                ))}
              </select>
              <select style={{ flex: 1, minWidth: 120 }} value={relPrerequisId} onChange={(e) => setRelPrerequisId(e.target.value)}>
                <option value="">-- Prérequis --</option>
                {formations.map((f) => (
                  <option key={f.formationId} value={f.formationId}>{f.nom}</option>
                ))}
              </select>
              <button
                className="btn-primary"
                onClick={async () => {
                  if (!relFormationId || !relPrerequisId) return;
                  await catalogueApi.lierPrerequis(Number(relFormationId), Number(relPrerequisId));
                  afficher("Relation PREREQUIS ajoutée !");
                }}
              >
                Lier
              </button>
            </div>
          </div>

          {/* EXIGE */}
          <div style={{ background: "var(--surface-2)", padding: 14, borderRadius: 10, border: "1px solid var(--border)" }}>
            <div style={{ fontSize: 12, fontWeight: 700, color: "#a5b4fc", marginBottom: 10 }}>
              EXIGE (Métier → Compétence + importance)
            </div>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              <select style={{ flex: 1, minWidth: 110 }} value={relMetierId} onChange={(e) => setRelMetierId(e.target.value)}>
                <option value="">-- Métier --</option>
                {metiers.map((m) => (
                  <option key={m.metierId} value={m.metierId}>{m.nom}</option>
                ))}
              </select>
              <select style={{ flex: 1, minWidth: 110 }} value={relCompetenceId} onChange={(e) => setRelCompetenceId(e.target.value)}>
                <option value="">-- Compétence --</option>
                {competences.map((c) => (
                  <option key={c.competenceId} value={c.competenceId}>{c.nom}</option>
                ))}
              </select>
              <input
                type="number"
                min={1}
                max={5}
                style={{ width: 60 }}
                value={relImportance}
                onChange={(e) => setRelImportance(Number(e.target.value))}
              />
              <button
                className="btn-primary"
                onClick={async () => {
                  if (!relMetierId || !relCompetenceId) return;
                  await catalogueApi.lierMetierCompetence(Number(relMetierId), Number(relCompetenceId), relImportance);
                  afficher("Relation EXIGE ajoutée !");
                }}
              >
                Lier
              </button>
            </div>
          </div>

          {/* APPARTIENT_A */}
          <div style={{ background: "var(--surface-2)", padding: 14, borderRadius: 10, border: "1px solid var(--border)" }}>
            <div style={{ fontSize: 12, fontWeight: 700, color: "#a5b4fc", marginBottom: 10 }}>
              APPARTIENT_A (Formation → Domaine)
            </div>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              <select style={{ flex: 1, minWidth: 120 }} value={relFormationId} onChange={(e) => setRelFormationId(e.target.value)}>
                <option value="">-- Formation --</option>
                {formations.map((f) => (
                  <option key={f.formationId} value={f.formationId}>{f.nom}</option>
                ))}
              </select>
              <select style={{ flex: 1, minWidth: 120 }} value={relDomaineId} onChange={(e) => setRelDomaineId(e.target.value)}>
                <option value="">-- Domaine --</option>
                {domaines.map((d) => (
                  <option key={d.domaineId} value={d.domaineId}>{d.nom}</option>
                ))}
              </select>
              <button
                className="btn-primary"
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
        </div>
      </section>
    </div>
  );
}
