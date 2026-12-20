import React, { useState } from "react";
import {
  ShoppingBag, Search, User, X, Heart, Menu, Check, LogOut, LayoutDashboard,
  Home, LayoutGrid, Truck, ShieldCheck, RotateCcw, ArrowRight
} from "lucide-react";
import { API_BASE, CATEGORY_EMOJI, DEFAULT_CATEGORIES, SEASONAL_THEMES } from "../utils/boutique";

export function Toast({ message }) {
  if (!message) return null;
  return (
    <div
      style={{
        backgroundColor: "var(--theme-primary-dark, #4F1229)",
        borderColor: "var(--theme-accent, #C9A24D)",
      }}
      className="fixed top-20 md:top-auto md:bottom-7 left-1/2 -translate-x-1/2 z-[100] text-[#FFFBF7] border px-4 py-2 sm:px-5 sm:py-2.5 rounded-full shadow-xl text-[11px] sm:text-xs tracking-wide flex items-center gap-2 max-w-[92vw]"
    >
      <Check size={14} className="text-[#E7CF93] shrink-0" />
      <span className="truncate">{message}</span>
    </div>
  );
}

export function SwatchStrip({ onPick, categories = DEFAULT_CATEGORIES, activeCategory = null }) {
  const catList = Array.isArray(categories) && categories.length > 0 ? categories : DEFAULT_CATEGORIES;
  return (
    <div className="flex gap-2.5 md:gap-3 overflow-x-auto pb-2 pt-1 px-4 justify-start lg:justify-center scrollbar-hide">
      {catList.map((cat) => {
        const emoji = CATEGORY_EMOJI[cat] || "🛍️";
        const isActive = activeCategory === cat;
        return (
          <button
            key={cat}
            onClick={() => onPick(cat)}
            style={
              isActive
                ? {
                    backgroundColor: "var(--theme-primary, #6D1D3A)",
                    borderColor: "var(--theme-primary, #6D1D3A)",
                  }
                : { borderColor: "var(--theme-border, #EAD7DD)" }
            }
            className={`flex items-center gap-2 px-4 py-2 rounded-full border text-xs font-semibold tracking-wider uppercase transition-all duration-200 shrink-0 shadow-2xs group ${
              isActive
                ? "text-white font-bold shadow-md scale-105"
                : "bg-white hover:bg-[var(--theme-surface)] text-[#23181C] hover:text-[var(--theme-primary)]"
            }`}
          >
            <span className="text-base leading-none transition-transform group-hover:scale-110">{emoji}</span>
            <span className="whitespace-nowrap">{cat}</span>
          </button>
        );
      })}
    </div>
  );
}

