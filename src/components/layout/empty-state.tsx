import type { ReactNode } from "react";
import { SoukMascot, type SoukMood } from "./souk-mascot";

/*
 * État vide. Avec `mood` (pages du souk seulement) : Friptex dans son arche, titre en Lalezar et fleuron.
 * Sans `mood`, le rendu historique ne change pas.
 */
export function EmptyState({
  title,
  body,
  children,
  mood,
  as: Heading = "h2",
}: {
  title: string;
  body?: string;
  children?: ReactNode;
  mood?: SoukMood;
  as?: "h2" | "h3";
}) {
  if (mood) {
    return (
      <section className="souk-moment">
        <SoukMascot mood={mood} className="souk-moment__stage" />
        <div className="souk-moment__text">
          <Heading className="souk-moment__title">{title}</Heading>
          {body ? <p className="souk-moment__body">{body}</p> : null}
          {children ? <div className="mt-4">{children}</div> : null}
        </div>
      </section>
    );
  }

  return (
    <section className="border-y py-10">
      <h2 className="font-display text-2xl font-bold">{title}</h2>
      {body ? <p className="mt-2 max-w-md leading-relaxed text-muted-foreground">{body}</p> : null}
      {children ? <div className="mt-5">{children}</div> : null}
    </section>
  );
}
