import { cn } from "@/lib/utils";

export type PieceState = "available" | "reserved" | "sold" | "new" | "error" | "success";

// Pastille d'état (jetons --state-*, contraste ≥ 4.5:1 sur sa teinte). Le libellé vient des messages.
export function StateBadge({ state, className, children }: { state: PieceState; className?: string; children: React.ReactNode }) {
  return (
    <span className={cn("fx-badge", className)} data-state={state}>
      {children}
    </span>
  );
}
