const API_BASE = "https://localhost:7026/api";

export interface Formation {
  formationId: number;
  nom: string;
  dureeHeures: number;
}

export interface Competence {
  competenceId: number;
  nom: string;
}

export interface Metier {
  metierId: number;
  nom: string;
}

export interface Domaine {
  domaineId: number;
  nom: string;
}

async function getJson<T>(url: string): Promise<T> {
  const res = await fetch(`${API_BASE}${url}`);
  if (!res.ok) throw new Error(`Erreur API: ${res.status}`);
  return res.json();
}

async function postJson<T>(url: string, body?: unknown): Promise<T> {
  const res = await fetch(`${API_BASE}${url}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!res.ok) throw new Error(`Erreur API: ${res.status}`);
  return res.json();
}

export const catalogueApi = {
  getFormations: () => getJson<Formation[]>("/catalogue/formations"),
  addFormation: (nom: string, dureeHeures: number) =>
    postJson<Formation>("/catalogue/formations", { nom, dureeHeures }),

  getCompetences: () => getJson<Competence[]>("/catalogue/competences"),
  addCompetence: (nom: string) =>
    postJson<Competence>("/catalogue/competences", { nom }),

  getMetiers: () => getJson<Metier[]>("/catalogue/metiers"),
  addMetier: (nom: string) =>
    postJson<Metier>("/catalogue/metiers", { nom }),

  getDomaines: () => getJson<Domaine[]>("/catalogue/domaines"),
  addDomaine: (nom: string) =>
    postJson<Domaine>("/catalogue/domaines", { nom }),

  lierFormationCompetence: (formationId: number, competenceId: number) =>
    postJson(`/catalogue/formations/${formationId}/competences/${competenceId}`),

  lierPrerequis: (formationId: number, prerequisId: number) =>
    postJson(`/catalogue/formations/${formationId}/prerequis/${prerequisId}`),

  lierMetierCompetence: (metierId: number, competenceId: number, importance: number) =>
    postJson(`/catalogue/metiers/${metierId}/competences`, { competenceId, importance }),

  lierFormationDomaine: (formationId: number, domaineId: number) =>
    postJson(`/catalogue/formations/${formationId}/domaines/${domaineId}`),
};
