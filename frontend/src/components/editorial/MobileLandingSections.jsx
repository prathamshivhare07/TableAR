import React from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowRight, ArrowUpRight, Check, Cube, QrCode } from "@phosphor-icons/react";
import { EspressoPillButton } from "./EditorialPrimitives";
import { getWhatsAppUrl, WHATSAPP_CTA_MESSAGES } from "../../lib/whatsapp";
import {
    HOW_IT_WORKS_REASSURANCE,
    HOW_IT_WORKS_STEPS,
    MOBILE_STATIC_IMAGES,
    ORDER_TICKET_ITEMS,
    PAYOFF_ITEMS,
} from "../../data/landingContent";
import flowAnchorStartImg from "../../assets/studio/flow-anchor-start.jpg";
import heroCeramicImg from "../../assets/studio/hero-ceramic-plate.jpg";

/**
 * Smooth slide-down mobile/tablet navigation drawer (< 1024px).
 */
export function MobileNavDrawer({
    open,
    onClose,
    onNavigateSection,
    onNavigateRoute,
}) {
    const prefersReducedMotion = useReducedMotion();

    const sectionItems = [
        { label: "HOW IT WORKS", id: "how" },
        { label: "MENU PREVIEW", id: "menu-preview" },
        { label: "FEATURES", id: "features" },
        { label: "PRICING", id: "pricing" },
    ];

    return (
        <AnimatePresence>
            {open && (
                <>
                    <motion.div
                        aria-hidden="true"
                        initial={prefersReducedMotion ? false : { opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={prefersReducedMotion ? undefined : { opacity: 0 }}
                        transition={{ duration: 0.18 }}
                        onClick={onClose}
                        className="fixed inset-0 top-16 z-30 bg-[#271811]/25 backdrop-blur-[2px] lg:hidden"
                    />
                    <motion.nav
                        aria-label="Mobile navigation"
                        data-testid="mobile-nav-drawer"
                        initial={prefersReducedMotion ? false : { opacity: 0, y: -14 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={prefersReducedMotion ? undefined : { opacity: 0, y: -14 }}
                        transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                        className="fixed top-16 left-0 right-0 z-40 lg:hidden bg-[#F7F1E7]/98 backdrop-blur-xl border-b border-[#271811]/12 shadow-[0_24px_50px_-20px_rgba(39,24,17,0.32)] overflow-y-auto max-h-[calc(100dvh-4rem)]"
                    >
                        <div className="px-5 py-4 space-y-1">
                            {sectionItems.map((item) => (
                                <button
                                    key={item.id}
                                    type="button"
                                    onClick={() => {
                                        onClose();
                                        onNavigateSection(item.id);
                                    }}
                                    className="w-full min-h-[44px] px-3 rounded-xl text-left text-xs font-bold uppercase tracking-[0.16em] text-[#271811] hover:bg-[#EAE0D0]/75 flex items-center justify-between transition-colors"
                                >
                                    <span>{item.label}</span>
                                    <ArrowRight size={14} className="text-[#9A4D2E]" />
                                </button>
                            ))}

                            <button
                                type="button"
                                onClick={() => {
                                    onClose();
                                    onNavigateRoute("/m/spice-route?table=T01");
                                }}
                                className="w-full min-h-[44px] px-3 rounded-xl text-left text-xs font-bold uppercase tracking-[0.16em] text-[#9A4D2E] hover:bg-[#EAE0D0]/75 flex items-center justify-between transition-colors"
                            >
                                <span>LIVE DEMO</span>
                                <ArrowUpRight size={15} weight="bold" />
                            </button>

                            <button
                                type="button"
                                onClick={() => {
                                    onClose();
                                    onNavigateSection("contact");
                                }}
                                className="w-full min-h-[44px] px-3 rounded-xl text-left text-xs font-bold uppercase tracking-[0.16em] text-[#271811] hover:bg-[#EAE0D0]/75 flex items-center justify-between transition-colors"
                            >
                                <span>CONTACT</span>
                                <ArrowRight size={14} className="text-[#9A4D2E]" />
                            </button>

                            <div className="pt-3 mt-2 border-t border-[#271811]/12 space-y-2.5">
                                <a
                                    href={getWhatsAppUrl(WHATSAPP_CTA_MESSAGES.bookLiveDemo)}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    onClick={onClose}
                                    data-testid="mobile-drawer-book-demo"
                                    className="btn-espresso w-full min-h-[44px] px-4 text-xs font-semibold inline-flex items-center justify-center"
                                >
                                    Book a Live Demo
                                </a>
                                <div className="grid grid-cols-2 gap-2.5">
                                    <button
                                        type="button"
                                        onClick={() => {
                                            onClose();
                                            onNavigateRoute("/login");
                                        }}
                                        className="btn-outline-espresso min-h-[44px] px-4 text-xs font-semibold justify-center"
                                        data-testid="mobile-drawer-login"
                                    >
                                        Log In
                                    </button>
                                    <EspressoPillButton
                                        onClick={() => {
                                            onClose();
                                            onNavigateRoute("/register");
                                        }}
                                        className="min-h-[44px] px-4 text-xs justify-center"
                                        data-testid="mobile-drawer-signup"
                                    >
                                        Sign Up
                                    </EspressoPillButton>
                                </div>
                            </div>
                        </div>
                    </motion.nav>
                </>
            )}
        </AnimatePresence>
    );
}

/**
 * Dedicated native-scrolling mobile & tablet experience (< 1024px) for Sections 1, 2, and 3.
 * Zero sticky scroll-jacking, zero scroll-frame downloads, zero horizontal overflow.
 */
export default function MobileLandingSections({
    onOpen3D,
    onOpenQrDemo,
    onScrollToPricing,
}) {
    return (
        <div className="block lg:hidden overflow-x-hidden" data-testid="mobile-landing-sections">
            {/* ===================================================== */}
            {/* MOBILE SECTION 1: Hero                                */}
            {/* ===================================================== */}
            <section
                className="px-5 pt-[76px] pb-12 border-b border-[#271811]/10"
                data-testid="mobile-hero-section"
            >
                <div className="max-w-xl mx-auto">
                    <p className="text-center font-sans text-[10.5px] sm:text-[11px] font-medium uppercase tracking-[0.18em] text-[#5C493C]/90 leading-snug">
                        Interactive 3D Menus for Modern Restaurants &amp; Cafes
                    </p>

                    <h1 className="mt-2.5 text-center font-editorial font-normal text-[2.5rem] sm:text-5xl leading-[0.94] tracking-[-0.024em]">
                        <span className="block text-[#271811]">
                            Kill the <span className="font-semibold">Menu.</span>
                        </span>
                        <span className="block text-[#9A4D2E] italic font-medium mt-0.5">
                            Serve the experience.
                        </span>
                    </h1>

                    {/* Static Centerpiece Burger Visual + Floating View 3D Pill */}
                    <div className="mt-4">
                        <div className="relative rounded-3xl overflow-hidden border border-[#271811]/12 bg-[#DFD3C1] shadow-[0_20px_48px_-24px_rgba(39,24,17,0.22)] aspect-[16/10] sm:aspect-[16/9]">
                            <img
                                src={MOBILE_STATIC_IMAGES.heroBurger}
                                alt="Truffle Smash Burger rendered on ceramic plate"
                                loading="eager"
                                onError={(e) => {
                                    e.currentTarget.onerror = null;
                                    e.currentTarget.src = flowAnchorStartImg;
                                }}
                                className="w-full h-full object-cover"
                            />
                            <button
                                type="button"
                                onClick={onOpen3D}
                                data-testid="hero-dish-3d-btn-mobile"
                                className="absolute bottom-3 right-3 glass-linen px-4 min-h-[40px] rounded-full border border-[#271811]/15 text-xs font-semibold text-[#271811] inline-flex items-center gap-1.5 shadow-[0_10px_24px_-10px_rgba(39,24,17,0.26)] hover:bg-[#FAF6F0] active:scale-95 transition-[transform,background-color]"
                            >
                                <Cube size={14} weight="bold" className="text-[#9A4D2E]" />
                                <span>View 3D</span>
                            </button>
                        </div>
                        <p className="mt-2 text-center text-xs text-[#6A584C] font-medium">
                            Drag to rotate — or scan with your phone to place on your table.
                        </p>
                    </div>

                    <p
                        className="mt-4 text-[14.5px] sm:text-[15px] text-[#271811]/90 leading-[1.52] font-medium text-center sm:text-left"
                        data-testid="mobile-hero-subheadline"
                    >
                        Customers scan a QR code and see true-to-scale 3D models of your dishes right on their table—straight from their phone browser. No app download. Faster decisions. Bigger bills.
                    </p>

                    <div className="mt-4 flex flex-col gap-2.5">
                        <a
                            href={getWhatsAppUrl(WHATSAPP_CTA_MESSAGES.bookLiveDemo)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="btn-espresso w-full min-h-[48px] px-5 py-3 text-sm font-semibold inline-flex items-center justify-center"
                            data-testid="mobile-hero-cta-demo-book"
                        >
                            Book a Live Demo
                        </a>
                        <button
                            type="button"
                            onClick={onOpenQrDemo}
                            className="btn-outline-espresso w-full min-h-[48px] px-5 py-3 text-sm font-semibold inline-flex items-center justify-center gap-2"
                            data-testid="mobile-hero-cta-qr"
                        >
                            <QrCode size={16} weight="bold" className="text-[#9A4D2E] shrink-0" />
                            <span>Scan to See It on Your Desk →</span>
                        </button>
                    </div>

                    <div
                        className="mt-4 flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5 text-xs font-medium text-[#5C493C]"
                        data-testid="mobile-hero-trust-strip"
                    >
                        <span className="inline-flex items-center gap-1.5">
                            <Check size={13} weight="bold" className="text-[#9A4D2E] shrink-0" />
                            <span>Works on any smartphone</span>
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                            <Check size={13} weight="bold" className="text-[#9A4D2E] shrink-0" />
                            <span>Zero app downloads</span>
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                            <Check size={13} weight="bold" className="text-[#9A4D2E] shrink-0" />
                            <span>Live menu updates in seconds</span>
                        </span>
                    </div>
                </div>
            </section>

            {/* ===================================================== */}
            {/* MOBILE SECTION 2: How It Works (#how)                 */}
            {/* ===================================================== */}
            <section
                id="how"
                className="px-5 py-12 scroll-mt-16 border-b border-[#271811]/10 bg-[#FAF6F0]/45"
                data-testid="mobile-how-section"
            >
                <div className="max-w-xl mx-auto">
                    <div className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#9A4D2E]">
                        HOW IT WORKS
                    </div>
                    <h2 className="mt-2 font-editorial font-normal text-[2.05rem] sm:text-4xl text-[#271811] leading-[1.02] tracking-[-0.02em]">
                        From QR scan to 3D table preview in{" "}
                        <span className="italic font-medium text-[#9A4D2E]">5 seconds.</span>
                    </h2>
                    <p className="mt-3 text-sm text-[#271811]/85 leading-relaxed font-medium">
                        No app downloads for diners. No extra hardware for your staff. Just scan, preview true-to-scale dishes, and serve faster.
                    </p>

                    <div className="mt-3 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[10.5px] font-mono font-medium uppercase tracking-[0.16em] text-[#5C493C]">
                        <span>NO APP REQUIRED</span>
                        <span aria-hidden="true" className="text-[#271811]/30">|</span>
                        <span className="text-[#9A4D2E] font-semibold">LIVE IN 48 HOURS</span>
                    </div>

                    {/* Static Exploded Burger Image */}
                    <div className="mt-5 rounded-3xl overflow-hidden border border-[#271811]/12 bg-[#DFD3C1] shadow-[0_18px_40px_-22px_rgba(39,24,17,0.2)] aspect-[16/10] sm:aspect-[16/9]">
                        <img
                            src={MOBILE_STATIC_IMAGES.explodedBurger}
                            alt="Exploded gourmet burger layers hovering above ceramic plate"
                            loading="lazy"
                            onError={(e) => {
                                e.currentTarget.onerror = null;
                                e.currentTarget.src = flowAnchorStartImg;
                            }}
                            className="w-full h-full object-cover"
                        />
                    </div>

                    {/* Vertical Stack of 3 Numbered Step Cards */}
                    <div className="mt-5 space-y-3" data-testid="mobile-how-cards">
                        {HOW_IT_WORKS_STEPS.map(({ step, title, sub, badge, icon: Icon }) => (
                            <div
                                key={step}
                                className="glass-linen rounded-2xl border border-[#271811]/12 p-4 shadow-[0_10px_24px_-16px_rgba(39,24,17,0.14)]"
                            >
                                <div className="flex items-center justify-between gap-2">
                                    <div className="inline-flex items-center gap-2">
                                        <span className="font-editorial font-semibold text-xl leading-none text-[#9A4D2E]">
                                            {step}
                                        </span>
                                        <span className="w-7 h-7 rounded-full bg-[#EAE0D0] text-[#9A4D2E] grid place-items-center shrink-0">
                                            <Icon size={14} weight="bold" />
                                        </span>
                                    </div>
                                    <span className="text-[10.5px] font-medium px-2.5 py-0.5 rounded-full bg-[#EAE0D0]/80 text-[#5C493C] border border-[#271811]/10">
                                        {badge}
                                    </span>
                                </div>
                                <h3 className="mt-2 text-[15px] font-bold text-[#271811] leading-snug">
                                    {title}
                                </h3>
                                <p className="mt-1 text-xs text-[#5C493C] leading-relaxed">
                                    {sub}
                                </p>
                            </div>
                        ))}
                    </div>

                    <div className="mt-5">
                        <a
                            href={getWhatsAppUrl(WHATSAPP_CTA_MESSAGES.bookLiveDemo)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="btn-espresso w-full min-h-[48px] px-5 py-3 text-sm font-semibold inline-flex items-center justify-center"
                            data-testid="mobile-how-cta"
                        >
                            Book a Live Demo
                        </a>
                        <p className="mt-3 text-center text-xs font-medium text-[#5C493C]">
                            {HOW_IT_WORKS_REASSURANCE}
                        </p>
                    </div>
                </div>
            </section>

            {/* ===================================================== */}
            {/* MOBILE SECTION 3: Kitchen KDS + Business Payoff       */}
            {/* ===================================================== */}
            <section
                className="px-5 py-12 border-b border-[#271811]/10"
                data-testid="mobile-kds-section"
            >
                <div className="max-w-xl mx-auto">
                    <div className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#9A4D2E]">
                        BIGGER BILLS. FASTER TURNS.
                    </div>
                    <h2 className="mt-1.5 font-editorial text-[2.05rem] sm:text-4xl font-semibold text-[#271811] leading-[1.04]">
                        Order →{" "}
                        <span className="block italic font-medium text-[#9A4D2E]">
                            straight to the kitchen.
                        </span>
                    </h2>

                    <div className="mt-3">
                        <div className="font-editorial text-xl font-semibold text-[#271811] leading-tight">
                            Serve smarter.
                        </div>
                        <p className="mt-1.5 text-sm text-[#271811]/85 font-medium leading-relaxed">
                            Visual 3D previews naturally upsell drinks, sides, and desserts. Every QR order lands on your Kitchen Display with exact table tags, sound alerts, and live prep timers.
                        </p>
                    </div>

                    {/* Static Full-Meal Spread Image (Burger, Drink & Fries) */}
                    <div className="mt-5 rounded-3xl overflow-hidden border border-[#271811]/12 bg-[#DFD3C1] shadow-[0_18px_40px_-22px_rgba(39,24,17,0.2)] aspect-[16/9]">
                        <img
                            src={MOBILE_STATIC_IMAGES.fullMeal}
                            alt="Full meal spread with Truffle Smash Burger, Yuzu Citrus Cooler, and Rosemary Fries"
                            loading="lazy"
                            onError={(e) => {
                                e.currentTarget.onerror = null;
                                e.currentTarget.src = heroCeramicImg;
                            }}
                            className="w-full h-full object-cover"
                        />
                    </div>

                    {/* Full-Width Live Order Ticket Card */}
                    <div
                        className="mt-5 glass-linen rounded-2xl border border-[#271811]/12 p-4 space-y-2 shadow-sm"
                        data-testid="mobile-kds-ticket"
                    >
                        {ORDER_TICKET_ITEMS.map((item) => (
                            <div
                                key={item.label}
                                className="flex items-center justify-between text-sm text-[#271811]"
                            >
                                <span className="font-semibold">{item.label}</span>
                                <span className="font-mono text-[#6A584C] tabular-nums">{item.price}</span>
                            </div>
                        ))}
                        <div className="pt-2.5 mt-1 border-t border-[#271811]/12 flex flex-wrap items-center justify-between gap-2">
                            <div className="inline-flex items-center gap-2">
                                <span className="text-xs font-semibold text-[#271811]">
                                    Table T04 Total
                                </span>
                                <span className="text-[10.5px] font-semibold px-2 py-0.5 rounded-full bg-[#9A4D2E]/12 text-[#9A4D2E] border border-[#9A4D2E]/20">
                                    +2 visual upsells
                                </span>
                            </div>
                            <span className="font-mono text-base font-bold text-[#271811] tabular-nums">
                                ₹900
                            </span>
                        </div>
                    </div>

                    <div className="mt-3.5">
                        <Link
                            to="/kds"
                            data-testid="mobile-kds-btn"
                            className="w-full min-h-[48px] inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full bg-[#271811] text-[#FAF6F0] hover:bg-[#3A251B] transition-colors shadow-lg"
                        >
                            <span className="w-2 h-2 rounded-full bg-[#47A76A] animate-pulse shrink-0" />
                            <span className="font-mono text-xs font-semibold tabular-nums">
                                Table T04 · Open Kitchen KDS
                            </span>
                            <ArrowUpRight size={14} className="text-[#D29876]" />
                        </Link>
                    </div>

                    {/* 2x2 Frosted Business Payoff Grid */}
                    <div
                        className="mt-6 grid grid-cols-2 gap-3"
                        data-testid="mobile-payoff-grid"
                    >
                        {PAYOFF_ITEMS.map((item) => (
                            <div
                                key={item.title}
                                className="rounded-2xl border border-[#271811]/10 bg-[#F7F3EC]/92 backdrop-blur-md p-3.5 shadow-[0_10px_24px_-16px_rgba(39,24,17,0.16)] flex flex-col justify-between"
                            >
                                <div>
                                    <div className="font-editorial font-semibold text-lg text-[#9A4D2E] leading-tight">
                                        {item.metric}
                                    </div>
                                    <div className="mt-0.5 text-xs font-bold text-[#271811] leading-snug">
                                        {item.title}
                                    </div>
                                </div>
                                <p className="mt-1.5 text-[11px] text-[#5C493C] leading-[1.38]">
                                    {item.desc}
                                </p>
                            </div>
                        ))}
                    </div>

                    {/* Dark ROI Banner */}
                    <div
                        className="mt-4 rounded-2xl bg-[#271811] text-[#FAF6F0] px-4 py-3.5 text-center shadow-[0_12px_28px_-14px_rgba(39,24,17,0.36)]"
                        data-testid="mobile-roi-banner"
                    >
                        <p className="text-xs text-[#FAF6F0]/90 font-medium leading-relaxed">
                            If Table.AR sells just 3 extra desserts a week, it has already paid for itself.
                        </p>
                        <button
                            type="button"
                            onClick={onScrollToPricing}
                            className="mt-1 min-h-[44px] inline-flex items-center justify-center px-3 text-xs font-semibold text-[#E8B294] hover:text-[#FAF6F0] transition-colors"
                        >
                            See Pricing →
                        </button>
                    </div>
                </div>
            </section>
        </div>
    );
}
