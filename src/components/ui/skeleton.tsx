import { cn } from "cn"

function Skeleton({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="skeleton"
      className={cn("animate-pulse rounded-md bg-muted", className)}
      {...props}
    />
  )
}

// Squelette de la relecture : pulsation d'opacité arrêtée en mouvement réduit (voir .fx-skeleton).
function SoftSkeleton({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="skeleton" aria-hidden="true" className={cn("fx-skeleton", className)} {...props} />
}

export { Skeleton, SoftSkeleton }
