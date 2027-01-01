import Image from "next/image";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";

const TILES = [
  { key: "dressing", href: "/vide-dressing", image: "vide-dressing" },
  { key: "objects", href: "/marketplace", image: "objets" },
  { key: "lives", href: "/lives", image: "lives" },
  { key: "cabin", href: "/tenues/nouvelle", image: "essayer" },
  { key: "stylist", href: "/stylist", image: "styliste" },
  { key: "walk", href: "/walk", image: "fripe-walk" },
  { key: "dig", href: "/chine", image: "portant" },
] as const;

// Sources des photos : scripts/seed-photos/SOURCES.md.
// Le reste du site : une photo, un nom, trois mots.
export function MoreTiles() {
  const t = useTranslations("homeShop");

  return (
    <ul className="fx-tiles">
      {TILES.map(({ key, href, image }) => (
        <li key={key}>
          <Link prefetch={false} href={href} className="fx-tile">
            <span className="fx-tile__pic" aria-hidden="true">
              <Image src={`/visuals/accueil/${image}.jpg`} alt="" fill sizes="(min-width: 768px) 96px, 72px" />
            </span>
            <span className="min-w-0">
              <span className="fx-tile__name">{t(`more.${key}.name`)}</span>
              <span className="fx-tile__hint">{t(`more.${key}.hint`)}</span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
