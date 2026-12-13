import React, { useMemo, useState } from "react";
import { ArrowRight, ChevronLeft, ChevronRight, Gem, Gift, Headphones, Sparkles } from "lucide-react";
import { ProductCard } from "./ProductComponents";
import { getImageUrl, SEASONAL_THEMES } from "../utils/boutique";

function BotanicalCornerSVG({ className = "" }) {
  return (
    <svg
      viewBox="0 0 180 180"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`pointer-events-none select-none ${className}`}
      aria-hidden="true"
    >
      <path
        d="M12 168C32 128 58 98 112 72M24 174C62 146 98 128 156 116"
        stroke="var(--theme-accent, #C9A24D)"
        strokeWidth="1.2"
        strokeOpacity="0.45"
        strokeLinecap="round"
      />
      <path
        d="M42 120C32 104 42 86 58 90C54 106 48 114 42 120ZM72 94C68 78 82 64 96 74C88 88 80 94 72 94ZM112 84C116 68 134 62 142 74C130 84 120 88 112 84ZM92 126C104 114 122 114 128 128C114 134 102 134 92 126Z"
        stroke="var(--theme-accent, #C9A24D)"
        strokeWidth="1"
        strokeOpacity="0.4"
        fill="var(--theme-accent, #C9A24D)"
        fillOpacity="0.08"
      />
    </svg>
  );
}

