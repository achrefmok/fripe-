// Après un envoi refusé, amène au premier champ en erreur : sur téléphone, il est souvent hors de
// l'écran. À appeler une fois les messages affichés.
export function focusFirstError(form: HTMLElement | null) {
  const field = form?.querySelector<HTMLElement>("[aria-invalid='true']");
  if (!field) return;
  field.focus({ preventScroll: true });
  field.scrollIntoView({ block: "center", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
}
