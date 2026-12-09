import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import {
    ArrowClockwise, ArrowUpRight, Cube, Download, MagicWand, SignOut
} from "@phosphor-icons/react";
import { http, formatApiError, getToken, API } from "../lib/api";
import { useAuth } from "../lib/auth";
import BrandWordmark from "../components/editorial/BrandWordmark";

function StatBox({ label, value }) {
    return (
        <div className="editorial-card bg-[#FAF6F0] p-4 sm:p-5">
            <div className="text-[11px] uppercase tracking-[0.16em] font-bold text-[#6A584C]">{label}</div>
            <div className="font-editorial text-2xl sm:text-4xl mt-1.5 text-[#271811] tabular-nums truncate">{value ?? "—"}</div>
        </div>
    );
}

export default function SuperAdminPage() {
    const { user, logout } = useAuth();
    const nav = useNavigate();
    const [tab, setTab] = useState("queue");
    const [stats, setStats] = useState(null);
    const [queue, setQueue] = useState([]);
    const [tenants, setTenants] = useState([]);
    const [uploadFor, setUploadFor] = useState(null);
    const [generateFor, setGenerateFor] = useState(null);

    async function reload() {
        try {
            const [s, q, t] = await Promise.all([
                http.get("/superadmin/stats"),
                http.get("/superadmin/queue"),
                http.get("/superadmin/tenants"),
            ]);
            setStats(s.data);
            setQueue(q.data);
            setTenants(t.data);
        } catch (e) { toast.error(formatApiError(e)); }
    }

    useEffect(() => {
        if (user === undefined) return;
        if (!user || user.role !== "super_admin") { nav("/login"); return; }
        reload();
    }, [user, nav]);

    return (
        <div className="min-h-[100dvh] w-full max-w-full overflow-x-clip bg-[#F3ECE1] text-[#271811]" data-testid="superadmin-page">
            <header className="border-b border-[#FAF6F0]/12 bg-[#271811] text-[#FAF6F0] sticky top-0 z-30">
                <div className="max-w-[1380px] mx-auto px-4 sm:px-8 py-3.5 sm:py-4 flex items-center justify-between gap-4">
                    <div className="flex items-center gap-6">
                        <Link to="/" className="inline-flex items-center">
                            <BrandWordmark theme="dark" suffix="SUPER" />
                        </Link>
                        <nav className="hidden md:flex gap-2">
                            {[
                                { k: "queue", t: "3D Queue" },
                                { k: "tenants", t: "Tenants" },
                            ].map(({ k, t }) => (
                                <button
                                    key={k}
                                    type="button"
                                    onClick={() => setTab(k)}
                                    className={`px-4 py-1.5 text-xs font-bold uppercase tracking-[0.14em] rounded-full transition-colors ${
                                        tab === k
                                            ? "bg-[#B56544] text-[#FAF6F0]"
                                            : "text-[#F3ECE1]/75 hover:bg-[#FAF6F0]/10"
                                    }`}
                                    data-testid={`super-tab-${k}`}
                                >
                                    {t}
                                </button>
                            ))}
                        </nav>
                    </div>
                    <div className="flex items-center gap-2.5 sm:gap-3">
                        <button
                            type="button"
                            onClick={reload}
                            className="w-9 h-9 sm:w-8 sm:h-8 rounded-full hover:bg-[#FAF6F0]/10 grid place-items-center text-[#F3ECE1]/80 hover:text-[#FAF6F0] transition-colors"
                            data-testid="super-refresh"
                            aria-label="Refresh queue"
                        >
                            <ArrowClockwise size={17} />
                        </button>
                        <div className="hidden sm:block text-xs font-semibold text-[#F3ECE1]/80">{user?.email}</div>
                        <button
                            type="button"
                            onClick={() => { logout(); nav("/"); }}
                            className="w-9 h-9 sm:w-8 sm:h-8 rounded-full hover:bg-[#FAF6F0]/10 grid place-items-center text-[#F3ECE1]/70 hover:text-[#FAF6F0] transition-colors"
                            data-testid="super-logout"
                            aria-label="Log out"
                        >
                            <SignOut size={17} />
                        </button>
                    </div>
                </div>

                {/* Mobile Tab Bar (< md) */}
                <div className="md:hidden px-4 pb-3 flex gap-2">
                    {[
                        { k: "queue", t: "3D Queue" },
                        { k: "tenants", t: "Tenants" },
                    ].map(({ k, t }) => (
                        <button
                            key={k}
                            type="button"
                            onClick={() => setTab(k)}
                            className={`flex-1 min-h-[38px] px-4 py-1.5 text-xs font-bold uppercase tracking-[0.14em] rounded-full transition-colors ${
                                tab === k
                                    ? "bg-[#B56544] text-[#FAF6F0]"
                                    : "bg-[#FAF6F0]/10 text-[#F3ECE1]/80"
                            }`}
                            data-testid={`super-mobile-tab-${k}`}
                        >
                            {t}
                        </button>
                    ))}
                </div>
            </header>

            <div className="max-w-[1380px] mx-auto p-4 sm:p-6 md:p-10">
                <div className="grid grid-cols-2 md:grid-cols-5 gap-3 sm:gap-4 mb-8 sm:mb-10 [&>*:last-child]:col-span-2 md:[&>*:last-child]:col-span-1">
                    <StatBox label="Tenants" value={stats?.tenants} />
                    <StatBox label="Total dishes" value={stats?.dishes} />
                    <StatBox label="Orders" value={stats?.orders} />
                    <StatBox label="Pending 3D" value={stats?.pending_models} />
                    <StatBox label="Ready 3D" value={stats?.ready_models} />
                </div>

                {tab === "queue" && (
                    <div className="fade-in" data-testid="super-queue-tab">
                        <div className="flex items-end justify-between mb-6 flex-wrap gap-3">
                            <div>
                                <div className="text-[11px] uppercase tracking-[0.2em] font-bold text-[#9A4D2E]">
                                    Model Queue
                                </div>
                                <h1 className="font-editorial text-4xl sm:text-5xl text-[#271811] mt-1">3D Model Queue</h1>
                                <p className="text-sm text-[#6A584C] mt-2 max-w-2xl">
                                    Download each dish walkaround video, run automated photogrammetry or sculpt a WebAR-ready <b>.glb</b> (&lt;15MB), and publish it back to the diner menu.
                                </p>
                            </div>
                        </div>

                        {queue.length === 0 && (
                            <div className="editorial-card bg-[#FAF6F0] p-12 text-center text-[#6A584C]">
                                <Cube size={44} className="mx-auto mb-3 text-[#B56544]" />
                                <div className="font-editorial text-2xl text-[#271811]">Queue clear.</div>
                                <div className="text-sm mt-1">No pending models across any tenant.</div>
                            </div>
                        )}

                        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 stagger">
                            {queue.map((d) => (
                                <div key={d.id} className="editorial-card bg-[#FAF6F0] p-5" data-testid={`super-queue-item-${d.id}`}>
                                    <div className="flex items-start justify-between gap-2 mb-3">
                                        <div className="min-w-0">
                                            <div className="font-editorial text-2xl leading-tight text-[#271811] truncate">{d.name}</div>
                                            <div className="text-xs text-[#6A584C] mt-0.5 truncate">
                                                {d.tenant?.name} · <span className="font-mono opacity-75">{d.tenant?.slug}</span>
                                            </div>
                                        </div>
                                        <span className="editorial-tag bg-[#F8EBD7] text-[#8A4E0F] border-[#A86416]/30 shrink-0">
                                            {d.model_status}
                                        </span>
                                    </div>

                                    {d.video_url ? (
                                        <div className="aspect-video bg-[#140F0C] border border-[#271811]/15 overflow-hidden mb-4 rounded-2xl">
                                            <video src={d.video_url} controls className="w-full h-full object-contain" data-testid={`super-video-${d.id}`} />
                                        </div>
                                    ) : (
                                        <div className="aspect-video bg-[#EAE0D0] border border-[#271811]/12 grid place-items-center text-xs text-[#6A584C] mb-4 rounded-2xl">
                                            No video
                                        </div>
                                    )}

                                    <div className="flex flex-wrap gap-2">
                                        {d.video_url && (
                                            <a
                                                href={d.video_url}
                                                download
                                                className="btn-outline-espresso px-3.5 py-2 text-xs inline-flex items-center gap-1.5"
                                                data-testid={`super-download-${d.id}`}
                                            >
                                                <Download size={13} weight="bold" /> Download
                                            </a>
                                        )}
                                        <button
                                            type="button"
                                            onClick={() => setGenerateFor(d)}
                                            className="btn-outline-espresso px-3.5 py-2 text-xs inline-flex items-center gap-1.5"
                                            data-testid={`super-generate-${d.id}`}
                                        >
                                            <MagicWand size={13} weight="bold" className="text-[#9A4D2E]" /> AI Generate
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => setUploadFor(d)}
                                            className="btn-espresso px-3.5 py-2 text-xs inline-flex items-center gap-1.5"
                                            data-testid={`super-upload-glb-${d.id}`}
                                        >
                                            <Cube size={13} weight="bold" /> Upload .glb
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {tab === "tenants" && (
                    <div className="fade-in" data-testid="super-tenants-tab">
                        <div className="mb-6">
                            <div className="text-[11px] uppercase tracking-[0.2em] font-bold text-[#9A4D2E]">Platform</div>
                            <h1 className="font-editorial text-4xl sm:text-5xl text-[#271811] mt-1">Tenants</h1>
                        </div>

                        {/* Mobile Tenant Cards (< md) */}
                        <div className="md:hidden space-y-3">
                            {tenants.map((t) => (
                                <div key={t.id} className="editorial-card bg-[#FAF6F0] p-4 space-y-2.5">
                                    <div className="flex items-start justify-between gap-2">
                                        <div className="min-w-0">
                                            <div className="font-editorial text-xl text-[#271811] truncate">{t.name}</div>
                                            <div className="font-mono text-xs text-[#6A584C] truncate">{t.slug}</div>
                                        </div>
                                        <span className="editorial-tag shrink-0">{t.plan}</span>
                                    </div>
                                    <div className="flex items-center justify-between pt-2 border-t border-[#271811]/10 text-xs">
                                        <span className="font-mono text-[#6A584C]">
                                            {t.dish_count} dishes · {t.order_count} orders
                                        </span>
                                        <a
                                            href={`/m/${t.slug}`}
                                            target="_blank"
                                            rel="noreferrer"
                                            className="text-[#9A4D2E] font-bold uppercase tracking-[0.14em] inline-flex items-center gap-1"
                                        >
                                            Open <ArrowUpRight size={12} />
                                        </a>
                                    </div>
                                </div>
                            ))}
                            {tenants.length === 0 && (
                                <div className="editorial-card bg-[#FAF6F0] p-8 text-center text-sm text-[#6A584C]">
                                    No tenants yet.
                                </div>
                            )}
                        </div>

                        {/* Desktop Tenant Table (md+) */}
                        <div className="hidden md:block editorial-card bg-[#FAF6F0] overflow-x-auto">
                            <table className="w-full text-sm">
                                <thead className="bg-[#271811] text-[#FAF6F0] text-[10px] uppercase tracking-[0.18em]">
                                    <tr>
                                        <th className="text-left px-5 py-3.5">Restaurant</th>
                                        <th className="text-left px-5 py-3.5">Slug</th>
                                        <th className="text-left px-5 py-3.5">Plan</th>
                                        <th className="text-left px-5 py-3.5">Dishes</th>
                                        <th className="text-left px-5 py-3.5">Orders</th>
                                        <th className="text-left px-5 py-3.5">Menu</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {tenants.map((t) => (
                                        <tr key={t.id} className="border-t border-[#271811]/10 hover:bg-[#F3ECE1]/60 transition-colors" data-testid={`super-tenant-row-${t.slug}`}>
                                            <td className="px-5 py-3.5 font-editorial text-xl text-[#271811]">{t.name}</td>
                                            <td className="px-5 py-3.5 font-mono text-xs text-[#6A584C]">{t.slug}</td>
                                            <td className="px-5 py-3.5"><span className="editorial-tag">{t.plan}</span></td>
                                            <td className="px-5 py-3.5 font-mono font-bold tabular-nums">{t.dish_count}</td>
                                            <td className="px-5 py-3.5 font-mono font-bold tabular-nums">{t.order_count}</td>
                                            <td className="px-5 py-3.5">
                                                <a
                                                    href={`/m/${t.slug}`}
                                                    target="_blank"
                                                    rel="noreferrer"
                                                    className="text-[#9A4D2E] hover:underline font-bold uppercase tracking-[0.14em] text-xs inline-flex items-center gap-1"
                                                >
                                                    Open <ArrowUpRight size={12} />
                                                </a>
                                            </td>
                                        </tr>
                                    ))}
                                    {tenants.length === 0 && (
                                        <tr>
                                            <td colSpan={6} className="px-5 py-8 text-center text-[#6A584C]">No tenants yet.</td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}
            </div>

            {uploadFor && (
                <UploadGlbModal dish={uploadFor} onClose={() => setUploadFor(null)} onDone={() => { setUploadFor(null); reload(); }} />
            )}
            {generateFor && (
                <AIGenerateModal dish={generateFor} onClose={() => { setGenerateFor(null); reload(); }} />
            )}
        </div>
    );
}

function UploadGlbModal({ dish, onClose, onDone }) {
    const [file, setFile] = useState(null);
    const [uploading, setUploading] = useState(false);

    async function submit() {
        if (!file) return;
        setUploading(true);
        try {
            const fd = new FormData();
            fd.append("file", file);
            await http.post(`/superadmin/dishes/${dish.id}/upload-model`, fd, {
                headers: { "Content-Type": "multipart/form-data" },
            });
            toast.success("3D model uploaded and live on the diner menu.");
            onDone();
        } catch (e) {
            toast.error(formatApiError(e, "Upload failed"));
        } finally { setUploading(false); }
    }

    return (
        <div className="fixed inset-0 bg-[#271811]/55 backdrop-blur-sm z-50 flex items-center justify-center p-4" data-testid="super-upload-modal">
            <div className="bg-[#FAF6F0] border border-[#271811]/15 shadow-2xl w-full max-w-lg p-6 rounded-3xl">
                <div className="flex items-start justify-between">
                    <div>
                        <div className="text-[11px] uppercase tracking-[0.18em] font-bold text-[#9A4D2E]">Upload 3D model</div>
                        <div className="font-editorial text-3xl mt-1 text-[#271811]">{dish.name}</div>
                        <div className="text-xs text-[#6A584C]">{dish.tenant?.name}</div>
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        className="w-8 h-8 rounded-full hover:bg-[#EAE0D0] grid place-items-center text-sm font-bold text-[#271811]"
                        data-testid="super-upload-close"
                    >
                        ✕
                    </button>
                </div>

                <label className="mt-6 block border border-dashed border-[#271811]/25 p-8 text-center cursor-pointer bg-[#EAE0D0]/65 hover:bg-[#EAE0D0] transition-colors rounded-2xl">
                    <input
                        type="file"
                        accept=".glb,.usdz,model/gltf-binary,model/vnd.usdz+zip"
                        className="hidden"
                        onChange={(e) => setFile(e.target.files?.[0] || null)}
                        data-testid="super-glb-input"
                    />
                    <Cube size={34} weight="regular" className="mx-auto text-[#9A4D2E]" />
                    <div className="font-editorial text-2xl mt-2 text-[#271811]">{file ? file.name : "Choose .glb or .usdz"}</div>
                    <div className="text-xs text-[#6A584C] mt-1">{file ? `${(file.size / 1024 / 1024).toFixed(2)}MB` : "Max 25MB"}</div>
                </label>

                <div className="mt-6 flex justify-end gap-3">
                    <button type="button" onClick={onClose} className="btn-outline-espresso px-4 py-2.5 text-xs">Cancel</button>
                    <button
                        type="button"
                        onClick={submit}
                        disabled={!file || uploading}
                        className="btn-espresso px-5 py-2.5 text-xs"
                        data-testid="super-glb-submit"
                    >
                        {uploading ? "Uploading…" : "Publish → diner menu"}
                    </button>
                </div>
            </div>
        </div>
    );
}

function AIGenerateModal({ dish, onClose }) {
    const [logs, setLogs] = useState([]);
    const [done, setDone] = useState(false);
    const logsEndRef = React.useRef(null);

    useEffect(() => {
        if (logsEndRef.current) {
            logsEndRef.current.scrollIntoView({ behavior: "smooth" });
        }
    }, [logs]);

    useEffect(() => {
        const token = getToken();
        if (!token) return;

        const url = `${API}/superadmin/dishes/${dish.id}/generate-stream?token=${token}`;
        const es = new EventSource(url);

        es.onmessage = (e) => {
            if (e.data === "[PROCESS_FINISHED]") {
                setDone(true);
                es.close();
            } else {
                setLogs((prev) => [...prev, e.data]);
            }
        };

        es.onerror = () => {
            setLogs((prev) => [...prev, "[SYSTEM ERROR] EventSource connection closed or process crashed."]);
            setDone(true);
            es.close();
        };

        return () => { es.close(); };
    }, [dish.id]);

    return (
        <div className="fixed inset-0 bg-[#271811]/60 backdrop-blur-sm z-50 flex items-center justify-center p-4" data-testid="super-generate-modal">
            <div className="bg-[#FAF6F0] border border-[#271811]/15 shadow-2xl w-full max-w-4xl flex flex-col rounded-3xl overflow-hidden h-[80vh]">
                <div className="p-5 border-b border-[#271811]/10 flex justify-between items-center bg-[#F3ECE1]">
                    <div>
                        <div className="text-[11px] uppercase tracking-[0.18em] font-bold text-[#9A4D2E]">Live 3D Generation</div>
                        <div className="font-editorial text-2xl text-[#271811]">{dish.name}</div>
                    </div>
                    {done ? (
                        <button type="button" onClick={onClose} className="btn-espresso px-5 py-2 text-xs" data-testid="super-generate-close">
                            Done & Refresh
                        </button>
                    ) : (
                        <button type="button" onClick={onClose} className="btn-outline-espresso px-4 py-2 text-xs text-[#99261B]">
                            Run in background
                        </button>
                    )}
                </div>

                <div className="flex-1 bg-[#140F0C] p-5 overflow-y-auto font-mono text-[13px] text-[#7BD89E] whitespace-pre-wrap leading-relaxed">
                    {logs.map((l, i) => {
                        let colorClass = "";
                        if (l.includes("ERROR") || l.includes("CRITICAL")) colorClass = "text-[#F07167] font-bold";
                        else if (l.includes("WARNING") || l.includes("DETECTED")) colorClass = "text-[#F2C166] font-bold";
                        return <div key={i} className={colorClass}>{l}</div>;
                    })}
                    {!done && <div className="mt-2 animate-pulse text-[#B8A89A]">_</div>}
                    <div ref={logsEndRef} />
                </div>
            </div>
        </div>
    );
}
