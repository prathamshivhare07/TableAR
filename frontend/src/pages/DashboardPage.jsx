import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import {
    ArrowClockwise, ArrowUpRight, ChartLineUp, Copy, Cube, ForkKnife,
    Plus, Receipt, SignOut, Table as TableIcon, Trash, VideoCamera, Warning
} from "@phosphor-icons/react";
import { http, formatApiError } from "../lib/api";
import { useAuth } from "../lib/auth";
import ModelViewer from "../components/ModelViewer";
import BrandWordmark from "../components/editorial/BrandWordmark";

function StatBox({ label, value, sub }) {
    return (
        <div className="editorial-card bg-[#FAF6F0] p-4 sm:p-5">
            <div className="text-[11px] uppercase tracking-[0.16em] font-bold text-[#6A584C]">{label}</div>
            <div className="font-editorial text-2xl sm:text-4xl mt-1.5 text-[#271811] tabular-nums truncate">{value}</div>
            {sub && <div className="text-xs text-[#6A584C] font-medium mt-1">{sub}</div>}
        </div>
    );
}

function StatusPill({ status }) {
    const map = {
        none: { t: "No 3D", c: "bg-[#EAE0D0] text-[#271811] border-[#271811]/15" },
        pending_review: { t: "Awaiting review", c: "bg-[#F8EBD7] text-[#8A4E0F] border-[#A86416]/30" },
        processing: { t: "Processing", c: "bg-[#EFE0D6] text-[#7C3B22] border-[#9A4D2E]/30" },
        ready: { t: "3D ready", c: "bg-[#E6F2EA] text-[#1D5634] border-[#2E7D4F]/30" },
        failed: { t: "Failed", c: "bg-[#F9E4E1] text-[#99261B] border-[#B83B2E]/30" },
    };
    const s = map[status] || map.none;
    return (
        <span className={`inline-flex text-[10px] px-2.5 py-1 font-bold uppercase tracking-[0.14em] border rounded-full backdrop-blur-sm ${s.c}`}>
            {s.t}
        </span>
    );
}

function copy(text) {
    navigator.clipboard?.writeText(text).then(() => toast.success("Copied"));
}

const NAV_TABS = [
    { k: "overview", t: "Overview", i: ChartLineUp },
    { k: "menu", t: "Menu & 3D", i: ForkKnife },
    { k: "tables", t: "Tables & QR", i: TableIcon },
    { k: "orders", t: "Orders", i: Receipt },
];

