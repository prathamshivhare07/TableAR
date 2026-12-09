import React, { useEffect, useRef, useState } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import axios from "axios";
import { toast } from "sonner";
import {
    ArrowLeft, CheckCircle, Cube, MapPin, Minus, Plus,
    ShoppingBag, VideoCamera, X
} from "@phosphor-icons/react";
import { API } from "../lib/api";
import ModelViewer from "../components/ModelViewer";
import BrandWordmark from "../components/editorial/BrandWordmark";

const FALLBACK_DISH_IMG = "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=800&auto=format&fit=crop&q=80";

function formatTable(code) {
    if (!code) return "";
    const c = String(code).trim();
    if (/^table\s*/i.test(c)) return c;
    if (/^t0*(\d+)$/i.test(c)) return `Table ${c.replace(/^t0*/i, "")}`;
    if (/^\d+$/.test(c)) return `Table ${c}`;
    return `Table ${c}`;
}

function useLocalCart(tenantSlug) {
    const key = `cart_${tenantSlug}`;
    const [items, setItems] = useState(() => {
        try { return JSON.parse(localStorage.getItem(key) || "[]"); } catch { return []; }
    });
    useEffect(() => { localStorage.setItem(key, JSON.stringify(items)); }, [items, key]);
    return [items, setItems];
}

