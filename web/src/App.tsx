import { useState } from "react";
import { CataloguePage } from "./pages/CataloguePage";
import { GraphePage } from "./pages/GraphePage";

function App() {
  const [page, setPage] = useState<"catalogue" | "graphe">("graphe");

  return (
    <div>
      <nav style={{ display: "flex", gap: 10, padding: 12, borderBottom: "1px solid #333" }}>
        <button onClick={() => setPage("catalogue")}>Catalogue</button>
        <button onClick={() => setPage("graphe")}>Graphe interactif</button>
      </nav>
      {page === "catalogue" ? <CataloguePage /> : <GraphePage />}
    </div>
  );
}

export default App;
