import { useRef } from "react";
import { GRAPH_TEMPLATES } from "../lib/templates";

type WorkspaceLayoutMode = "split" | "wide-preview";

interface ToolbarProps {
  currentTemplateId: string;
  layoutMode: WorkspaceLayoutMode;
  onTemplateChange: (templateId: string) => void;
  onLayoutModeChange: (mode: WorkspaceLayoutMode) => void;
  onExportGraph: () => void;
  onImportGraph: (file: File) => void;
}

export function Toolbar({
  currentTemplateId,
  layoutMode,
  onTemplateChange,
  onLayoutModeChange,
  onExportGraph,
  onImportGraph,
}: ToolbarProps) {
  const importInputRef = useRef<HTMLInputElement | null>(null);

  return (
    <header className="toolbar">
      <div className="toolbar-title">
        <h1>Three.js Shader Graph</h1>
        <p>Node-driven GLSL editor with live preview and export.</p>
      </div>

      <div className="toolbar-actions">
        <label>
          Template
          <select
            value={currentTemplateId}
            onChange={(event) => onTemplateChange(event.target.value)}
          >
            <option value="custom">Custom</option>
            {GRAPH_TEMPLATES.map((template) => (
              <option key={template.id} value={template.id}>
                {template.name}
              </option>
            ))}
          </select>
        </label>

        <label>
          Layout
          <select
            value={layoutMode}
            onChange={(event) => onLayoutModeChange(event.target.value as WorkspaceLayoutMode)}
          >
            <option value="wide-preview">Wide Preview</option>
            <option value="split">Split Right</option>
          </select>
        </label>

        <button type="button" onClick={onExportGraph}>
          Export Graph
        </button>

        <button
          type="button"
          onClick={() => {
            importInputRef.current?.click();
          }}
        >
          Import Graph
        </button>
        <input
          ref={importInputRef}
          type="file"
          accept="application/json"
          style={{ display: "none" }}
          onChange={(event) => {
            const file = event.target.files?.[0];
            if (file) {
              onImportGraph(file);
            }
            event.currentTarget.value = "";
          }}
        />
      </div>
    </header>
  );
}
