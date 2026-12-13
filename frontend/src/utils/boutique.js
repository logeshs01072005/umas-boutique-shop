import { ShoppingBag } from "lucide-react";

export const API_BASE = "/api";
export const IMAGE_BASE = "";
export const WHATSAPP_NUMBER = "8489943146";

export const SIZE_GUIDE_CM = {
  XS: { bust: "81-84 cm (32-33 in)", waist: "66-69 cm (26-27 in)", hip: "89-91 cm (35-36 in)", shoulder: "36 cm (14 in)", length: "135-140 cm" },
  S: { bust: "86-89 cm (34-35 in)", waist: "71-74 cm (28-29 in)", hip: "94-97 cm (37-38 in)", shoulder: "37 cm (14.5 in)", length: "138-142 cm" },
  M: { bust: "91-94 cm (36-37 in)", waist: "76-79 cm (30-31 in)", hip: "99-102 cm (39-40 in)", shoulder: "38 cm (15 in)", length: "140-144 cm" },
  L: { bust: "97-102 cm (38-40 in)", waist: "81-86 cm (32-34 in)", hip: "104-109 cm (41-43 in)", shoulder: "39.5 cm (15.5 in)", length: "142-146 cm" },
  XL: { bust: "104-109 cm (41-43 in)", waist: "89-94 cm (35-37 in)", hip: "112-117 cm (44-46 in)", shoulder: "41 cm (16 in)", length: "144-148 cm" },
  XXL: { bust: "112-117 cm (44-46 in)", waist: "97-102 cm (38-40 in)", hip: "119-124 cm (47-49 in)", shoulder: "42.5 cm (16.5 in)", length: "145-150 cm" },
  "Free Size": { bust: "81-112 cm (32-44 in)", waist: "66-102 cm (26-40 in)", hip: "89-124 cm (35-49 in)", shoulder: "36-42 cm", length: "Adjustable Margins" },
};

export const DEFAULT_CATEGORIES = ["Sarees", "Lehengas", "Kurtis", "Tops", "Western Wear", "Accessories", "Footwear"];
export const CATEGORIES = DEFAULT_CATEGORIES;

export const CATEGORY_META = {
  Sarees: { icon: ShoppingBag, from: "from-rose-100", to: "to-amber-50", image: "/images/cat-sarees.jpg" },
  Lehengas: { icon: ShoppingBag, from: "from-rose-100", to: "to-pink-50", image: "/images/cat-sarees.jpg" },
  Kurtis: { icon: ShoppingBag, from: "from-pink-50", to: "to-amber-50", image: "/images/cat-kurtis.jpg" },
  Tops: { icon: ShoppingBag, from: "from-amber-50", to: "to-rose-50", image: "/images/cat-kurtis.jpg" },
  "Western Wear": { icon: ShoppingBag, from: "from-stone-100", to: "to-rose-100", image: "/images/cat-western.jpg" },
  Accessories: { icon: ShoppingBag, from: "from-amber-100", to: "to-rose-50", image: "/images/hero-boutique.jpg" },
  Footwear: { icon: ShoppingBag, from: "from-rose-50", to: "to-amber-100", image: "/images/cat-western.jpg" },
};

export const CATEGORY_EMOJI = {
  Sarees: "🥻",
  Lehengas: "👗",
  Kurtis: "👘",
  Tops: "👚",
  "Western Wear": "💃",
  Accessories: "💍",
  Footwear: "👠",
};

export const CHART_COLORS = ["#6d1d3a", "#c9a24d", "#b8456a", "#10b981", "#8b5cf6", "#ec4899"];

export const inr = (n) => "₹" + Number(n || 0).toLocaleString("en-IN");

