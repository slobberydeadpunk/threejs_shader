import { useState } from "react";

interface CodePanelProps {
  fragmentShader: string;
  tslCode: string;
  graphJson: string;
}

type Tab = "shader" | "tsl" | "graph";

function downloadTextFile(filename: string, content: string): void {
  const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}

export function CodePanel({ fragmentShader, tslCode, graphJson }: CodePanelProps) {
  const [activeTab, setActiveTab] = useState<Tab>("shader");

  const content =
    activeTab === "shader" ? fragmentShader : activeTab === "tsl" ? tslCode : graphJson;
  const filename =
    activeTab === "shader"
      ? "shader.frag.glsl"
      : activeTab === "tsl"
        ? "shader.tsl.ts"
        : "graph.json";

  const copyCurrent = async () => {
    await navigator.clipboard.writeText(content);
  };

  return (
    <section className="code-panel">
      <header>
        <h2>Code Export</h2>
        <div className="code-actions">
          <button type="button" onClick={() => copyCurrent()}>
            Copy
          </button>
          <button type="button" onClick={() => downloadTextFile(filename, content)}>
            Download
          </button>
        </div>
      </header>

      <div className="code-tabs">
        <button
          type="button"
          className={activeTab === "shader" ? "active" : ""}
          onClick={() => setActiveTab("shader")}
        >
          Fragment GLSL
        </button>
        <button
          type="button"
          className={activeTab === "tsl" ? "active" : ""}
          onClick={() => setActiveTab("tsl")}
        >
          TSL
        </button>
        <button
          type="button"
          className={activeTab === "graph" ? "active" : ""}
          onClick={() => setActiveTab("graph")}
        >
          Graph JSON
        </button>
      </div>

      <textarea readOnly value={content} />
    </section>
  );
}
