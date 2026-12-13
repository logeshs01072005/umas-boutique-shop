import React, { useState, useEffect, useMemo, useRef } from "react";
import { Bot, ChevronLeft, ChevronRight, Image as ImageIcon, Send, X, Trash2 } from "lucide-react";
import { API_BASE, CATEGORY_EMOJI, getCategoryFallbackImage, getImageUrl, WHATSAPP_NUMBER } from "../utils/boutique";

export function WhatsAppIcon({ size = 20, className = "" }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" className={className}>
      <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946.003-6.556 5.338-11.891 11.893-11.891 3.181.001 6.167 1.24 8.413 3.488 2.245 2.248 3.481 5.236 3.48 8.414-.003 6.557-5.338 11.892-11.893 11.892-1.99-.001-3.951-.5-5.688-1.448l-6.305 1.654zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884-.001 2.225.651 3.891 1.746 5.634l-.999 3.648 3.742-.981zm11.387-5.464c-.074-.124-.272-.198-.57-.347-.297-.149-1.758-.868-2.031-.967-.272-.099-.47-.149-.669.149-.198.297-.768.967-.941 1.165-.173.198-.347.223-.644.074-.297-.149-1.255-.462-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.521.151-.172.2-.296.3-.495.099-.198.05-.372-.025-.521-.075-.148-.669-1.611-.916-2.206-.242-.579-.487-.501-.669-.51l-.57-.01c-.198 0-.52.074-.792.372s-1.04 1.016-1.04 2.479 1.065 2.876 1.213 3.074c.149.198 2.095 3.2 5.076 4.487.709.306 1.263.489 1.694.626.712.226 1.36.194 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.695.248-1.29.173-1.414z" />
    </svg>
  );
}