export function Nav({
  view,
  setView,
  cartCount,
  wishlistCount = 0,
  currentUser,
  onOpenAuth,
  onLogout,
  seasonalTheme,
  promoSettings,
  search = "",
  setSearch,
  categoryFilter,
  setCategoryFilter,
  onSubmitSearch,
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);

  const activeTheme = SEASONAL_THEMES[seasonalTheme] || SEASONAL_THEMES.boutique;

  const handleNavClick = (target, category = null) => {
    if (category !== undefined && setCategoryFilter) {
      setCategoryFilter(category);
    }
    setView(target);
    setMenuOpen(false);
    setAccountOpen(false);
  };

  const handleSearchFormSubmit = (e) => {
    e.preventDefault();
    if (onSubmitSearch) {
      onSubmitSearch(search);
    } else {
      setView("search");
    }
    setSearchOpen(false);
    setMenuOpen(false);
  };

  const isNavActive = (target, cat = null) => {
    if (cat) return view === "shop" && categoryFilter === cat;
    if (target === "shop") return view === "shop" && !categoryFilter;
    return view === target;
  };

  const navButton = (label, target, cat = null) => {
    const active = isNavActive(target, cat);
    return (
      <button
        key={label}
        onClick={() => handleNavClick(target, cat)}
        style={{
          color: active ? "var(--theme-primary, #6D1D3A)" : "#3D2B31",
          borderColor: active ? "var(--theme-primary, #6D1D3A)" : "transparent",
        }}
        className={`text-[13px] tracking-wide whitespace-nowrap transition-colors pb-0.5 border-b-2 ${
          active ? "font-bold" : "font-medium hover:opacity-80"
        }`}
      >
        {label}
      </button>
    );
  };

  return (
    <header className="sticky top-0 z-40 shadow-2xs">
      {/* Top Announcement Bar (Theme-Reactive Contrast & Free Shipping Info) */}
      <div
        className={`${activeTheme.barClass || "bg-[#56132C] text-[#FFFBF7] border-[#C9A24D]/30"} text-[10px] sm:text-xs py-1.5 sm:py-2 px-3 border-b transition-colors duration-300`}
      >
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-center gap-x-4 gap-y-0.5 text-center font-medium tracking-wide">
          {seasonalTheme && seasonalTheme !== "boutique" ? (
            <span className="inline-flex items-center gap-1.5 font-semibold">{activeTheme.announcement}</span>
          ) : promoSettings?.tickerText ? (
            <span className="inline-flex items-center gap-1.5 font-semibold">{promoSettings.tickerText}</span>
          ) : (
            <>
              <span className="inline-flex items-center gap-1.5">
                <Truck size={12} className="text-[#E7CF93]" /> Free Shipping On All Orders
              </span>
              <span className="hidden sm:inline text-white/30">|</span>
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck size={12} className="text-[#E7CF93]" /> Secure Payments
              </span>
              <span className="hidden sm:inline text-white/30">|</span>
              <span className="inline-flex items-center gap-1.5">
                <RotateCcw size={12} className="text-[#E7CF93]" /> Easy 7-Day Returns
              </span>
            </>
          )}
        </div>
      </div>

      {/* Main White/Ivory Navigation Bar */}
      <div
        style={{ borderColor: "var(--theme-border, #EAD7DD)" }}
        className="bg-white/95 backdrop-blur-md border-b transition-colors duration-300"
      >
        <div className="max-w-7xl mx-auto px-3 sm:px-6 h-14 sm:h-[72px] flex items-center justify-between gap-2 sm:gap-4">
          {/* Left: Boutique Emblem & Script Name */}
          <button
            onClick={() => handleNavClick("home", null)}
            className="flex items-center gap-2 shrink-0 text-left group min-w-0"
          >
            <div
              style={{ borderColor: "var(--theme-accent, #C9A24D)" }}
              className="w-9 h-9 sm:w-11 sm:h-11 rounded-full overflow-hidden border bg-[#FFFBF7] shadow-2xs shrink-0"
            >
              <img src="/logo.png" alt="Uma's Fashion & Boutique" className="w-full h-full object-contain" />
            </div>
            <div className="flex flex-col leading-none">
              <span
                style={{ color: "var(--theme-primary, #6D1D3A)" }}
                className="font-serif italic text-xl sm:text-[26px] font-bold tracking-tight"
              >
                Uma's
              </span>
              <span
                style={{ color: "var(--theme-muted, #6B5860)" }}
                className="text-[8px] sm:text-[10px] tracking-[0.14em] sm:tracking-[0.18em] font-semibold mt-0.5 whitespace-nowrap"
              >
                Fashion &amp; Boutique
              </span>
            </div>
          </button>

          {/* Center: Clean Horizontal Nav Links */}
          <nav className="hidden lg:flex items-center gap-6 xl:gap-7">
            {navButton("Home", "home", null)}
            {navButton("Shop", "shop", null)}
            {navButton("Kurtis", "shop", "Kurtis")}
            {navButton("Sarees", "shop", "Sarees")}
            {navButton("Western Wear", "shop", "Western Wear")}
            {navButton("About", "about")}
            {navButton("Contact", "contact")}
            {currentUser?.isAdmin && navButton("Admin", "admin")}
          </nav>

          {/* Right: Minimal Action Symbols (Search, Wishlist, Bag, Account/Login) */}
          <div className="flex items-center gap-0.5 sm:gap-2 shrink-0">
            <button
              onClick={() => setSearchOpen((v) => !v)}
              style={{ color: "var(--theme-primary, #6D1D3A)" }}
              className="p-1.5 sm:p-2 rounded-full hover:bg-[var(--theme-surface)] transition-colors"
              aria-label="Search Products"
              title="Search"
            >
              <Search size={18} />
            </button>

            <button
              onClick={() => handleNavClick("wishlist")}
              style={{ color: "var(--theme-primary, #6D1D3A)" }}
              className="relative p-1.5 sm:p-2 rounded-full hover:bg-[var(--theme-surface)] transition-colors"
              aria-label="Wishlist"
              title="Wishlist"
            >
              <Heart size={18} className={wishlistCount > 0 ? "fill-current opacity-85" : ""} />
              {wishlistCount > 0 && (
                <span
                  style={{ backgroundColor: "var(--theme-primary, #6D1D3A)" }}
                  className="absolute -top-0.5 -right-0.5 text-white text-[9px] font-bold rounded-full min-w-[15px] h-[15px] px-1 flex items-center justify-center"
                >
                  {wishlistCount}
                </span>
              )}
            </button>

            <button
              onClick={() => handleNavClick("cart")}
              style={{ color: "var(--theme-primary, #6D1D3A)" }}
              className="relative p-1.5 sm:p-2 rounded-full hover:bg-[var(--theme-surface)] transition-colors"
              aria-label="Shopping Cart"
              title="Shopping Bag"
            >
              <ShoppingBag size={18} />
              <span
                style={{ backgroundColor: "var(--theme-primary, #6D1D3A)" }}
                className="absolute -top-0.5 -right-0.5 text-white text-[9px] font-bold rounded-full min-w-[15px] h-[15px] px-1 flex items-center justify-center"
              >
                {cartCount}
              </span>
            </button>

            <div className="relative">
              {currentUser ? (
                <button
                  onClick={() => setAccountOpen((v) => !v)}
                  style={{
                    color: "var(--theme-primary, #6D1D3A)",
                    borderColor: "var(--theme-border, #EAD7DD)",
                    backgroundColor: "var(--theme-surface, #FDF2F4)",
                  }}
                  className="flex items-center gap-1.5 p-1.5 sm:px-2.5 sm:py-1.5 rounded-full border text-xs font-semibold transition-all"
                  aria-label="Account Menu"
                >
                  <User size={15} />
                  <span className="hidden sm:inline max-w-[80px] truncate">{currentUser.name?.split(" ")[0]}</span>
                </button>
              ) : (
                <button
                  onClick={onOpenAuth}
                  style={{ backgroundColor: "var(--theme-primary, #6D1D3A)" }}
                  className="hidden sm:inline-flex items-center gap-1.5 text-white text-[11px] font-bold uppercase tracking-wider px-4 py-2 rounded-full shadow-2xs hover:opacity-90 transition-opacity"
                >
                  <User size={13} /> Login
                </button>
              )}

              {accountOpen && currentUser && (
                <div
                  style={{ borderColor: "var(--theme-border, #EAD7DD)" }}
                  className="absolute right-0 mt-2 w-56 bg-white border rounded-2xl shadow-2xl py-2 text-sm z-50"
                >
                  <div
                    style={{ backgroundColor: "var(--theme-surface, #FDF2F4)", borderColor: "var(--theme-border, #EAD7DD)" }}
                    className="px-4 py-2.5 border-b"
                  >
                    <div className="text-[10px] uppercase tracking-wider text-[#6B5860] font-bold">Signed in as</div>
                    <div style={{ color: "var(--theme-primary, #6D1D3A)" }} className="font-serif font-bold text-base truncate">
                      {currentUser.name}
                    </div>
                  </div>
                  <button
                    onClick={() => handleNavClick("account")}
                    className="w-full text-left px-4 py-2.5 text-[#23181C] hover:bg-[#FDF2F4] flex items-center gap-2.5 text-xs font-semibold"
                  >
                    <User size={14} style={{ color: "var(--theme-primary)" }} /> My Account &amp; Orders
                  </button>
                  <button
                    onClick={() => handleNavClick("wishlist")}
                    className="w-full text-left px-4 py-2.5 text-[#23181C] hover:bg-[#FDF2F4] flex items-center gap-2.5 text-xs font-semibold"
                  >
                    <Heart size={14} style={{ color: "var(--theme-primary)" }} /> Wishlist ({wishlistCount})
                  </button>
                  <button
                    onClick={() => handleNavClick("tracking")}
                    className="w-full text-left px-4 py-2.5 text-[#23181C] hover:bg-[#FDF2F4] flex items-center gap-2.5 text-xs font-semibold"
                  >
                    <Truck size={14} style={{ color: "var(--theme-primary)" }} /> Track Order
                  </button>
                  {currentUser.isAdmin && (
                    <button
                      onClick={() => handleNavClick("admin")}
                      style={{ color: "var(--theme-primary)" }}
                      className="w-full text-left px-4 py-2.5 bg-[#FDF2F4]/60 hover:bg-[#FDF2F4] flex items-center gap-2.5 text-xs font-bold border-t border-[#EAD7DD]"
                    >
                      <LayoutDashboard size={14} /> Admin Control Center
                    </button>
                  )}
                  <div className="border-t border-[#EAD7DD] mt-1 pt-1">
                    <button
                      onClick={() => {
                        setAccountOpen(false);
                        onLogout();
                      }}
                      className="w-full text-left px-4 py-2 text-rose-700 hover:bg-rose-50 flex items-center gap-2.5 text-xs font-semibold"
                    >
                      <LogOut size={14} /> Sign Out
                    </button>
                  </div>
                </div>
              )}
            </div>

            <button
              onClick={() => setMenuOpen((v) => !v)}
              style={{ color: "var(--theme-primary, #6D1D3A)" }}
              className="lg:hidden p-2 rounded-lg hover:bg-[var(--theme-surface)] transition-colors"
              aria-label="Toggle Menu"
            >
              {menuOpen ? <X size={21} /> : <Menu size={21} />}
            </button>
          </div>
        </div>

        {/* Collapsible Clean Search Drawer */}
        {searchOpen && (
          <div
            style={{ backgroundColor: "var(--theme-page-bg, #FFFBF7)", borderColor: "var(--theme-border, #EAD7DD)" }}
            className="border-t px-4 py-3"
          >
            <form onSubmit={handleSearchFormSubmit} className="max-w-2xl mx-auto relative flex items-center gap-2">
              <div className="relative flex-1">
                <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#6B5860] pointer-events-none" />
                <input
                  autoFocus
                  type="text"
                  value={search}
                  onChange={(e) => setSearch && setSearch(e.target.value)}
                  placeholder="Search Kurtis, Kanjivaram Sarees, Western Wear..."
                  style={{ borderColor: "var(--theme-border, #EAD7DD)" }}
                  className="w-full bg-white border text-[#23181C] text-xs sm:text-sm rounded-full pl-9 pr-4 py-2.5 focus:outline-none focus:border-[var(--theme-primary)]"
                />
              </div>
              <button
                type="submit"
                style={{ backgroundColor: "var(--theme-primary, #6D1D3A)" }}
                className="text-white text-xs font-bold uppercase tracking-wider px-5 py-2.5 rounded-full shrink-0"
              >
                Search
              </button>
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                className="p-2 text-[#6B5860] hover:text-[#23181C]"
                aria-label="Close Search"
              >
                <X size={16} />
              </button>
            </form>
          </div>
        )}
      </div>

      {/* Mobile / Tablet Navigation Drawer */}
      {menuOpen && (
        <div
          style={{ backgroundColor: "var(--theme-page-bg, #FFFBF7)", borderColor: "var(--theme-border, #EAD7DD)" }}
          className="lg:hidden border-b px-4 py-4 space-y-2.5 shadow-xl"
        >
          <div className="grid grid-cols-2 gap-2 text-xs uppercase tracking-wider font-semibold">
            {[
              ["Home", "home", null],
              ["Shop All", "shop", null],
              ["Kurtis", "shop", "Kurtis"],
              ["Sarees", "shop", "Sarees"],
              ["Western Wear", "shop", "Western Wear"],
              ["Track Order", "tracking", null],
              ["About", "about", null],
              ["Contact", "contact", null],
            ].map(([lbl, target, cat]) => (
              <button
                key={lbl}
                onClick={() => handleNavClick(target, cat)}
                style={
                  isNavActive(target, cat)
                    ? { backgroundColor: "var(--theme-primary)", color: "#fff", borderColor: "var(--theme-primary)" }
                    : { borderColor: "var(--theme-border)", color: "#3D2B31" }
                }
                className="py-2.5 px-3 rounded-xl text-left border bg-white"
              >
                {lbl}
              </button>
            ))}
          </div>
          {!currentUser && (
            <button
              onClick={() => {
                setMenuOpen(false);
                onOpenAuth();
              }}
              style={{ backgroundColor: "var(--theme-primary, #6D1D3A)" }}
              className="w-full py-2.5 rounded-full text-white text-xs font-bold uppercase tracking-wider"
            >
              Login / Sign Up
            </button>
          )}
          {currentUser?.isAdmin && (
            <button
              onClick={() => handleNavClick("admin")}
              style={{ backgroundColor: "var(--theme-accent, #C9A24D)" }}
              className="w-full py-2.5 rounded-full text-[#23181C] text-xs font-bold uppercase tracking-wider"
            >
              Admin Dashboard
            </button>
          )}
        </div>
      )}
    </header>
  );
}

