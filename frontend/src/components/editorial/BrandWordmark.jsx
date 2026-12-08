import React from "react";

/**
 * Table.AR signature wordmark in unified Newsreader editorial serif matching the main headline.
 */
export default function BrandWordmark({ theme = "light", suffix = null, className = "" }) {
    const isDark = theme === "dark";
    return (
        <span className={`font-editorial inline-flex items-baseline font-semibold tracking-[-0.015em] text-[1.45rem] sm:text-[1.65rem] leading-none select-none ${className}`}>
            <span className={isDark ? "text-[#FAF6F0]" : "text-[#271811]"}>
                Table.
            </span>
            <span className={`tracking-[0.015em] ${isDark ? "text-[#D29876]" : "text-[#9A4D2E]"}`}>
                AR
            </span>
            {suffix && (
                <span className={`font-sans ml-2.5 self-center text-[10px] font-bold px-2.5 py-0.5 rounded-full uppercase tracking-[0.14em] ${
                    isDark
                        ? "bg-[#FAF6F0]/12 text-[#D29876] border border-[#FAF6F0]/15"
                        : "bg-[#EAE0D0] text-[#271811] border border-[#271811]/12"
                }`}>
                    {suffix}
                </span>
            )}
        </span>
    );
}