export default function WhatsAppSupportWidget({
  products = [],
  categories = [],
  openProduct,
  setView,
  setCategoryFilter,
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [activeTab, setActiveTab] = useState("ai");

  const catNames = useMemo(
    () => (categories && categories.length > 0 ? categories : ["Sarees", "Lehengas", "Kurtis", "Western Wear"]),
    [categories]
  );

  const welcomeText = useMemo(() => {
    const catList = catNames.slice(0, 4).join(", ");
    return `Hello! Welcome to Uma's Fashion & Boutique. I am your boutique AI stylist. Ask me about ${catList}, Sizing (cm), Offers (UMA15 / UMA20), or Track an Order!`;
  }, [catNames]);

  const makeMsg = (sender, text, extras = {}) => ({
    sender,
    text,
    time: new Date().toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", hour12: true }),
    ...extras,
  });

  const [chatMessages, setChatMessages] = useState(() => [makeMsg("bot", welcomeText)]);
  const [inputMsg, setInputMsg] = useState("");
  const [attachedImage, setAttachedImage] = useState(null);
  const [isTyping, setIsTyping] = useState(false);
  const fileInputRef = useRef(null);
  const chatEndRef = useRef(null);
  const faqScrollRef = useRef(null);

  const scrollFaqs = (direction) => {
    if (faqScrollRef.current) {
      faqScrollRef.current.scrollBy({
        left: direction === "left" ? -180 : 180,
        behavior: "smooth",
      });
    }
  };

  useEffect(() => {
    setChatMessages([makeMsg("bot", welcomeText)]);
  }, [welcomeText]);

  useEffect(() => {
    if (isOpen) {
      chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [chatMessages, isOpen, isTyping]);

  const handleClearChat = () => {
    setChatMessages([makeMsg("bot", welcomeText)]);
  };

  const handleImageAttach = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => {
        setAttachedImage(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const FAQS = useMemo(() => {
    const catFaqs = catNames.map((cat) => ({
      label: `${CATEGORY_EMOJI[cat] || "🛍️"} ${cat}`,
      query: `Show me ${cat}`,
    }));
    return [
      ...catFaqs,
      { label: "🆕 New Arrivals", query: "Show new arrivals" },
      { label: "⭐ Bestsellers", query: "Show bestsellers" },
      { label: "🎁 Gift Ideas", query: "Gift ideas" },
      { label: "💰 Budget Picks", query: "Products under 2000" },
      { label: "🏷️ Offers", query: "Any discount or coupon code?" },
      { label: "💳 Payment", query: "What payment types are accepted?" },
      { label: "📦 Track Order", query: "Track my order status" },
      { label: "📏 Size Guide", query: "Size guide measurements in cm" },
      { label: "🚚 Delivery", query: "Delivery timeframe" },
      { label: "🔄 Returns", query: "Return policy" },
    ];
  }, [catNames]);

  const handleSendMessage = async (textToSend) => {
    const msg = textToSend || inputMsg.trim();
    if (!msg && !attachedImage) return;

    const imgPayload = attachedImage;
    const userMsg = makeMsg("user", msg, { image: imgPayload });
    setChatMessages((prev) => [...prev, userMsg]);
    if (!textToSend) setInputMsg("");
    setAttachedImage(null);
    setIsTyping(true);

    const lower = (msg || "").trim().toLowerCase();

    // Live Backend Order Tracking Lookup if user shares an Order ID/Number
    const orderNumMatch = msg.match(/\b(UMA-[A-Z0-9-]+|\d{4,8})\b/i);
    if (!imgPayload && (lower.includes("track") || lower.includes("order")) && orderNumMatch) {
      const orderRef = orderNumMatch[1];
      try {
        const token = localStorage.getItem("umas:token");
        const res = await fetch(`${API_BASE}/orders/${encodeURIComponent(orderRef)}/tracking`, {
          headers: token ? { Authorization: `Bearer ${token}` } : {},
        });
        const data = await res.json();
        setIsTyping(false);
        if (res.ok && data.tracking) {
          setChatMessages((prev) => [
            ...prev,
            makeMsg(
              "bot",
              `📦 Live Status for Order #${data.tracking.order_number || orderRef}:\n• Current Status: ${data.tracking.current_status}\n• Carrier: ${data.tracking.carrier || "Express Delivery"}\n\nYou can also view full step-by-step updates on the Track Order page!`,
              { trackLink: true }
            ),
          ]);
          return;
        }
      } catch {
        // Fallback to standard bot flow
      }
    }

    setTimeout(() => {
      let botResponse = "";
      let matchedProds = [];
      const isPhoto = Boolean(imgPayload);
      let catLink = null;
      let trackLink = false;

      if (imgPayload) {
        botResponse =
          "📸 Thank you for sharing this inspiration photo! For custom design matching, blouse tailoring, and instant ordering from this picture, connect with our human stylist on WhatsApp:";
      } else if (!lower || /^(hi|hello|hey|vanakkam|namaste|good\s*(morning|afternoon|evening)|hola)\b/i.test(lower)) {
        botResponse =
          "👋 Hello & welcome to Uma's Fashion & Boutique! How may I style you today?\n\nAsk me about:\n• 🥻 Kanjivaram Sarees, Kurtis, Lehengas & Western Wear\n• 🏷️ First-Purchase & Festive Coupon Codes\n• 📏 Size Guide in cm (Bust, Waist, Hip)\n• 📦 Live Order Tracking (share your Order #)\n• 🚚 Free Pan-India Delivery & 7-Day Returns";
      } else if (lower.includes("offer") || lower.includes("discount") || lower.includes("coupon") || lower.includes("promo") || lower.includes("code") || lower.includes("sale") || lower.includes("deal")) {
        botResponse =
          "🎉 Exclusive Boutique Privileges:\n• First Purchase Offer: Use code UMA15 for 15% OFF\n• Storewide Offer: Use code UMA20 for FLAT 20% OFF\n• 🚚 100% Free Pan-India Shipping on all orders!";
      } else if (lower.includes("new arrival") || lower.includes("latest") || lower.includes("new in")) {
        matchedProds = (products || []).filter((p) => p.tag === "New");
        if (matchedProds.length === 0) matchedProds = (products || []).slice(0, 4);
        else matchedProds = matchedProds.slice(0, 4);
        botResponse = "✨ Here are our latest New Arrivals fresh into Uma's Boutique:";
      } else if (lower.includes("bestseller") || lower.includes("trending") || lower.includes("popular") || lower.includes("gift")) {
        matchedProds = (products || []).filter((p) => p.tag === "Bestseller");
        if (matchedProds.length === 0) matchedProds = (products || []).slice(0, 4);
        else matchedProds = matchedProds.slice(0, 4);
        botResponse = "⭐ Here are our most-loved Boutique Bestsellers & Gift Favorites:";
      } else if (lower.includes("price") || lower.includes("cost") || lower.includes("rate") || lower.includes("budget") || lower.includes("under") || lower.includes("cheap")) {
        if (products && products.length > 0) {
          matchedProds = [...products].sort((a, b) => Number(a.price) - Number(b.price)).slice(0, 4);
          botResponse = "🏷️ Our curated women's pieces start from ₹899! Here are our best-value picks:";
        } else {
          botResponse = "🏷️ Our boutique designs start from ₹899 with authentic craftsmanship! Browse our Shop page to explore all prices.";
        }
      } else if (lower.includes("payment") || lower.includes("pay") || lower.includes("upi") || lower.includes("card") || lower.includes("cod") || lower.includes("razorpay")) {
        botResponse =
          "💳 Accepted Payment Methods:\n• Razorpay Online (UPI: GPay, PhonePe, Paytm, BHIM)\n• Credit & Debit Cards (Visa, MasterCard, RuPay)\n• NetBanking\n• Cash on Delivery (COD) across India";
      } else if (lower.includes("track") || lower.includes("status") || lower.includes("where is my order") || lower.includes("my order")) {
        trackLink = true;
        botResponse =
          "📦 Live Order Tracking:\nType your Order Number here (e.g., UMA-1001) for instant status, or open our dedicated Track Order page below!";
      } else if (lower.includes("cancel") || lower.includes("modify") || lower.includes("change address")) {
        botResponse =
          "⚠️ Order Modifications:\nOrders can be modified or cancelled within 12 hours before courier dispatch. Switch to the 'Human Assistant' tab to message our support team with your Order #.";
      } else if (lower.includes("size") || lower.includes("cm") || lower.includes("fit") || lower.includes("measurement") || lower.includes("chart")) {
        botResponse =
          "📏 Standard Boutique Measurements (cm):\n• S: Bust 86-89cm, Waist 71-74cm\n• M: Bust 91-94cm, Waist 76-79cm\n• L: Bust 97-102cm, Waist 81-86cm\n• XL: Bust 104-109cm, Waist 89-94cm\n• XXL: Bust 112-117cm, Waist 97-102cm\nClick 'Size Guide (cm)' on any product page for full charts!";
      } else if (lower.includes("ship") || lower.includes("deliver") || lower.includes("time") || lower.includes("dispatch") || lower.includes("courier")) {
        botResponse =
          "🚚 100% Free Pan-India Express Shipping! Orders dispatch within 1–2 business days and arrive in 3–5 business days.";
      } else if (lower.includes("return") || lower.includes("refund") || lower.includes("exchange")) {
        botResponse =
          "🔄 7-Day Easy Returns & Exchanges on unworn items with original tags intact. Submit a request anytime from My Account → Orders.";
      } else if (lower.includes("contact") || lower.includes("call") || lower.includes("whatsapp") || lower.includes("human") || lower.includes("agent") || lower.includes("number") || lower.includes("help")) {
        botResponse =
          `💬 Tap 'Human Assistant' above or message our fashion consultant directly on WhatsApp at +91 ${WHATSAPP_NUMBER}!`;
      } else {
        const fashionStopWords = new Set([
          "show", "me", "the", "a", "an", "in", "of", "to", "for", "with", "and", "or",
          "have", "any", "some", "i", "want", "need", "looking", "can", "you", "please",
          "tell", "give", "get", "do", "does", "what", "is", "are", "about", "collection",
          "item", "items", "product", "products", "designs", "wear", "cloth", "clothes",
        ]);

        const cleanQuery = lower.replace(/[^a-z0-9\s]/g, " ").trim();

        const categorySynonyms = {
          sarees: ["saree", "sari", "sarees", "saris", "kanjivaram", "kanjeevaram", "banarasi"],
          lehengas: ["lehenga", "lehengas", "choli", "ghagra"],
          kurtis: ["kurti", "kurtis", "kurta", "kurtas", "tunic", "chikankari", "anarkali"],
          tops: ["top", "tops", "blouse", "crop top"],
          "western wear": ["western wear", "western", "dress", "dresses", "gown", "wrap dress"],
          accessories: ["accessories", "accessory", "jewellery", "jewelry", "choker", "earring", "jhumka", "clutch"],
          footwear: ["footwear", "shoes", "sandals", "heels", "juttis"],
        };

        let targetCat = null;
        for (const cat of catNames) {
          const cLow = cat.toLowerCase();
          if (cleanQuery.includes(cLow)) {
            targetCat = cat;
            break;
          }
        }
        if (!targetCat) {
          for (const cat of catNames) {
            const cLow = cat.toLowerCase();
            const syns = categorySynonyms[cLow] || [cLow];
            const words = cleanQuery.split(/\s+/);
            if (syns.some((syn) => cleanQuery.includes(syn) || words.includes(syn))) {
              targetCat = cat;
              break;
            }
          }
        }

        if (targetCat) {
          catLink = targetCat;
          const catLow = targetCat.toLowerCase();
          const catMatches = (products || []).filter((p) => {
            const pCat = (p.category || "").toLowerCase();
            return pCat === catLow || pCat.includes(catLow) || catLow.includes(pCat);
          });

          if (catMatches.length > 0) {
            matchedProds = catMatches.slice(0, 4);
            botResponse = `✨ Here are our curated ${targetCat} designs! Tap to view details or inquire on WhatsApp:`;
          } else {
            botResponse = `✨ New ${targetCat} pieces are arriving soon! Chat with our stylist on WhatsApp (+91 ${WHATSAPP_NUMBER}) for custom sourcing.`;
          }
        } else {
          const tokens = cleanQuery.split(/\s+/).filter((w) => w.length >= 3 && !fashionStopWords.has(w));
          if (tokens.length > 0 && products && products.length > 0) {
            const scored = products.map((p) => {
              let score = 0;
              const pName = (p.name || "").toLowerCase();
              const pCat = (p.category || "").toLowerCase();
              const pTag = (p.tag || "").toLowerCase();
              const pDesc = (p.description || "").toLowerCase();
              const pType = (p.productType || "").toLowerCase();
              const pColor = (p.color || "").toLowerCase();
              if (pName.includes(cleanQuery)) score += 50;
              if (pCat.includes(cleanQuery)) score += 40;
              for (const tok of tokens) {
                if (pName.includes(tok)) score += 25;
                if (pCat.includes(tok)) score += 20;
                if (pType.includes(tok)) score += 15;
                if (pColor.includes(tok)) score += 12;
                if (pTag.includes(tok)) score += 10;
                if (pDesc.includes(tok)) score += 4;
              }
              return { product: p, score };
            });

            matchedProds = scored
              .filter((item) => item.score > 0)
              .sort((a, b) => b.score - a.score)
              .map((item) => item.product)
              .slice(0, 4);
          }

          if (matchedProds.length > 0) {
            botResponse = "✨ Here are matching pieces from Uma's Fashion & Boutique:";
          } else {
            botResponse = `✨ We couldn't find exact matches for "${msg}". Try selecting a category below or chat directly with our stylist on WhatsApp (+91 ${WHATSAPP_NUMBER})!`;
          }
        }
      }

      setIsTyping(false);
      setChatMessages((prev) => [
        ...prev,
        makeMsg("bot", botResponse, {
          products: matchedProds,
          isPhotoInquiry: isPhoto,
          categoryLink: catLink,
          trackLink,
        }),
      ]);
    }, 350);
  };

  const openWhatsAppDirect = (customMsg, prod) => {
    let text = customMsg;
    if (prod) {
      const rawImg = prod.imageUrl || prod.image_url;
      const fullImg = rawImg
        ? String(rawImg).startsWith("http")
          ? rawImg
          : `${window.location.origin}${rawImg}`
        : "";
      text = [
        "*🛍️ PRODUCT INQUIRY - Uma's Fashion & Boutique*",
        "━━━━━━━━━━━━━━━━━━━━━━",
        `✨ *Item:* ${prod.name}`,
        `💰 *Price:* ₹${prod.price}`,
        fullImg ? `🖼️ *Photo:* ${fullImg}` : "",
        "━━━━━━━━━━━━━━━━━━━━━━",
        "💬 *Message:* Hi Uma's Boutique, I would like to inquire about this piece and check size availability!",
      ]
        .filter(Boolean)
        .join("\n");
    } else if (!text) {
      text = "Hi Uma's Fashion & Boutique, I would like styling & order assistance.";
    }
    const waUrl = `https://wa.me/91${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;
    window.open(waUrl, "_blank", "noopener,noreferrer");
  };

  return (
    <div className="fixed bottom-20 right-4 md:bottom-6 md:right-6 z-50">
      {isOpen && (
        <div className="mb-3 bg-white border border-[#EAD7DD] rounded-3xl shadow-2xl w-[calc(100vw-2rem)] sm:w-96 overflow-hidden flex flex-col h-[510px] max-h-[75vh] animate-in fade-in slide-in-from-bottom-4 duration-200">
          {/* Header */}
          <div className="bg-gradient-to-r from-[#4F1229] via-[#6D1D3A] to-emerald-800 text-white p-3.5 flex items-center justify-between shadow-md">
            <div className="flex items-center gap-2.5">
              <div className="relative">
                <div className="w-9 h-9 rounded-full bg-[#FFFBF7] flex items-center justify-center shadow overflow-hidden border border-[#E7CF93] shrink-0">
                  <img src="/logo.png" alt="Uma's Boutique" className="w-full h-full object-contain" />
                </div>
                <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-emerald-400 border-2 border-white rounded-full" />
              </div>
              <div>
                <h4 className="font-bold text-xs sm:text-sm leading-tight">Uma's Boutique Concierge</h4>
                <div className="text-[10px] text-emerald-100 flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-300 animate-pulse" />
                  <span>AI Stylist &amp; WhatsApp Support</span>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-1">
              <button
                onClick={handleClearChat}
                className="text-white/75 hover:text-white p-1.5 rounded-full"
                title="Clear Chat"
                aria-label="Clear chat"
              >
                <Trash2 size={14} />
              </button>
              <button
                onClick={() => setIsOpen(false)}
                className="text-white/80 hover:text-white p-1 rounded-full"
                aria-label="Close chat"
              >
                <X size={18} />
              </button>
            </div>
          </div>

          {/* Mode Selector Tabs */}
          <div className="flex border-b border-[#EAD7DD] bg-[#FFFBF7] text-xs font-semibold">
            <button
              onClick={() => setActiveTab("ai")}
              className={`flex-1 py-2.5 flex items-center justify-center gap-1.5 transition-colors ${
                activeTab === "ai"
                  ? "bg-white text-[#6D1D3A] border-b-2 border-[#6D1D3A] font-bold"
                  : "text-[#6B5860] hover:text-[#23181C]"
              }`}
            >
              <Bot size={15} /> AI Stylist
            </button>
            <button
              onClick={() => setActiveTab("human")}
              className={`flex-1 py-2.5 flex items-center justify-center gap-1.5 transition-colors ${
                activeTab === "human"
                  ? "bg-white text-emerald-700 border-b-2 border-emerald-600 font-bold"
                  : "text-[#6B5860] hover:text-[#23181C]"
              }`}
            >
              <WhatsAppIcon size={14} /> WhatsApp Specialist
            </button>
          </div>

          {activeTab === "ai" && (
            <div className="flex-1 flex flex-col justify-between overflow-hidden bg-[#FFFBF7]">
              <div className="p-3 overflow-y-auto space-y-3 flex-1 text-xs">
                {chatMessages.map((m, idx) => (
                  <div key={idx} className={`flex flex-col ${m.sender === "user" ? "items-end" : "items-start"}`}>
                    <div
                      className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 whitespace-pre-line shadow-2xs ${
                        m.sender === "user"
                          ? "bg-[#6D1D3A] text-white rounded-br-none"
                          : "bg-white border border-[#EAD7DD] text-[#23181C] rounded-bl-none"
                      }`}
                    >
                      {m.image && (
                        <div className="mb-2 rounded-xl overflow-hidden border border-white/30 bg-black/10">
                          <img src={m.image} alt="Inquiry Attachment" className="max-h-40 w-full object-cover" />
                        </div>
                      )}
                      <div>{m.text}</div>
                    </div>

                    {m.isPhotoInquiry && (
                      <div className="mt-2 pl-1">
                        <button
                          onClick={() =>
                            openWhatsAppDirect(
                              "Hi Uma's Fashion! I shared a photo on your boutique chat and would like to inquire about availability and custom sizing."
                            )
                          }
                          className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-[11px] px-3.5 py-1.5 rounded-full shadow-sm flex items-center gap-1.5"
                        >
                          <WhatsAppIcon size={13} /> Send Photo on WhatsApp
                        </button>
                      </div>
                    )}

                    {m.trackLink && setView && (
                      <div className="mt-2 pl-1">
                        <button
                          onClick={() => {
                            setView("tracking");
                            setIsOpen(false);
                          }}
                          className="bg-[#FDF2F4] hover:bg-[#6D1D3A] text-[#6D1D3A] hover:text-white border border-[#E8CAD4] font-bold text-[11px] px-3.5 py-1.5 rounded-full transition-colors flex items-center gap-1"
                        >
                          Open Track Order Page <ChevronRight size={12} />
                        </button>
                      </div>
                    )}

                    {m.products && m.products.length > 0 && (
                      <div className="mt-2.5 w-full space-y-2">
                        {m.products.map((prod) => (
                          <div
                            key={prod._id || prod.id}
                            className="bg-white border border-[#EAD7DD] rounded-xl p-2 flex gap-2.5 shadow-2xs hover:border-[#C9A24D] transition-all"
                          >
                            <img
                              src={getImageUrl(prod.imageUrl || prod.image_url) || getCategoryFallbackImage(prod.category)}
                              alt={prod.name}
                              onError={(e) => {
                                e.currentTarget.src = getCategoryFallbackImage(prod.category);
                              }}
                              className="w-14 h-16 object-cover rounded-lg border border-[#F4E8EC] shrink-0"
                            />
                            <div className="flex-1 min-w-0 flex flex-col justify-between">
                              <div>
                                <h5 className="font-semibold text-[#23181C] text-xs truncate">{prod.name}</h5>
                                <div className="text-[11px] text-[#6D1D3A] font-bold mt-0.5">₹{prod.price}</div>
                              </div>
                              <div className="flex flex-wrap gap-1.5 mt-1">
                                {openProduct && (
                                  <button
                                    onClick={() => {
                                      openProduct(prod);
                                      setIsOpen(false);
                                    }}
                                    className="bg-[#6D1D3A] hover:bg-[#4F1229] text-white font-bold text-[10px] px-2.5 py-1 rounded-full transition-colors flex items-center gap-1"
                                  >
                                    View Item <ChevronRight size={10} />
                                  </button>
                                )}
                                <button
                                  onClick={() => openWhatsAppDirect(null, prod)}
                                  className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-[10px] px-2.5 py-1 rounded-full transition-colors flex items-center gap-1"
                                >
                                  <WhatsAppIcon size={10} /> WhatsApp
                                </button>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}

                    {m.categoryLink && setView && setCategoryFilter && (
                      <div className="mt-2 pl-1">
                        <button
                          type="button"
                          onClick={() => {
                            setCategoryFilter(m.categoryLink);
                            setView("shop");
                            setIsOpen(false);
                          }}
                          className="bg-[#FDF2F4] hover:bg-[#6D1D3A] text-[#6D1D3A] hover:text-white border border-[#E8CAD4] font-bold text-[11px] px-3.5 py-1.5 rounded-full transition-colors flex items-center gap-1"
                        >
                          Explore all {m.categoryLink} <ChevronRight size={12} />
                        </button>
                      </div>
                    )}
                  </div>
                ))}
                {isTyping && (
                  <div className="text-[11px] text-[#8A5A6B] italic px-2">Uma's stylist is typing…</div>
                )}
                <div ref={chatEndRef} />
              </div>

              {/* Quick Suggestions with Horizontal Scroll Buttons & Scrollbar */}
              <div className="p-2 border-t border-[#EAD7DD] bg-white space-y-1">
                <div className="flex items-center justify-between px-1">
                  <div className="text-[10px] text-[#8A5A6B] font-bold uppercase tracking-wider">Quick Suggestions:</div>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => scrollFaqs("left")}
                      className="p-1 rounded-full text-[#6D1D3A] hover:bg-[#FDF2F4] border border-[#EAD7DD]"
                      aria-label="Scroll suggestions left"
                    >
                      <ChevronLeft size={13} />
                    </button>
                    <button
                      type="button"
                      onClick={() => scrollFaqs("right")}
                      className="p-1 rounded-full text-[#6D1D3A] hover:bg-[#FDF2F4] border border-[#EAD7DD]"
                      aria-label="Scroll suggestions right"
                    >
                      <ChevronRight size={13} />
                    </button>
                  </div>
                </div>
                <div
                  ref={faqScrollRef}
                  onWheel={(e) => {
                    if (e.deltaY !== 0 && faqScrollRef.current) {
                      faqScrollRef.current.scrollLeft += e.deltaY;
                    }
                  }}
                  className="flex gap-1.5 overflow-x-auto pb-2 text-[11px] scroll-smooth quick-faq-scroll"
                >
                  {FAQS.map((faq, i) => (
                    <button
                      key={i}
                      onClick={() => handleSendMessage(faq.query)}
                      className="whitespace-nowrap bg-[#FDF2F4] hover:bg-[#6D1D3A] text-[#6D1D3A] hover:text-white border border-[#E8CAD4] px-2.5 py-1 rounded-full text-[11px] font-medium transition-colors shrink-0"
                    >
                      {faq.label}
                    </button>
                  ))}
                </div>
              </div>

              {attachedImage && (
                <div className="px-3 py-1.5 bg-[#FDF2F4] border-t border-[#EAD7DD] flex items-center justify-between text-xs text-[#4F1229]">
                  <div className="flex items-center gap-2">
                    <img src={attachedImage} alt="Preview" className="w-8 h-8 rounded object-cover border border-[#C9A24D]" />
                    <span className="text-[11px] font-medium">Photo attached</span>
                  </div>
                  <button type="button" onClick={() => setAttachedImage(null)} className="text-rose-700 p-1">
                    <X size={14} />
                  </button>
                </div>
              )}

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleSendMessage();
                }}
                className="p-2 bg-white border-t border-[#EAD7DD] flex items-center gap-2"
              >
                <input type="file" accept="image/*" ref={fileInputRef} onChange={handleImageAttach} className="hidden" />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="text-[#8A5A6B] hover:text-[#6D1D3A] p-1.5 rounded-full hover:bg-[#FDF2F4] transition-colors"
                  title="Attach Photo"
                >
                  <ImageIcon size={17} />
                </button>
                <input
                  type="text"
                  value={inputMsg}
                  onChange={(e) => setInputMsg(e.target.value)}
                  placeholder="Ask about sarees, kurtis, size, or order..."
                  className="flex-1 border border-[#E5D5DA] rounded-full px-3.5 py-1.5 text-xs focus:outline-none focus:border-[#6D1D3A]"
                />
                <button
                  type="submit"
                  className="bg-[#6D1D3A] hover:bg-[#55142C] text-white p-2 rounded-full transition-colors"
                  aria-label="Send message"
                >
                  <Send size={14} />
                </button>
              </form>
            </div>
          )}

          {activeTab === "human" && (
            <div className="flex-1 p-5 flex flex-col justify-between bg-[#FFFBF7] text-center">
              <div className="space-y-4 my-auto">
                <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto shadow-inner border border-emerald-200">
                  <WhatsAppIcon size={32} />
                </div>
                <div>
                  <h4 className="font-serif font-bold text-[#4F1229] text-lg">Direct WhatsApp Boutique Stylist</h4>
                  <p className="text-[#6B5860] text-xs mt-1 leading-relaxed">
                    Connect directly with our boutique specialist for custom blouse stitching, bridal consultations, or urgent order help.
                  </p>
                </div>
                <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-3 text-xs text-emerald-900 font-medium flex items-center justify-center gap-2">
                  <WhatsAppIcon size={16} className="text-emerald-600" />
                  Official WhatsApp: <span className="font-bold text-emerald-800">+91 {WHATSAPP_NUMBER}</span>
                </div>
              </div>

              <button
                onClick={() => openWhatsAppDirect()}
                className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-3 rounded-full text-xs shadow-md transition-all flex items-center justify-center gap-2"
              >
                <WhatsAppIcon size={18} /> Open Chat on WhatsApp (+91 {WHATSAPP_NUMBER})
              </button>
            </div>
          )}
        </div>
      )}

      <button
        onClick={() => setIsOpen(!isOpen)}
        className="bg-emerald-600 hover:bg-emerald-500 text-white p-3.5 rounded-full shadow-2xl transition-all transform hover:scale-105 flex items-center justify-center group-hover:gap-2 group border-2 border-white"
        title={`WhatsApp AI & Human Support (+91 ${WHATSAPP_NUMBER})`}
      >
        <div className="relative flex items-center justify-center">
          <WhatsAppIcon size={24} />
          <span className="absolute -top-1 -right-1 w-3 h-3 bg-[#C9A24D] border-2 border-emerald-600 rounded-full animate-ping" />
        </div>
        <span className="max-w-0 overflow-hidden group-hover:max-w-xs group-hover:pr-1 transition-all duration-300 whitespace-nowrap text-xs font-bold">
          WhatsApp Boutique (+91 {WHATSAPP_NUMBER})
        </span>
      </button>
    </div>
  );
}
