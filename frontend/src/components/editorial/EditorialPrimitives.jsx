import React, { useEffect, useRef, useState } from "react";
import { ArrowRight, WhatsappLogo, X } from "@phosphor-icons/react";
import { getWhatsAppUrl, WHATSAPP_QUICK_QUERIES } from "../../lib/whatsapp";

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
 * Bottom-right WhatsApp Quick-Query widget with pulsing online indicator and editorial popover.
 */
export function FloatingDemoBubble() {
    const [open, setOpen] = useState(false);
    const containerRef = useRef(null);

    useEffect(() => {
        if (!open) return;

        function handleOutside(e) {
            if (containerRef.current && !containerRef.current.contains(e.target)) {
                setOpen(false);
            }
        }

        function handleKeyDown(e) {
            if (e.key === "Escape") {
                setOpen(false);
            }
        }

        document.addEventListener("mousedown", handleOutside);
        document.addEventListener("touchstart", handleOutside);
        document.addEventListener("keydown", handleKeyDown);
        return () => {
            document.removeEventListener("mousedown", handleOutside);
            document.removeEventListener("touchstart", handleOutside);
            document.removeEventListener("keydown", handleKeyDown);
        };
    }, [open]);

    return (
        <div
            ref={containerRef}
            className="fixed bottom-5 right-5 sm:bottom-6 sm:right-6 z-50 flex flex-col items-end gap-3"
        >
            {open && (
                <div
                    role="dialog"
                    aria-label="Table.AR Quick Chat"
                    data-testid="whatsapp-quick-popover"
                    className="w-[calc(100vw-2.5rem)] max-w-[336px] rounded-2xl bg-[#F7F3EC] border border-[#271811]/12 p-3.5 shadow-[0_24px_56px_-16px_rgba(39,24,17,0.28)] z-50 fade-in"
                >
                    <div className="flex items-start justify-between gap-3 px-1.5 pb-2.5 border-b border-[#271811]/10 mb-2">
                        <div>
                            <div className="font-editorial text-lg font-semibold text-[#271811] leading-tight">
                                Table.AR Quick Chat
                            </div>
                            <p className="mt-0.5 text-[11px] font-medium text-[#6A584C] leading-snug">
                                Typically replies in under 5 mins on WhatsApp
                            </p>
                        </div>
                        <button
                            type="button"
                            onClick={() => setOpen(false)}
                            className="w-7 h-7 rounded-full hover:bg-[#EAE0D0] grid place-items-center text-[#271811] shrink-0 transition-colors"
                            aria-label="Close quick chat"
                            data-testid="whatsapp-popover-close"
                        >
                            <X size={14} weight="bold" />
                        </button>
                    </div>

                    <div className="space-y-1">
                        {WHATSAPP_QUICK_QUERIES.map((item, idx) => (
                            <a
                                key={item.label}
                                href={getWhatsAppUrl(item.message)}
                                target="_blank"
                                rel="noopener noreferrer"
                                onClick={() => setOpen(false)}
                                data-testid={`whatsapp-quick-row-${idx}`}
                                className="w-full min-h-[44px] flex items-center justify-between gap-2.5 px-3 py-2.5 rounded-xl text-left text-xs font-semibold text-[#271811] hover:bg-[#EAE0D0]/75 hover:text-[#9A4D2E] border border-transparent hover:border-[#271811]/10 transition-colors group"
                            >
                                <span className="leading-snug">{item.label}</span>
                                <ArrowRight
                                    size={14}
                                    weight="bold"
                                    className="text-[#9A4D2E] shrink-0 transition-transform duration-150 group-hover:translate-x-0.5"
                                />
                            </a>
                        ))}
                    </div>
                </div>
            )}

            <button
                type="button"
                onClick={() => setOpen((v) => !v)}
                aria-label="Open Table.AR WhatsApp Quick Chat"
                aria-expanded={open}
                data-testid="whatsapp-widget-toggle"
                className="relative w-12 h-12 rounded-full bg-[#1C1917] text-white border border-[#FAF6F0]/15 shadow-[0_12px_28px_-6px_rgba(28,25,23,0.42)] grid place-items-center hover:bg-[#2B2623] active:scale-95 transition-[transform,background-color] duration-150"
            >
                <span className="absolute -top-0.5 -right-0.5 flex h-3 w-3" aria-hidden="true">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                    <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500 ring-2 ring-[#FAF6F0]" />
                </span>
                {open ? <X size={19} weight="bold" /> : <WhatsappLogo size={23} weight="fill" />}
            </button>
        </div>
    );
}