export default function DinerMenuPage() {
    const { slug } = useParams();
    const [sp] = useSearchParams();
    const tableCode = sp.get("table") || null;
    const [data, setData] = useState(null);
    const [selectedCat, setSelectedCat] = useState("all");
    const [detail, setDetail] = useState(null);
    const [showCart, setShowCart] = useState(false);
    const [closingCart, setClosingCart] = useState(false);
    const [cart, setCart] = useLocalCart(slug);
    const [placing, setPlacing] = useState(false);
    const [placed, setPlaced] = useState(null);
    const nav = useNavigate();

    function closeCart() {
        if (closingCart) return;
        setClosingCart(true);
        setTimeout(() => {
            setShowCart(false);
            setClosingCart(false);
        }, 190);
    }

    useEffect(() => {
        axios.get(`${API}/menu/${slug}${tableCode ? `?table=${tableCode}` : ""}`)
            .then((r) => setData(r.data))
            .catch(() => toast.error("Restaurant not found"));
    }, [slug, tableCode]);

    const cartCount = cart.reduce((a, i) => a + i.qty, 0);
    const cartTotal = cart.reduce((a, i) => a + i.qty * i.price, 0);

    function addToCart(dish) {
        setCart((prev) => {
            const idx = prev.findIndex((x) => x.dish_id === dish.id);
            if (idx >= 0) {
                const next = prev.slice();
                next[idx] = { ...next[idx], qty: next[idx].qty + 1 };
                return next;
            }
            return [...prev, { dish_id: dish.id, name: dish.name, price: dish.price, image_url: dish.image_url, qty: 1 }];
        });
        toast(`+ ${dish.name}`, { duration: 1200 });
    }

    function updateQty(dishId, delta) {
        setCart((prev) => prev.flatMap((i) => {
            if (i.dish_id !== dishId) return [i];
            const q = i.qty + delta;
            if (q <= 0) return [];
            return [{ ...i, qty: q }];
        }));
    }

    async function submitOrder() {
        if (cart.length === 0) return;
        setPlacing(true);
        try {
            const { data: res } = await axios.post(`${API}/orders`, {
                tenant_slug: slug,
                table_code: tableCode,
                items: cart.map(({ dish_id, qty }) => ({ dish_id, qty })),
            });
            setCart([]);
            setPlaced(res);
            setShowCart(false);
        } catch {
            toast.error("Failed to place order");
        } finally {
            setPlacing(false);
        }
    }

    if (!data) {
        return (
            <div className="min-h-[100dvh] w-full max-w-full overflow-x-clip sunlit-backdrop flex items-center justify-center">
                <div className="font-editorial text-3xl text-[#271811] animate-pulse">Preparing Menu…</div>
            </div>
        );
    }

    const { tenant, categories } = data;
    const shownDishes = selectedCat === "all"
        ? data.dishes
        : data.dishes.filter((d) => d.category_id === selectedCat);

    return (
        <div
            className="min-h-[100dvh] w-full max-w-full overflow-x-clip sunlit-backdrop text-[#271811] pb-36"
            data-testid="diner-menu-page"
        >
            {/* Editorial Hero Header */}
            <div className="relative">
                <div className="h-32 sm:h-48 md:h-56 bg-[#271811] overflow-hidden relative">
                    <img
                        src={tenant.hero_image}
                        alt={tenant.name}
                        onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = FALLBACK_DISH_IMG; }}
                        className="w-full h-full object-cover opacity-85"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#271811]/70 via-[#271811]/15 to-[#271811]/35" />
                </div>

                <div className="absolute top-3.5 left-4 right-4 z-10 flex items-center justify-between max-w-2xl mx-auto">
                    <button
                        type="button"
                        onClick={() => nav("/")}
                        className="w-10 h-10 rounded-full glass-linen border border-[#271811]/15 grid place-items-center shadow-sm active:scale-95 transition-transform hover:bg-[#FAF6F0]"
                        data-testid="diner-back-btn"
                        aria-label="Back to home"
                    >
                        <ArrowLeft size={17} weight="bold" className="text-[#271811]" />
                    </button>
                    {tableCode && (
                        <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#271811]/90 text-[#FAF6F0] text-[11px] font-bold uppercase tracking-[0.14em] backdrop-blur-md">
                            <MapPin size={13} weight="fill" className="text-[#D29876]" />
                            {formatTable(tableCode)}
                        </span>
                    )}
                </div>

                <div className="max-w-2xl mx-auto px-4 sm:px-5 -mt-10 sm:-mt-14 relative z-10">
                    <div className="glass-linen rounded-2xl sm:rounded-3xl border border-[#271811]/12 p-4 sm:p-5 shadow-[0_18px_42px_-16px_rgba(39,24,17,0.20)] flex items-center justify-between gap-3">
                        <div className="min-w-0">
                            <div className="text-[10px] uppercase tracking-[0.2em] font-bold text-[#9A4D2E]">
                                Now Serving
                            </div>
                            <h1 className="font-editorial text-3xl sm:text-4xl mt-0.5 text-[#271811] leading-tight truncate">
                                {tenant.name}
                            </h1>
                        </div>
                        <span className="editorial-tag shrink-0">
                            <Cube size={12} weight="bold" className="text-[#9A4D2E]" /> WebAR
                        </span>
                    </div>
                </div>
            </div>

            {/* Category Pill Strip */}
            <div className="max-w-2xl mx-auto px-4 sm:px-5 mt-4 overflow-x-auto [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
                <div className="flex gap-2 whitespace-nowrap pb-1">
                    <CatPill
                        active={selectedCat === "all"}
                        onClick={() => setSelectedCat("all")}
                        label="All Dishes"
                        testId="diner-cat-all"
                    />
                    {categories.map((c) => (
                        <CatPill
                            key={c.id}
                            active={selectedCat === c.id}
                            onClick={() => setSelectedCat(c.id)}
                            label={`${c.emoji ? c.emoji + " " : ""}${c.name}`}
                            testId={`diner-cat-${c.id}`}
                        />
                    ))}
                </div>
            </div>

            {/* Compact Table-QR Dish Feed */}
            <div className="max-w-2xl mx-auto px-4 sm:px-5 mt-4 space-y-2.5">
                {shownDishes.map((d) => {
                    const has3D = d.model_status === "ready" && d.model_url;
                    const inCart = cart.find((x) => x.dish_id === d.id);
                    return (
                        <div
                            key={d.id}
                            className="rounded-2xl bg-[#FAF6F0]/95 border border-[#271811]/10 p-2.5 sm:p-3 flex items-center gap-3 shadow-[0_8px_22px_-16px_rgba(39,24,17,0.16)] transition-colors hover:border-[#271811]/25 group"
                            data-testid={`diner-dish-${d.id}`}
                        >
                            <button
                                type="button"
                                onClick={() => (has3D ? setDetail(d) : addToCart(d))}
                                className="w-16 h-16 sm:w-20 sm:h-20 rounded-xl bg-[#EAE0D0] shrink-0 relative overflow-hidden"
                                aria-label={`View ${d.name}`}
                            >
                                <img
                                    src={d.image_url}
                                    alt={d.name}
                                    onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = FALLBACK_DISH_IMG; }}
                                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                                />
                            </button>

                            <div className="min-w-0 flex-1">
                                <h2 className="font-editorial text-[17px] sm:text-xl font-semibold text-[#271811] leading-tight line-clamp-2">
                                    {d.name}
                                </h2>
                                <div className="mt-1.5 flex items-center justify-between gap-2">
                                    <div className="font-mono text-sm font-bold text-[#9A4D2E] tabular-nums">
                                        ₹{d.price.toFixed(2)}
                                    </div>
                                    <div className="shrink-0 flex items-center gap-1.5">
                                        {has3D && (
                                            <button
                                                type="button"
                                                onClick={() => setDetail(d)}
                                                className="btn-outline-espresso h-8 px-2.5 text-[11px] font-bold inline-flex items-center gap-1"
                                                data-testid={`diner-preview-${d.id}`}
                                            >
                                                <Cube size={12} weight="bold" className="text-[#9A4D2E]" />
                                                <span>3D</span>
                                            </button>
                                        )}

                                        {inCart ? (
                                            <div className="inline-flex items-center gap-1 bg-[#271811] text-[#FAF6F0] rounded-full px-1 h-8">
                                                <button
                                                    type="button"
                                                    onClick={() => updateQty(d.id, -1)}
                                                    className="w-6 h-6 rounded-full hover:bg-[#FAF6F0]/15 grid place-items-center active:scale-90 transition-transform"
                                                    aria-label={`Remove one ${d.name}`}
                                                >
                                                    <Minus size={11} weight="bold" />
                                                </button>
                                                <span className="font-mono text-xs font-bold min-w-[14px] text-center tabular-nums">
                                                    {inCart.qty}
                                                </span>
                                                <button
                                                    type="button"
                                                    onClick={() => addToCart(d)}
                                                    className="w-6 h-6 rounded-full hover:bg-[#FAF6F0]/15 grid place-items-center active:scale-90 transition-transform"
                                                    data-testid={`diner-add-${d.id}`}
                                                    aria-label={`Add one more ${d.name}`}
                                                >
                                                    <Plus size={11} weight="bold" />
                                                </button>
                                            </div>
                                        ) : (
                                            <button
                                                type="button"
                                                onClick={() => addToCart(d)}
                                                className="btn-espresso h-8 px-3 text-[11px] font-bold"
                                                data-testid={`diner-add-${d.id}`}
                                            >
                                                Add +
                                            </button>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* Sticky Bottom Espresso Cart Pill */}
            {cartCount > 0 && !showCart && (
                <div className="fixed bottom-5 left-0 right-0 px-4 sm:px-5 z-40">
                    <button
                        type="button"
                        onClick={() => setShowCart(true)}
                        className="w-full max-w-2xl mx-auto flex items-center justify-between bg-[#271811] text-[#FAF6F0] px-5 sm:px-6 py-3.5 rounded-full shadow-[0_18px_40px_-10px_rgba(39,24,17,0.48)] border border-[#FAF6F0]/15 active:scale-[0.98] transition-transform"
                        data-testid="diner-view-cart-btn"
                    >
                        <span className="flex items-center gap-2.5 font-bold uppercase tracking-[0.14em] text-xs">
                            <span
                                key={cartCount}
                                className="w-6 h-6 rounded-full bg-[#B56544] text-[#FAF6F0] grid place-items-center text-xs font-bold animate-badge-pop tabular-nums"
                            >
                                {cartCount}
                            </span>
                            In Cart
                        </span>
                        <span className="font-editorial text-2xl text-[#FAF6F0] tabular-nums">
                            ₹{cartTotal.toFixed(2)}
                        </span>
                        <span className="text-xs uppercase tracking-[0.14em] font-bold text-[#D29876] flex items-center gap-1">
                            Review →
                        </span>
                    </button>
                </div>
            )}

            {/* Frosted Cream Cart Drawer */}
            {showCart && (
                <div
                    className={`fixed inset-0 bg-[#271811]/55 backdrop-blur-sm z-50 flex items-end justify-center transition-opacity duration-200 ${
                        closingCart ? "opacity-0 pointer-events-none" : "fade-in"
                    }`}
                    onClick={closeCart}
                    data-testid="diner-cart-drawer"
                >
                    <div
                        className={`w-full max-w-2xl bg-[#FAF6F0] border-t border-x border-[#271811]/15 max-h-[85vh] flex flex-col rounded-t-3xl overflow-hidden shadow-2xl transition-transform duration-200 ease-out ${
                            closingCart ? "translate-y-full" : ""
                        }`}
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="p-5 sm:p-6 border-b border-[#271811]/10 flex items-center justify-between bg-[#F3ECE1]">
                            <div>
                                <div className="text-[11px] uppercase tracking-[0.2em] font-bold text-[#9A4D2E]">
                                    Order Summary
                                </div>
                                <div className="font-editorial text-3xl text-[#271811]">Your Cart</div>
                            </div>
                            <button
                                type="button"
                                onClick={closeCart}
                                className="w-9 h-9 rounded-full bg-[#FAF6F0] border border-[#271811]/15 grid place-items-center active:scale-95 transition-transform hover:bg-[#EAE0D0]"
                                data-testid="cart-close-btn"
                                aria-label="Close cart"
                            >
                                <X size={16} weight="bold" className="text-[#271811]" />
                            </button>
                        </div>

                        <div className="flex-1 overflow-y-auto scroll-thin p-5 space-y-3">
                            {cart.map((it) => (
                                <div
                                    key={it.dish_id}
                                    className="flex items-center gap-3.5 p-3 bg-[#F3ECE1]/75 rounded-2xl border border-[#271811]/10"
                                >
                                    <img
                                        src={it.image_url}
                                        alt={it.name}
                                        onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = FALLBACK_DISH_IMG; }}
                                        className="w-14 h-14 object-cover rounded-xl bg-[#EAE0D0]"
                                    />
                                    <div className="flex-1 min-w-0">
                                        <div className="font-editorial text-xl leading-tight truncate text-[#271811]">
                                            {it.name}
                                        </div>
                                        <div className="font-mono text-xs text-[#6A584C] font-semibold mt-0.5 tabular-nums">
                                            ₹{it.price.toFixed(2)} each
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-1.5 bg-[#FAF6F0] border border-[#271811]/15 rounded-full px-1.5 py-1">
                                        <button
                                            type="button"
                                            onClick={() => updateQty(it.dish_id, -1)}
                                            className="w-7 h-7 grid place-items-center active:scale-90 hover:bg-[#EAE0D0] rounded-full transition-colors text-[#271811]"
                                            data-testid={`cart-dec-${it.dish_id}`}
                                            aria-label="Decrease quantity"
                                        >
                                            <Minus size={12} weight="bold" />
                                        </button>
                                        <span className="font-mono text-sm font-bold w-5 text-center tabular-nums text-[#271811]">
                                            {it.qty}
                                        </span>
                                        <button
                                            type="button"
                                            onClick={() => updateQty(it.dish_id, 1)}
                                            className="w-7 h-7 grid place-items-center active:scale-90 hover:bg-[#EAE0D0] rounded-full transition-colors text-[#271811]"
                                            data-testid={`cart-inc-${it.dish_id}`}
                                            aria-label="Increase quantity"
                                        >
                                            <Plus size={12} weight="bold" />
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>

                        <div className="p-5 sm:p-6 border-t border-[#271811]/10 bg-[#FAF6F0]">
                            <div className="flex items-center justify-between mb-1.5">
                                <div className="text-xs uppercase tracking-[0.16em] font-bold text-[#6A584C]">Subtotal</div>
                                <div className="font-mono text-xl font-bold text-[#271811] tabular-nums">
                                    ₹{cartTotal.toFixed(2)}
                                </div>
                            </div>
                            <div className="text-[11px] uppercase tracking-[0.14em] font-semibold text-[#6A584C] mb-4 flex items-center justify-between">
                                <span>{tableCode ? `Delivering to ${formatTable(tableCode)}` : "Takeaway / Counter Pickup"}</span>
                                <span className="text-[#9A4D2E]">8% Tax Added</span>
                            </div>
                            <button
                                type="button"
                                onClick={submitOrder}
                                disabled={placing}
                                className="btn-espresso w-full py-4 text-xs uppercase tracking-[0.16em]"
                                data-testid="diner-submit-order-btn"
                            >
                                {placing ? "Placing Order…" : `Place Order · ₹${(cartTotal * 1.08).toFixed(2)}`}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Dish Detail 1:1 WebAR Sheet */}
            {detail && (
                <ARPreviewSheet
                    dish={detail}
                    onClose={() => setDetail(null)}
                    onAdd={(d) => { addToCart(d); setDetail(null); }}
                />
            )}

            {/* Order Placed Espresso Celebration */}
            {placed && <OrderPlacedSheet order={placed} onClose={() => setPlaced(null)} />}

            {/* Footer */}
            <div className="max-w-2xl mx-auto px-5 mt-12 pt-6 border-t border-[#271811]/12 flex items-center justify-center gap-2 text-xs text-[#6A584C]">
                <span>Powered by</span>
                <BrandWordmark />
            </div>
        </div>
    );
}

function CatPill({ active, onClick, label, testId }) {
    return (
        <button
            type="button"
            onClick={onClick}
            data-testid={testId}
            className={`px-4 py-2 rounded-full text-xs font-semibold whitespace-nowrap transition-[transform,background-color,color,border-color] duration-150 active:scale-[0.97] min-h-[38px] ${
                active
                    ? "bg-[#271811] text-[#FAF6F0] border border-[#271811] shadow-sm"
                    : "bg-[#FAF6F0]/85 text-[#271811] border border-[#271811]/14 hover:border-[#271811]/35"
            }`}
        >
            {label}
        </button>
    );
}

function ARPreviewSheet({ dish, onClose, onAdd }) {
    const modelViewerRef = useRef(null);

    function startAR() {
        if (modelViewerRef.current && typeof modelViewerRef.current.activateAR === "function") {
            modelViewerRef.current.activateAR();
        }
    }

    return (
        <div className="fixed inset-0 z-50 sunlit-backdrop flex flex-col" data-testid="ar-preview-sheet">
            <div className="relative z-20 p-4 flex justify-between items-center">
                <button
                    type="button"
                    onClick={onClose}
                    className="w-11 h-11 rounded-full glass-linen border border-[#271811]/15 grid place-items-center shadow-sm active:scale-95 transition-transform hover:bg-[#FAF6F0]"
                    data-testid="ar-close-btn"
                    aria-label="Close AR view"
                >
                    <X size={18} weight="bold" className="text-[#271811]" />
                </button>

                <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#271811] text-[#FAF6F0] font-bold uppercase tracking-[0.14em] text-[11px] shadow-sm">
                    <Cube size={13} weight="bold" className="text-[#D29876]" /> 1:1 Scale WebAR
                </span>
            </div>

            <div className="relative z-10 flex justify-center -mt-1 px-4 pointer-events-none">
                <span className="bg-[#271811]/82 backdrop-blur-md text-[#FAF6F0] text-[11px] font-medium px-4 py-1.5 rounded-full tracking-wide shadow">
                    Drag to spin · Pinch to zoom · Tap View on Table
                </span>
            </div>

            <div className="flex-1 relative w-full flex items-center justify-center p-2 min-h-0" data-testid="ar-model-container">
                <ModelViewer
                    ref={modelViewerRef}
                    src={dish.model_url}
                    iosSrc={dish.model_usdz_url}
                    alt={dish.name}
                    className="w-full h-full"
                />
            </div>

            <div className="relative z-20 p-4 bg-gradient-to-t from-[#EFE7DA] via-[#EFE7DA]/75 to-transparent">
                <div className="glass-linen border border-[#271811]/12 p-5 max-w-xl mx-auto rounded-3xl shadow-[0_20px_50px_-14px_rgba(39,24,17,0.22)]">
                    <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0 flex-1">
                            <div className="text-[11px] uppercase tracking-[0.18em] font-bold text-[#9A4D2E]">
                                Live 3D Preview
                            </div>
                            <div className="font-editorial text-3xl truncate mt-0.5 text-[#271811]">
                                {dish.name}
                            </div>
                            {dish.description && (
                                <p className="text-xs text-[#6A584C] line-clamp-2 mt-1 font-medium leading-relaxed">
                                    {dish.description}
                                </p>
                            )}
                        </div>
                        <div className="font-mono text-2xl font-bold text-[#9A4D2E] whitespace-nowrap tabular-nums">
                            ₹{dish.price.toFixed(2)}
                        </div>
                    </div>

                    <div className="flex flex-col sm:flex-row gap-3 mt-4 pt-1">
                        <button
                            type="button"
                            onClick={startAR}
                            className="flex-1 btn-outline-espresso py-3.5 px-4 flex items-center justify-center gap-2 text-xs uppercase tracking-[0.14em]"
                        >
                            <VideoCamera size={16} weight="bold" />
                            View on Table
                        </button>

                        <button
                            type="button"
                            onClick={() => onAdd(dish)}
                            className="flex-1 btn-espresso py-3.5 px-4 flex items-center justify-center gap-2 text-xs uppercase tracking-[0.14em]"
                            data-testid="ar-add-cart-btn"
                        >
                            <ShoppingBag size={16} weight="bold" />
                            Add to Cart
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}

function OrderPlacedSheet({ order, onClose }) {
    return (
        <div
            className="fixed inset-0 z-50 bg-[#271811] text-[#FAF6F0] flex flex-col items-center justify-center p-6 fade-in"
            data-testid="order-placed-sheet"
        >
            <CheckCircle size={76} weight="fill" className="text-[#D29876] animate-checkmark-spring" />
            <div className="font-editorial text-5xl sm:text-6xl mt-6 text-center">Order placed</div>
            <div className="text-[#F3ECE1]/85 mt-2 text-center text-sm font-medium">
                The kitchen has your ticket <b className="font-mono text-[#D29876]">#{order.order_no}</b>.
            </div>
            <div className="mt-8 bg-[#FAF6F0] text-[#271811] p-6 w-full max-w-sm text-center rounded-3xl shadow-2xl">
                <div className="text-[11px] uppercase tracking-[0.18em] font-bold text-[#6A584C]">
                    Total Charged
                </div>
                <div className="font-editorial text-5xl mt-1 text-[#271811] tabular-nums">
                    ₹{order.total.toFixed(2)}
                </div>
                <div className="text-xs text-[#6A584C] mt-1.5 font-semibold">
                    Includes 8% tax · Sent to kitchen board
                </div>
            </div>
            <button
                type="button"
                onClick={onClose}
                className="mt-8 px-8 py-3.5 rounded-full bg-[#FAF6F0] text-[#271811] hover:bg-[#EAE0D0] text-xs font-bold uppercase tracking-[0.16em] active:scale-[0.97] transition-all"
                data-testid="order-placed-close"
            >
                Back to Menu
            </button>
        </div>
    );
}
