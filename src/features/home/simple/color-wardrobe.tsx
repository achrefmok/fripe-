import Image from "next/image";
import { useTranslations } from "next-intl";
import type { PieceColor } from "@/features/catalog/colors";
import { Link } from "@/i18n/navigation";
import { Hook } from "./hook";

const GARMENTS: Record<PieceColor, { image: string; tint: string }> = {
  rouge: { image: "caban-rouge", tint: "#f9b9ae" },
  bleu: { image: "robe-bleue", tint: "#b9d0fa" },
  jaune: { image: "jupe-plissee", tint: "#f8e08a" },
  vert: { image: "sweat-vert", tint: "#aee0c6" },
  rose: { image: "manteau-fuchsia", tint: "#f9cdee" },
  noir: { image: "blouson", tint: "#d3d6d3" },
  orange: { image: "robe-orange", tint: "#ffc7a3" },
  clair: { image: "bomber", tint: "#f0e7d8" },
  marron: { image: "derbies", tint: "#dcc6b4" },
  motifs: { image: "robe-fleurs", tint: "#c9ecdf" },
};

// La penderie : une bande par couleur, un vrai vêtement pendu à la tringle. Toucher une couleur ouvre les
// pièces de cette couleur. Les vêtements sont un décor du projet, pas des pièces en vente.
export function ColorWardrobe({ colors }: { colors: PieceColor[] }) {
  const t = useTranslations("homeShop");
  const names = useTranslations("catalog.colors");

  return (
    <nav aria-labelledby="accueil-titre" className="fx-penderie">
      <h1 id="accueil-titre" className="fx-title fx-title--small fx-pad">{t("colorTitle")}</h1>
      <ul data-scroll-x="">
        {colors.map((color, index) => (
          <li key={color}>
            <Link prefetch={false} href={{ pathname: "/catalogue", query: { couleur: color } }} style={{ backgroundColor: GARMENTS[color].tint }} className="fx-penderie__band">
              <span className="fx-penderie__piece" aria-hidden="true">
                <Hook />
                <Image src={`/visuals/rayons/${GARMENTS[color].image}.webp`} alt="" width={150} height={190} sizes="(min-width: 768px) 150px, 30vw" loading={index < 4 ? "eager" : "lazy"} />
              </span>
              <span className="fx-penderie__name">{names(color)}</span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
