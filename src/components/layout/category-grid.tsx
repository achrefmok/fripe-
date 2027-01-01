import Image from "next/image";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { CATEGORIES, type CategoryKey } from "./categories";

// Les catégories de la recherche, en images rondes, le nom dessous. Les photos sont un décor, pas des pièces en vente.
export function CategoryGrid({ active }: { active?: CategoryKey }) {
  const t = useTranslations("nav");

  return (
    <ul className="fx-cats">
      {CATEGORIES.map((category) => (
        <li key={category.key}>
          <Link
            prefetch={false}
            href={{ pathname: category.pathname, query: category.query }}
            aria-current={active === category.key ? "true" : undefined}
            className="fx-cat"
          >
            <span className="fx-cat__pic" data-cut={category.cut || undefined}>
              <Image src={`/visuals/${category.image}`} alt="" fill sizes="96px" />
            </span>
            {t(`categories.${category.key}`)}
          </Link>
        </li>
      ))}
    </ul>
  );
}
