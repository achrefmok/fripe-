"use client";

import { ArrowUp, Heart, Play } from "lucide-react";
import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";
import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { CutPhoto } from "@/components/piece/cut-photo";
import { FitLine } from "@/features/fit/components/fit-line";
import { ShopMark } from "@/features/shops/components/shop-mark";
import { ReportDialog } from "@/features/moderation/components/report-dialog";
import { addToCart } from "@/features/orders/actions";
import { loadWalkPage, toggleVideoFavorite } from "@/features/walk/actions";
import type { WalkItem } from "@/features/walk/queries";
import { refreshBadges } from "@/hooks/use-badges";
import { Link, useRouter } from "@/i18n/navigation";
import { localizedName } from "@/lib/utils/format";
import { formatPrice } from "@/lib/utils/price";
import { productImageUrl, publicVideoUrl } from "@/lib/utils/storage";

// Seule la vidéo visible et ses deux voisines reçoivent une source : le reste n'est jamais chargé.
const LOADED_RADIUS = 1;
// La couleur de la scène change avec la vidéo.
const TONES = ["yellow", "sky", "pink", "lime", "orange"] as const;

function reducedMotion() {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function canAutoplay() {
  if (typeof window === "undefined") return false;

  const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
  return !reducedMotion() && !connection?.saveData;
}

function WalkSlide({
  item,
  active,
  upcoming,
  loaded,
  signedIn,
  isFavorite,
  muted,
  onToggleMute,
  onVisible,
}: {
  item: WalkItem;
  active: boolean;
  // La vidéo suivante se charge déjà en entier : elle démarre sans attente au défilement.
  upcoming: boolean;
  loaded: boolean;
  signedIn: boolean;
  isFavorite: boolean;
  muted: boolean;
  onToggleMute: () => void;
  onVisible: () => void;
}) {
  const t = useTranslations("walk");
  const errors = useTranslations("errors");
  const router = useRouter();
  const slide = useRef<HTMLElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const [favorite, setFavorite] = useState(isFavorite);
  const [count, setCount] = useState(item.favoriteCount);
  const [paused, setPaused] = useState(true);
  const [burst, setBurst] = useState(0);

  useEffect(() => {
    const element = slide.current;
    if (!element) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) onVisible();
      },
      { threshold: 0.7 },
    );

    observer.observe(element);
    return () => observer.disconnect();
  }, [onVisible]);

  useEffect(() => {
    const element = video.current;
    if (!element) return;

    if (active && canAutoplay()) {
      element.play().catch(() => setPaused(true));
    } else {
      element.pause();
    }
  }, [active, loaded]);

  function togglePlay() {
    const element = video.current;
    if (!element) return;

    if (element.paused) element.play().catch(() => undefined);
    else element.pause();
  }

  async function favoriteVideo() {
    if (!signedIn) {
      router.push({ pathname: "/connexion", query: { next: `/walk?v=${item.id}` } });
      return;
    }

    const result = await toggleVideoFavorite(item.id);

    if (result.ok) {
      setFavorite(result.data.favorite);
      setCount((value) => value + (result.data.favorite ? 1 : -1));
    } else {
      toast.error(errors.has(result.error) ? errors(result.error) : errors("unexpected"));
    }
  }

  // Deux touches sur la vidéo : un cœur s'élève, la vidéo rejoint les favoris (jamais l'inverse).
  function likeFromVideo() {
    if (!signedIn) return;
    setBurst((value) => value + 1);
    if (!favorite) void favoriteVideo();
  }

  function share() {
    const url = `${window.location.origin}${window.location.pathname}?v=${item.id}`;

    if (navigator.share) {
      navigator.share({ title: item.shop.name, url }).catch(() => undefined);
    } else {
      navigator.clipboard.writeText(url).then(() => toast.success(t("linkCopied")));
    }
  }

  return (
    <section ref={slide} aria-label={item.shop.name} data-active={active} className="walk-slide">
      <div className="walk-slide__frame">
        <video
          ref={video}
          src={loaded ? publicVideoUrl(item.videoPath) : undefined}
          poster={publicVideoUrl(item.thumbnailPath)}
          preload={active || upcoming ? "auto" : "metadata"}
          loop
          muted={muted}
          playsInline
          aria-label={item.description ?? item.shop.name}
          onPlay={() => setPaused(false)}
          onPause={() => setPaused(true)}
          onClick={togglePlay}
          onDoubleClick={likeFromVideo}
          className="walk-slide__video"
        />

        {burst ? <Heart key={burst} className="walk-slide__burst" aria-hidden="true" /> : null}

        {paused ? (
          <button type="button" aria-label={t("play")} onClick={togglePlay} className="walk-slide__play">
            <Play className="size-8" />
          </button>
        ) : null}

        <div className="fx-walk__controls">
          <button type="button" aria-pressed={favorite} onClick={favoriteVideo} className="fx-chip">
            {t(favorite ? "liked" : "like")}
            <span aria-hidden="true">{count}</span>
            <span className="sr-only">{favorite ? t("unfavorite") : t("favorite")}</span>
          </button>
          <button type="button" onClick={togglePlay} className="fx-chip">
            {t(paused ? "playShort" : "pauseShort")}
          </button>
          <button type="button" aria-label={t("share")} onClick={share} className="fx-chip">
            {t("shareShort")}
          </button>
          <button type="button" aria-pressed={!muted} onClick={onToggleMute} className="fx-chip">
            {t("sound")}
          </button>
          {signedIn ? <ReportDialog targetType="video" targetId={item.id} variant="chip" /> : null}
        </div>
      </div>
    </section>
  );
}

