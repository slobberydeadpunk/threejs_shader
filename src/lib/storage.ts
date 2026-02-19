import type { SerializedGraph } from "../types/graph";

const STORAGE_KEY = "shader-graph-mvp:graph";

export function saveGraphToStorage(payload: SerializedGraph): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  } catch {
    // Ignore quota and private mode failures.
  }
}

export function loadGraphFromStorage(): SerializedGraph | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return null;
    }
    const parsed = JSON.parse(raw) as SerializedGraph;
    if (!parsed || parsed.version !== 1 || !Array.isArray(parsed.nodes) || !Array.isArray(parsed.edges)) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}