export const formatDateTime = (value) => {
  if (!value) return "";
  return new Date(value).toLocaleString("en-IN", {
    weekday: "short",
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
};

export const discountPct = (price, mrp) => (mrp > price ? Math.round((1 - price / mrp) * 100) : 0);

export const getImageUrl = (url) => {
  if (!url) return null;
  if (url.startsWith("/uploads")) {
    return `${IMAGE_BASE}${url}`;
  }
  return url;
};

export const getCategoryFallbackImage = (category) => {
  if (!category) return "/images/hero-boutique.jpg";
  const low = String(category).toLowerCase();
  if (low.includes("kurti") || low.includes("top")) return "/images/cat-kurtis.jpg";
  if (low.includes("saree") || low.includes("lehenga")) return "/images/cat-sarees.jpg";
  if (low.includes("western") || low.includes("dress")) return "/images/cat-western.jpg";
  return "/images/hero-boutique.jpg";
};

export const playAdminNotificationSound = () => {
  try {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return;
    const ctx = new AudioContextClass();

    const osc1 = ctx.createOscillator();
    const gain1 = ctx.createGain();
    osc1.type = "sine";
    osc1.frequency.setValueAtTime(659.25, ctx.currentTime);
    gain1.gain.setValueAtTime(0.25, ctx.currentTime);
    gain1.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.25);
    osc1.connect(gain1);
    gain1.connect(ctx.destination);
    osc1.start(ctx.currentTime);
    osc1.stop(ctx.currentTime + 0.25);

    const osc2 = ctx.createOscillator();
    const gain2 = ctx.createGain();
    osc2.type = "sine";
    osc2.frequency.setValueAtTime(987.77, ctx.currentTime + 0.15);
    gain2.gain.setValueAtTime(0.3, ctx.currentTime + 0.15);
    gain2.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.45);
    osc2.connect(gain2);
    gain2.connect(ctx.destination);
    osc2.start(ctx.currentTime + 0.15);
    osc2.stop(ctx.currentTime + 0.45);
  } catch (err) {
    console.error("Notification audio playback error:", err);
  }
};

export const calculateEstimatedDelivery = () => {
  const date = new Date();
  date.setDate(date.getDate() + 5);
  const weekday = date.toLocaleDateString("en-IN", { weekday: "long" });
  const dateStr = date.toLocaleDateString("en-IN", { month: "short", day: "numeric", year: "numeric" });
  return { dateStr, weekday, timeframe: "3 - 5 business days" };
};

export function isOrderPaid(order) {
  if (!order) return false;
  const pStatus = (order.paymentStatus || order.payment_status || "").toLowerCase();
  const oStatus = (order.status || "").toLowerCase();
  return pStatus === "paid" || pStatus === "completed" || pStatus === "success" || oStatus === "delivered";
}

export async function uploadProofImage(file) {
  const token = localStorage.getItem("umas:token");
  if (!file || !token) return null;
  const formData = new FormData();
  formData.append("image", file);
  try {
    const res = await fetch(`${API_BASE}/upload`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
      body: formData,
    });
    const data = await res.json();
    if (res.ok) return data.imageUrl;
    alert(data.error || "Failed to upload proof image.");
  } catch {
    alert("Error uploading proof image.");
  }
  return null;
}