// Sous la vidéo, ou à côté sur grand écran : la boutique, ses pièces, puis la suite.
function WalkAside({
  item,
  upNext,
  canPrevious,
  canNext,
  onGo,
  onPrevious,
  onNext,
}: {
  item: WalkItem;
  upNext: { item: WalkItem; index: number }[];
  canPrevious: boolean;
  canNext: boolean;
  onGo: (index: number) => void;
  onPrevious: () => void;
  onNext: () => void;
}) {
  const t = useTranslations("walk");
  const locale = useLocale();
  const router = useRouter();
  const [pending, setPending] = useState<string | null>(null);
  const [added, setAdded] = useState<string[]>([]);

  async function add(productId: string) {
    setPending(productId);
    const result = await addToCart(productId);
    setPending(null);

    if (result.ok) {
      setAdded((list) => [...list, productId]);
      refreshBadges();
      toast.success(t("added"));
    } else if (result.error === "sessionExpired") {
      toast(t("signInToAdd"), {
        action: { label: t("signIn"), onClick: () => router.push({ pathname: "/connexion", query: { next: `/walk?v=${item.id}` } }) },
      });
    } else {
      toast.error(t("addFailed"));
    }
  }

  return (
    <aside className="fx-walk__aside" aria-label={item.shop.name}>
      <div className="grid gap-3">
        <div className="flex items-center gap-3">
          <ShopMark name={item.shop.name} logoPath={item.shop.logoPath} size="md" />
          <div className="min-w-0 flex-1">
            <Link href={`/boutique/${item.shop.slug}`} className="block truncate text-[17px] font-bold" dir="auto">{item.shop.name}</Link>
            <p className="line-clamp-2" dir="auto">
              {item.description ?? (item.shop.city ? localizedName(item.shop.city, locale) : null)}
            </p>
          </div>
          <Link href={`/boutique/${item.shop.slug}`} className="fx-link">{t("seeShop")}</Link>
        </div>
        <div className="flex flex-wrap gap-2.5">
          {item.products.length ? (
            <Link
              href={{ pathname: "/tenues/nouvelle", query: { pieces: item.products.map((product) => product.id).join(",") } }}
              className="fx-btn fx-btn--big min-w-0 flex-1 max-[400px]:basis-full"
            >
              {t("tryOutfit")}
            </Link>
          ) : null}
          <button type="button" className="fx-btn fx-btn--big fx-btn--line" aria-label={t("previous")} onClick={onPrevious} disabled={!canPrevious}>
            <ArrowUp className="size-5" aria-hidden="true" />
          </button>
          <button type="button" className="fx-btn fx-btn--big fx-btn--line" onClick={onNext} disabled={!canNext}>
            {t("nextShort")}
          </button>
        </div>
      </div>

      <section>
        <h2 className="fx-title fx-title--small">{t("inVideo")}</h2>
        {item.products.length ? (
          <ul className="fx-rows">
            {item.products.map((product) => (
              <li key={product.id}>
                <Link href={`/produit/${product.id}`} className="flex min-w-0 flex-1 items-center gap-3.5">
                  <span className="fx-thumb fx-thumb--big">
                    {product.imagePath ? <CutPhoto src={productImageUrl(product.imagePath)} alt="" sizes="10rem" /> : null}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[17px] font-bold" dir="auto">{product.title}</span>
                    <span className="block tabular-nums">{formatPrice(product.priceMillimes, locale)}</span>
                    <FitLine size={product.size} family={product.family} gender={product.gender} detail={null} />
                  </span>
                </Link>
                <button
                  type="button"
                  className="fx-chip"
                  aria-label={`${t("addToCart")} : ${product.title}`}
                  onClick={() => void add(product.id)}
                  disabled={pending === product.id || added.includes(product.id)}
                >
                  {added.includes(product.id) ? t("inCart") : t("addToCart")}
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-2">{t("noPieces")}</p>
        )}
      </section>

      {upNext.length ? (
        <section>
          <h2 className="fx-title fx-title--small">{t("upNext")}</h2>
          <ul className="grid gap-3">
            {upNext.map(({ item: next, index }) => (
              <li key={next.id}>
                <button type="button" className="flex w-full items-center gap-3.5 text-start" onClick={() => onGo(index)}>
                  <span className="fx-thumb">
                    <Image src={publicVideoUrl(next.thumbnailPath)} alt="" fill sizes="4rem" className="object-cover" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[17px] font-bold" dir="auto">{next.shop.name}</span>
                    {next.description ? <span className="block truncate" dir="auto">{next.description}</span> : null}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </aside>
  );
}

export function WalkFeed({
  initialItems,
  initialCursor,
  signedIn,
  favoriteIds,
}: {
  initialItems: WalkItem[];
  initialCursor: string | null;
  signedIn: boolean;
  favoriteIds: string[];
}) {
  const t = useTranslations("walk");
  const [items, setItems] = useState(initialItems);
  const [cursor, setCursor] = useState(initialCursor);
  const [activeIndex, setActiveIndex] = useState(0);
  const [muted, setMuted] = useState(true);
  const loading = useRef(false);
  const feed = useRef<HTMLDivElement>(null);

  const loadMore = useCallback(async () => {
    if (!cursor || loading.current) return;

    loading.current = true;
    const result = await loadWalkPage(cursor);
    loading.current = false;

    if (result.ok) {
      setItems((current) => [
        ...current,
        ...result.data.items.filter((item) => !current.some((known) => known.id === item.id)),
      ]);
      setCursor(result.data.nextCursor);
    }
  }, [cursor]);

  function activate(index: number) {
    setActiveIndex(index);
    if (index >= items.length - 2) void loadMore();
  }

  function goTo(index: number) {
    const slide = feed.current?.children[index] as HTMLElement | undefined;
    if (!slide || !feed.current) return;
    // Le fil seul défile : la page garde sa place, puis remonte si la vidéo n'est plus à l'écran.
    const behavior = reducedMotion() ? "auto" : "smooth";
    feed.current.scrollTo({ top: slide.offsetTop, behavior });
    if (feed.current.getBoundingClientRect().top < 0) window.scrollTo({ top: 0, behavior });
  }

  const current = items[activeIndex] ?? items[0];
  const upNext = items.slice(activeIndex + 1, activeIndex + 4).map((item, offset) => ({ item, index: activeIndex + 1 + offset }));

  return (
    <div className="fx-walk">
      <h1 className="sr-only">{t("title")}</h1>
      <div className="fx-walk__stage" data-tone={TONES[activeIndex % TONES.length]}>
        <div className="fx-walk__progress" role="img" aria-label={t("progress", { current: activeIndex + 1, total: items.length })}>
          {items.map((item, index) => (
            <span key={item.id} data-state={index <= activeIndex ? "done" : undefined} />
          ))}
        </div>
        <p className="sr-only">{t("hint")}</p>
        <div ref={feed} className="walk-feed" data-testid="walk-feed" tabIndex={0} role="region" aria-label={t("feedLabel")}>
          {items.map((item, index) => (
            <WalkSlide
              key={item.id}
              item={item}
              active={index === activeIndex}
              upcoming={index === activeIndex + 1}
              loaded={Math.abs(index - activeIndex) <= LOADED_RADIUS}
              signedIn={signedIn}
              isFavorite={favoriteIds.includes(item.id)}
              muted={muted}
              onToggleMute={() => setMuted(!muted)}
              onVisible={() => activate(index)}
            />
          ))}
        </div>
      </div>

      <WalkAside
          key={current.id}
          item={current}
          upNext={upNext}
          canPrevious={activeIndex > 0}
          canNext={activeIndex < items.length - 1}
          onGo={goTo}
          onPrevious={() => goTo(activeIndex - 1)}
          onNext={() => goTo(activeIndex + 1)}
        />
    </div>
  );
}