/* Mobile Bottom Nav: Crisp icon symbols ONLY (no stacked text words under icons) */
export function MobileBottomNav({ view, setView, cartCount, wishlistCount, setCategoryFilter }) {
  const items = [
    { key: "home", label: "Home", icon: Home, onClick: () => { setCategoryFilter?.(null); setView("home"); } },
    { key: "shop", label: "Categories & Shop", icon: LayoutGrid, onClick: () => { setCategoryFilter?.(null); setView("shop"); } },
    { key: "search", label: "Search", icon: Search, onClick: () => setView("search") },
    { key: "wishlist", label: "Wishlist", icon: Heart, badge: wishlistCount, onClick: () => setView("wishlist") },
    { key: "cart", label: "Shopping Bag", icon: ShoppingBag, badge: cartCount, onClick: () => setView("cart") },
    { key: "account", label: "Account", icon: User, onClick: () => setView("account") },
  ];

  return (
    <nav
      aria-label="Mobile Bottom Navigation"
      style={{
        backgroundColor: "var(--theme-page-bg, #FFFBF7)",
        borderColor: "var(--theme-border, #EAD7DD)",
      }}
      className="md:hidden fixed bottom-0 inset-x-0 z-40 backdrop-blur-md border-t shadow-[0_-4px_20px_rgba(0,0,0,0.08)] px-2 py-2"
    >
      <div className="grid grid-cols-6 gap-1">
        {items.map((item) => {
          const Icon = item.icon;
          const active = view === item.key;
          return (
            <button
              key={item.key}
              onClick={item.onClick}
              aria-label={item.label}
              title={item.label}
              style={
                active
                  ? { color: "var(--theme-primary, #6D1D3A)", backgroundColor: "var(--theme-surface, #FDF2F4)" }
                  : { color: "var(--theme-muted, #6B5860)" }
              }
              className="relative flex items-center justify-center py-2 rounded-xl transition-colors"
            >
              <div className="relative">
                <Icon size={20} strokeWidth={active ? 2.4 : 1.9} className={active && item.key === "wishlist" ? "fill-current" : ""} />
                {item.badge > 0 && (
                  <span
                    style={{ backgroundColor: "var(--theme-primary, #6D1D3A)" }}
                    className="absolute -top-1.5 -right-2 text-white text-[9px] font-bold rounded-full min-w-[15px] h-[15px] px-1 flex items-center justify-center"
                  >
                    {item.badge}
                  </span>
                )}
              </div>
            </button>
          );
        })}
      </div>
    </nav>
  );
}

