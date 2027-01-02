// The finished Smart Lama family tree inside a Muse Space. Free for private family use: https://smartlama.app
//
// Copy this file unchanged to client/src/App.tsx. The family is in tree-data.ts, and nothing here needs a change.
// The Smart Lama script builds the whole page in this document and does the waiting, the retries and the
// merging of saved changes itself. So TreeStore below only passes the saved object to this Space's storage and back.
// Do not add a cache, a retry, a reload or a frame around it.

import { useEffect } from "react";
import { api } from "./api";
import { MY_FAMILY, MY_PICTURES, MY_TREE, SCRIPT_INSIDE } from "./tree-data";

const SCRIPT_LINK = "https://cdn.jsdelivr.net/gh/smartlamahq-ctrl/family-tree-starter@main/family-tree.js";

type Saved = Record<string, unknown>;

declare global {
  interface Window {
    TreeStore?: { load: () => Promise<Saved | null>; save: (object: Saved | null) => Promise<void> };
    __smartLamaTree?: boolean;
  }
}

function startTree(): void {
  if (window.__smartLamaTree) return; // React may run an effect twice
  window.__smartLamaTree = true;

  window.TreeStore = {
    async load() {
      const { data } = await api.loadTreeStore({});
      return data ? (JSON.parse(data) as Saved) : null;
    },
    async save(object) {
      await api.saveTreeStore({ data: object ? JSON.stringify(object) : null });
    },
  };

  const blocks: Array<[string, string, string]> = [
    ["my-family", "application/json", MY_FAMILY],
    ["my-tree", "text/plain", MY_TREE],
    ["my-pictures", "application/json", MY_PICTURES],
  ];
  for (const [id, type, text] of blocks) {
    if (document.getElementById(id)) continue;
    const block = document.createElement("script");
    block.id = id;
    block.type = type;
    block.textContent = text;
    document.body.append(block);
  }

  const script = document.createElement("script");
  if (SCRIPT_INSIDE) script.textContent = SCRIPT_INSIDE;
  else script.src = SCRIPT_LINK;
  document.body.append(script);
}

export function App() {
  useEffect(() => {
    startTree();
  }, []);
  return null;
}
