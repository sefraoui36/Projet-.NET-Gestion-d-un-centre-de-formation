import { useState } from "react";
import { CataloguePage } from "./pages/CataloguePage";
import { GraphePage } from "./pages/GraphePage";
import { RecommandationPage } from "./pages/RecommandationPage";

function App() {
  const [page, setPage] = useState<"recommandation" | "catalogue" | "graphe">("recommandation");

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="brand">
          <span className="brand-dot" />
          <span>Parcours IA — Centre de formation</span>
        </div>
        <nav className="nav-tabs">
          <button
            className={`nav-btn ${page === "recommandation" ? "active" : ""}`}
            onClick={() => setPage("recommandation")}
          >
            Recommandation & PDF
          </button>
          <button
            className={`nav-btn ${page === "graphe" ? "active" : ""}`}
            onClick={() => setPage("graphe")}
          >
            Graphe interactif
          </button>
          <button
            className={`nav-btn ${page === "catalogue" ? "active" : ""}`}
            onClick={() => setPage("catalogue")}
          >
            Catalogue
          </button>
        </nav>
      </header>

      <main style={{ flex: 1 }}>
        {page === "recommandation" && <RecommandationPage />}
        {page === "graphe" && <GraphePage />}
        {page === "catalogue" && <CataloguePage />}
      </main>
    </div>
  );
}

export default App;