export const SEASONAL_THEMES = {
  boutique: {
    name: "Signature Burgundy & Gold",
    icon: "🌺",
    announcement: "Free Shipping Above ₹999  •  Secure Payments  •  Easy Returns",
    heroBadge: "TRADITION • STYLE • GRACE",
    heroTitle: "Uma's Fashion & Boutique",
    heroDesc: "Where Tradition Meets Modern Fashion",
    barClass: "bg-[#56132C] text-[#FFFBF7] border-[#C9A24D]/30",
    heroBgClass: "bg-gradient-to-br from-[#FFFBF7] via-[#FDF2F4] to-[#F6E4EA]",
    heroTitleColor: "text-[#4F1229]",
    primaryBtnClass: "bg-[#6D1D3A] hover:bg-[#55142C] text-white shadow-[#6D1D3A]/25",
    secondaryBtnClass: "bg-white/90 hover:bg-[#FDF2F4] text-[#6D1D3A] border-[#C9A24D]/60",
    accentText: "text-[#6D1D3A]",
    bannerGradient: "from-[#56132C] via-[#6D1D3A] to-[#4A1125]",
    vars: {
      "--theme-primary": "#6D1D3A",
      "--theme-primary-dark": "#4F1229",
      "--theme-accent": "#C9A24D",
      "--theme-accent-light": "#E7CF93",
      "--theme-page-bg": "#FFFBF7",
      "--theme-surface": "#FDF2F4",
      "--theme-surface-alt": "#F7E6EA",
      "--theme-border": "#EAD7DD",
      "--theme-hero-from": "#FFFBF7",
      "--theme-hero-via": "#FDF0EC",
      "--theme-hero-to": "#F4E1DF",
      "--theme-footer-bg": "#451023",
      "--theme-text": "#23181C",
      "--theme-muted": "#6B5860",
    },
  },
  spring: {
    name: "Spring Blossom",
    icon: "🌸",
    announcement: "🌸 SPRING BLOSSOM EDITION • FLAT 20% OFF FLORAL KURTIS & SAREES • CODE: UMA20",
    heroBadge: "🌸 BLOSSOM • ELEGANCE • GRACE",
    heroTitle: "Uma's Fashion & Boutique",
    heroDesc: "Celebrate Fresh Beginnings With Floral Organzas & Kurtis",
    barClass: "bg-gradient-to-r from-[#831843] via-[#9D174D] to-[#701A75] text-pink-50 border-pink-300/30",
    heroBgClass: "bg-gradient-to-br from-[#FFF7FA] via-[#FCE7F3] to-[#FBCFE8]/75",
    heroTitleColor: "text-[#831843]",
    primaryBtnClass: "bg-[#9D174D] hover:bg-[#831843] text-white shadow-pink-900/20",
    secondaryBtnClass: "bg-white/90 hover:bg-pink-50 text-[#9D174D] border-pink-300",
    accentText: "text-[#9D174D]",
    bannerGradient: "from-[#831843] via-[#9D174D] to-[#6B21A8]",
    vars: {
      "--theme-primary": "#9D174D",
      "--theme-primary-dark": "#831843",
      "--theme-accent": "#EC4899",
      "--theme-accent-light": "#FBCFE8",
      "--theme-page-bg": "#FFF8FB",
      "--theme-surface": "#FCE7F3",
      "--theme-surface-alt": "#F9D8EB",
      "--theme-border": "#F5C2D7",
      "--theme-hero-from": "#FFF8FB",
      "--theme-hero-via": "#FCE7F3",
      "--theme-hero-to": "#FBCFE8",
      "--theme-footer-bg": "#70133C",
      "--theme-text": "#2B1320",
      "--theme-muted": "#7A5267",
    },
  },
  summer: {
    name: "Summer Sun",
    icon: "☀️",
    announcement: "☀️ SUMMER BREEZE EDITION • BREATHABLE COTTON KURTIS & CHIFFONS • CODE: UMA20",
    heroBadge: "☀️ RADIANCE • COTTON • GRACE",
    heroTitle: "Uma's Fashion & Boutique",
    heroDesc: "Embrace Sunlit Pure Cottons & Effortless Summer Drapes",
    barClass: "bg-gradient-to-r from-[#78350F] via-[#92400E] to-[#713F12] text-amber-50 border-amber-300/30",
    heroBgClass: "bg-gradient-to-br from-[#FFFDF7] via-[#FEF3C7]/80 to-[#FDE68A]/60",
    heroTitleColor: "text-[#78350F]",
    primaryBtnClass: "bg-[#9A3412] hover:bg-[#7C2D12] text-white shadow-amber-900/20",
    secondaryBtnClass: "bg-white/90 hover:bg-amber-50 text-[#9A3412] border-amber-400/60",
    accentText: "text-[#9A3412]",
    bannerGradient: "from-[#78350F] via-[#92400E] to-[#9A3412]",
    vars: {
      "--theme-primary": "#9A3412",
      "--theme-primary-dark": "#78350F",
      "--theme-accent": "#D97706",
      "--theme-accent-light": "#FDE68A",
      "--theme-page-bg": "#FFFDF7",
      "--theme-surface": "#FEF3C7",
      "--theme-surface-alt": "#FDE68A",
      "--theme-border": "#F3D39C",
      "--theme-hero-from": "#FFFDF7",
      "--theme-hero-via": "#FEF3C7",
      "--theme-hero-to": "#FDE68A",
      "--theme-footer-bg": "#632B0D",
      "--theme-text": "#271A0E",
      "--theme-muted": "#785C42",
    },
  },
  winter: {
    name: "Winter Heritage",
    icon: "❄️",
    announcement: "❄️ WINTER HERITAGE SILKS • ROYAL KANJIVARAM & VELVET LEHENGAS • FREE SHIPPING",
    heroBadge: "❄️ ROYAL • SILK • HERITAGE",
    heroTitle: "Uma's Fashion & Boutique",
    heroDesc: "Cozy Kanjeevaram Silks & Royal Celebration Couture",
    barClass: "bg-gradient-to-r from-[#0F172A] via-[#1E3A5F] to-[#1E293B] text-sky-100 border-sky-400/30",
    heroBgClass: "bg-gradient-to-br from-[#F8FAFC] via-[#EFF6FF] to-[#DBEAFE]/75",
    heroTitleColor: "text-[#0F172A]",
    primaryBtnClass: "bg-[#1E3A5F] hover:bg-[#0F172A] text-white shadow-slate-900/20",
    secondaryBtnClass: "bg-white/90 hover:bg-slate-50 text-[#1E3A5F] border-slate-300",
    accentText: "text-[#1E3A5F]",
    bannerGradient: "from-[#0F172A] via-[#1E3A5F] to-[#1E293B]",
    vars: {
      "--theme-primary": "#1E3A5F",
      "--theme-primary-dark": "#0F172A",
      "--theme-accent": "#C9A24D",
      "--theme-accent-light": "#E7CF93",
      "--theme-page-bg": "#F8FAFC",
      "--theme-surface": "#EFF6FF",
      "--theme-surface-alt": "#E0ECFF",
      "--theme-border": "#CBD5E1",
      "--theme-hero-from": "#F8FAFC",
      "--theme-hero-via": "#EFF6FF",
      "--theme-hero-to": "#DBEAFE",
      "--theme-footer-bg": "#0F172A",
      "--theme-text": "#0F172A",
      "--theme-muted": "#475569",
    },
  },
  rainy: {
    name: "Monsoon Grace",
    icon: "🌧️",
    announcement: "🌧️ MONSOON GRACE EDITION • GEORGETTE SAREES & CONTEMPORARY WEAR • CODE: UMA20",
    heroBadge: "🌧️ JEWEL • FLUID • GRACE",
    heroTitle: "Uma's Fashion & Boutique",
    heroDesc: "Rich Jewel Tones & Featherlight Contemporary Drapes",
    barClass: "bg-gradient-to-r from-[#134E4A] via-[#0F766E] to-[#115E59] text-teal-50 border-teal-300/30",
    heroBgClass: "bg-gradient-to-br from-[#F0FDFA] via-[#CCFBF1]/70 to-[#99F6E4]/45",
    heroTitleColor: "text-[#134E4A]",
    primaryBtnClass: "bg-[#0F766E] hover:bg-[#134E4A] text-white shadow-teal-900/20",
    secondaryBtnClass: "bg-white/90 hover:bg-teal-50 text-[#0F766E] border-teal-300",
    accentText: "text-[#0F766E]",
    bannerGradient: "from-[#134E4A] via-[#0F766E] to-[#115E59]",
    vars: {
      "--theme-primary": "#0F766E",
      "--theme-primary-dark": "#134E4A",
      "--theme-accent": "#C9A24D",
      "--theme-accent-light": "#A7F3D0",
      "--theme-page-bg": "#F4FBF9",
      "--theme-surface": "#E6F7F4",
      "--theme-surface-alt": "#CCFBF1",
      "--theme-border": "#B5E3DC",
      "--theme-hero-from": "#F4FBF9",
      "--theme-hero-via": "#E6F7F4",
      "--theme-hero-to": "#CCFBF1",
      "--theme-footer-bg": "#11423E",
      "--theme-text": "#132A27",
      "--theme-muted": "#4B6B66",
    },
  },
  christmas: {
    name: "Festive Gala Edition",
    icon: "✨",
    announcement: "✨ FESTIVE GALA CELEBRATION • FLAT 25% OFF BRIDAL LEHENGAS & SILK SAREES • CODE: UMA20",
    heroBadge: "✨ FESTIVE • BRIDAL • CELEBRATION",
    heroTitle: "Uma's Fashion & Boutique",
    heroDesc: "Royal Kanjivaram Silks & Festive Bridal Couture",
    barClass: "bg-gradient-to-r from-[#7F1D1D] via-[#14532D] to-[#78350F] text-amber-100 border-amber-400/40",
    heroBgClass: "bg-gradient-to-br from-[#FFFBF7] via-[#FEE2E2]/70 to-[#FEF3C7]/70",
    heroTitleColor: "text-[#7F1D1D]",
    primaryBtnClass: "bg-[#991B1B] hover:bg-[#7F1D1D] text-white shadow-red-900/25",
    secondaryBtnClass: "bg-white/90 hover:bg-amber-50 text-[#7F1D1D] border-amber-400/60",
    accentText: "text-[#7F1D1D]",
    bannerGradient: "from-[#7F1D1D] via-[#14532D] to-[#78350F]",
    vars: {
      "--theme-primary": "#991B1B",
      "--theme-primary-dark": "#7F1D1D",
      "--theme-accent": "#CA8A04",
      "--theme-accent-light": "#FDE68A",
      "--theme-page-bg": "#FFF9F5",
      "--theme-surface": "#FEE2E2",
      "--theme-surface-alt": "#FEF3C7",
      "--theme-border": "#F2C4C4",
      "--theme-hero-from": "#FFF9F5",
      "--theme-hero-via": "#FEE2E2",
      "--theme-hero-to": "#FEF3C7",
      "--theme-footer-bg": "#14532D",
      "--theme-text": "#2A1215",
      "--theme-muted": "#724E52",
    },
  },
};
