"use client";

import { type ReactNode, useState } from "react";

// « J'achète » ou « Je vends » : deux parcours, un seul affiché à la fois.
export function HowTabs({ label, panels }: { label: string; panels: { key: string; name: string; content: ReactNode }[] }) {
  const [open, setOpen] = useState(panels[0].key);

  return (
    <>
      <div role="group" aria-label={label} className="wl-switch">
        {panels.map((panel) => (
          <button key={panel.key} type="button" aria-pressed={open === panel.key} onClick={() => setOpen(panel.key)}>
            {panel.name}
          </button>
        ))}
      </div>
      {panels.map((panel) => (
        <div key={panel.key} hidden={open !== panel.key}>
          {panel.content}
        </div>
      ))}
    </>
  );
}