export function Footer({ setView, setCategoryFilter, showToast }) {
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [subscribedMsg, setSubscribedMsg] = useState("");

  const go = (target, cat = null) => {
    if (cat !== undefined && setCategoryFilter) setCategoryFilter(cat);
    if (setView) setView(target);
  };

  const handleNewsletterSubmit = async (e) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubmitting(true);
    try {
      const res = await fetch(`${API_BASE}/inquiries/newsletter`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (res.ok) {
        setSubscribedMsg(data.message || "Subscribed successfully!");
        setEmail("");
        showToast?.(data.message || "Thank you for subscribing!");
      } else {
        showToast?.(data.error || "Please enter a valid email address.");
      }
    } catch {
      showToast?.("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <footer
      style={{
        backgroundColor: "var(--theme-footer-bg, #451023)",
        borderColor: "var(--theme-accent, #C9A24D)",
      }}
      className="relative text-[#F5ECEF] border-t pt-12 pb-20 md:pb-8 px-5 sm:px-8 text-sm transition-colors duration-300"
    >
      <div className="max-w-7xl mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-8 items-start">
        {/* Column 1: Brand Identity */}
        <div className="lg:col-span-4 space-y-3">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-full overflow-hidden border border-[#E7CF93]/60 shadow-md shrink-0 bg-[#FFFBF7]">
              <img src="/logo.png" alt="Uma's Fashion & Boutique" className="w-full h-full object-contain" />
            </div>
            <div>
              <div className="font-serif italic text-2xl text-[#E7CF93] leading-none font-bold">Uma's</div>
              <div className="text-[11px] tracking-[0.2em] uppercase text-[#EAD7DD] mt-1">Fashion &amp; Boutique</div>
            </div>
          </div>
          <p className="text-xs text-[#E4CFD7] leading-relaxed max-w-xs">
            Curated Kanjivaram silk sarees, artisanal kurtis, bridal lehengas, and contemporary women's fashion crafted for every celebration.
          </p>
        </div>

        {/* Column 2: Quick Links */}
        <div className="lg:col-span-2 space-y-2.5">
          <div className="text-xs uppercase tracking-[0.16em] text-[#E7CF93] font-bold">Quick Links</div>
          <div className="flex flex-col gap-1.5 text-xs text-[#EAD7DD]">
            <button onClick={() => go("home", null)} className="text-left hover:text-[#E7CF93] transition-colors">Home</button>
            <button onClick={() => go("shop", null)} className="text-left hover:text-[#E7CF93] transition-colors">Shop</button>
            <button onClick={() => go("about")} className="text-left hover:text-[#E7CF93] transition-colors">About</button>
            <button onClick={() => go("contact")} className="text-left hover:text-[#E7CF93] transition-colors">Contact</button>
            <button onClick={() => go("tracking")} className="text-left hover:text-[#E7CF93] transition-colors">Track Order</button>
            <button onClick={() => go("account")} className="text-left hover:text-[#E7CF93] transition-colors">My Account</button>
          </div>
        </div>

        {/* Column 3: Follow Us (Icon Symbols Only — Pinterest Removed) */}
        <div className="lg:col-span-2 space-y-3">
          <div className="text-xs uppercase tracking-[0.16em] text-[#E7CF93] font-bold">Follow Us</div>
          <div className="flex items-center gap-3">
            {/* Instagram SVG */}
            <a
              href="https://instagram.com"
              target="_blank"
              rel="noreferrer"
              aria-label="Instagram"
              title="Instagram"
              className="w-9 h-9 rounded-full bg-white/10 hover:bg-[#E7CF93] text-white hover:text-[#23181C] flex items-center justify-center transition-colors"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
                <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
              </svg>
            </a>
            {/* Facebook SVG */}
            <a
              href="https://facebook.com"
              target="_blank"
              rel="noreferrer"
              aria-label="Facebook"
              title="Facebook"
              className="w-9 h-9 rounded-full bg-white/10 hover:bg-[#E7CF93] text-white hover:text-[#23181C] flex items-center justify-center transition-colors"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
              </svg>
            </a>
            {/* YouTube SVG */}
            <a
              href="https://youtube.com"
              target="_blank"
              rel="noreferrer"
              aria-label="YouTube"
              title="YouTube"
              className="w-9 h-9 rounded-full bg-white/10 hover:bg-[#E7CF93] text-white hover:text-[#23181C] flex items-center justify-center transition-colors"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M22.54 6.42a2.78 2.78 0 0 0-1.94-2C18.88 4 12 4 12 4s-6.88 0-8.6.46a2.78 2.78 0 0 0-1.94 2A29 29 0 0 0 1 11.75a29 29 0 0 0 .46 5.33A2.78 2.78 0 0 0 3.4 19c1.72.46 8.6.46 8.6.46s6.88 0 8.6-.46a2.78 2.78 0 0 0 1.94-2 29 29 0 0 0 .46-5.25 29 29 0 0 0-.46-5.33z" />
                <polygon points="9.75 15.02 15.5 11.75 9.75 8.48 9.75 15.02" />
              </svg>
            </a>
            {/* WhatsApp SVG */}
            <a
              href="https://wa.me/918489943146"
              target="_blank"
              rel="noreferrer"
              aria-label="WhatsApp"
              title="WhatsApp"
              className="w-9 h-9 rounded-full bg-emerald-600/80 hover:bg-emerald-500 text-white flex items-center justify-center transition-colors"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
              </svg>
            </a>
          </div>
          <div className="text-[11px] text-[#D8BFC8] pt-1 space-y-0.5">
            <div>umasfashion@gmail.com</div>
            <div>+91 8489943146</div>
            <div>Theni, Tamil Nadu, India</div>
          </div>
        </div>

        {/* Column 4: Newsletter */}
        <div className="lg:col-span-4 space-y-3">
          <div className="text-xs uppercase tracking-[0.16em] text-[#E7CF93] font-bold">Newsletter</div>
          <form onSubmit={handleNewsletterSubmit} className="space-y-2">
            <div className="flex items-center bg-white rounded-md overflow-hidden shadow-xs">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email"
                className="flex-1 bg-white px-3.5 py-2.5 text-xs text-[#23181C] placeholder-[#8C7880] focus:outline-none"
              />
              <button
                type="submit"
                disabled={submitting}
                aria-label="Subscribe Newsletter"
                style={{ backgroundColor: "var(--theme-primary, #6D1D3A)" }}
                className="text-white px-4 py-2.5 text-xs font-bold flex items-center justify-center hover:opacity-90 transition-opacity shrink-0"
              >
                <ArrowRight size={15} />
              </button>
            </div>
            {subscribedMsg && (
              <div className="text-[11px] text-emerald-300 font-medium flex items-center gap-1">
                <Check size={12} /> {subscribedMsg}
              </div>
            )}
          </form>
        </div>
      </div>

      <div className="max-w-7xl mx-auto border-t border-white/15 mt-9 pt-5 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#D8BFC8]">
        <span>© {new Date().getFullYear()} Uma's Fashion &amp; Boutique. All Rights Reserved.</span>
        <span className="tracking-widest text-[#E7CF93]/90">Style • Elegance • You</span>
      </div>
    </footer>
  );
}