export default function DashboardPage() {
    const { user, logout } = useAuth();
    const nav = useNavigate();
    const [tab, setTab] = useState("overview");
    const [tenant, setTenant] = useState(null);
    const [dishes, setDishes] = useState([]);
    const [categories, setCategories] = useState([]);
    const [tables, setTables] = useState([]);
    const [orders, setOrders] = useState([]);
    const [analytics, setAnalytics] = useState(null);

    async function reloadAll() {
        try {
            const [me, ds, cs, ts, os, an] = await Promise.all([
                http.get("/tenant/me"),
                http.get("/tenant/dishes"),
                http.get("/tenant/categories"),
                http.get("/tenant/tables"),
                http.get("/tenant/orders"),
                http.get("/tenant/analytics"),
            ]);
            setTenant(me.data.tenant);
            setDishes(ds.data);
            setCategories(cs.data);
            setTables(ts.data);
            setOrders(os.data);
            setAnalytics(an.data);
        } catch (e) {
            toast.error(formatApiError(e, "Failed to load"));
        }
    }

    useEffect(() => { reloadAll(); }, []);

    useEffect(() => {
        if (tab !== "orders" && tab !== "overview") return;
        const iv = setInterval(async () => {
            try {
                const [os, an] = await Promise.all([http.get("/tenant/orders"), http.get("/tenant/analytics")]);
                setOrders(os.data);
                setAnalytics(an.data);
            } catch { /* silent poll */ }
        }, 8000);
        return () => clearInterval(iv);
    }, [tab]);

    useEffect(() => {
        if (tab !== "menu") return;
        const iv = setInterval(async () => {
            try {
                const ds = await http.get("/tenant/dishes");
                setDishes(ds.data);
            } catch { /* silent poll */ }
        }, 4000);
        return () => clearInterval(iv);
    }, [tab]);

    const menuUrl = tenant ? `${window.location.origin}/m/${tenant.slug}` : "";

    return (
        <div
            className="min-h-[100dvh] w-full max-w-full overflow-x-clip bg-[#F3ECE1] text-[#271811] flex"
            data-testid="dashboard-page"
        >
            {/* Desktop Sidebar */}
            <aside className="w-64 border-r border-[#271811]/12 bg-[#FAF6F0] p-6 hidden md:flex flex-col justify-between sticky top-0 h-screen">
                <div>
                    <Link to="/" className="inline-flex items-center">
                        <BrandWordmark />
                    </Link>
                    <div className="mt-1.5 text-[10px] uppercase tracking-[0.18em] font-bold text-[#6A584C]">
                        Merchant Console
                    </div>

                    <nav className="mt-9 space-y-1.5">
                        {NAV_TABS.map(({ k, t, i: Icon }) => (
                            <button
                                key={k}
                                type="button"
                                onClick={() => setTab(k)}
                                className={`w-full flex items-center gap-3 px-4 py-2.5 text-xs font-bold uppercase tracking-[0.12em] rounded-full transition-colors ${
                                    tab === k
                                        ? "bg-[#271811] text-[#FAF6F0] shadow-sm"
                                        : "text-[#6A584C] hover:bg-[#EAE0D0]/70 hover:text-[#271811]"
                                }`}
                                data-testid={`nav-tab-${k}`}
                            >
                                <Icon size={17} weight={tab === k ? "fill" : "regular"} /> {t}
                            </button>
                        ))}
                    </nav>
                </div>

                <div className="space-y-3">
                    <button
                        type="button"
                        onClick={() => nav("/kds")}
                        className="btn-outline-espresso w-full px-4 py-2.5 text-xs font-bold uppercase tracking-[0.12em]"
                        data-testid="open-kds-btn"
                    >
                        Open KDS →
                    </button>

                    <div className="p-3.5 border border-[#271811]/12 bg-[#F3ECE1] rounded-2xl">
                        <div className="text-[10px] uppercase tracking-[0.16em] font-bold text-[#6A584C]">Signed in</div>
                        <div className="text-sm font-bold truncate text-[#271811] mt-0.5">{user?.name}</div>
                        <div className="text-[11px] text-[#6A584C] truncate">{user?.email}</div>
                    </div>

                    <button
                        type="button"
                        onClick={() => { logout(); nav("/"); }}
                        className="w-full flex items-center justify-center gap-2 py-2 text-xs font-bold uppercase tracking-[0.14em] text-[#6A584C] hover:text-[#9A4D2E] transition-colors"
                        data-testid="logout-btn"
                    >
                        <SignOut size={14} /> Log out
                    </button>
                </div>
            </aside>

            {/* Main Content */}
            <main className="flex-1 min-w-0">
                <div className="border-b border-[#271811]/10 bg-[#FAF6F0]/95 backdrop-blur-md sticky top-0 z-30">
                    <div className="px-4 sm:px-8 py-3.5 sm:py-4 flex items-center justify-between gap-3">
                        <div className="min-w-0">
                            <div className="text-[10px] uppercase tracking-[0.18em] font-bold text-[#6A584C]">Restaurant</div>
                            <div className="font-editorial text-xl sm:text-3xl leading-tight text-[#271811] mt-0.5 truncate">
                                {tenant?.name || "…"}
                            </div>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                            {tenant && (
                                <button
                                    type="button"
                                    onClick={() => copy(menuUrl)}
                                    className="btn-outline-espresso min-h-[38px] px-3 sm:px-3.5 py-1.5 text-xs inline-flex items-center gap-1.5"
                                    data-testid="copy-menu-url-btn"
                                >
                                    <Copy size={13} />
                                    <span className="sm:hidden">Copy URL</span>
                                    <span className="hidden sm:inline">{menuUrl.replace(/^https?:\/\//, "")}</span>
                                </button>
                            )}
                            <a
                                href={menuUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="btn-espresso min-h-[38px] px-3.5 sm:px-4 py-1.5 text-xs inline-flex items-center gap-1.5"
                                data-testid="open-menu-btn"
                            >
                                <span className="sm:hidden">Menu</span>
                                <span className="hidden sm:inline">Open diner menu</span>
                                <ArrowUpRight size={13} weight="bold" />
                            </a>
                            <button
                                type="button"
                                onClick={() => { logout(); nav("/"); }}
                                className="md:hidden w-9 h-9 rounded-full border border-[#271811]/15 bg-[#F3ECE1] grid place-items-center text-[#271811] hover:text-[#9A4D2E] transition-colors"
                                aria-label="Log out"
                                data-testid="mobile-logout-btn"
                            >
                                <SignOut size={15} />
                            </button>
                        </div>
                    </div>

                    {/* Mobile Navigation Strip */}
                    <div className="md:hidden px-4 pb-3 flex gap-2 overflow-x-auto [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
                        {NAV_TABS.map(({ k, t }) => (
                            <button
                                key={k}
                                type="button"
                                onClick={() => setTab(k)}
                                className={`min-h-[38px] px-3.5 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-colors ${
                                    tab === k ? "bg-[#271811] text-[#FAF6F0]" : "bg-[#EAE0D0] text-[#271811]"
                                }`}
                            >
                                {t}
                            </button>
                        ))}
                        <button
                            type="button"
                            onClick={() => nav("/kds")}
                            className="min-h-[38px] px-3.5 py-1.5 rounded-full text-xs font-bold whitespace-nowrap bg-[#9A4D2E] text-[#FAF6F0]"
                        >
                            KDS →
                        </button>
                    </div>
                </div>

                <div className="p-4 sm:p-6 md:p-10">
                    {tab === "overview" && (
                        <OverviewTab analytics={analytics} orders={orders} dishes={dishes} />
                    )}
                    {tab === "menu" && (
                        <MenuTab dishes={dishes} categories={categories} onChanged={reloadAll} />
                    )}
                    {tab === "tables" && (
                        <TablesTab tables={tables} tenant={tenant} onChanged={reloadAll} />
                    )}
                    {tab === "orders" && (
                        <OrdersTab orders={orders} onChanged={reloadAll} />
                    )}
                </div>
            </main>
        </div>
    );
}

function OverviewTab({ analytics, orders, dishes }) {
    const pending3d = dishes.filter((d) => d.model_status === "pending_review" || d.model_status === "processing").length;
    const ready3d = dishes.filter((d) => d.model_status === "ready").length;
    const recent = orders.slice(0, 6);

    return (
        <div className="space-y-8 fade-in" data-testid="tab-overview">
            <div>
                <div className="text-[11px] uppercase tracking-[0.2em] font-bold text-[#9A4D2E]">Today</div>
                <h1 className="font-editorial text-4xl sm:text-5xl text-[#271811] mt-1">Dashboard</h1>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
                <StatBox
                    label="Revenue today"
                    value={analytics ? `₹${analytics.revenue_today.toFixed(2)}` : "—"}
                    sub={analytics ? `${analytics.orders_today} orders` : ""}
                />
                <StatBox
                    label="Revenue · 7d"
                    value={analytics ? `₹${analytics.revenue_week.toFixed(2)}` : "—"}
                    sub={analytics ? `${analytics.orders_week} orders` : ""}
                />
                <StatBox
                    label="Avg ticket"
                    value={analytics ? `₹${analytics.avg_ticket.toFixed(2)}` : "—"}
                />
                <StatBox
                    label="3D models"
                    value={`${ready3d}/${dishes.length}`}
                    sub={pending3d ? `${pending3d} pending` : "All ready"}
                />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 editorial-card bg-[#FAF6F0] p-4 sm:p-6">
                    <div className="flex items-center justify-between mb-4 gap-2">
                        <div className="font-editorial text-2xl sm:text-3xl text-[#271811]">Recent orders</div>
                        <div className="text-[10px] sm:text-[11px] uppercase tracking-[0.14em] font-bold text-[#6A584C] whitespace-nowrap">
                            Live · 8s
                        </div>
                    </div>
                    {recent.length === 0 && (
                        <div className="text-sm text-[#6A584C] py-8">No orders yet. Share your QR to start.</div>
                    )}
                    <div className="divide-y divide-[#271811]/10">
                        {recent.map((o) => (
                            <div key={o.id} className="flex items-center justify-between py-3 gap-2">
                                <div className="min-w-0">
                                    <div className="font-editorial text-lg sm:text-xl text-[#271811] truncate">
                                        <span className="font-mono">{o.order_no}</span> · {o.table_code || "Takeaway"}
                                    </div>
                                    <div className="text-xs text-[#6A584C] mt-0.5 truncate">
                                        {o.items.length} items · {new Date(o.created_at).toLocaleTimeString()}
                                    </div>
                                </div>
                                <div className="flex items-center gap-2 shrink-0">
                                    <span className="editorial-tag">{o.status}</span>
                                    <span className="font-mono text-sm sm:text-base font-bold text-[#271811] tabular-nums">
                                        ₹{o.total.toFixed(2)}
                                    </span>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Deep Espresso Top Dishes Card */}
                <div className="rounded-3xl bg-[#271811] text-[#FAF6F0] p-6 shadow-[0_20px_50px_-16px_rgba(39,24,17,0.4)]">
                    <div className="text-[11px] uppercase tracking-[0.18em] font-bold text-[#D29876]">
                        Top dishes · 7d
                    </div>
                    <div className="mt-4 space-y-2.5">
                        {(analytics?.top_dishes || []).map((d, i) => (
                            <div
                                key={d.name}
                                className="flex items-center justify-between border-b border-[#FAF6F0]/12 py-2"
                            >
                                <div className="font-editorial text-lg text-[#FAF6F0]">
                                    <span className="font-mono text-xs text-[#D29876] mr-2">0{i + 1}</span>
                                    {d.name}
                                </div>
                                <div className="font-mono text-sm font-bold text-[#D29876] tabular-nums">×{d.qty}</div>
                            </div>
                        ))}
                        {(!analytics || analytics.top_dishes.length === 0) && (
                            <div className="text-sm text-[#F3ECE1]/65 py-4">No sales yet.</div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}

function MenuTab({ dishes, categories, onChanged }) {
    const [editing, setEditing] = useState(null);
    const [creating, setCreating] = useState(false);
    const [managingCats, setManagingCats] = useState(false);

    async function toggleAvail(d) {
        try {
            await http.put(`/tenant/dishes/${d.id}`, { is_available: !d.is_available });
            onChanged();
        } catch (e) { toast.error(formatApiError(e)); }
    }

    async function delDish(d) {
        if (!window.confirm(`Delete "${d.name}"?`)) return;
        try {
            await http.delete(`/tenant/dishes/${d.id}`);
            toast.success("Dish deleted");
            onChanged();
        } catch (e) { toast.error(formatApiError(e)); }
    }

    return (
        <div className="fade-in" data-testid="tab-menu">
            <div className="flex items-end justify-between mb-6 flex-wrap gap-4">
                <div>
                    <div className="text-[11px] uppercase tracking-[0.2em] font-bold text-[#9A4D2E]">Menu</div>
                    <h1 className="font-editorial text-4xl sm:text-5xl text-[#271811] mt-1">Dishes & 3D</h1>
                    <div className="text-xs uppercase tracking-[0.14em] font-bold text-[#6A584C] mt-2">
                        {categories.length} categor{categories.length === 1 ? "y" : "ies"} · {dishes.length} dish{dishes.length === 1 ? "" : "es"}
                    </div>
                </div>
                <div className="flex flex-wrap gap-2.5">
                    <button
                        type="button"
                        className="btn-outline-espresso px-4 py-2.5 text-xs inline-flex items-center gap-2"
                        onClick={() => setManagingCats(true)}
                        data-testid="manage-categories-btn"
                    >
                        <ChartLineUp size={15} weight="bold" /> Manage categories
                    </button>
                    <button
                        type="button"
                        className="btn-espresso px-5 py-2.5 text-xs inline-flex items-center gap-2"
                        onClick={() => setCreating(true)}
                        data-testid="new-dish-btn"
                    >
                        <Plus size={15} weight="bold" /> New dish
                    </button>
                </div>
            </div>

            {categories.length === 0 && (
                <div
                    className="editorial-card bg-[#EAE0D0]/75 p-6 mb-6 flex items-center justify-between gap-4 flex-wrap"
                    data-testid="no-categories-banner"
                >
                    <div>
                        <div className="font-editorial text-2xl text-[#271811]">No categories yet.</div>
                        <div className="text-sm text-[#6A584C] mt-1">
                            You need at least one category before adding a dish. Start with something like "Signature Burgers" or "Desserts".
                        </div>
                    </div>
                    <button
                        type="button"
                        className="btn-espresso px-5 py-2.5 text-xs"
                        onClick={() => setManagingCats(true)}
                        data-testid="create-first-cat-btn"
                    >
                        Create your first category →
                    </button>
                </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 stagger">
                {dishes.map((d) => {
                    const cat = categories.find((c) => c.id === d.category_id);
                    return (
                        <div key={d.id} className="editorial-card bg-[#FAF6F0] overflow-hidden" data-testid={`dish-card-${d.id}`}>
                            <div className="aspect-[16/10] bg-[#EAE0D0] relative">
                                {d.model_status === "ready" && d.model_url ? (
                                    <ModelViewer src={d.model_url} alt={d.name} className="w-full h-full" />
                                ) : (
                                    <img
                                        src={d.image_url || "https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=600"}
                                        alt={d.name}
                                        className="w-full h-full object-cover"
                                    />
                                )}
                                <div className="absolute top-3 left-3 flex flex-col gap-1.5">
                                    <StatusPill status={d.model_status} />
                                    {!d.is_available && (
                                        <span className="editorial-tag bg-[#271811] text-[#FAF6F0] border-[#271811]">
                                            Hidden
                                        </span>
                                    )}
                                </div>
                            </div>

                            <div className="p-5">
                                <div className="text-[10px] uppercase tracking-[0.18em] text-[#6A584C] font-bold">
                                    {cat?.name || "Uncategorized"}
                                </div>
                                <div className="flex items-baseline justify-between gap-2 mt-1">
                                    <div className="font-editorial text-2xl text-[#271811] truncate">{d.name}</div>
                                    <div className="font-mono text-base font-bold text-[#9A4D2E] tabular-nums shrink-0">
                                        ₹{d.price.toFixed(2)}
                                    </div>
                                </div>
                                <div className="text-xs text-[#6A584C] mt-1.5 line-clamp-2 leading-relaxed">
                                    {d.description}
                                </div>

                                <div className="mt-4 pt-3 border-t border-[#271811]/10 flex flex-wrap gap-2">
                                    <button
                                        type="button"
                                        onClick={() => setEditing(d)}
                                        className="btn-outline-espresso min-h-[38px] px-3 py-1.5 text-[11px] inline-flex items-center gap-1.5"
                                        data-testid={`upload-video-btn-${d.id}`}
                                    >
                                        <VideoCamera size={13} weight="bold" />
                                        {d.model_status === "ready" ? "Replace 3D" : "Upload video"}
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => toggleAvail(d)}
                                        className="btn-outline-espresso min-h-[38px] px-3 py-1.5 text-[11px]"
                                        data-testid={`toggle-avail-${d.id}`}
                                    >
                                        {d.is_available ? "Hide" : "Show"}
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => delDish(d)}
                                        className="min-h-[38px] px-3 py-1.5 rounded-full border border-[#B83B2E]/25 text-[#99261B] hover:bg-[#F9E4E1] text-[11px] font-semibold inline-flex items-center gap-1 transition-colors"
                                        data-testid={`delete-dish-${d.id}`}
                                    >
                                        <Trash size={13} /> Delete
                                    </button>
                                </div>
                            </div>
                        </div>
                    );
                })}
                {dishes.length === 0 && (
                    <div className="col-span-full editorial-card bg-[#FAF6F0] p-10 text-center text-[#6A584C]">
                        No dishes yet. Click <b>New dish</b> to add one.
                    </div>
                )}
            </div>

            {editing && (
                <VideoUploadModal dish={editing} onClose={() => setEditing(null)} onDone={() => { setEditing(null); onChanged(); }} />
            )}
            {creating && (
                <NewDishModal
                    categories={categories}
                    onClose={() => setCreating(false)}
                    onDone={() => { setCreating(false); onChanged(); }}
                    onManageCategories={() => { setCreating(false); setManagingCats(true); }}
                />
            )}
            {managingCats && (
                <CategoriesModal categories={categories} onClose={() => setManagingCats(false)} onChanged={onChanged} />
            )}
        </div>
    );
}

function CategoriesModal({ categories, onClose, onChanged }) {
    const KINDS = [
        { k: "burger", label: "Burger" },
        { k: "pizza", label: "Pizza" },
        { k: "sushi", label: "Sushi" },
        { k: "drink", label: "Drink" },
        { k: "dessert", label: "Dessert" },
        { k: "default", label: "Other" },
    ];
    const [name, setName] = useState("");
    const [emoji, setEmoji] = useState("🍽️");
    const [kind, setKind] = useState("default");
    const [saving, setSaving] = useState(false);

    async function create() {
        if (!name.trim()) { toast.error("Name required"); return; }
        setSaving(true);
        try {
            await http.post("/tenant/categories", {
                name: name.trim(),
                emoji,
                kind,
                sort_order: categories.length,
            });
            setName("");
            setEmoji("🍽️");
            toast.success("Category added");
            onChanged();
        } catch (e) { toast.error(formatApiError(e)); } finally { setSaving(false); }
    }

    async function del(c) {
        if (!window.confirm(`Delete category "${c.name}"?\n(Dishes in this category will remain but become uncategorized.)`)) return;
        try {
            await http.delete(`/tenant/categories/${c.id}`);
            toast.success("Category deleted");
            onChanged();
        } catch (e) { toast.error(formatApiError(e)); }
    }

    return (
        <div className="fixed inset-0 bg-[#271811]/55 backdrop-blur-sm z-50 flex items-center justify-center p-4" data-testid="categories-modal">
            <div className="bg-[#FAF6F0] border border-[#271811]/15 shadow-2xl w-full max-w-xl p-6 max-h-[92vh] flex flex-col rounded-3xl">
                <div className="flex items-center justify-between mb-4">
                    <div>
                        <div className="text-[11px] uppercase tracking-[0.18em] font-bold text-[#9A4D2E]">Menu</div>
                        <div className="font-editorial text-3xl text-[#271811]">Manage categories</div>
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        className="w-8 h-8 rounded-full hover:bg-[#EAE0D0] grid place-items-center text-sm font-bold text-[#271811]"
                        data-testid="categories-close"
                    >
                        ✕
                    </button>
                </div>

                <div className="border border-[#271811]/12 bg-[#F3ECE1] p-4 mb-4 rounded-2xl">
                    <div className="text-[10px] uppercase tracking-[0.16em] font-bold text-[#6A584C] mb-3">Add new</div>
                    <div className="grid grid-cols-6 gap-2">
                        <input
                            value={emoji}
                            onChange={(e) => setEmoji(e.target.value)}
                            maxLength={2}
                            className="col-span-1 editorial-input text-center text-lg"
                            data-testid="cat-emoji-input"
                        />
                        <input
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder="e.g. Signature Burgers"
                            className="col-span-3 editorial-input"
                            data-testid="cat-name-input"
                        />
                        <select
                            value={kind}
                            onChange={(e) => setKind(e.target.value)}
                            className="col-span-2 editorial-input"
                            data-testid="cat-kind-select"
                        >
                            {KINDS.map((k) => <option key={k.k} value={k.k}>{k.label}</option>)}
                        </select>
                    </div>
                    <button
                        type="button"
                        onClick={create}
                        disabled={saving || !name.trim()}
                        className="btn-espresso w-full mt-3 py-2.5 text-xs uppercase tracking-[0.14em]"
                        data-testid="cat-add-btn"
                    >
                        {saving ? "Adding…" : "Add category +"}
                    </button>
                </div>

                <div className="flex-1 overflow-y-auto scroll-thin">
                    <div className="text-[10px] uppercase tracking-[0.16em] font-bold text-[#6A584C] mb-2">
                        Existing ({categories.length})
                    </div>
                    {categories.length === 0 ? (
                        <div className="text-sm text-[#6A584C] py-6 text-center">No categories yet — add your first above.</div>
                    ) : (
                        <div className="space-y-2">
                            {categories.map((c) => (
                                <div
                                    key={c.id}
                                    className="flex items-center gap-3 border border-[#271811]/10 bg-[#FFFFFF] p-3 rounded-2xl"
                                    data-testid={`cat-row-${c.id}`}
                                >
                                    <div className="text-2xl">{c.emoji || "🍽️"}</div>
                                    <div className="flex-1 min-w-0">
                                        <div className="font-editorial text-xl truncate text-[#271811]">{c.name}</div>
                                        <div className="text-[10px] uppercase tracking-[0.16em] text-[#6A584C] font-bold">{c.kind}</div>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={() => del(c)}
                                        className="w-8 h-8 grid place-items-center hover:bg-[#F9E4E1] text-[#99261B] transition-colors border border-[#271811]/12 rounded-full"
                                        data-testid={`cat-del-${c.id}`}
                                    >
                                        <Trash size={14} />
                                    </button>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                <div className="mt-5 flex justify-end">
                    <button
                        type="button"
                        onClick={onClose}
                        className="btn-espresso px-6 py-2.5 text-xs uppercase tracking-[0.14em]"
                        data-testid="categories-done-btn"
                    >
                        Done
                    </button>
                </div>
            </div>
        </div>
    );
}

function VideoUploadModal({ dish, onClose, onDone }) {
    const [file, setFile] = useState(null);
    const [uploading, setUploading] = useState(false);

    async function submit() {
        if (!file) return;
        setUploading(true);
        try {
            const fd = new FormData();
            fd.append("file", file);
            await http.post(`/tenant/dishes/${dish.id}/upload-video`, fd, {
                headers: { "Content-Type": "multipart/form-data" },
            });
            toast.success("Video uploaded and queued for 3D modeling.");
            onDone();
        } catch (e) {
            toast.error(formatApiError(e, "Upload failed"));
        } finally { setUploading(false); }
    }

    return (
        <div className="fixed inset-0 bg-[#271811]/55 backdrop-blur-sm z-50 flex items-center justify-center p-4" data-testid="video-upload-modal">
            <div className="bg-[#FAF6F0] border border-[#271811]/15 shadow-2xl w-full max-w-lg p-6 rounded-3xl">
                <div className="flex items-center justify-between">
                    <div className="font-editorial text-3xl text-[#271811]">Upload dish video</div>
                    <button
                        type="button"
                        onClick={onClose}
                        className="w-8 h-8 rounded-full hover:bg-[#EAE0D0] grid place-items-center text-sm font-bold text-[#271811]"
                        data-testid="close-video-modal"
                    >
                        ✕
                    </button>
                </div>
                <p className="text-sm text-[#6A584C] mt-2 leading-relaxed">
                    Record a 10-second walkaround of the dish (.mp4, .mov, or .webm, max 60MB). Our team turns it into a fast .glb model and puts it on your menu.
                </p>
                <label className="mt-6 block border border-dashed border-[#271811]/25 p-8 text-center cursor-pointer bg-[#EAE0D0]/65 hover:bg-[#EAE0D0] transition-colors rounded-2xl">
                    <input
                        type="file"
                        accept="video/mp4,video/quicktime,video/webm"
                        className="hidden"
                        onChange={(e) => setFile(e.target.files?.[0] || null)}
                        data-testid="video-file-input"
                    />
                    <VideoCamera size={34} weight="regular" className="mx-auto text-[#9A4D2E]" />
                    <div className="font-editorial text-2xl mt-2 text-[#271811]">{file ? file.name : "Choose a video"}</div>
                    <div className="text-xs text-[#6A584C] mt-1">
                        {file ? `${(file.size / 1024 / 1024).toFixed(1)}MB` : "Click or drop here"}
                    </div>
                </label>
                <div className="mt-6 flex justify-end gap-3">
                    <button type="button" onClick={onClose} className="btn-outline-espresso px-4 py-2.5 text-xs" data-testid="video-cancel-btn">
                        Cancel
                    </button>
                    <button
                        type="button"
                        disabled={!file || uploading}
                        onClick={submit}
                        className="btn-espresso px-5 py-2.5 text-xs"
                        data-testid="video-submit-btn"
                    >
                        {uploading ? "Uploading…" : "Submit for 3D review →"}
                    </button>
                </div>
            </div>
        </div>
    );
}

function NewDishModal({ categories, onClose, onDone, onManageCategories }) {
    const [f, setF] = useState({
        name: "",
        description: "",
        price: 10,
        category_id: categories[0]?.id || "",
        image_url: "",
        is_signature: false,
    });
    const [saving, setSaving] = useState(false);

    async function save() {
        if (!f.category_id) { toast.error("Create a category first"); return; }
        setSaving(true);
        try {
            await http.post("/tenant/dishes", { ...f, price: parseFloat(f.price) });
            toast.success("Dish added");
            onDone();
        } catch (e) { toast.error(formatApiError(e)); } finally { setSaving(false); }
    }

    const noCategories = categories.length === 0;

    return (
        <div className="fixed inset-0 bg-[#271811]/55 backdrop-blur-sm z-50 flex items-center justify-center p-4" data-testid="new-dish-modal">
            <div className="bg-[#FAF6F0] border border-[#271811]/15 shadow-2xl w-full max-w-lg max-h-[90dvh] overflow-y-auto p-5 sm:p-6 rounded-3xl">
                <div className="flex items-center justify-between">
                    <div className="font-editorial text-3xl text-[#271811]">New dish</div>
                    <button
                        type="button"
                        onClick={onClose}
                        className="w-8 h-8 rounded-full hover:bg-[#EAE0D0] grid place-items-center text-sm font-bold text-[#271811]"
                        data-testid="close-new-dish-modal"
                    >
                        ✕
                    </button>
                </div>

                {noCategories ? (
                    <div className="mt-6 border border-[#271811]/12 bg-[#EAE0D0]/70 p-5 text-center rounded-2xl" data-testid="new-dish-no-cats">
                        <Warning size={32} weight="bold" className="mx-auto text-[#9A4D2E]" />
                        <div className="font-editorial text-2xl mt-2 text-[#271811]">No categories yet</div>
                        <div className="text-sm text-[#6A584C] mt-1">
                            Create at least one category (e.g. "Burgers") before adding dishes.
                        </div>
                        <button
                            type="button"
                            onClick={onManageCategories}
                            className="btn-espresso mt-5 px-5 py-2.5 text-xs"
                            data-testid="new-dish-goto-cats"
                        >
                            Create categories →
                        </button>
                    </div>
                ) : (
                    <>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-4">
                            <label className="sm:col-span-2 block">
                                <span className="text-[10px] uppercase tracking-[0.16em] font-bold text-[#6A584C]">Name</span>
                                <input
                                    value={f.name}
                                    onChange={(e) => setF({ ...f, name: e.target.value })}
                                    className="editorial-input mt-1.5"
                                    data-testid="new-dish-name"
                                />
                            </label>
                            <label className="block">
                                <span className="text-[10px] uppercase tracking-[0.16em] font-bold text-[#6A584C]">Category</span>
                                <select
                                    value={f.category_id}
                                    onChange={(e) => setF({ ...f, category_id: e.target.value })}
                                    className="editorial-input mt-1.5"
                                    data-testid="new-dish-category"
                                >
                                    {categories.map((c) => (
                                        <option key={c.id} value={c.id}>{c.emoji ? c.emoji + " " : ""}{c.name}</option>
                                    ))}
                                </select>
                            </label>
                            <label className="block">
                                <span className="text-[10px] uppercase tracking-[0.16em] font-bold text-[#6A584C]">Price (₹)</span>
                                <input
                                    type="number"
                                    step="0.01"
                                    value={f.price}
                                    onChange={(e) => setF({ ...f, price: e.target.value })}
                                    className="editorial-input mt-1.5 font-mono"
                                    data-testid="new-dish-price"
                                />
                            </label>
                            <label className="sm:col-span-2 block">
                                <span className="text-[10px] uppercase tracking-[0.16em] font-bold text-[#6A584C]">Image URL</span>
                                <input
                                    value={f.image_url}
                                    onChange={(e) => setF({ ...f, image_url: e.target.value })}
                                    className="editorial-input mt-1.5"
                                    data-testid="new-dish-image"
                                />
                            </label>
                            <label className="sm:col-span-2 block">
                                <span className="text-[10px] uppercase tracking-[0.16em] font-bold text-[#6A584C]">Description</span>
                                <textarea
                                    value={f.description}
                                    onChange={(e) => setF({ ...f, description: e.target.value })}
                                    className="editorial-input mt-1.5"
                                    rows={3}
                                    data-testid="new-dish-desc"
                                />
                            </label>
                        </div>
                        <div className="mt-6 flex justify-end gap-3">
                            <button type="button" onClick={onClose} className="btn-outline-espresso px-4 py-2.5 text-xs">
                                Cancel
                            </button>
                            <button
                                type="button"
                                onClick={save}
                                disabled={saving || !f.name}
                                className="btn-espresso px-5 py-2.5 text-xs"
                                data-testid="new-dish-save"
                            >
                                {saving ? "Saving…" : "Save dish"}
                            </button>
                        </div>
                    </>
                )}
            </div>
        </div>
    );
}

function TablesTab({ tables, tenant, onChanged }) {
    const [code, setCode] = useState("");
    const [seats, setSeats] = useState(4);
    const baseUrl = tenant ? `${window.location.origin}/m/${tenant.slug}` : "";

    async function add() {
        if (!code) return;
        try {
            await http.post("/tenant/tables", { code: code.toUpperCase(), seats: parseInt(seats, 10) });
            setCode("");
            onChanged();
        } catch (e) { toast.error(formatApiError(e)); }
    }

    async function del(t) {
        try {
            await http.delete(`/tenant/tables/${t.id}`);
            onChanged();
        } catch (e) { toast.error(formatApiError(e)); }
    }

    return (
        <div className="fade-in" data-testid="tab-tables">
            <div className="mb-6">
                <div className="text-[11px] uppercase tracking-[0.2em] font-bold text-[#9A4D2E]">Tables</div>
                <h1 className="font-editorial text-4xl sm:text-5xl text-[#271811] mt-1">Tables & QR codes</h1>
            </div>

            <div className="editorial-card bg-[#FAF6F0] p-5 flex flex-wrap items-end gap-4 mb-8">
                <label className="block">
                    <span className="text-[10px] uppercase tracking-[0.16em] font-bold text-[#6A584C]">Code</span>
                    <input
                        value={code}
                        onChange={(e) => setCode(e.target.value)}
                        placeholder="T09"
                        className="editorial-input mt-1.5 uppercase w-32 font-mono"
                        data-testid="new-table-code"
                    />
                </label>
                <label className="block">
                    <span className="text-[10px] uppercase tracking-[0.16em] font-bold text-[#6A584C]">Seats</span>
                    <input
                        type="number"
                        min="1"
                        value={seats}
                        onChange={(e) => setSeats(e.target.value)}
                        className="editorial-input mt-1.5 w-24 font-mono"
                        data-testid="new-table-seats"
                    />
                </label>
                <button
                    type="button"
                    onClick={add}
                    className="btn-espresso px-5 py-2.5 text-xs inline-flex items-center gap-2"
                    data-testid="add-table-btn"
                >
                    <Plus size={14} weight="bold" /> Add table
                </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-5 stagger">
                {tables.map((t) => {
                    const url = `${baseUrl}?table=${t.code}`;
                    const qrSrc = `https://api.qrserver.com/v1/create-qr-code/?data=${encodeURIComponent(url)}&size=280x280&margin=8&color=271811&bgcolor=FAF6F0`;
                    return (
                        <div key={t.id} className="editorial-card bg-[#FAF6F0] p-4" data-testid={`table-card-${t.code}`}>
                            <div className="flex items-center justify-between">
                                <div className="font-editorial text-3xl text-[#271811]">{t.code}</div>
                                <button
                                    type="button"
                                    onClick={() => del(t)}
                                    className="text-[#6A584C] hover:text-[#99261B] transition-colors"
                                    data-testid={`del-table-${t.code}`}
                                >
                                    <Trash size={15} />
                                </button>
                            </div>
                            <div className="text-[11px] uppercase tracking-[0.14em] font-bold text-[#6A584C]">
                                {t.seats} seats
                            </div>
                            <div className="mt-3 aspect-square bg-[#FAF6F0] border border-[#271811]/12 grid place-items-center rounded-2xl overflow-hidden">
                                <img src={qrSrc} alt={`QR for ${t.code}`} className="w-full h-full object-contain" />
                            </div>
                            <div className="mt-3 flex gap-2">
                                <button
                                    type="button"
                                    onClick={() => copy(url)}
                                    className="btn-outline-espresso px-2.5 py-1.5 text-[11px] flex-1"
                                    data-testid={`copy-url-${t.code}`}
                                >
                                    Copy URL
                                </button>
                                <a
                                    href={url}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="btn-espresso px-3 py-1.5 text-[11px] flex-1 text-center"
                                    data-testid={`open-url-${t.code}`}
                                >
                                    Open →
                                </a>
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}

function OrdersTab({ orders, onChanged }) {
    async function setStatus(o, s) {
        try {
            await http.patch(`/tenant/orders/${o.id}/status`, { status: s });
            onChanged();
        } catch (e) { toast.error(formatApiError(e)); }
    }

    return (
        <div className="fade-in" data-testid="tab-orders">
            <div className="mb-6 flex items-end justify-between flex-wrap gap-3">
                <div>
                    <div className="text-[11px] uppercase tracking-[0.2em] font-bold text-[#9A4D2E]">Orders</div>
                    <h1 className="font-editorial text-4xl sm:text-5xl text-[#271811] mt-1">All tickets</h1>
                </div>
                <button
                    type="button"
                    onClick={onChanged}
                    className="btn-outline-espresso px-4 py-2 text-xs inline-flex items-center gap-2"
                    data-testid="orders-refresh-btn"
                >
                    <ArrowClockwise size={14} /> Refresh
                </button>
            </div>

            {/* Mobile Order Cards (< md) */}
            <div className="md:hidden space-y-3" data-testid="orders-mobile-cards">
                {orders.map((o) => (
                    <div
                        key={o.id}
                        className="editorial-card bg-[#FAF6F0] p-4 space-y-3"
                        data-testid={`order-card-mobile-${o.order_no}`}
                    >
                        <div className="flex items-start justify-between gap-2">
                            <div>
                                <div className="font-mono text-base font-bold text-[#271811]">{o.order_no}</div>
                                <div className="text-xs text-[#6A584C] font-semibold mt-0.5">
                                    {o.table_code || "Takeaway"} · {o.items.reduce((a, i) => a + i.qty, 0)} items
                                </div>
                            </div>
                            <div className="text-right">
                                <div className="font-mono text-base font-bold text-[#9A4D2E] tabular-nums">
                                    ₹{o.total.toFixed(2)}
                                </div>
                                <span className="editorial-tag mt-1 inline-flex">{o.status}</span>
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-2 pt-2 border-t border-[#271811]/10">
                            {["preparing", "ready", "served", "cancelled"].map((s) => (
                                <button
                                    key={s}
                                    type="button"
                                    onClick={() => setStatus(o, s)}
                                    className="min-h-[38px] text-[11px] px-3 py-1.5 rounded-full border border-[#271811]/18 bg-[#FFFFFF] hover:bg-[#271811] hover:text-[#FAF6F0] transition-colors font-semibold uppercase tracking-wider"
                                >
                                    {s}
                                </button>
                            ))}
                        </div>
                    </div>
                ))}
                {orders.length === 0 && (
                    <div className="editorial-card bg-[#FAF6F0] p-8 text-center text-sm text-[#6A584C]">
                        No orders yet.
                    </div>
                )}
            </div>

            {/* Desktop Order Table (md+) */}
            <div className="hidden md:block editorial-card bg-[#FAF6F0] overflow-x-auto">
                <table className="w-full text-sm">
                    <thead className="bg-[#271811] text-[#FAF6F0] text-[10px] uppercase tracking-[0.18em]">
                        <tr>
                            <th className="text-left px-5 py-3.5">Order</th>
                            <th className="text-left px-5 py-3.5">Table</th>
                            <th className="text-left px-5 py-3.5">Items</th>
                            <th className="text-left px-5 py-3.5">Total</th>
                            <th className="text-left px-5 py-3.5">Status</th>
                            <th className="text-left px-5 py-3.5">Action</th>
                        </tr>
                    </thead>
                    <tbody>
                        {orders.map((o) => (
                            <tr key={o.id} className="border-t border-[#271811]/10 hover:bg-[#F3ECE1]/60 transition-colors" data-testid={`order-row-${o.order_no}`}>
                                <td className="px-5 py-3.5 font-mono text-base font-bold text-[#271811]">{o.order_no}</td>
                                <td className="px-5 py-3.5 font-semibold text-[#271811]">{o.table_code || "—"}</td>
                                <td className="px-5 py-3.5 font-mono tabular-nums text-[#6A584C]">{o.items.reduce((a, i) => a + i.qty, 0)}</td>
                                <td className="px-5 py-3.5 font-mono font-bold text-[#9A4D2E] tabular-nums">₹{o.total.toFixed(2)}</td>
                                <td className="px-5 py-3.5"><span className="editorial-tag">{o.status}</span></td>
                                <td className="px-5 py-3.5">
                                    <div className="flex flex-wrap gap-1.5">
                                        {["preparing", "ready", "served", "cancelled"].map((s) => (
                                            <button
                                                key={s}
                                                type="button"
                                                onClick={() => setStatus(o, s)}
                                                className="text-[10px] px-2.5 py-1 rounded-full border border-[#271811]/18 bg-[#FFFFFF] hover:bg-[#271811] hover:text-[#FAF6F0] transition-colors font-semibold uppercase tracking-wider"
                                                data-testid={`set-${s}-${o.order_no}`}
                                            >
                                                {s}
                                            </button>
                                        ))}
                                    </div>
                                </td>
                            </tr>
                        ))}
                        {orders.length === 0 && (
                            <tr>
                                <td colSpan={6} className="px-5 py-10 text-center text-[#6A584C]">No orders yet.</td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
