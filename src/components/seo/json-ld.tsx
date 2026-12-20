// Données structurées pour Google (schema.org), dans une balise que le navigateur n'exécute pas.
// Les « < » sont échappés pour qu'un titre ne puisse jamais fermer la balise.
export function JsonLd({ data }: { data: Record<string, unknown> }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}
