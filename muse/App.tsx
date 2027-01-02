// The finished Smart Lama family tree inside a Muse Space. Free for private family use: https://smartlama.app
//
// Copy this file unchanged to client/src/App.tsx. The family is in tree-data.ts, the Smart Lama script in family-tree-script.ts,
// and nothing here needs a change.
// The Smart Lama script builds the whole page in this document and does the waiting, the retries and the
// merging of saved changes itself. So TreeStore below only passes the saved object to this Space's storage and back.
// Do not add a cache, a retry, a reload or a frame around it.

import { useEffect } from "react";
import { api } from "./api";
import { MY_FAMILY, MY_PICTURES, MY_TREE } from "./tree-data";
import { FAMILY_TREE_SCRIPT } from "./family-tree-script"; // inside the page: a Space does not load a script from another address (tried 2 January 2027)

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

  // The app keeps room for its bar at the bottom of a phone. The tree replaces the page, so it takes that room along.
  const shell = document.querySelector<HTMLElement>("[data-hatch-space-root]");
  const style = shell ? getComputedStyle(shell) : null;
  const room = style ? style.getPropertyValue("--bottom-padding").trim() || style.paddingBottom : "";
  if (room && room !== "0px") document.documentElement.style.setProperty("--bottom-padding", room);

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
  script.textContent = FAMILY_TREE_SCRIPT;
  document.body.append(script);
}

export function App() {
  useEffect(() => {
    startTree();
  }, []);
  return null;
}
