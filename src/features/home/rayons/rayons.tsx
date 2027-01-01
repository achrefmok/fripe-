import Image from "next/image";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";

// Les rayons : cinq bandes de couleur, un vêtement détouré sur chacune. Les images sont un décor du
// rayon, pas des pièces en vente.
const RAYONS = [
  { key: "vestes", slug: "vestes-manteaux", tone: "lime", image: "blouson" },
  { key: "hauts", slug: "hauts", tone: "pink", image: "pull-raye" },
  { key: "robes", slug: "robes", tone: "sky", image: "robe-roses" },
  { key: "bas", slug: "bas", tone: "orange", image: "jean" },
  { key: "chaussures", slug: "chaussures", tone: "yellow", image: "baskets" },
] as const;

export function Rayons() {
  const t = useTranslations("homeShop");

  return (
    <nav aria-label={t("aislesLabel")}>
      <ul className="fx-aisles">
        {RAYONS.map((rayon) => (
          <li key={rayon.key}>
            <Link prefetch={false} href={{ pathname: "/catalogue", query: { categorie: rayon.slug } }} className="fx-aisle fx-block" data-tone={rayon.tone}>
              <span className="fx-aisle__art">
                <Image src={`/visuals/rayons/${rayon.image}.webp`} alt="" fill sizes="(min-width: 768px) 20vw, 80px" loading="eager" />
              </span>
              <span className="fx-aisle__name">{t(`aisles.${rayon.key}`)}</span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