export default function HomeView({
  products = [],
  promoSettings,
  setView,
  setCategoryFilter,
  openProduct,
  onQuickView,
  onAddToCart,
  wishlistIds = [],
  onToggleWishlist,
  seasonalTheme = "boutique",
}) {
  const [bestsellerOffset, setBestsellerOffset] = useState(0);
  const activeTheme = SEASONAL_THEMES[seasonalTheme] || SEASONAL_THEMES.boutique;
  const heroImg = promoSettings?.heroImageUrl ? getImageUrl(promoSettings.heroImageUrl) : "/images/hero-boutique.jpg";

  const availableProducts = useMemo(() => {
    const inStock = (products || []).filter((p) => p.status !== "Out of Stock" && p.status !== "Unavailable" && Number(p.stock) > 0);
    return inStock.length > 0 ? inStock : products || [];
  }, [products]);

  const bestsellers = useMemo(() => {
    const tagged = availableProducts.filter((p) => p.tag === "Bestseller");
    const rest = availableProducts.filter((p) => p.tag !== "Bestseller");
    return [...tagged, ...rest].slice(0, 12);
  }, [availableProducts]);

  const visibleBestsellers = useMemo(() => {
    if (bestsellers.length <= 4) return bestsellers;
    const out = [];
    for (let i = 0; i < 4; i++) {
      out.push(bestsellers[(bestsellerOffset + i) % bestsellers.length]);
    }
    return out;
  }, [bestsellers, bestsellerOffset]);

  const slidePrev = () => {
    if (bestsellers.length <= 4) return;
    setBestsellerOffset((prev) => (prev - 1 + bestsellers.length) % bestsellers.length);
  };

  const slideNext = () => {
    if (bestsellers.length <= 4) return;
    setBestsellerOffset((prev) => (prev + 1) % bestsellers.length);
  };

  const isWish = (prod) => wishlistIds.includes(String(prod.id || prod._id));

  const featureHighlights = [
    {
      title: "Trendy Collections",
      icon: (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M9 3h6l-1 4 4 12H6l4-12-1-4zm2 5-2.3 9h6.6L13 8h-2z" />
        </svg>
      ),
    },
    {
      title: "Premium Quality",
      icon: <Gem size={24} strokeWidth={1.8} />,
    },
    {
      title: "Perfect for Every Occasion",
      icon: <Gift size={24} strokeWidth={1.8} />,
    },
    {
      title: "Dedicated Support",
      icon: <Headphones size={24} strokeWidth={1.8} />,
    },
  ];

  const categories = [
    {
      title: "Kurtis",
      catKey: "Kurtis",
      image: "/images/cat-kurtis.jpg",
      gradient: "from-[#7C2946] via-[#8F3756] to-[#B66E85]",
    },
    {
      title: "Sarees",
      catKey: "Sarees",
      image: "/images/cat-sarees.jpg",
      gradient: "from-[#6F6855] via-[#8A826B] to-[#ABA187]",
    },
    {
      title: "Western Wear",
      catKey: "Western Wear",
      image: "/images/cat-western.jpg",
      gradient: "from-[#9D5668] via-[#B4707F] to-[#D19AA5]",
    },
  ];

  return (
    <div style={{ backgroundColor: "var(--theme-page-bg, #FFFBF7)" }} className="min-h-screen transition-colors duration-300">
      {/* 1. HERO SECTION (Editorial Left Copy + Warm Realistic Right Portrait) */}
      <section
        style={{
          background: "linear-gradient(125deg, var(--theme-hero-from, #FFFBF7) 0%, var(--theme-hero-via, #FDF0EC) 52%, var(--theme-hero-to, #F4E1DF) 100%)",
          borderColor: "var(--theme-border, #EAD7DD)",
        }}
        className="relative overflow-hidden border-b transition-colors duration-300"
      >
        <BotanicalCornerSVG className="absolute -bottom-4 -left-4 w-44 h-44 sm:w-56 sm:h-56 opacity-75" />
        <BotanicalCornerSVG className="absolute -top-4 -right-4 w-44 h-44 sm:w-56 sm:h-56 rotate-180 opacity-60" />

        <div className="relative max-w-7xl mx-auto px-5 sm:px-8 py-10 sm:py-12 lg:py-14">
          <div className="grid lg:grid-cols-12 gap-8 items-center">
            {/* Left Copy */}
            <div className="lg:col-span-6 space-y-4 sm:space-y-5 text-center lg:text-left z-10">
              <div className="flex items-center justify-center lg:justify-start gap-3">
                <span
                  style={{ color: "var(--theme-muted, #6B5860)" }}
                  className="text-[11px] sm:text-xs uppercase tracking-[0.26em] font-semibold"
                >
                  {seasonalTheme !== "boutique" ? activeTheme.heroBadge : (promoSettings?.heroTag || "TRADITION • STYLE • GRACE")}
                </span>
                <span style={{ backgroundColor: "var(--theme-accent, #C9A24D)" }} className="hidden sm:block h-[1px] w-20 opacity-65" />
              </div>

              <h1
                style={{ color: "var(--theme-primary-dark, #4F1229)" }}
                className="font-serif text-4xl sm:text-5xl lg:text-[54px] font-bold leading-[1.08] tracking-tight"
              >
                {promoSettings?.heroTitle && promoSettings.heroTitle !== "Style That Feels Like You"
                  ? promoSettings.heroTitle
                  : "Uma's Fashion & Boutique"}
              </h1>

              <p
                style={{ color: "var(--theme-muted, #5C4B51)" }}
                className="text-sm sm:text-lg max-w-lg mx-auto lg:mx-0 font-normal"
              >
                {seasonalTheme !== "boutique" ? activeTheme.heroDesc : (promoSettings?.heroSubtitle || "Where Tradition Meets Modern Fashion")}
              </p>

              <div className="pt-2 flex justify-center lg:justify-start">
                <button
                  onClick={() => {
                    setCategoryFilter(null);
                    setView("shop");
                  }}
                  style={{ backgroundColor: "var(--theme-primary, #6D1D3A)" }}
                  className="text-white text-xs sm:text-sm font-semibold px-7 py-3.5 rounded-full shadow-lg hover:opacity-90 hover:-translate-y-0.5 transition-all inline-flex items-center gap-2"
                >
                  Explore Collections <ArrowRight size={16} />
                </button>
              </div>
            </div>

            {/* Right Editorial Real Model Photo */}
            <div className="lg:col-span-6 relative">
              <div
                style={{ borderColor: "var(--theme-border, #EAD7DD)" }}
                className="relative rounded-3xl overflow-hidden border shadow-2xl aspect-[16/10] sm:aspect-[16/10] lg:aspect-[5/4] bg-[#F5E4DE]"
              >
                <img
                  src={heroImg}
                  alt="Uma's Fashion & Boutique Silk Saree Collection"
                  onError={(e) => {
                    e.currentTarget.src = "/images/hero-boutique.jpg";
                  }}
                  className="w-full h-full object-cover object-top"
                />
                <div
                  style={{ background: "linear-gradient(90deg, var(--theme-hero-via, rgba(253,240,236,0.3)) 0%, transparent 28%)" }}
                  className="absolute inset-0 pointer-events-none"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. FOUR FEATURE HIGHLIGHT CARDS */}
      <section className="max-w-7xl mx-auto px-5 sm:px-8 pt-7 pb-4">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
          {featureHighlights.map((item) => (
            <div
              key={item.title}
              style={{
                backgroundColor: "var(--theme-surface, #FDF2F4)",
                borderColor: "var(--theme-border, #EAD7DD)",
              }}
              className="border rounded-xl px-4 py-4 flex items-center justify-center sm:justify-start gap-3.5 shadow-2xs transition-colors"
            >
              <div style={{ color: "var(--theme-primary, #6D1D3A)" }} className="shrink-0">
                {item.icon}
              </div>
              <span
                style={{ color: "var(--theme-primary-dark, #4F1229)" }}
                className="text-xs sm:text-sm font-semibold leading-snug"
              >
                {item.title}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* 3. SHOP BY CATEGORY (Ornamental Diamond Divider + 3 Split Landscape Cards) */}
      <section className="max-w-7xl mx-auto px-5 sm:px-8 py-8 sm:py-10">
        <div className="flex items-center justify-center gap-3 sm:gap-5 mb-7">
          <div style={{ backgroundColor: "var(--theme-accent, #C9A24D)" }} className="h-[1px] flex-1 max-w-[160px] opacity-50" />
          <Sparkles size={13} style={{ color: "var(--theme-accent, #C9A24D)" }} className="shrink-0" />
          <h2
            style={{ color: "var(--theme-primary-dark, #4F1229)" }}
            className="font-serif text-2xl sm:text-3xl font-bold tracking-tight text-center"
          >
            Shop by Category
          </h2>
          <Sparkles size={13} style={{ color: "var(--theme-accent, #C9A24D)" }} className="shrink-0" />
          <div style={{ backgroundColor: "var(--theme-accent, #C9A24D)" }} className="h-[1px] flex-1 max-w-[160px] opacity-50" />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {categories.map((cat) => (
            <div
              key={cat.title}
              onClick={() => {
                setCategoryFilter(cat.catKey);
                setView("shop");
              }}
              className={`group relative rounded-2xl overflow-hidden bg-gradient-to-r ${cat.gradient} h-48 sm:h-52 flex items-center justify-between cursor-pointer shadow-md hover:shadow-xl transition-all duration-300`}
            >
              <BotanicalCornerSVG className="absolute -bottom-6 -left-6 w-36 h-36 opacity-35" />

              {/* Left Category Name + Shop Now */}
              <div className="relative z-10 pl-6 pr-2 space-y-2 text-white">
                <h3 className="font-serif text-2xl sm:text-[26px] font-bold leading-tight drop-shadow-xs">
                  {cat.title}
                </h3>
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-white/95 group-hover:translate-x-1 transition-transform">
                  Shop Now <ArrowRight size={14} />
                </span>
              </div>

              {/* Right Realistic Model Cutout Image */}
              <div className="relative h-full w-[54%] overflow-hidden shrink-0">
                <img
                  src={cat.image}
                  alt={cat.title}
                  className="w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-y-0 left-0 w-10 bg-gradient-to-r from-black/15 to-transparent pointer-events-none" />
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 4. OUR BESTSELLERS (Centered Heading + 4-Card Carousel with < / > Controls) */}
      <section className="max-w-7xl mx-auto px-5 sm:px-8 py-6 sm:py-8">
        <div className="text-center mb-7">
          <h2
            style={{ color: "var(--theme-primary-dark, #4F1229)" }}
            className="font-serif text-2xl sm:text-3xl font-bold"
          >
            Our Bestsellers
          </h2>
          <p style={{ color: "var(--theme-muted, #6B5860)" }} className="text-xs sm:text-sm mt-1">
            Loved by our customers
          </p>
        </div>

        <div className="relative">
          {bestsellers.length > 4 && (
            <button
              type="button"
              onClick={slidePrev}
              aria-label="Previous Bestsellers"
              style={{ borderColor: "var(--theme-border, #EAD7DD)", color: "var(--theme-primary, #6D1D3A)" }}
              className="hidden xl:flex absolute -left-5 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-white border shadow-md items-center justify-center hover:scale-105 transition-transform"
            >
              <ChevronLeft size={18} />
            </button>
          )}

          {visibleBestsellers.length === 0 ? (
            <div className="bg-white rounded-2xl p-10 text-center text-[#6B5860] border border-[#EAD7DD]">
              No products available currently.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {visibleBestsellers.map((p) => (
                <ProductCard
                  key={p.id}
                  product={p}
                  onOpen={openProduct}
                  onQuickView={onQuickView}
                  onAddToCart={onAddToCart}
                  isWishlisted={isWish(p)}
                  onToggleWishlist={onToggleWishlist}
                />
              ))}
            </div>
          )}

          {bestsellers.length > 4 && (
            <button
              type="button"
              onClick={slideNext}
              aria-label="Next Bestsellers"
              style={{ borderColor: "var(--theme-border, #EAD7DD)", color: "var(--theme-primary, #6D1D3A)" }}
              className="hidden xl:flex absolute -right-5 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-white border shadow-md items-center justify-center hover:scale-105 transition-transform"
            >
              <ChevronRight size={18} />
            </button>
          )}

          {/* Mobile / Tablet Carousel Pagination Controls */}
          {bestsellers.length > 4 && (
            <div className="flex xl:hidden items-center justify-center gap-3 mt-5">
              <button
                type="button"
                onClick={slidePrev}
                style={{ borderColor: "var(--theme-border)", color: "var(--theme-primary)" }}
                className="w-9 h-9 rounded-full bg-white border flex items-center justify-center shadow-2xs"
                aria-label="Previous"
              >
                <ChevronLeft size={16} />
              </button>
              <button
                type="button"
                onClick={slideNext}
                style={{ borderColor: "var(--theme-border)", color: "var(--theme-primary)" }}
                className="w-9 h-9 rounded-full bg-white border flex items-center justify-center shadow-2xs"
                aria-label="Next"
              >
                <ChevronRight size={16} />
              </button>
            </div>
          )}
        </div>
      </section>

      {/* 5. CELEBRATE YOUR STYLE LOWER PROMO STRIP */}
      <section className="max-w-7xl mx-auto px-5 sm:px-8 pt-4 pb-12">
        <div
          style={{
            background: "linear-gradient(95deg, var(--theme-surface, #FDF2F4) 0%, var(--theme-surface-alt, #F7E6EA) 65%, #F2D8DC 100%)",
            borderColor: "var(--theme-border, #EAD7DD)",
          }}
          className="relative rounded-2xl border overflow-hidden shadow-sm flex flex-col md:flex-row items-center justify-between gap-6 px-6 sm:px-10 py-6 sm:py-5"
        >
          <div className="text-center md:text-left space-y-1 z-10">
            <h3
              style={{ color: "var(--theme-primary-dark, #4F1229)" }}
              className="font-serif italic text-2xl sm:text-3xl font-bold"
            >
              Celebrate Your Style
            </h3>
            <p style={{ color: "var(--theme-muted, #5C4B51)" }} className="text-xs sm:text-sm">
              Shop the latest trends at Uma's Fashion &amp; Boutique
            </p>
          </div>

          <div className="flex items-center gap-6 z-10">
            <button
              type="button"
              onClick={() => {
                setCategoryFilter(null);
                setView("shop");
              }}
              style={{ backgroundColor: "var(--theme-primary, #6D1D3A)" }}
              className="text-white text-xs sm:text-sm font-semibold px-6 py-3 rounded-full shadow-md hover:opacity-90 transition-opacity inline-flex items-center gap-2 whitespace-nowrap"
            >
              Shop Now <ArrowRight size={15} />
            </button>
            <div className="hidden sm:block w-44 h-24 rounded-xl overflow-hidden border border-white/70 shadow-sm shrink-0">
              <img
                src="/images/celebrate-sarees.jpg"
                alt="Handloom Kanchipuram Silk Sarees"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
