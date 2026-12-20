import React, { useState, useEffect, useMemo, useRef } from "react";
import {
  BarChart3, Users, Package, Sparkles, CreditCard,
  ShieldCheck, MapPin, RotateCcw, Star, Bell, Plus, X, Search, Edit2,
  Trash2, RefreshCw, Check, CheckCircle, XCircle, Printer, Truck, Tag,
  ShoppingBag, FileText, AlertCircle, Upload, Mail, MessageSquare, Megaphone, ArrowLeft
} from "lucide-react";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell
} from "recharts";
import ImageCropModal from "./ImageCropModal";
import { RatingStars } from "./ProductComponents";
import {
  API_BASE, CHART_COLORS, DEFAULT_CATEGORIES, formatDateTime, getImageUrl,
  inr, playAdminNotificationSound
} from "../utils/boutique";

function SectionHeader({ title, description }) {
  return (
    <div className="mb-5">
      <h2 className="font-serif text-xl sm:text-2xl text-[#4F1229] font-bold">{title}</h2>
      <p className="text-[#6B5860] text-xs sm:text-sm mt-1 max-w-2xl">{description}</p>
    </div>
  );
}

/* ------------------------ Promo & Hero Showcase Manager ------------------------ */

function PromoShowcaseManager({ promoSettings, onPromoUpdated, showToast }) {
  const [form, setForm] = useState({
    tickerText: promoSettings?.tickerText || "✨ FREE SHIPPING ACROSS INDIA • 100% SECURE PAYMENTS • EASY 7-DAY RETURNS • FLAT 20% OFF CODE: UMA20",
    couponCode: promoSettings?.couponCode || "UMA20",
    heroTag: promoSettings?.heroTag || "EXCLUSIVE BOUTIQUE COLLECTION",
    heroTitle: promoSettings?.heroTitle || "Style That Feels Like You",
    heroSubtitle: promoSettings?.heroSubtitle || "Discover timeless elegance with our exclusive collection.",
    heroImageUrl: promoSettings?.heroImageUrl || "/images/hero-boutique.jpg",
    seasonName: promoSettings?.seasonName || "Signature Boutique Collection",
  });

  const [saving, setSaving] = useState(false);
  const [cropFile, setCropFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [heroImageMode, setHeroImageMode] = useState(
    form.heroImageUrl && form.heroImageUrl.startsWith("http") ? "url" : "upload"
  );

  useEffect(() => {
    if (promoSettings) {
      setForm((prev) => ({ ...prev, ...promoSettings }));
    }
  }, [promoSettings]);

  const handleDirectHeroUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    const token = localStorage.getItem("umas:token");
    const formData = new FormData();
    formData.append("image", file);
    try {
      const res = await fetch(`${API_BASE}/upload`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
      });
      const data = await res.json();
      if (res.ok && data.imageUrl) {
        setForm((prev) => ({ ...prev, heroImageUrl: data.imageUrl }));
        showToast?.("Hero image uploaded!");
      } else {
        alert(data.error || "Failed to upload hero image.");
      }
    } catch {
      alert("Error uploading hero image file.");
    } finally {
      setUploading(false);
    }
  };

  const handleCropComplete = async (dataUrl, blob) => {
    setCropFile(null);
    setUploading(true);
    const token = localStorage.getItem("umas:token");
    const formData = new FormData();
    formData.append("image", blob || dataUrl, "hero-banner.jpg");
    try {
      const res = await fetch(`${API_BASE}/upload`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
      });
      const data = await res.json();
      if (res.ok && data.imageUrl) {
        setForm((prev) => ({ ...prev, heroImageUrl: data.imageUrl }));
        showToast?.("Cropped hero image uploaded!");
      } else {
        alert(data.error || "Failed to upload hero image.");
      }
    } catch {
      alert("Error uploading image file.");
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    const token = localStorage.getItem("umas:token");
    try {
      const res = await fetch(`${API_BASE}/settings/admin/promo`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ promoSettings: form }),
      });
      const data = await res.json();
      if (res.ok) {
        showToast?.("Homepage Hero & Promo settings updated!");
        if (onPromoUpdated) onPromoUpdated();
      } else {
        alert(data.error || "Failed to update promo settings.");
      }
    } catch {
      alert("Error updating promo settings.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="bg-white border border-[#EAD7DD] p-5 sm:p-6 rounded-2xl max-w-4xl space-y-5 shadow-xs">
      {cropFile && (
        <ImageCropModal
          imageSrc={cropFile}
          onCropComplete={handleCropComplete}
          onClose={() => setCropFile(null)}
          title="Crop & Resize Hero Banner Image"
        />
      )}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#F4E8EC] pb-4">
        <div>
          <h2 className="font-serif text-xl sm:text-2xl text-[#4F1229] font-bold flex items-center gap-2">
            <Megaphone className="w-5 h-5 text-[#6D1D3A]" /> Hero &amp; Promotional Showcase Manager
          </h2>
          <p className="text-[#6B5860] text-xs mt-1">
            Customize homepage hero headline, subtitle, banner image, announcement ticker, and promo coupon code.
          </p>
        </div>
        <span className="bg-[#FDF2F4] text-[#6D1D3A] text-[11px] px-3 py-1 rounded-full border border-[#E8CAD4] font-bold">
          Live Storefront Control
        </span>
      </div>

      <form onSubmit={handleSave} className="space-y-4 text-xs">
        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block uppercase tracking-wider text-[#6B5860] mb-1 font-bold">Season / Collection Name</label>
            <input
              value={form.seasonName}
              onChange={(e) => setForm({ ...form, seasonName: e.target.value })}
              className="w-full bg-[#FFFBF7] border border-[#E5D5DA] rounded-xl p-2.5 text-sm focus:border-[#6D1D3A]"
            />
          </div>
          <div>
            <label className="block uppercase tracking-wider text-[#6B5860] mb-1 font-bold">Promo Coupon Code</label>
            <input
              value={form.couponCode}
              onChange={(e) => setForm({ ...form, couponCode: e.target.value })}
              className="w-full bg-[#FFFBF7] border border-[#E5D5DA] rounded-xl p-2.5 text-sm text-[#6D1D3A] font-mono font-bold focus:border-[#6D1D3A]"
            />
          </div>
        </div>

        <div>
          <label className="block uppercase tracking-wider text-[#6B5860] mb-1 font-bold">Top Announcement Ticker Text</label>
          <input
            value={form.tickerText}
            onChange={(e) => setForm({ ...form, tickerText: e.target.value })}
            className="w-full bg-[#FFFBF7] border border-[#E5D5DA] rounded-xl p-2.5 text-sm focus:border-[#6D1D3A]"
          />
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block uppercase tracking-wider text-[#6B5860] mb-1 font-bold">Hero Badge Tagline</label>
            <input
              value={form.heroTag}
              onChange={(e) => setForm({ ...form, heroTag: e.target.value })}
              className="w-full bg-[#FFFBF7] border border-[#E5D5DA] rounded-xl p-2.5 text-sm focus:border-[#6D1D3A]"
            />
          </div>
          <div>
            <label className="block uppercase tracking-wider text-[#6B5860] mb-1 font-bold">Hero Main Headline</label>
            <input
              value={form.heroTitle}
              onChange={(e) => setForm({ ...form, heroTitle: e.target.value })}
              className="w-full bg-[#FFFBF7] border border-[#E5D5DA] rounded-xl p-2.5 text-sm focus:border-[#6D1D3A]"
            />
          </div>
        </div>

        <div>
          <label className="block uppercase tracking-wider text-[#6B5860] mb-1 font-bold">Hero Subtitle</label>
          <textarea
            rows={2}
            value={form.heroSubtitle}
            onChange={(e) => setForm({ ...form, heroSubtitle: e.target.value })}
            className="w-full bg-[#FFFBF7] border border-[#E5D5DA] rounded-xl p-2.5 text-xs focus:border-[#6D1D3A]"
          />
        </div>

        <div className="bg-[#FDF2F4]/60 p-4 rounded-2xl border border-[#EAD7DD] space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label className="uppercase tracking-wider text-[#4F1229] font-bold text-xs">Hero Banner Image</label>
            <div className="flex bg-white p-0.5 rounded-lg text-[11px] font-medium border border-[#EAD7DD]">
              <button
                type="button"
                onClick={() => setHeroImageMode("upload")}
                className={`px-3 py-1 rounded-md transition-all ${heroImageMode === "upload" ? "bg-[#6D1D3A] text-white font-bold" : "text-[#6B5860]"}`}
              >
                Upload File
              </button>
              <button
                type="button"
                onClick={() => setHeroImageMode("url")}
                className={`px-3 py-1 rounded-md transition-all ${heroImageMode === "url" ? "bg-[#6D1D3A] text-white font-bold" : "text-[#6B5860]"}`}
              >
                Paste URL
              </button>
            </div>
          </div>

          {heroImageMode === "upload" ? (
            <div className="flex flex-wrap gap-3 items-center">
              {form.heroImageUrl && (
                <div className="w-28 h-18 rounded-xl overflow-hidden border border-[#C9A24D]/60 bg-white shrink-0">
                  <img src={getImageUrl(form.heroImageUrl)} alt="Hero Preview" className="w-full h-full object-cover" />
                </div>
              )}
              <div className="flex flex-wrap gap-2">
                <label className="cursor-pointer bg-[#6D1D3A] hover:bg-[#55142C] text-white font-semibold px-4 py-2.5 rounded-xl inline-flex items-center gap-2 text-xs">
                  <Upload size={14} />
                  <span>{uploading ? "Uploading..." : "Choose & Crop Image"}</span>
                  <input type="file" accept="image/*" onChange={(e) => { if (e.target.files?.[0]) setCropFile(e.target.files[0]); }} className="hidden" disabled={uploading} />
                </label>
                <label className="cursor-pointer bg-white hover:bg-[#FDF2F4] text-[#4F1229] font-medium px-3.5 py-2.5 rounded-xl border border-[#EAD7DD] inline-flex items-center gap-2 text-xs">
                  <span>Upload Original</span>
                  <input type="file" accept="image/*" onChange={handleDirectHeroUpload} className="hidden" disabled={uploading} />
                </label>
              </div>
            </div>
          ) : (
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="/images/hero-boutique.jpg or https://..."
                value={form.heroImageUrl || ""}
                onChange={(e) => setForm({ ...form, heroImageUrl: e.target.value.trim() })}
                className="flex-1 bg-white border border-[#E5D5DA] rounded-xl p-2.5 text-xs focus:border-[#6D1D3A]"
              />
              {form.heroImageUrl && (
                <button
                  type="button"
                  onClick={() => setForm({ ...form, heroImageUrl: "/images/hero-boutique.jpg" })}
                  className="px-3 py-1 text-xs text-[#6D1D3A] border border-[#EAD7DD] rounded-xl bg-white"
                >
                  Reset Default
                </button>
              )}
            </div>
          )}
        </div>

        <div className="pt-2 flex justify-end">
          <button
            type="submit"
            disabled={saving || uploading}
            className="bg-[#6D1D3A] hover:bg-[#55142C] text-white font-bold px-7 py-3 rounded-full transition-all shadow-md"
          >
            {saving ? "Publishing..." : "Publish Hero & Promo Settings"}
          </button>
        </div>
      </form>
    </div>
  );
}

/* ----------------------------- Admin Theme Manager ----------------------------- */

function AdminThemeManager({ activeTheme, onThemeUpdated, showToast }) {
  const [selectedTheme, setSelectedTheme] = useState(activeTheme || "boutique");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (activeTheme) setSelectedTheme(activeTheme);
  }, [activeTheme]);

  const themes = [
    {
      key: "boutique",
      name: "Signature Burgundy & Gold",
      icon: "🌺",
      desc: "Default luxury women's boutique palette: Wine Red, Cream, Blush Pink & Gold",
      preview: "bg-gradient-to-br from-[#6D1D3A] via-[#862649] to-[#C9A24D]",
    },
    {
      key: "spring",
      name: "Spring Blossom",
      icon: "🌸",
      desc: "Soft blush rose tones — pastel organzas & floral celebration wear",
      preview: "bg-gradient-to-br from-rose-800 via-pink-700 to-amber-500",
    },
    {
      key: "summer",
      name: "Summer Sun",
      icon: "☀️",
      desc: "Warm golden tones — lightweight chiffons & cotton kurtis",
      preview: "bg-gradient-to-br from-amber-700 via-orange-600 to-yellow-600",
    },
    {
      key: "winter",
      name: "Winter Heritage",
      icon: "❄️",
      desc: "Deep jewel wine & slate tones — Kanjivaram silks & velvet lehengas",
      preview: "bg-gradient-to-br from-[#4F1229] via-slate-800 to-[#C9A24D]",
    },
    {
      key: "rainy",
      name: "Monsoon Grace",
      icon: "🌧️",
      desc: "Rich berry & emerald tones — fluid georgette sarees",
      preview: "bg-gradient-to-br from-[#651B3B] via-teal-800 to-emerald-700",
    },
  ];

  const handleApply = async (themeKey) => {
    setSaving(true);
    setSelectedTheme(themeKey);
    const token = localStorage.getItem("umas:token");
    try {
      const res = await fetch(`${API_BASE}/settings/admin/active-theme`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ theme: themeKey }),
      });
      const data = await res.json();
      if (res.ok) {
        localStorage.setItem("umas:activeTheme", themeKey);
        if (onThemeUpdated) onThemeUpdated(themeKey);
        window.dispatchEvent(new StorageEvent("storage", { key: "umas:activeTheme", newValue: themeKey }));
        showToast?.(`Global boutique theme updated to "${themeKey.toUpperCase()}"!`);
      } else {
        alert(data.error || "Failed to update global theme.");
      }
    } catch {
      alert("Error saving theme to server.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Global Boutique Theme Control"
        description="Select the active storefront collection mood across all mobile, tablet, laptop, and PC visitors."
      />
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {themes.map((t) => (
          <div
            key={t.key}
            onClick={() => handleApply(t.key)}
            className={`rounded-2xl border-2 p-5 transition-all cursor-pointer flex flex-col justify-between gap-4 ${
              selectedTheme === t.key
                ? "border-[#6D1D3A] bg-[#FDF2F4] shadow-md"
                : "border-[#EAD7DD] bg-white hover:border-[#C9A24D]"
            }`}
          >
            <div className="flex items-center gap-3">
              <div className={`w-12 h-12 rounded-xl ${t.preview} flex items-center justify-center text-2xl shadow-inner shrink-0`}>
                {t.icon}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-bold text-[#4F1229] text-sm">{t.name}</span>
                  {selectedTheme === t.key && (
                    <span className="bg-[#6D1D3A] text-white text-[9px] font-bold px-2 py-0.5 rounded-full uppercase">
                      Active
                    </span>
                  )}
                </div>
                <p className="text-[#6B5860] text-xs mt-0.5">{t.desc}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                handleApply(t.key);
              }}
              disabled={saving}
              className={`w-full py-2.5 rounded-full text-xs font-bold uppercase tracking-wider transition-all ${
                selectedTheme === t.key
                  ? "bg-[#6D1D3A] text-white shadow-sm"
                  : "bg-[#FFFBF7] text-[#4F1229] hover:bg-[#FDF2F4] border border-[#EAD7DD]"
              }`}
            >
              {saving && selectedTheme === t.key ? "Publishing..." : selectedTheme === t.key ? "Currently Active" : "Apply Theme"}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ------------------------------- Main Admin Dashboard ------------------------------- */

export default function AdminDashboard({
  products = [],
  orders = [],
  stats,
  saveProduct,
  deleteProduct,
  setView,
  analyticsFilter,
  setAnalyticsFilter,
  promoSettings,
  onPromoUpdated,
  showToast,
  activeTheme,
  onThemeUpdated,
  categories = DEFAULT_CATEGORIES,
  onAddCategory,
  onDeleteCategory,
  ProductFormModal,
  WriteReviewModal,
  AdminPurchaseBillModal,
  downloadSingleInvoice,
}) {
  const [adminTab, setAdminTab] = useState("analytics");
  const [paymentVerificationMethod, setPaymentVerificationMethod] = useState("all");
  const [customers, setCustomers] = useState([]);
  const [adminOrderList, setAdminOrderList] = useState(orders || []);
  const [newCategoryInput, setNewCategoryInput] = useState("");
  const [inquiries, setInquiries] = useState({ newsletters: [], contacts: [] });

  useEffect(() => {
    if (orders) setAdminOrderList(orders);
  }, [orders]);

  const [returnReqs, setReturnReqs] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [pendingPayments, setPendingPayments] = useState([]);
  const [trackingOrder, setTrackingOrder] = useState(null);
  const [selectedAdminBillOrder, setSelectedAdminBillOrder] = useState(null);
  const [trackingDetails, setTrackingDetails] = useState(null);
  const [trackingLoading, setTrackingLoading] = useState(false);
  const [trackingSearchQuery, setTrackingSearchQuery] = useState("");
  const [trackingStatusFilter, setTrackingStatusFilter] = useState("all");
  const [trackingPaymentFilter, setTrackingPaymentFilter] = useState("all");
  const [directTrackInput, setDirectTrackInput] = useState("");
  const [statusUpdate, setStatusUpdate] = useState({});
  const [paymentSettings, setPaymentSettings] = useState({
    cod: { enabled: true, customMessage: "" },
    online: { enabled: true, customMessage: "" },
  });

  const [productModalOpen, setProductModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [editingAdminReview, setEditingAdminReview] = useState(null);

  const [stockEditId, setStockEditId] = useState(null);
  const [stockEditVal, setStockEditVal] = useState("");
  const [customerDetailModal, setCustomerDetailModal] = useState(null);
  const [customerDetailLoading, setCustomerDetailLoading] = useState(false);
  const [adminNotifOpen, setAdminNotifOpen] = useState(false);
  const prevPendingCountRef = useRef(null);
  const hasLoadedPendingRef = useRef(false);

  const fetchAdminData = async () => {
    const token = localStorage.getItem("umas:token");
    if (!token) return;
    const headers = { Authorization: `Bearer ${token}` };

    try {
      const queryString =
        paymentVerificationMethod && paymentVerificationMethod !== "all"
          ? `?paymentMethod=${paymentVerificationMethod}`
          : "";

      const [oRes, cRes, rRes, revRes, pRes, ppRes, inqRes] = await Promise.all([
        fetch(`${API_BASE}/admin/orders`, { headers }),
        fetch(`${API_BASE}/admin/customers`, { headers }),
        fetch(`${API_BASE}/returns/admin`, { headers }),
        fetch(`${API_BASE}/reviews/admin`, { headers }),
        fetch(`${API_BASE}/settings/payment-methods`),
        fetch(`${API_BASE}/admin/payments/pending${queryString}`, { headers }),
        fetch(`${API_BASE}/inquiries/admin`, { headers }),
      ]);

      if (oRes.ok) { const d = await oRes.json(); setAdminOrderList(d.orders || []); }
      if (cRes.ok) { const d = await cRes.json(); setCustomers(d.customers || []); }
      if (rRes.ok) { const d = await rRes.json(); setReturnReqs(d.returnRequests || []); }
      if (revRes.ok) { const d = await revRes.json(); setReviews(d.reviews || []); }
      if (pRes.ok) { const d = await pRes.json(); if (d.paymentMethods) setPaymentSettings(d.paymentMethods); }
      if (ppRes.ok) {
        const d = await ppRes.json();
        const nextList = d.pendingPayments || [];
        setPendingPayments(nextList);
        if (hasLoadedPendingRef.current && prevPendingCountRef.current !== null && nextList.length > prevPendingCountRef.current) {
          playAdminNotificationSound();
          showToast?.(`Alert: ${nextList.length - prevPendingCountRef.current} new payment verification request received!`);
        }
        prevPendingCountRef.current = nextList.length;
        hasLoadedPendingRef.current = true;
      }
      if (inqRes.ok) { const d = await inqRes.json(); setInquiries({ newsletters: d.newsletters || [], contacts: d.contacts || [] }); }
    } catch (e) {
      console.error("Error fetching admin sub-data:", e);
    }
  };

  useEffect(() => {
    fetchAdminData();
  }, [paymentVerificationMethod]);

  useEffect(() => {
    const pollInterval = setInterval(() => {
      fetchAdminData();
    }, 10000);
    return () => clearInterval(pollInterval);
  }, []);

  const handleToggleCustomerStatus = async (customerId, currentStatus) => {
    const nextStatus = currentStatus === "Active" ? "Blocked" : "Active";
    if (!window.confirm(`Set customer status to ${nextStatus}?`)) return;
    const token = localStorage.getItem("umas:token");
    try {
      const res = await fetch(`${API_BASE}/admin/customers/${customerId}/status`, {
        method: "PUT",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ status: nextStatus }),
      });
      if (res.ok) {
        showToast?.(`Customer status updated to ${nextStatus}`);
        fetchAdminData();
      } else {
        const d = await res.json();
        alert(d.error || "Failed to update customer status.");
      }
    } catch {
      alert("Error updating customer status.");
    }
  };

  const handleMarkInquiryReviewed = async (id) => {
    const token = localStorage.getItem("umas:token");
    try {
      const res = await fetch(`${API_BASE}/inquiries/admin/${id}/reviewed`, {
        method: "PATCH",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        showToast?.("Inquiry marked as reviewed.");
        fetchAdminData();
      }
    } catch {
      alert("Error updating inquiry.");
    }
  };

  const downloadAnalyticsReport = () => {
    const rows = [];
    rows.push(["Analytics Report", "Filter", analyticsFilter || "All Time"]);
    rows.push(["Total Revenue", stats?.revenue || 0]);
    rows.push(["Total Orders", stats?.totalOrders || 0]);
    rows.push(["Pending Orders", stats?.pendingOrders || 0]);
    rows.push(["Completed Orders", stats?.completedOrders || 0]);
    rows.push(["Cancelled Orders", stats?.cancelledOrders || 0]);
    rows.push(["Returned Orders", stats?.returnedOrders || 0]);
    rows.push(["Total Customers", stats?.totalCustomers || 0]);
    rows.push(["New Customers", stats?.newCustomers || 0]);
    rows.push([]);
    rows.push(["Category", "Revenue"]);
    (stats?.revenueByCategory || []).forEach((item) => rows.push([item.name, item.value]));
    rows.push([]);
    rows.push(["Order Status", "Count"]);
    (stats?.ordersByStatus || []).forEach((item) => rows.push([item.name, item.value]));

    const csvContent = rows.map((r) => r.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(",")).join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `umas-analytics-${(analyticsFilter || "all").replace(/\s+/g, "_").toLowerCase()}.csv`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  const handleSavePaymentSettings = async (e) => {
    e.preventDefault();
    const token = localStorage.getItem("umas:token");
    try {
      const res = await fetch(`${API_BASE}/settings/admin/payment-methods`, {
        method: "PUT",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ paymentMethods: paymentSettings }),
      });
      if (res.ok) showToast?.("Payment settings updated!");
      else {
        const data = await res.json();
        alert(data.error || "Error updating payment settings.");
      }
    } catch {
      alert("Error updating payment settings.");
    }
  };

  const handleUpdateReturnStatus = async (id, status, adminNotes = "") => {
    const token = localStorage.getItem("umas:token");
    try {
      const res = await fetch(`${API_BASE}/returns/admin/${id}/status`, {
        method: "PUT",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ status, adminNotes }),
      });
      if (res.ok) {
        showToast?.(`Return request ${status}`);
        fetchAdminData();
      }
    } catch {
      alert("Error updating return status.");
    }
  };

  const handleUpdateReviewStatus = async (id, status) => {
    const token = localStorage.getItem("umas:token");
    try {
      const res = await fetch(`${API_BASE}/reviews/admin/${id}/status`, {
        method: "PUT",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ status }),
      });
      if (res.ok) {
        showToast?.(`Review status set to ${status}`);
        fetchAdminData();
      }
    } catch {
      alert("Error updating review status.");
    }
  };

  const handleUpdateOrderStatusAdmin = async (orderId, status) => {
    const token = localStorage.getItem("umas:token");
    try {
      const res = await fetch(`${API_BASE}/admin/orders/${orderId}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ status }),
      });
      const data = await res.json();
      if (res.ok) {
        fetchAdminData();
        showToast?.(`Order status updated to ${status}`);
        if (trackingOrder?.id === orderId) {
          setTrackingOrder({ ...trackingOrder, status });
        }
      } else {
        alert(data.error || "Failed to update order status.");
      }
    } catch {
      alert("Error updating order status.");
    }
  };

  const fetchTrackingDetails = async () => {
    if (!trackingOrder) return;
    setTrackingLoading(true);
    const token = localStorage.getItem("umas:token");
    try {
      const res = await fetch(`${API_BASE}/orders/${trackingOrder.id}/tracking`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      setTrackingDetails(res.ok ? data.tracking || null : null);
    } catch {
      setTrackingDetails(null);
    } finally {
      setTrackingLoading(false);
    }
  };

  useEffect(() => {
    if (!trackingOrder) {
      setTrackingDetails(null);
      setTrackingLoading(false);
      return;
    }
    fetchTrackingDetails();
  }, [trackingOrder]);

  const handleDirectTrack = (e) => {
    if (e) e.preventDefault();
    const query = (directTrackInput || "").trim().toLowerCase();
    if (!query) return;
    const match = adminOrderList.find(
      (o) =>
        String(o.orderNumber || "").toLowerCase() === query ||
        String(o.id || "").toLowerCase() === query ||
        String(o._id || "").toLowerCase() === query ||
        (o.paymentReference && String(o.paymentReference).toLowerCase() === query)
    );
    if (match) {
      setTrackingOrder(match);
      setTrackingSearchQuery(match.orderNumber || "");
      showToast?.(`Loaded tracking for order #${match.orderNumber}`);
    } else {
      alert(`No order found matching "${directTrackInput}".`);
    }
  };

  const filteredTrackingOrders = useMemo(() => {
    return adminOrderList.filter((ord) => {
      const q = trackingSearchQuery.trim().toLowerCase();
      const matchesQuery =
        !q ||
        String(ord.orderNumber || "").toLowerCase().includes(q) ||
        String(ord.id || "").toLowerCase().includes(q) ||
        String(ord._id || "").toLowerCase().includes(q) ||
        (ord.shipping?.name && ord.shipping.name.toLowerCase().includes(q)) ||
        (ord.shipping?.phone && ord.shipping.phone.toLowerCase().includes(q)) ||
        (ord.shipping?.city && ord.shipping.city.toLowerCase().includes(q)) ||
        (ord.shipping?.address && ord.shipping.address.toLowerCase().includes(q)) ||
        (ord.shipping?.pincode && String(ord.shipping.pincode).toLowerCase().includes(q)) ||
        (ord.userEmail && ord.userEmail.toLowerCase().includes(q)) ||
        (ord.paymentReference && ord.paymentReference.toLowerCase().includes(q));
      const matchesStatus = trackingStatusFilter === "all" || ord.status === trackingStatusFilter;
      const matchesPayment = trackingPaymentFilter === "all" || ord.paymentStatus === trackingPaymentFilter;
      return matchesQuery && matchesStatus && matchesPayment;
    });
  }, [adminOrderList, trackingSearchQuery, trackingStatusFilter, trackingPaymentFilter]);

  const handleVerifyPayment = async (orderId, notes = "") => {
    const token = localStorage.getItem("umas:token");
    try {
      const res = await fetch(`${API_BASE}/admin/orders/${orderId}/verify-payment`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ notes, paymentChannel: "Admin Verified" }),
      });
      if (res.ok) {
        fetchAdminData();
        showToast?.("Payment verified! Invoice generated.");
      } else {
        const d = await res.json();
        alert(d.error || "Failed to verify payment.");
      }
    } catch {
      alert("Error verifying payment.");
    }
  };

  const handleRejectPayment = async (orderId) => {
    const token = localStorage.getItem("umas:token");
    try {
      const res = await fetch(`${API_BASE}/admin/orders/${orderId}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ status: "Cancelled" }),
      });
      if (res.ok) {
        fetchAdminData();
        showToast?.("Order cancelled — payment rejected.");
      }
    } catch {
      alert("Error rejecting payment.");
    }
  };

  const handleSaveStock = async (productId) => {
    const newStock = parseInt(stockEditVal, 10);
    if (isNaN(newStock) || newStock < 0) {
      alert("Enter a valid stock number.");
      return;
    }
    await saveProduct({ id: productId, stock: newStock });
    setStockEditId(null);
    setStockEditVal("");
  };

  const handleViewCustomerDetail = async (customer) => {
    setCustomerDetailLoading(true);
    setCustomerDetailModal({ customer, cart: [], orders: [], transactions: [] });
    const token = localStorage.getItem("umas:token");
    const headers = { Authorization: `Bearer ${token}` };
    try {
      const [cartRes, ordersRes] = await Promise.all([
        fetch(`${API_BASE}/admin/customers/${customer.id}/cart`, { headers }),
        fetch(`${API_BASE}/admin/customers/${customer.id}/orders`, { headers }),
      ]);
      const cartData = await cartRes.json();
      const ordersData = await ordersRes.json();
      setCustomerDetailModal({
        customer,
        cart: cartData.cart || [],
        cartTotal: cartData.cartTotal || 0,
        orders: ordersData.orders || [],
        transactions: ordersData.transactions || [],
      });
    } catch (e) {
      console.error("Error loading customer detail:", e);
    } finally {
      setCustomerDetailLoading(false);
    }
  };

  const stockEmergencies = useMemo(
    () => (products || []).filter((p) => p.stock <= (p.lowStockThreshold || 5) || p.status === "Out of Stock" || p.status === "Unavailable"),
    [products]
  );

  const totalAdminAlerts = (pendingPayments?.length || 0) + (stockEmergencies?.length || 0);
  const unreadContacts = (inquiries.contacts || []).filter((c) => c.status !== "Reviewed").length;

  const navItems = [
    ["analytics", "Analytics", BarChart3],
    ["inventory", "Inventory & Categories", Package],
    ["tracking", "Orders & Tracking", MapPin],
    ["payverify", `Verify Payments${pendingPayments.length > 0 ? ` (${pendingPayments.length})` : ""}`, ShieldCheck],
    ["customers", "Customers", Users],
    ["promo", "Hero & Promo", Megaphone],
    ["theme", "Themes", Sparkles],
    ["payments", "Payment Settings", CreditCard],
    ["returns", "Returns", RotateCcw],
    ["reviews", "Reviews", Star],
    ["inquiries", `Inquiries${unreadContacts > 0 ? ` (${unreadContacts})` : ""}`, Mail],
  ];

  return (
    <div className="min-h-screen bg-[#FFFBF7] text-[#23181C] flex flex-col lg:flex-row font-sans">
      {/* Desktop / Laptop Sidebar */}
      <aside className="hidden lg:flex lg:w-64 xl:w-72 bg-[#4F1229] text-[#FFFBF7] flex-col shrink-0 border-r border-[#C9A24D]/30 sticky top-0 h-screen">
        <div className="p-5 border-b border-white/10 flex items-center gap-3">
          <div className="w-10 h-10 rounded-full overflow-hidden border border-[#C9A24D] bg-[#FFFBF7] shrink-0">
            <img src="/logo.png" alt="Uma's Logo" className="w-full h-full object-contain" />
          </div>
          <div className="min-w-0">
            <div className="font-serif text-lg font-bold text-[#E7CF93] truncate">Uma's Control</div>
            <div className="text-[10px] uppercase tracking-[0.2em] text-[#D8BFC8]">Admin Suite</div>
          </div>
        </div>

        <nav className="flex-1 overflow-y-auto p-3 space-y-1">
          {navItems.map(([key, label, Icon]) => {
            const active = adminTab === key;
            return (
              <button
                key={key}
                onClick={() => setAdminTab(key)}
                className={`w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-bold tracking-wide transition-all text-left ${
                  active
                    ? "bg-[#C9A24D] text-[#23181C] shadow-md"
                    : "text-[#F3E6EB] hover:bg-white/10"
                }`}
              >
                <Icon size={16} className="shrink-0" />
                <span className="truncate">{label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-white/10 space-y-2">
          <button
            onClick={() => {
              setEditingProduct(null);
              setProductModalOpen(true);
            }}
            className="w-full bg-[#C9A24D] hover:bg-[#E7CF93] text-[#23181C] font-extrabold text-xs uppercase tracking-wider py-2.5 rounded-full flex items-center justify-center gap-1.5 shadow-sm"
          >
            <Plus size={15} /> Add Product
          </button>
          <button
            onClick={() => setView("home")}
            className="w-full bg-white/10 hover:bg-white/20 text-white text-xs font-semibold py-2.5 rounded-full flex items-center justify-center gap-1.5 transition-colors"
          >
            <ArrowLeft size={14} /> Exit to Storefront
          </button>
        </div>
      </aside>

      {/* Main Content Area (Mobile, Tablet, Laptop, PC) */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Control Bar */}
        <header className="bg-white border-b border-[#EAD7DD] px-4 sm:px-6 py-4 sticky top-0 z-30 shadow-2xs">
          <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
            <div>
              <span className="text-[#8A5A6B] text-[10px] tracking-[0.2em] uppercase font-bold">
                Boutique Admin Controller
              </span>
              <h1 className="font-serif text-xl sm:text-2xl text-[#4F1229] font-bold leading-tight">
                {navItems.find(([k]) => k === adminTab)?.[1] || "Control Center"}
              </h1>
            </div>

            <div className="flex items-center gap-2 sm:gap-3 flex-wrap">
              {/* Alert Bell */}
              <div className="relative">
                <button
                  onClick={() => setAdminNotifOpen((v) => !v)}
                  className={`p-2 sm:px-3.5 sm:py-2 rounded-full border transition-all flex items-center gap-1.5 text-xs font-bold ${
                    totalAdminAlerts > 0
                      ? "bg-[#FDF2F4] border-[#6D1D3A]/40 text-[#6D1D3A]"
                      : "bg-white border-[#EAD7DD] text-[#5C4B51]"
                  }`}
                >
                  <Bell size={16} className={totalAdminAlerts > 0 ? "animate-bounce" : ""} />
                  <span className="hidden sm:inline">Alerts</span>
                  {totalAdminAlerts > 0 && (
                    <span className="bg-[#6D1D3A] text-white text-[10px] font-bold rounded-full px-1.5">
                      {totalAdminAlerts}
                    </span>
                  )}
                </button>

                {adminNotifOpen && (
                  <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white border border-[#EAD7DD] rounded-2xl shadow-2xl z-50 overflow-hidden">
                    <div className="bg-[#4F1229] text-white p-3.5 flex items-center justify-between">
                      <span className="font-serif text-sm font-bold text-[#E7CF93]">Admin Alerts</span>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => {
                            playAdminNotificationSound();
                            showToast?.("Notification chime played!");
                          }}
                          className="text-[10px] bg-white/10 hover:bg-white/20 px-2 py-1 rounded"
                        >
                          Test Sound
                        </button>
                        <button onClick={() => setAdminNotifOpen(false)} className="text-white/80 hover:text-white">
                          <X size={16} />
                        </button>
                      </div>
                    </div>
                    <div className="max-h-80 overflow-y-auto p-3 space-y-3 text-xs">
                      <div>
                        <div className="font-bold text-[#6D1D3A] uppercase text-[10px] mb-1.5">
                          Pending Payment Verifications ({pendingPayments.length})
                        </div>
                        {pendingPayments.length === 0 ? (
                          <div className="text-[#6B5860] bg-[#FFFBF7] p-2.5 rounded-xl border border-[#EAD7DD]">
                            All caught up!
                          </div>
                        ) : (
                          pendingPayments.slice(0, 4).map((p) => (
                            <div key={p.id} className="bg-[#FDF2F4] border border-[#E8CAD4] rounded-xl p-2.5 mb-1.5 flex items-center justify-between gap-2">
                              <div className="min-w-0">
                                <div className="font-bold text-[#4F1229] truncate">{p.shipping?.name || "Customer"}</div>
                                <div className="text-[10px] text-[#6B5860]">{inr(p.total)}</div>
                              </div>
                              <button
                                onClick={() => {
                                  setAdminTab("payverify");
                                  setAdminNotifOpen(false);
                                }}
                                className="bg-[#6D1D3A] text-white text-[10px] font-bold px-2.5 py-1 rounded-lg shrink-0"
                              >
                                Verify
                              </button>
                            </div>
                          ))
                        )}
                      </div>
                      <div>
                        <div className="font-bold text-rose-700 uppercase text-[10px] mb-1.5">
                          Low / Out of Stock ({stockEmergencies.length})
                        </div>
                        {stockEmergencies.length === 0 ? (
                          <div className="text-[#6B5860] bg-[#FFFBF7] p-2.5 rounded-xl border border-[#EAD7DD]">
                            Inventory levels healthy.
                          </div>
                        ) : (
                          stockEmergencies.slice(0, 4).map((item) => (
                            <div key={item.id} className="bg-rose-50 border border-rose-200 rounded-xl p-2.5 mb-1.5 flex items-center justify-between gap-2">
                              <div className="min-w-0">
                                <div className="font-bold text-rose-950 truncate">{item.name}</div>
                                <div className="text-[10px] text-rose-700">Stock: {item.stock}</div>
                              </div>
                              <button
                                onClick={() => {
                                  setEditingProduct(item);
                                  setProductModalOpen(true);
                                  setAdminNotifOpen(false);
                                }}
                                className="bg-rose-600 text-white text-[10px] font-bold px-2.5 py-1 rounded-lg shrink-0"
                              >
                                Restock
                              </button>
                            </div>
                          ))
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </div>

              <button
                onClick={() => {
                  setEditingProduct(null);
                  setProductModalOpen(true);
                }}
                className="lg:hidden bg-[#6D1D3A] text-white font-bold text-xs px-3.5 py-2 rounded-full flex items-center gap-1 shadow-xs"
              >
                <Plus size={14} /> Add
              </button>
              <button
                onClick={() => setView("home")}
                className="lg:hidden bg-[#FDF2F4] border border-[#EAD7DD] text-[#6D1D3A] font-bold text-xs px-3.5 py-2 rounded-full"
              >
                Exit
              </button>
            </div>
          </div>

          {/* Mobile & Tablet Horizontal Scrollable Tabs */}
          <div className="lg:hidden mt-3 flex gap-1.5 overflow-x-auto pb-1 scrollbar-hide" style={{ WebkitOverflowScrolling: "touch" }}>
            {navItems.map(([key, label, Icon]) => {
              const active = adminTab === key;
              return (
                <button
                  key={key}
                  onClick={() => setAdminTab(key)}
                  className={`flex items-center gap-1.5 px-3 py-2 rounded-full text-[11px] font-bold uppercase tracking-wider shrink-0 transition-all border ${
                    active
                      ? "bg-[#6D1D3A] text-white border-[#6D1D3A] shadow-xs"
                      : "bg-[#FFFBF7] text-[#5C4B51] border-[#EAD7DD]"
                  }`}
                >
                  <Icon size={13} /> {label}
                </button>
              );
            })}
          </div>
        </header>

        {/* Active Tab Workspace */}
        <main className="flex-1 p-4 sm:p-6 max-w-7xl w-full mx-auto space-y-6">
          {/* 1. ANALYTICS */}
          {adminTab === "analytics" && (
            <div className="space-y-6">
              <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between bg-white border border-[#EAD7DD] rounded-2xl p-5 shadow-2xs">
                <div>
                  <h2 className="font-serif text-xl text-[#4F1229] font-bold">Business Analytics &amp; Reports</h2>
                  <p className="text-[#6B5860] text-xs mt-0.5">Filter performance across mobile, tablet &amp; desktop.</p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  {["Today", "This Week", "This Month", "This Year"].map((f) => (
                    <button
                      key={f}
                      onClick={() => setAnalyticsFilter(f)}
                      className={`px-3 py-1.5 rounded-full text-xs font-bold transition-colors ${
                        analyticsFilter === f
                          ? "bg-[#6D1D3A] text-white shadow-xs"
                          : "bg-[#FDF2F4] text-[#6D1D3A] hover:bg-[#F8DCE3]"
                      }`}
                    >
                      {f}
                    </button>
                  ))}
                  <button
                    onClick={downloadAnalyticsReport}
                    className="bg-[#C9A24D] hover:bg-[#b8903e] text-[#23181C] px-4 py-1.5 rounded-full text-xs font-extrabold transition-colors"
                  >
                    Export CSV
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                  { label: "Total Revenue", val: inr(stats?.revenue || 0), accent: "text-[#6D1D3A]" },
                  { label: "Total Orders", val: stats?.totalOrders || 0, accent: "text-[#23181C]" },
                  { label: "Total Customers", val: stats?.totalCustomers || customers.length, accent: "text-[#23181C]" },
                  { label: "Pending Orders", val: stats?.pendingOrders || 0, accent: "text-[#C9A24D]" },
                ].map((kpi) => (
                  <div key={kpi.label} className="bg-white border border-[#EAD7DD] p-4 sm:p-5 rounded-2xl shadow-2xs">
                    <div className="text-[#8A5A6B] text-[11px] uppercase tracking-wider font-bold">{kpi.label}</div>
                    <div className={`text-xl sm:text-3xl font-serif font-bold mt-1 ${kpi.accent}`}>{kpi.val}</div>
                  </div>
                ))}
              </div>

              {/* Charts Row */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-white border border-[#EAD7DD] rounded-2xl p-5 shadow-2xs">
                  <h3 className="font-serif text-lg font-bold text-[#4F1229] mb-4">Revenue by Category</h3>
                  {stats?.revenueByCategory && stats.revenueByCategory.length > 0 ? (
                    <div className="h-64 w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={stats.revenueByCategory}>
                          <CartesianGrid strokeDasharray="3 3" stroke="#F0E3E7" />
                          <XAxis dataKey="name" tick={{ fontSize: 11, fill: "#5C4B51" }} />
                          <YAxis tick={{ fontSize: 11, fill: "#5C4B51" }} />
                          <Tooltip formatter={(val) => inr(val)} />
                          <Bar dataKey="value" fill="#6D1D3A" radius={[6, 6, 0, 0]} />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  ) : (
                    <div className="h-52 flex items-center justify-center text-xs text-[#6B5860] bg-[#FFFBF7] rounded-xl border border-dashed border-[#EAD7DD]">
                      No revenue data for this period yet.
                    </div>
                  )}
                </div>

                <div className="bg-white border border-[#EAD7DD] rounded-2xl p-5 shadow-2xs">
                  <h3 className="font-serif text-lg font-bold text-[#4F1229] mb-4">Orders by Status</h3>
                  {stats?.ordersByStatus && stats.ordersByStatus.length > 0 ? (
                    <div className="h-64 w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie data={stats.ordersByStatus} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={85} label>
                            {stats.ordersByStatus.map((_, index) => (
                              <Cell key={index} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                            ))}
                          </Pie>
                          <Tooltip />
                        </PieChart>
                      </ResponsiveContainer>
                    </div>
                  ) : (
                    <div className="h-52 flex items-center justify-center text-xs text-[#6B5860] bg-[#FFFBF7] rounded-xl border border-dashed border-[#EAD7DD]">
                      No order status breakdown for this period yet.
                    </div>
                  )}
                </div>
              </div>

              {stats?.lowStockProducts && stats.lowStockProducts.length > 0 && (
                <div className="bg-rose-50 border border-rose-200 p-4 rounded-2xl">
                  <div className="flex items-center gap-2 text-rose-800 text-xs font-bold uppercase tracking-wider mb-3">
                    <AlertCircle size={16} /> Low Stock Warning
                  </div>
                  <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
                    {stats.lowStockProducts.map((lp) => (
                      <div key={lp._id} className="bg-white p-3 rounded-xl text-xs border border-rose-200 flex justify-between items-center">
                        <span className="text-[#23181C] font-semibold truncate mr-2">{lp.name}</span>
                        <span className="font-bold text-rose-700 shrink-0">Only {lp.stock} left</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* 2. CUSTOMERS */}
          {adminTab === "customers" && (
            <div className="space-y-5">
              <SectionHeader
                title="Verified Customer Database"
                description="Customers who have completed and verified a payment are listed here."
              />

              {customers.length === 0 ? (
                <div className="bg-white border border-[#EAD7DD] rounded-2xl p-10 text-center text-xs text-[#6B5860]">
                  No verified paid customers recorded yet.
                </div>
              ) : (
                <>
                  {/* Desktop Table */}
                  <div className="hidden md:block bg-white border border-[#EAD7DD] rounded-2xl overflow-hidden shadow-2xs">
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs">
                        <thead className="bg-[#4F1229] text-[#E7CF93] uppercase tracking-wider font-bold">
                          <tr>
                            <th className="p-3.5">Full Name</th>
                            <th className="p-3.5">Email</th>
                            <th className="p-3.5">Phone</th>
                            <th className="p-3.5">Joined</th>
                            <th className="p-3.5">Status</th>
                            <th className="p-3.5 text-right">Actions</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#F4E8EC]">
                          {customers.map((c) => (
                            <tr key={c.id} className="hover:bg-[#FDF2F4]/40">
                              <td className="p-3.5 font-bold text-[#23181C]">{c.name}</td>
                              <td className="p-3.5 text-[#5C4B51]">{c.email}</td>
                              <td className="p-3.5 text-[#5C4B51]">{c.phone}</td>
                              <td className="p-3.5 text-[#8A5A6B]">{formatDateTime(c.registrationDate)}</td>
                              <td className="p-3.5">
                                <span
                                  className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                                    c.status === "Active"
                                      ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
                                      : "bg-rose-100 text-rose-800 border border-rose-200"
                                  }`}
                                >
                                  {c.status}
                                </span>
                              </td>
                              <td className="p-3.5 text-right">
                                <div className="inline-flex gap-2">
                                  <button
                                    onClick={() => handleViewCustomerDetail(c)}
                                    className="bg-[#FDF2F4] hover:bg-[#F8DCE3] text-[#6D1D3A] border border-[#E8CAD4] px-3 py-1.5 rounded-lg text-xs font-bold inline-flex items-center gap-1"
                                  >
                                    <ShoppingBag size={12} /> Orders &amp; Cart
                                  </button>
                                  <button
                                    onClick={() => handleToggleCustomerStatus(c.id, c.status)}
                                    className={`px-3 py-1.5 rounded-lg text-xs font-bold border ${
                                      c.status === "Active"
                                        ? "bg-rose-50 text-rose-700 border-rose-200 hover:bg-rose-100"
                                        : "bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100"
                                    }`}
                                  >
                                    {c.status === "Active" ? "Block" : "Unblock"}
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  {/* Mobile / Tablet Customer Cards */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 md:hidden">
                    {customers.map((c) => (
                      <div key={c.id} className="bg-white border border-[#EAD7DD] rounded-2xl p-4 space-y-3 shadow-2xs">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <div className="font-bold text-sm text-[#4F1229] truncate">{c.name}</div>
                            <div className="text-xs text-[#6B5860] truncate">{c.email}</div>
                            <div className="text-xs text-[#6B5860]">{c.phone}</div>
                          </div>
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase shrink-0 ${
                              c.status === "Active" ? "bg-emerald-100 text-emerald-800" : "bg-rose-100 text-rose-800"
                            }`}
                          >
                            {c.status}
                          </span>
                        </div>
                        <div className="flex gap-2 pt-1">
                          <button
                            onClick={() => handleViewCustomerDetail(c)}
                            className="flex-1 bg-[#FDF2F4] text-[#6D1D3A] border border-[#E8CAD4] py-2 rounded-xl text-xs font-bold"
                          >
                            Cart &amp; Orders
                          </button>
                          <button
                            onClick={() => handleToggleCustomerStatus(c.id, c.status)}
                            className={`px-4 py-2 rounded-xl text-xs font-bold border ${
                              c.status === "Active" ? "bg-rose-50 text-rose-700 border-rose-200" : "bg-emerald-50 text-emerald-700 border-emerald-200"
                            }`}
                          >
                            {c.status === "Active" ? "Block" : "Unblock"}
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>
          )}

          {/* 3. INVENTORY & CATEGORIES */}
          {adminTab === "inventory" && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
                <div className="bg-white border border-[#EAD7DD] p-4 rounded-2xl">
                  <div className="text-[10px] uppercase font-bold text-[#8A5A6B]">Total Products</div>
                  <div className="text-2xl font-serif font-bold text-[#4F1229] mt-1">{products.length}</div>
                </div>
                <div className="bg-white border border-[#EAD7DD] p-4 rounded-2xl">
                  <div className="text-[10px] uppercase font-bold text-emerald-700">In Stock</div>
                  <div className="text-2xl font-serif font-bold text-emerald-800 mt-1">
                    {products.filter((p) => p.stock > 5 && p.status !== "Out of Stock").length}
                  </div>
                </div>
                <div className="bg-amber-50/70 border border-amber-200 p-4 rounded-2xl">
                  <div className="text-[10px] uppercase font-bold text-amber-800">Low Stock (&le;5)</div>
                  <div className="text-2xl font-serif font-bold text-amber-900 mt-1">
                    {products.filter((p) => p.stock > 0 && p.stock <= 5).length}
                  </div>
                </div>
                <div className="bg-rose-50 border border-rose-200 p-4 rounded-2xl">
                  <div className="text-[10px] uppercase font-bold text-rose-800">Out of Stock</div>
                  <div className="text-2xl font-serif font-bold text-rose-900 mt-1">
                    {products.filter((p) => p.stock === 0 || p.status === "Out of Stock").length}
                  </div>
                </div>
              </div>

              {/* Category Management Control */}
              <div className="bg-white border border-[#EAD7DD] rounded-2xl p-5 space-y-4 shadow-2xs">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#F4E8EC] pb-3">
                  <div>
                    <h3 className="font-serif text-lg text-[#4F1229] font-bold flex items-center gap-2">
                      <Tag size={16} className="text-[#6D1D3A]" /> Category Management Control
                    </h3>
                    <p className="text-xs text-[#6B5860]">Add or remove storefront categories across all devices.</p>
                  </div>
                  <div className="flex gap-2 w-full sm:w-auto">
                    <input
                      type="text"
                      placeholder="New category..."
                      value={newCategoryInput}
                      onChange={(e) => setNewCategoryInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          onAddCategory?.(newCategoryInput);
                          setNewCategoryInput("");
                        }
                      }}
                      className="bg-[#FFFBF7] border border-[#E5D5DA] px-3.5 py-2 rounded-xl text-xs flex-1 sm:w-52"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        onAddCategory?.(newCategoryInput);
                        setNewCategoryInput("");
                      }}
                      className="bg-[#6D1D3A] hover:bg-[#55142C] text-white font-bold text-xs px-4 py-2 rounded-xl flex items-center gap-1 shrink-0"
                    >
                      <Plus size={14} /> Add
                    </button>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  {categories.map((cat) => (
                    <span
                      key={cat}
                      className="inline-flex items-center gap-2 bg-[#FDF2F4] border border-[#E8CAD4] text-[#4F1229] text-xs px-3.5 py-1.5 rounded-full font-bold"
                    >
                      {cat}
                      {categories.length > 1 && (
                        <button onClick={() => onDeleteCategory?.(cat)} className="text-[#8A5A6B] hover:text-rose-700">
                          <X size={13} />
                        </button>
                      )}
                    </span>
                  ))}
                </div>
              </div>

              {/* Inventory List */}
              <div className="bg-white border border-[#EAD7DD] rounded-2xl p-4 sm:p-5 space-y-4 shadow-2xs">
                <div className="flex flex-col md:flex-row gap-3">
                  <div className="relative flex-1">
                    <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#8A5A6B]" />
                    <input
                      type="text"
                      value={trackingSearchQuery}
                      onChange={(e) => setTrackingSearchQuery(e.target.value)}
                      placeholder="Search inventory by name, category, or ID..."
                      className="w-full bg-[#FFFBF7] border border-[#E5D5DA] rounded-xl pl-10 pr-8 py-2.5 text-xs"
                    />
                  </div>
                  <div className="flex gap-2 overflow-x-auto pb-1">
                    {[
                      ["all", "All"],
                      ["low", "Low Stock"],
                      ["out", "Out of Stock"],
                      ["available", "Available"],
                    ].map(([val, label]) => (
                      <button
                        key={val}
                        onClick={() => setTrackingStatusFilter(val)}
                        className={`px-3 py-2 rounded-xl text-xs font-bold whitespace-nowrap ${
                          trackingStatusFilter === val ? "bg-[#6D1D3A] text-white" : "bg-[#FDF2F4] text-[#6D1D3A]"
                        }`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </div>

                {(() => {
                  const filteredProducts = products.filter((p) => {
                    const q = (trackingSearchQuery || "").toLowerCase();
                    const matchesQ = !q || p.name?.toLowerCase().includes(q) || p.category?.toLowerCase().includes(q) || String(p.id).toLowerCase().includes(q);
                    const matchesFilter =
                      trackingStatusFilter === "all" ||
                      (trackingStatusFilter === "low" && p.stock > 0 && p.stock <= (p.lowStockThreshold || 5)) ||
                      (trackingStatusFilter === "out" && (p.stock === 0 || p.status === "Out of Stock")) ||
                      (trackingStatusFilter === "available" && p.stock > (p.lowStockThreshold || 5) && p.status !== "Out of Stock");
                    return matchesQ && matchesFilter;
                  });

                  return (
                    <>
                      {/* Laptop/PC Sticky Table */}
                      <div className="hidden md:block max-h-[560px] overflow-auto border border-[#EAD7DD] rounded-xl">
                        <table className="w-full text-left text-xs min-w-[760px]">
                          <thead className="bg-[#4F1229] text-[#E7CF93] uppercase font-bold sticky top-0 z-10">
                            <tr>
                              <th className="p-3.5">Product</th>
                              <th className="p-3.5">Details &amp; Description</th>
                              <th className="p-3.5">Category</th>
                              <th className="p-3.5">Price / MRP</th>
                              <th className="p-3.5">Stock</th>
                              <th className="p-3.5">Status</th>
                              <th className="p-3.5 text-right">Actions</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-[#F4E8EC] bg-white">
                            {filteredProducts.map((p) => {
                              const hasDesc = Boolean((p.description || p.desc || "").trim());
                              const specCount = [p.fabric, p.color, p.pattern, p.occasion, p.fit, p.careInstructions].filter((v) => v && v !== "Not specified").length;
                              return (
                                <tr key={p.id} className="hover:bg-[#FDF2F4]/40 align-top">
                                  <td className="p-3.5 font-bold">
                                    <div className="flex items-center gap-3">
                                      <img
                                        src={getImageUrl(p.imageUrl) || "/images/cat-kurtis.jpg"}
                                        alt={p.name}
                                        className="w-11 h-11 object-cover rounded-lg border border-[#EAD7DD] shrink-0"
                                      />
                                      <div className="min-w-0">
                                        <div className="text-[#23181C] truncate max-w-[165px]">{p.name}</div>
                                        <div className="text-[10px] text-[#8A5A6B] font-mono">#{String(p.id).slice(-6)}</div>
                                        {p.sizes?.length > 0 && (
                                          <div className="text-[10px] text-[#6B5860] mt-0.5 truncate max-w-[165px]">
                                            Sizes: {p.sizes.join(", ")}
                                          </div>
                                        )}
                                      </div>
                                    </div>
                                  </td>
                                  <td className="p-3.5 max-w-[260px]">
                                    <p className={`text-[11px] line-clamp-2 ${hasDesc ? "text-[#4A383F]" : "text-rose-600 italic"}`}>
                                      {hasDesc ? (p.description || p.desc) : "Description missing — click Edit"}
                                    </p>
                                    <div className="flex flex-wrap gap-1 mt-1.5">
                                      {p.fabric && <span className="bg-[#FDF2F4] text-[#6D1D3A] px-1.5 py-0.5 rounded text-[10px] font-semibold">{p.fabric}</span>}
                                      {p.color && <span className="bg-[#FFFBF7] border border-[#EAD7DD] text-[#5C4B51] px-1.5 py-0.5 rounded text-[10px]">{p.color}</span>}
                                      <span className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${hasDesc && specCount >= 3 ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-800"}`}>
                                        {specCount}/6 Specs
                                      </span>
                                    </div>
                                  </td>
                                  <td className="p-3.5 text-[#5C4B51] whitespace-nowrap">{p.category}</td>
                                  <td className="p-3.5 whitespace-nowrap">
                                    <div className="font-bold text-[#6D1D3A]">{inr(p.price)}</div>
                                    {Number(p.mrp) > Number(p.price) && (
                                      <div className="text-[10px] text-[#8C7880] line-through">{inr(p.mrp)}</div>
                                    )}
                                  </td>
                                  <td className="p-3.5 whitespace-nowrap">
                                    {stockEditId === p.id ? (
                                      <div className="flex items-center gap-1">
                                        <input
                                          type="number"
                                          min="0"
                                          value={stockEditVal}
                                          onChange={(e) => setStockEditVal(e.target.value)}
                                          className="w-16 border border-[#6D1D3A] rounded px-2 py-1 text-xs"
                                        />
                                        <button onClick={() => handleSaveStock(p.id)} className="bg-emerald-600 text-white p-1 rounded">
                                          <Check size={12} />
                                        </button>
                                        <button onClick={() => setStockEditId(null)} className="bg-stone-200 p-1 rounded">
                                          <X size={12} />
                                        </button>
                                      </div>
                                    ) : (
                                      <div className="flex items-center gap-1.5">
                                        <span className="font-bold">{p.stock}</span>
                                        <button onClick={() => { setStockEditId(p.id); setStockEditVal(String(p.stock)); }} className="text-[#8A5A6B] hover:text-[#6D1D3A]">
                                          <Edit2 size={12} />
                                        </button>
                                      </div>
                                    )}
                                  </td>
                                  <td className="p-3.5 whitespace-nowrap">
                                    <span
                                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                                        p.stock === 0 || p.status === "Out of Stock"
                                          ? "bg-rose-100 text-rose-800"
                                          : "bg-emerald-100 text-emerald-800"
                                      }`}
                                    >
                                      {p.stock === 0 ? "Out of Stock" : p.status || "Available"}
                                    </span>
                                  </td>
                                  <td className="p-3.5 text-right whitespace-nowrap">
                                    <div className="inline-flex gap-1.5">
                                      <button onClick={() => saveProduct({ ...p, stock: p.stock + 10 })} className="bg-[#FDF2F4] text-[#6D1D3A] border border-[#E8CAD4] px-2.5 py-1 rounded-lg font-bold">
                                        +10
                                      </button>
                                      <button
                                        onClick={() => { setEditingProduct(p); setProductModalOpen(true); }}
                                        className="bg-[#4F1229] text-white px-2.5 py-1 rounded-lg font-bold"
                                      >
                                        Edit
                                      </button>
                                      <button onClick={() => deleteProduct(p.id)} className="bg-rose-50 text-rose-700 p-1.5 rounded-lg">
                                        <Trash2 size={13} />
                                      </button>
                                    </div>
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>

                      {/* Mobile & Tablet Cards */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 md:hidden">
                        {filteredProducts.map((p) => {
                          const hasDesc = Boolean((p.description || p.desc || "").trim());
                          const specCount = [p.fabric, p.color, p.pattern, p.occasion, p.fit, p.careInstructions].filter((v) => v && v !== "Not specified").length;
                          return (
                            <div key={p.id} className="bg-[#FFFBF7] border border-[#EAD7DD] rounded-2xl p-3.5 space-y-2.5">
                              <div className="flex gap-3">
                                <img
                                  src={getImageUrl(p.imageUrl) || "/images/cat-kurtis.jpg"}
                                  alt={p.name}
                                  className="w-14 h-16 object-cover rounded-xl border border-[#EAD7DD] shrink-0"
                                />
                                <div className="min-w-0 flex-1">
                                  <div className="flex items-center gap-1.5 flex-wrap">
                                    <span className="text-[9px] font-bold uppercase text-[#6D1D3A] bg-[#FDF2F4] px-2 py-0.5 rounded-full">
                                      {p.category}
                                    </span>
                                    <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded-full ${hasDesc && specCount >= 3 ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-800"}`}>
                                      {specCount}/6 Specs
                                    </span>
                                  </div>
                                  <div className="font-bold text-sm text-[#23181C] truncate mt-1">{p.name}</div>
                                  <div className="flex items-center gap-2 text-xs mt-0.5">
                                    <span className="font-bold text-[#6D1D3A]">{inr(p.price)}</span>
                                    {Number(p.mrp) > Number(p.price) && <span className="text-[10px] text-[#8C7880] line-through">{inr(p.mrp)}</span>}
                                    <span className="text-[#6B5860]">• {p.stock} qty</span>
                                  </div>
                                </div>
                              </div>
                              <p className={`text-[11px] line-clamp-2 ${hasDesc ? "text-[#5C4B51]" : "text-rose-600 italic"}`}>
                                {hasDesc ? (p.description || p.desc) : "Description missing — tap Edit Details"}
                              </p>
                              <div className="flex flex-wrap gap-1 text-[10px]">
                                {p.sizes?.length > 0 && <span className="bg-white border border-[#EAD7DD] px-2 py-0.5 rounded-full text-[#4A383F]">Sizes: {p.sizes.join(", ")}</span>}
                                {p.fabric && <span className="bg-white border border-[#EAD7DD] px-2 py-0.5 rounded-full text-[#6D1D3A]">{p.fabric}</span>}
                                {p.color && <span className="bg-white border border-[#EAD7DD] px-2 py-0.5 rounded-full text-[#5C4B51]">{p.color}</span>}
                              </div>
                              <div className="flex items-center justify-between gap-2 bg-white border border-[#EAD7DD] rounded-xl p-2">
                                <span className="text-xs font-bold text-[#6B5860]">Stock:</span>
                                <div className="flex items-center gap-1.5">
                                  <button onClick={() => saveProduct({ ...p, stock: Math.max(0, p.stock - 1) })} className="w-7 h-7 rounded-lg bg-[#FDF2F4] text-[#6D1D3A] font-bold">-</button>
                                  <span className="w-8 text-center text-xs font-bold">{p.stock}</span>
                                  <button onClick={() => saveProduct({ ...p, stock: p.stock + 1 })} className="w-7 h-7 rounded-lg bg-[#6D1D3A] text-white font-bold">+</button>
                                  <button onClick={() => saveProduct({ ...p, stock: p.stock + 10 })} className="px-2 py-1 rounded-lg bg-[#C9A24D] text-[#23181C] text-[10px] font-bold">+10</button>
                                </div>
                              </div>
                              <div className="flex gap-2">
                                <button
                                  onClick={() => { setEditingProduct(p); setProductModalOpen(true); }}
                                  className="flex-1 bg-[#4F1229] text-white py-2 rounded-xl text-xs font-bold"
                                >
                                  Edit Details
                                </button>
                                <button onClick={() => deleteProduct(p.id)} className="bg-rose-50 text-rose-700 border border-rose-200 px-3 py-2 rounded-xl text-xs font-bold">
                                  Delete
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </>
                  );
                })()}
              </div>
            </div>
          )}

          {/* 4. ORDERS & TRACKING */}
          {adminTab === "tracking" && (
            <div className="space-y-5">
              <SectionHeader
                title="Order Tracking & Fulfillment"
                description="Search orders, print shipping bills, and update courier delivery status."
              />

              <div className="bg-white border border-[#EAD7DD] rounded-2xl p-4 sm:p-5 space-y-3">
                <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
                  <div className="md:col-span-6 relative">
                    <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#8A5A6B]" />
                    <input
                      value={trackingSearchQuery}
                      onChange={(e) => setTrackingSearchQuery(e.target.value)}
                      placeholder="Search by Order #, Customer, Phone, City..."
                      className="w-full bg-[#FFFBF7] border border-[#E5D5DA] rounded-xl pl-9 pr-4 py-2.5 text-xs"
                    />
                  </div>
                  <select
                    value={trackingStatusFilter}
                    onChange={(e) => setTrackingStatusFilter(e.target.value)}
                    className="md:col-span-3 bg-[#FFFBF7] border border-[#E5D5DA] rounded-xl px-3 py-2.5 text-xs"
                  >
                    <option value="all">All Delivery Statuses</option>
                    {["Placed", "Processing", "Packed", "Shipped", "Dispatched", "Out for Delivery", "Delivered", "Cancelled"].map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                  <select
                    value={trackingPaymentFilter}
                    onChange={(e) => setTrackingPaymentFilter(e.target.value)}
                    className="md:col-span-3 bg-[#FFFBF7] border border-[#E5D5DA] rounded-xl px-3 py-2.5 text-xs"
                  >
                    <option value="all">All Payment Statuses</option>
                    <option value="paid">Paid</option>
                    <option value="pending">Pending</option>
                    <option value="verification_requested">Verification Requested</option>
                  </select>
                </div>
                <form onSubmit={handleDirectTrack} className="flex flex-wrap gap-2 items-center justify-between pt-2 border-t border-[#F4E8EC]">
                  <div className="flex gap-2">
                    <input
                      value={directTrackInput}
                      onChange={(e) => setDirectTrackInput(e.target.value)}
                      placeholder="Exact Order #..."
                      className="bg-[#FFFBF7] border border-[#E5D5DA] rounded-xl px-3 py-1.5 text-xs w-44"
                    />
                    <button type="submit" className="bg-[#6D1D3A] text-white text-xs font-bold px-4 py-1.5 rounded-xl">
                      Find Order
                    </button>
                  </div>
                  <button type="button" onClick={fetchAdminData} className="text-xs font-bold text-[#6D1D3A] flex items-center gap-1">
                    <RefreshCw size={13} /> Refresh ({filteredTrackingOrders.length})
                  </button>
                </form>
              </div>

              <div className="space-y-4">
                {filteredTrackingOrders.map((order) => (
                  <div key={order.id} className="bg-white border border-[#EAD7DD] rounded-2xl p-4 sm:p-5 space-y-3 shadow-2xs">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-bold text-[#4F1229] text-base">#{order.orderNumber}</span>
                          <span className="bg-[#FDF2F4] text-[#6D1D3A] text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-full">
                            {order.paymentMethod?.toUpperCase()}
                          </span>
                          <span className="bg-emerald-50 text-emerald-800 text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-full">
                            {order.status}
                          </span>
                          <span className="font-bold text-xs text-[#6D1D3A]">{inr(order.total)}</span>
                        </div>
                        <div className="text-xs text-[#6B5860] mt-1">
                          {order.shipping?.name} • {order.shipping?.phone} • {order.shipping?.city} - {order.shipping?.pincode}
                        </div>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        <button
                          onClick={() => setSelectedAdminBillOrder(order)}
                          className="bg-[#4F1229] text-[#E7CF93] text-xs font-bold px-3.5 py-2 rounded-xl flex items-center gap-1.5"
                        >
                          <Printer size={14} /> Bill
                        </button>
                        <button
                          onClick={() => setTrackingOrder(order)}
                          className="bg-[#C9A24D] text-[#23181C] text-xs font-bold px-3.5 py-2 rounded-xl flex items-center gap-1.5"
                        >
                          <Truck size={14} /> Timeline
                        </button>
                      </div>
                    </div>

                    <div className="flex flex-col sm:flex-row gap-2 pt-2 border-t border-[#F4E8EC]">
                      <select
                        value={statusUpdate[order.id] || order.status}
                        onChange={(e) => setStatusUpdate({ ...statusUpdate, [order.id]: e.target.value })}
                        className="flex-1 bg-[#FFFBF7] border border-[#E5D5DA] rounded-xl px-3 py-2 text-xs"
                      >
                        {["Placed", "Processing", "Packed", "Shipped", "Dispatched", "Out for Delivery", "Delivered", "Cancelled"].map((s) => (
                          <option key={s} value={s}>{s}</option>
                        ))}
                      </select>
                      <button
                        onClick={() => handleUpdateOrderStatusAdmin(order.id, statusUpdate[order.id] || order.status)}
                        className="bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold px-5 py-2 rounded-xl"
                      >
                        Update Status
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {trackingOrder && (
                <div className="bg-white border-2 border-[#6D1D3A]/30 rounded-2xl p-5 space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="font-serif text-lg font-bold text-[#4F1229]">
                      Live Timeline: #{trackingOrder.orderNumber}
                    </h3>
                    <button onClick={() => setTrackingOrder(null)} className="text-xs font-bold text-[#6D1D3A]">
                      Close
                    </button>
                  </div>
                  {trackingLoading ? (
                    <div className="text-xs text-[#6B5860]">Loading timeline...</div>
                  ) : trackingDetails?.timeline?.length > 0 ? (
                    <div className="space-y-2">
                      {trackingDetails.timeline.map((ev, i) => (
                        <div key={i} className="bg-[#FFFBF7] border border-[#EAD7DD] rounded-xl p-3 text-xs flex justify-between gap-2">
                          <div>
                            <span className="font-bold text-[#4F1229]">{ev.status}</span> — {ev.description}
                          </div>
                          <span className="text-[#8A5A6B] shrink-0">{formatDateTime(ev.timestamp)}</span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-xs text-[#6B5860]">No tracking events yet.</div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* 5. PAYMENT VERIFICATION */}
          {adminTab === "payverify" && (
            <div className="space-y-5">
              <SectionHeader
                title="Payment Verification"
                description="Review pending payment requests and verify customer orders."
              />
              <div className="flex flex-wrap gap-2 items-center">
                <select
                  value={paymentVerificationMethod}
                  onChange={(e) => setPaymentVerificationMethod(e.target.value)}
                  className="bg-white border border-[#E5D5DA] rounded-xl px-3.5 py-2 text-xs"
                >
                  <option value="all">All Methods</option>
                  <option value="online">Razorpay (Online)</option>
                  <option value="cod">Cash on Delivery</option>
                </select>
                <button onClick={fetchAdminData} className="bg-[#FDF2F4] text-[#6D1D3A] px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5">
                  <RefreshCw size={13} /> Refresh
                </button>
              </div>
              {pendingPayments.length === 0 ? (
                <div className="bg-white border border-[#EAD7DD] rounded-2xl p-10 text-center text-xs text-[#6B5860]">
                  <ShieldCheck size={32} className="mx-auto mb-2 text-emerald-600" />
                  No pending payment verifications!
                </div>
              ) : (
                <div className="space-y-4">
                  {pendingPayments.map((order) => (
                    <div key={order.id} className="bg-white border border-[#C9A24D] rounded-2xl p-5 space-y-3">
                      <div className="flex flex-wrap justify-between gap-2">
                        <div>
                          <span className="font-bold text-[#4F1229]">#{order.orderNumber}</span> •{" "}
                          <span className="text-xs text-[#6B5860]">{order.customer?.name}</span>
                        </div>
                        <div className="font-bold text-[#6D1D3A] text-base">{inr(order.total)}</div>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        <button
                          onClick={() => {
                            const notes = window.prompt("Verification notes (optional):", "") || "";
                            handleVerifyPayment(order.id, notes);
                          }}
                          className="flex-1 bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-2.5 px-4 rounded-xl text-xs flex items-center justify-center gap-1.5"
                        >
                          <CheckCircle size={14} /> Verify &amp; Approve
                        </button>
                        <button
                          onClick={() => handleRejectPayment(order.id)}
                          className="flex-1 bg-rose-600 hover:bg-rose-500 text-white font-bold py-2.5 px-4 rounded-xl text-xs flex items-center justify-center gap-1.5"
                        >
                          <XCircle size={14} /> Reject
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* 6. PROMO & HERO */}
          {adminTab === "promo" && (
            <PromoShowcaseManager promoSettings={promoSettings} onPromoUpdated={onPromoUpdated} showToast={showToast} />
          )}

          {/* 7. THEME MANAGER */}
          {adminTab === "theme" && (
            <AdminThemeManager activeTheme={activeTheme} onThemeUpdated={onThemeUpdated} showToast={showToast} />
          )}

          {/* 9. PAYMENT SETTINGS */}
          {adminTab === "payments" && (
            <form onSubmit={handleSavePaymentSettings} className="space-y-5 max-w-xl">
              <div className="bg-white p-6 rounded-2xl border border-[#EAD7DD] space-y-4">
                <h2 className="font-serif text-xl text-[#4F1229] font-bold">Checkout Payment Controls</h2>
                {[
                  { key: "cod", label: "Cash on Delivery (COD)" },
                  { key: "online", label: "Razorpay Online (UPI, Cards, NetBanking)" },
                ].map(({ key, label }) => (
                  <div key={key} className="bg-[#FFFBF7] p-4 rounded-xl border border-[#EAD7DD] space-y-2">
                    <label className="flex items-center justify-between text-xs font-bold uppercase text-[#4F1229] cursor-pointer">
                      <span>{label}</span>
                      <input
                        type="checkbox"
                        className="accent-[#6D1D3A]"
                        checked={paymentSettings[key]?.enabled !== false}
                        onChange={(e) =>
                          setPaymentSettings({
                            ...paymentSettings,
                            [key]: { ...paymentSettings[key], enabled: e.target.checked },
                          })
                        }
                      />
                    </label>
                    <input
                      placeholder="Custom status message"
                      value={paymentSettings[key]?.customMessage || ""}
                      onChange={(e) =>
                        setPaymentSettings({
                          ...paymentSettings,
                          [key]: { ...paymentSettings[key], customMessage: e.target.value },
                        })
                      }
                      className="w-full bg-white border border-[#E5D5DA] p-2 text-xs rounded-xl"
                    />
                  </div>
                ))}
              </div>
              <button type="submit" className="bg-[#6D1D3A] text-white font-bold px-6 py-3 rounded-full text-xs">
                Save Payment Settings
              </button>
            </form>
          )}

          {/* 10. RETURNS (Responsive Table + Mobile Cards) */}
          {adminTab === "returns" && (
            <div className="space-y-5">
              <SectionHeader title="Return Claims & Refunds" description="Inspect return requests and approve or reject claims." />
              {returnReqs.length === 0 ? (
                <div className="bg-white border border-[#EAD7DD] rounded-2xl p-10 text-center text-xs text-[#6B5860]">
                  No return claims submitted.
                </div>
              ) : (
                <>
                  <div className="hidden md:block bg-white border border-[#EAD7DD] rounded-2xl overflow-hidden">
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs">
                        <thead className="bg-[#4F1229] text-[#E7CF93] uppercase font-bold">
                          <tr>
                            <th className="p-3.5">Order #</th>
                            <th className="p-3.5">Product</th>
                            <th className="p-3.5">Phone</th>
                            <th className="p-3.5">Reason</th>
                            <th className="p-3.5">Status</th>
                            <th className="p-3.5 text-right">Action</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#F4E8EC]">
                          {returnReqs.map((r) => (
                            <tr key={r._id}>
                              <td className="p-3.5 font-bold text-[#6D1D3A]">#{r.order_number}</td>
                              <td className="p-3.5 font-medium">{r.product_name}</td>
                              <td className="p-3.5">{r.customer_phone}</td>
                              <td className="p-3.5">{r.reason}</td>
                              <td className="p-3.5 font-bold">{r.status}</td>
                              <td className="p-3.5 text-right space-x-2">
                                <button onClick={() => handleUpdateReturnStatus(r._id, "Approved", "Verified")} className="bg-emerald-600 text-white px-3 py-1 rounded-lg font-bold">
                                  Approve
                                </button>
                                <button onClick={() => handleUpdateReturnStatus(r._id, "Rejected", "Declined")} className="bg-rose-600 text-white px-3 py-1 rounded-lg font-bold">
                                  Reject
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 md:hidden">
                    {returnReqs.map((r) => (
                      <div key={r._id} className="bg-white border border-[#EAD7DD] rounded-2xl p-4 space-y-2 text-xs">
                        <div className="flex justify-between font-bold text-[#4F1229]">
                          <span>#{r.order_number}</span>
                          <span>{r.status}</span>
                        </div>
                        <div className="font-semibold">{r.product_name}</div>
                        <div className="text-[#6B5860]">{r.reason} • {r.customer_phone}</div>
                        <div className="flex gap-2 pt-2">
                          <button onClick={() => handleUpdateReturnStatus(r._id, "Approved", "Verified")} className="flex-1 bg-emerald-600 text-white py-2 rounded-xl font-bold">
                            Approve
                          </button>
                          <button onClick={() => handleUpdateReturnStatus(r._id, "Rejected", "Declined")} className="flex-1 bg-rose-600 text-white py-2 rounded-xl font-bold">
                            Reject
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>
          )}

          {/* 11. REVIEWS */}
          {adminTab === "reviews" && (
            <div className="space-y-5">
              <SectionHeader title="Customer Reviews Moderation" description="Approve, hide, or edit customer product reviews." />
              <div className="grid sm:grid-cols-2 gap-4">
                {reviews.map((rev) => (
                  <div key={rev._id} className="bg-white p-5 rounded-2xl border border-[#EAD7DD] space-y-2">
                    <div className="flex justify-between items-center">
                      <span className="font-bold text-[#4F1229] text-sm">{rev.user_name}</span>
                      <RatingStars rating={rev.rating} size={14} />
                    </div>
                    <p className="text-xs text-[#5C4B51]">{rev.comment}</p>
                    <div className="flex gap-2 pt-1">
                      <button onClick={() => handleUpdateReviewStatus(rev._id, "Approved")} className="bg-emerald-600 text-white text-[10px] font-bold px-3 py-1.5 rounded-lg">Approve</button>
                      <button onClick={() => handleUpdateReviewStatus(rev._id, "Hidden")} className="bg-stone-200 text-stone-700 text-[10px] font-bold px-3 py-1.5 rounded-lg">Hide</button>
                      <button onClick={() => setEditingAdminReview(rev)} className="bg-[#FDF2F4] text-[#6D1D3A] border border-[#E8CAD4] text-[10px] font-bold px-3 py-1.5 rounded-lg">
                        Edit
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 12. CUSTOMER INQUIRIES & NEWSLETTER */}
          {adminTab === "inquiries" && (
            <div className="space-y-6">
              <SectionHeader
                title="Customer Inquiries & Newsletter"
                description="View contact form inquiries and email newsletter subscribers."
              />

              <div className="grid lg:grid-cols-2 gap-6">
                <div className="bg-white border border-[#EAD7DD] rounded-2xl p-5 space-y-3">
                  <h3 className="font-serif text-lg font-bold text-[#4F1229] flex items-center gap-2">
                    <MessageSquare size={16} className="text-[#6D1D3A]" /> Contact Messages ({inquiries.contacts.length})
                  </h3>
                  {inquiries.contacts.length === 0 ? (
                    <div className="text-xs text-[#6B5860]">No contact messages yet.</div>
                  ) : (
                    <div className="space-y-3 max-h-96 overflow-y-auto">
                      {inquiries.contacts.map((c) => (
                        <div key={c._id} className="bg-[#FFFBF7] border border-[#EAD7DD] rounded-xl p-3.5 text-xs space-y-1.5">
                          <div className="flex justify-between items-center">
                            <span className="font-bold text-[#4F1229]">{c.name} ({c.email})</span>
                            <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${c.status === "Reviewed" ? "bg-emerald-100 text-emerald-800" : "bg-amber-100 text-amber-800"}`}>
                              {c.status}
                            </span>
                          </div>
                          {c.subject && <div className="font-semibold text-[#6D1D3A]">{c.subject}</div>}
                          <p className="text-[#5C4B51]">{c.message}</p>
                          {c.status !== "Reviewed" && (
                            <button
                              onClick={() => handleMarkInquiryReviewed(c._id)}
                              className="text-[11px] font-bold text-emerald-700 hover:underline"
                            >
                              Mark as Reviewed ✓
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="bg-white border border-[#EAD7DD] rounded-2xl p-5 space-y-3">
                  <h3 className="font-serif text-lg font-bold text-[#4F1229] flex items-center gap-2">
                    <Mail size={16} className="text-[#6D1D3A]" /> Newsletter Subscribers ({inquiries.newsletters.length})
                  </h3>
                  {inquiries.newsletters.length === 0 ? (
                    <div className="text-xs text-[#6B5860]">No newsletter subscribers yet.</div>
                  ) : (
                    <div className="space-y-2 max-h-96 overflow-y-auto">
                      {inquiries.newsletters.map((n) => (
                        <div key={n._id} className="bg-[#FFFBF7] border border-[#EAD7DD] rounded-xl px-3.5 py-2.5 text-xs flex justify-between items-center">
                          <span className="font-semibold text-[#23181C]">{n.email}</span>
                          <span className="text-[10px] text-[#8A5A6B]">{formatDateTime(n.created_at)}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* Modals */}
      {productModalOpen && ProductFormModal && (
        <ProductFormModal
          product={editingProduct}
          categories={categories}
          onClose={() => setProductModalOpen(false)}
          onSave={saveProduct}
        />
      )}

      {editingAdminReview && WriteReviewModal && (
        <WriteReviewModal
          editingReview={editingAdminReview}
          onClose={() => setEditingAdminReview(null)}
          onSubmitted={fetchAdminData}
        />
      )}

      {customerDetailModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
          <div className="bg-white border border-[#EAD7DD] rounded-2xl w-full max-w-3xl max-h-[90vh] overflow-y-auto shadow-2xl">
            <div className="flex items-center justify-between p-5 border-b border-[#EAD7DD]">
              <div>
                <h2 className="font-serif text-xl text-[#4F1229] font-bold">{customerDetailModal.customer.name}</h2>
                <p className="text-xs text-[#6B5860]">{customerDetailModal.customer.email} • {customerDetailModal.customer.phone}</p>
              </div>
              <button onClick={() => setCustomerDetailModal(null)} className="text-[#8A5A6B] hover:text-[#4F1229]">
                <X size={20} />
              </button>
            </div>
            {customerDetailLoading ? (
              <div className="p-10 text-center text-xs text-[#6B5860]">Loading customer data...</div>
            ) : (
              <div className="p-5 space-y-5 text-xs">
                <div>
                  <h3 className="font-bold text-[#4F1229] uppercase tracking-wider mb-2">Current Cart</h3>
                  {customerDetailModal.cart.length === 0 ? (
                    <div className="bg-[#FFFBF7] p-4 rounded-xl border border-[#EAD7DD] text-center text-[#6B5860]">Cart is empty</div>
                  ) : (
                    <div className="space-y-2">
                      {customerDetailModal.cart.map((item) => (
                        <div key={item.cartItemId} className="bg-[#FFFBF7] p-3 rounded-xl border border-[#EAD7DD] flex justify-between">
                          <span>{item.productName} ({item.size}) × {item.quantity}</span>
                          <span className="font-bold text-[#6D1D3A]">{inr(item.lineTotal)}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
                <div>
                  <h3 className="font-bold text-[#4F1229] uppercase tracking-wider mb-2">Order History</h3>
                  {customerDetailModal.orders.length === 0 ? (
                    <div className="bg-[#FFFBF7] p-4 rounded-xl border border-[#EAD7DD] text-center text-[#6B5860]">No orders yet</div>
                  ) : (
                    <div className="space-y-2">
                      {customerDetailModal.orders.map((ord) => (
                        <div key={ord.id} className="bg-[#FFFBF7] p-3.5 rounded-xl border border-[#EAD7DD] space-y-1">
                          <div className="flex justify-between font-bold text-[#4F1229]">
                            <span>#{ord.orderNumber} • {ord.status}</span>
                            <span>{inr(ord.total)}</span>
                          </div>
                          {downloadSingleInvoice && (
                            <button onClick={() => downloadSingleInvoice(ord)} className="text-[#6D1D3A] hover:underline inline-flex items-center gap-1 font-semibold">
                              <FileText size={12} /> Download Invoice
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {selectedAdminBillOrder && AdminPurchaseBillModal && (
        <AdminPurchaseBillModal order={selectedAdminBillOrder} onClose={() => setSelectedAdminBillOrder(null)} />
      )}
    </div>
  );
}
