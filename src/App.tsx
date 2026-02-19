import { useMemo, useState } from "react";
import { ReactFlowProvider } from "reactflow";
import { compileGraphToShader } from "./lib/graphCompiler";
import type { SerializedGraph } from "./types/graph";
import { useShaderGraphStore } from "./store/useShaderGraphStore";
import { Toolbar } from "./components/Toolbar";
import { NodePalette } from "./components/NodePalette";
import { GraphEditor } from "./components/GraphEditor";
import { PreviewCanvas } from "./components/PreviewCanvas";
import { CodePanel } from "./components/CodePanel";

type WorkspaceLayoutMode = "split" | "wide-preview";

function downloadGraphJson(content: string): void {
  const blob = new Blob([content], { type: "application/json;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = "shader-graph.json";
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}

export default function App() {
  const [layoutMode, setLayoutMode] = useState<WorkspaceLayoutMode>("wide-preview");
  const notice = useShaderGraphStore((state) => state.notice);
  const clearNotice = useShaderGraphStore((state) => state.clearNotice);
  const setNotice = useShaderGraphStore((state) => state.setNotice);
  const nodes = useShaderGraphStore((state) => state.nodes);
  const edges = useShaderGraphStore((state) => state.edges);
  const templateId = useShaderGraphStore((state) => state.templateId);
  const loadTemplate = useShaderGraphStore((state) => state.loadTemplate);
  const loadSerializedGraph = useShaderGraphStore((state) => state.loadSerializedGraph);

  const compileResult = useMemo(() => compileGraphToShader(nodes, edges), [nodes, edges]);
  const serializedGraph = useMemo<SerializedGraph>(
    () => ({
      version: 1,
      nodes,
      edges,
    }),
    [edges, nodes],
  );

  const graphJson = useMemo(() => JSON.stringify(serializedGraph, null, 2), [serializedGraph]);

  return (
    <ReactFlowProvider>
      <div className="app-shell">
        <Toolbar
          currentTemplateId={templateId}
          layoutMode={layoutMode}
          onTemplateChange={(nextTemplateId) => {
            if (nextTemplateId === "custom") {
              return;
            }
            loadTemplate(nextTemplateId);
          }}
          onLayoutModeChange={(nextLayoutMode) => setLayoutMode(nextLayoutMode)}
          onExportGraph={() => downloadGraphJson(graphJson)}
          onImportGraph={async (file) => {
            try {
              const text = await file.text();
              const parsed = JSON.parse(text) as SerializedGraph;
              if (parsed.version !== 1 || !Array.isArray(parsed.nodes) || !Array.isArray(parsed.edges)) {
                throw new Error("Invalid graph.json shape");
              }
              loadSerializedGraph(parsed);
            } catch {
              setNotice("Failed to import graph.json.");
            }
          }}
        />

        {notice ? (
          <div className="status-banner" role="status">
            <span>{notice}</span>
            <button type="button" onClick={() => clearNotice()}>
              Dismiss
            </button>
          </div>
        ) : null}

        <main className={`workspace-grid workspace-${layoutMode}`}>
          <NodePalette />
          <GraphEditor />
          <PreviewCanvas
            vertexShader={compileResult.vertexShader}
            fragmentShader={compileResult.fragmentShader}
            errors={compileResult.errors}
          />
          <CodePanel
            fragmentShader={compileResult.fragmentShader}
            tslCode={compileResult.tslCode}
            graphJson={graphJson}
          />
        </main>
      </div>
    </ReactFlowProvider>
  );
}
