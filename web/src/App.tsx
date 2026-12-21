import { useState } from "react";
import { CataloguePage } from "./pages/CataloguePage";
import { GraphePage } from "./pages/GraphePage";
import { RecommandationPage } from "./pages/RecommandationPage";

function App() {
  const [page, setPage] = useState<"recommandation" | "catalogue" | "graphe">("recommandation");

  return (
    <div>
      <nav style={{ display: "flex", gap: 10, padding: 12, borderBottom: "1px solid #333" }}>
        <button onClick={() => setPage("recommandation")}>Recommandation & PDF</button>
        <button onClick={() => setPage("graphe")}>Graphe interactif</button>
        <button onClick={() => setPage("catalogue")}>Catalogue</button>
      </nav>
      {page === "recommandation" && <RecommandationPage />}
      {page === "graphe" && <GraphePage />}
      {page === "catalogue" && <CataloguePage />}
    </div>
  );
}

export default App;
