import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
    ArrowRight, ArrowUpRight, ChatCircleDots, Cube, ForkKnife,
    Storefront, Television, X
} from "@phosphor-icons/react";

/**
 * Primary deep-espresso pill button.
 */
export function EspressoPillButton({
    children,
    className = "",
    variant = "espresso",
    type = "button",
    ...rest
}) {
    const base = variant === "espresso"
        ? "btn-espresso"
        : variant === "terracotta"
            ? "btn-terracotta"
            : "btn-outline-espresso";
    return (
        <button type={type} className={`${base} ${className}`} {...rest}>
            {children}
        </button>
    );
}

/**
 * Circular hairline arrow button paired beside primary hero/card CTAs.
 */
export function CircleArrowButton({ className = "", label = "Explore", ...rest }) {
    return (
        <button
            type="button"
            aria-label={label}
            className={`btn-circle-arrow group ${className}`}
            {...rest}
        >
            <ArrowRight
                size={16}
                weight="regular"
                className="transition-transform duration-200 group-hover:translate-x-0.5"
            />
        </button>
    );
}

/**
 * Delicate 1px orbital hairline arcs with 4-point sparkles framing centered display headlines.
 */
export function SparkleOrbit({ className = "" }) {
    return (
        <svg
            viewBox="0 0 420 180"
            fill="none"
            aria-hidden="true"
            className={`pointer-events-none select-none ${className}`}
        >
            <path
                d="M72 32 C165 4, 280 12, 338 56"
                stroke="#271811"
                strokeOpacity="0.34"
                strokeWidth="1.15"
                strokeLinecap="round"
            />
            <path
                d="M96 142 C175 166, 285 152, 344 102"
                stroke="#271811"
                strokeOpacity="0.28"
                strokeWidth="1.15"
                strokeLinecap="round"
            />
            <path
                d="M338 44 L341 53 L350 56 L341 59 L338 68 L335 59 L326 56 L335 53 Z"
                fill="#271811"
                fillOpacity="0.72"
            />
            <path
                d="M92 132 L94.5 139.5 L102 142 L94.5 144.5 L92 152 L89.5 144.5 L82 142 L89.5 139.5 Z"
                fill="#B56544"
                fillOpacity="0.85"
            />
        </svg>
    );
}

/**
 * Corner quick navigation button to jump between diner, kitchen, and merchant views.
 */
export function FloatingDemoBubble() {
    const [open, setOpen] = useState(false);
    const nav = useNavigate();

    const links = [
        { label: "Diner AR Menu", sub: "Try Spice Route on Table T01", to: "/m/spice-route?table=T01", icon: Cube },
        { label: "Kitchen Display (KDS)", sub: "Live kitchen ticket board", to: "/kds", icon: Television },
        { label: "Merchant Dashboard", sub: "Menus, QR codes, and orders", to: "/dashboard", icon: Storefront },
        { label: "Start Free Account", sub: "Set up your restaurant", to: "/register", icon: ForkKnife },
    ];

    return (
        <div className="fixed bottom-6 right-6 z-40 flex flex-col items-end gap-3">
            {open && (
                <div
                    className="w-72 rounded-2xl bg-[#FAF6F0]/95 backdrop-blur-xl border border-[#271811]/12 p-3 shadow-[0_20px_50px_-14px_rgba(39,24,17,0.28)] fade-in"
                    role="dialog"
                    aria-label="Quick Surface Launcher"
                >
                    <div className="flex items-center justify-between px-2 py-1.5 border-b border-[#271811]/10 mb-2">
                        <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#6A584C]">
                            Open demo view
                        </span>
                        <button
                            type="button"
                            onClick={() => setOpen(false)}
                            className="w-6 h-6 rounded-full hover:bg-[#EAE0D0] grid place-items-center text-[#271811]"
                            aria-label="Close launcher"
                        >
                            <X size={13} weight="bold" />
                        </button>
                    </div>
                    <div className="space-y-1">
                        {links.map((item) => {
                            const Icon = item.icon;
                            return (
                                <button
                                    key={item.to}
                                    type="button"
                                    onClick={() => {
                                        setOpen(false);
                                        nav(item.to);
                                    }}
                                    className="w-full flex items-center gap-3 px-2.5 py-2 rounded-xl text-left hover:bg-[#EAE0D0]/75 transition-colors group"
                                >
                                    <span className="w-8 h-8 rounded-full bg-[#271811] text-[#FAF6F0] grid place-items-center shrink-0">
                                        <Icon size={15} weight="bold" />
                                    </span>
                                    <span className="min-w-0 flex-1">
                                        <span className="block text-xs font-bold text-[#271811] truncate">{item.label}</span>
                                        <span className="block text-[11px] text-[#6A584C] truncate">{item.sub}</span>
                                    </span>
                                    <ArrowUpRight size={14} className="text-[#B56544] opacity-70 group-hover:opacity-100 shrink-0" />
                                </button>
                            );
                        })}
                    </div>
                </div>
            )}
            <button
                type="button"
                onClick={() => setOpen((v) => !v)}
                aria-label="Open Table.AR quick links"
                className="w-12 h-12 rounded-full bg-[#271811] text-[#FAF6F0] border border-[#FAF6F0]/15 shadow-[0_12px_28px_-6px_rgba(39,24,17,0.38)] grid place-items-center hover:bg-[#3A251B] active:scale-95 transition-[transform,background-color] duration-150"
            >
                {open ? <X size={19} weight="bold" /> : <ChatCircleDots size={21} weight="fill" />}
            </button>
        </div>
    );
}
