import React, { useState } from "react";
import { Link } from "react-router-dom";
import {
    motion,
    useMotionValueEvent,
    useReducedMotion,
    useScroll,
    useSpring,
    useTransform,
} from "framer-motion";
import {
    ArrowRight,
    ArrowUpRight,
    Check,
    Cube,
    QrCode,
} from "@phosphor-icons/react";
import FlowCanvasStage from "./FlowCanvasStage";
import {
    CircleArrowButton,
    EspressoPillButton,
} from "./EditorialPrimitives";
import { getWhatsAppUrl, WHATSAPP_CTA_MESSAGES } from "../../lib/whatsapp";
import {
    HOW_IT_WORKS_REASSURANCE,
    HOW_IT_WORKS_STEPS,
    ORDER_TICKET_ITEMS,
    PAYOFF_ITEMS,
} from "../../data/landingContent";
import flowManifest from "../../data/flowScrollManifest.json";
import flowAnchorStartImg from "../../assets/studio/flow-anchor-start.jpg";

/**
 * Desktop-only (>= 1024px) sticky 3-clip Google Flow scroll cinema.
 * Unmounts cleanly below 1024px so mobile/tablet users never pay scroll-listener or frame-preload cost.
 */
export default function DesktopCinemaSection({
    cinemaTrackRef,
    onScrollToBeat2,
    onScrollToPricing,
    onOpen3D,
    onOpenQrDemo,
    onOpenGuestMenu,
}) {
    const prefersReducedMotion = useReducedMotion();
    const [activeBeat, setActiveBeat] = useState(1);

    const { scrollYProgress: cinemaRaw } = useScroll({
        target: cinemaTrackRef,
        offset: ["start start", "end end"],
    });
    const cinemaProgress = useSpring(cinemaRaw, {
        stiffness: 88,
        damping: 24,
        mass: 0.48,
        restDelta: 0.0002,
    });

    useMotionValueEvent(cinemaProgress, "change", (v) => {
        const next = v < 0.14 ? 1 : v < 0.40 ? 2 : 3;
        setActiveBeat((prev) => (prev === next ? prev : next));
    });

    // Beat 1 (0.00 -> 0.15): Hero split headline + curtain-parting exit
    const beat1Opacity = useTransform(cinemaProgress, [0, 0.08, 0.15], [1, 1, 0]);
    const beat1ScanX = useTransform(cinemaProgress, [0, 0.15], [0, -84]);
    const beat1ScanY = useTransform(cinemaProgress, [0, 0.15], [0, -24]);
    const beat1ServeX = useTransform(cinemaProgress, [0, 0.15], [0, 84]);
    const beat1ServeY = useTransform(cinemaProgress, [0, 0.15], [0, 24]);
    const beat1FooterY = useTransform(cinemaProgress, [0, 0.15], [0, 24]);

    // Beat 2 (0.13 -> 0.41): Exploded Burger Levitation (Clip 1 -> Clip 2 peak)
    const beat2Opacity = useTransform(cinemaProgress, [0.13, 0.19, 0.34, 0.41], [0, 1, 1, 0]);
    const beat2LeftX = useTransform(cinemaProgress, [0.13, 0.21], [-28, 0]);
    const beat2LeftY = useTransform(cinemaProgress, [0.13, 0.21, 0.34, 0.41], [20, 0, 0, -20]);
    const beat2RightX = useTransform(cinemaProgress, [0.13, 0.21], [28, 0]);
    const beat2Line1 = useTransform(cinemaProgress, [0.15, 0.22], [0, 1]);
    const beat2Line2 = useTransform(cinemaProgress, [0.18, 0.25], [0, 1]);
    const beat2Line3 = useTransform(cinemaProgress, [0.21, 0.28], [0, 1]);
    const beat2ProgressVals = [beat2Line1, beat2Line2, beat2Line3];

    // Beat 3 (0.39 -> 1.00): Reassembled Spread + Live Table Order + Payoff Strip
    const beat3Opacity = useTransform(cinemaProgress, [0.39, 0.46, 0.84, 0.98], [0, 1, 1, 0]);
    const beat3X = useTransform(cinemaProgress, [0.39, 0.48, 0.84, 0.98], [-26, 0, 0, -24]);
    const beat3Y = useTransform(cinemaProgress, [0.39, 0.48], [18, 0]);
    const beat3ArrowPath = useTransform(cinemaProgress, [0.42, 0.52], [0, 1]);
    const beat3Row1Opacity = useTransform(cinemaProgress, [0.45, 0.51], [0, 1]);
    const beat3Row1Y = useTransform(cinemaProgress, [0.45, 0.51], [10, 0]);
    const beat3Row2Opacity = useTransform(cinemaProgress, [0.51, 0.57], [0, 1]);
    const beat3Row2Y = useTransform(cinemaProgress, [0.51, 0.57], [10, 0]);
    const beat3Row3Opacity = useTransform(cinemaProgress, [0.57, 0.63], [0, 1]);
    const beat3Row3Y = useTransform(cinemaProgress, [0.57, 0.63], [10, 0]);
    const beat3RowMotion = [
        { opacity: beat3Row1Opacity, y: beat3Row1Y },
        { opacity: beat3Row2Opacity, y: beat3Row2Y },
        { opacity: beat3Row3Opacity, y: beat3Row3Y },
    ];
    const beat3KdsScale = useTransform(cinemaProgress, [0.62, 0.68], [0.96, 1]);

    return (
        <section
            id="how"
            ref={cinemaTrackRef}
            className="hidden lg:block relative h-[520vh] border-b border-[#271811]/10"
        >
            <div className="sticky top-0 h-[100dvh] w-full overflow-hidden bg-[#DFD3C1]">
                {/* Full-Bleed Continuous Flow Frame Sequence Canvas */}
                <FlowCanvasStage
                    progress={cinemaProgress}
                    manifest={flowManifest}
                    fallbackImg={flowAnchorStartImg}
                />

                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-r from-[#E5D8BF]/45 via-[#E5D8BF]/15 to-transparent"
                />

                {/* ================================================= */}
                {/* OVERLAY BEAT 1 (0.00 -> 0.15): Hero Lockup        */}
                {/* ================================================= */}
                <motion.div
                    style={prefersReducedMotion ? undefined : { opacity: beat1Opacity }}
                    className={`absolute inset-0 z-20 flex flex-col justify-between max-w-[1680px] mx-auto px-9 pt-20 pb-7 ${activeBeat === 1 ? "pointer-events-auto" : "pointer-events-none"
                        }`}
                >
                    {/* Centered Magazine Masthead Tagline + Symmetrical Split Headline */}
                    <div className="pointer-events-none select-none">
                        <motion.p
                            style={prefersReducedMotion ? undefined : { y: beat1ScanY }}
                            className="text-center font-sans text-[11px] font-medium uppercase tracking-[0.2em] text-[#5C493C]/85 leading-tight mb-[1.8dvh]"
                        >
                            Interactive 3D Menus for Modern Restaurants &amp; Cafes
                        </motion.p>

                        <div className="flex items-start justify-between w-full gap-8">
                            <motion.div
                                style={prefersReducedMotion ? undefined : { x: beat1ScanX, y: beat1ScanY }}
                            >
                                <h1 className="font-editorial font-normal text-[clamp(2.9rem,4.7vw,5rem)] text-[#271811] leading-[0.9] tracking-[-0.028em]">
                                    Kill the<br />
                                    <span className="font-semibold">Menu.</span>
                                </h1>
                            </motion.div>

                            <motion.div
                                aria-hidden="true"
                                style={prefersReducedMotion ? undefined : { x: beat1ServeX, y: beat1ServeY }}
                                className="font-editorial font-normal text-[clamp(2.9rem,4.7vw,5rem)] text-[#9A4D2E] leading-[0.9] tracking-[-0.028em] text-right"
                            >
                                Serve the<br />
                                <span className="italic font-medium">experience.</span>
                            </motion.div>
                        </div>
                    </div>

                    {/* Floating Desktop 3D Pill & Micro-Caption Anchored Near Centerpiece Burger Plate */}
                    <motion.div
                        style={prefersReducedMotion ? undefined : { x: beat1ServeX }}
                        className={`flex flex-col items-start gap-1.5 absolute right-[5%] xl:right-[9%] bottom-[31%] max-w-[205px] ${activeBeat === 1 ? "pointer-events-auto" : "pointer-events-none"
                            }`}
                    >
                        <button
                            type="button"
                            onClick={onOpen3D}
                            data-testid="hero-dish-3d-btn"
                            className="glass-linen px-4 py-2 rounded-full border border-[#271811]/15 shadow-[0_12px_28px_-12px_rgba(39,24,17,0.18)] text-xs font-semibold text-[#271811] inline-flex items-center gap-2 hover:bg-[#FAF6F0] hover:scale-[1.03] active:scale-[0.98] transition-all group"
                        >
                            <Cube size={14} weight="bold" className="text-[#9A4D2E] group-hover:rotate-12 transition-transform" />
                            <span>View 3D</span>
                        </button>
                        <p className="text-[11px] leading-snug text-[#6A584C] font-medium pl-0.5">
                            Drag to rotate — or scan with your phone to place on your table.
                        </p>
                    </motion.div>

                    {/* Lower-Left B2B Value Copy, CTAs & Micro Trust Strip (Constrained clear of burger plate) + Lower-Right Scroll Prompt */}
                    <motion.div
                        style={prefersReducedMotion ? undefined : { y: beat1FooterY }}
                        className="flex flex-row items-end justify-between gap-5"
                    >
                        <div
                            className="w-full max-w-[288px] xl:max-w-[292px] 2xl:max-w-[300px]"
                            data-testid="hero-bottom-left"
                        >
                            <p className="text-[12.5px] xl:text-[13px] text-[#271811]/90 leading-[1.48] font-medium">
                                Customers scan a QR code and see true-to-scale 3D models of your dishes right on their table—straight from their phone browser. No app download. Faster decisions. Bigger bills.
                            </p>
                            <div className="mt-3 flex flex-col items-start gap-2">
                                <a
                                    href={getWhatsAppUrl(WHATSAPP_CTA_MESSAGES.bookLiveDemo)}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="btn-espresso inline-flex items-center justify-center px-4 py-2 text-[11.5px] tracking-[0.03em] whitespace-nowrap"
                                    data-testid="hero-cta-register"
                                >
                                    Book a Live Demo
                                </a>
                                <button
                                    type="button"
                                    onClick={onOpenQrDemo}
                                    className="btn-outline-espresso px-3.5 py-2 text-[11.5px] font-semibold inline-flex items-center gap-1.5 group whitespace-nowrap"
                                    data-testid="hero-cta-demo"
                                >
                                    <QrCode size={14} weight="bold" className="text-[#9A4D2E] group-hover:scale-110 transition-transform" />
                                    <span>Scan to See It on Your Desk</span>
                                    <ArrowRight size={12} weight="bold" className="text-[#6A584C] group-hover:translate-x-0.5 transition-transform" />
                                </button>
                            </div>
                            <div
                                className="mt-2.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-[10.5px] font-medium text-[#5C493C]"
                                data-testid="hero-trust-strip"
                            >
                                <span className="inline-flex items-center gap-1 whitespace-nowrap">
                                    <Check size={11} weight="bold" className="text-[#9A4D2E] shrink-0" />
                                    <span>Works on any smartphone</span>
                                </span>
                                <span aria-hidden="true" className="text-[#271811]/25">|</span>
                                <span className="inline-flex items-center gap-1 whitespace-nowrap">
                                    <Check size={11} weight="bold" className="text-[#9A4D2E] shrink-0" />
                                    <span>Zero app downloads</span>
                                </span>
                                <span className="inline-flex items-center gap-1 whitespace-nowrap">
                                    <Check size={11} weight="bold" className="text-[#9A4D2E] shrink-0" />
                                    <span>Live menu updates in seconds</span>
                                </span>
                            </div>
                        </div>

                        <button
                            type="button"
                            onClick={onScrollToBeat2}
                            className="inline-flex items-center gap-3 mr-16 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#271811]/80 hover:text-[#271811] transition-colors shrink-0"
                        >
                            <span>Scroll</span>
                            <ArrowRight size={14} weight="regular" />
                            <span className="w-10 h-px bg-[#271811]/55" />
                        </button>
                    </motion.div>
                </motion.div>

                {/* ================================================= */}
                {/* OVERLAY BEAT 2 (0.17 -> 0.48): How It Works       */}
                {/* ================================================= */}
                <motion.div
                    style={prefersReducedMotion ? { opacity: 0 } : { opacity: beat2Opacity }}
                    className={`absolute inset-0 z-20 flex flex-col justify-between max-w-[1680px] mx-auto px-9 pt-[76px] pb-4 ${activeBeat === 2 ? "pointer-events-auto" : "pointer-events-none"
                        }`}
                    data-testid="beat2-section"
                >
                    <div className="flex-1 flex flex-row items-center justify-between gap-4 min-h-0">
                        {/* Left Bare Column: How It Works Narrative & CTA */}
                        <motion.div
                            style={prefersReducedMotion ? undefined : { x: beat2LeftX, y: beat2LeftY }}
                            className="w-full max-w-[304px] min-[1400px]:max-w-[340px] 2xl:max-w-[370px]"
                            data-testid="beat2-left-block"
                        >
                            <div className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#9A4D2E] mb-2">
                                HOW IT WORKS
                            </div>
                            <h2 className="font-editorial font-normal text-[2.25rem] xl:text-[2.65rem] text-[#271811] leading-[0.98] tracking-[-0.02em]">
                                From QR scan to 3D table preview in{" "}
                                <span className="italic font-medium text-[#9A4D2E]">5 seconds.</span>
                            </h2>
                            <p className="mt-2.5 text-[13px] xl:text-[13.5px] text-[#271811]/85 leading-relaxed font-medium">
                                No app downloads for diners. No extra hardware for your staff. Just scan, preview true-to-scale dishes, and serve faster.
                            </p>

                            <div
                                className="mt-3 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[10.5px] font-mono font-medium uppercase tracking-[0.16em] text-[#5C493C]"
                                data-testid="beat2-micro-specs"
                            >
                                <span>NO APP REQUIRED</span>
                                <span aria-hidden="true" className="text-[#271811]/30">|</span>
                                <span className="text-[#9A4D2E] font-semibold">LIVE IN 48 HOURS</span>
                            </div>

                            <div className="mt-4 flex items-center gap-2.5">
                                <a
                                    href={getWhatsAppUrl(WHATSAPP_CTA_MESSAGES.bookLiveDemo)}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="btn-espresso inline-flex items-center justify-center px-5 py-2.5 text-xs font-semibold tracking-[0.02em] whitespace-nowrap"
                                    data-testid="beat2-cta-register"
                                >
                                    Book a Live Demo
                                </a>
                                <CircleArrowButton
                                    label="Preview guest menu"
                                    onClick={onOpenGuestMenu}
                                />
                            </div>
                        </motion.div>

                        {/* Right Bare Column: 3-Step Operator Flow Cards */}
                        <motion.div
                            style={prefersReducedMotion ? undefined : { x: beat2RightX }}
                            className="flex flex-col gap-2.5 min-[1400px]:gap-3.5 items-end w-[288px] min-[1400px]:w-[332px] 2xl:w-[356px]"
                            data-testid="beat2-right-cards"
                        >
                            {HOW_IT_WORKS_STEPS.map(({ step, title, sub, badge, icon: Icon }, i) => (
                                <div
                                    key={step}
                                    data-testid={`beat2-card-${step}`}
                                    className="w-full glass-linen p-3 xl:px-4 xl:py-3.5 rounded-2xl border border-[#271811]/12 shadow-[0_12px_28px_-16px_rgba(39,24,17,0.14)] hover:-translate-y-0.5 hover:border-[#9A4D2E]/30 hover:shadow-[0_16px_32px_-16px_rgba(39,24,17,0.18)] transition-[transform,border-color,box-shadow] duration-300 text-left"
                                >
                                    <div className="flex items-center justify-between gap-2">
                                        <div className="inline-flex items-center gap-2">
                                            <span className="font-editorial font-semibold text-lg xl:text-[1.25rem] leading-none text-[#9A4D2E]">
                                                {step}
                                            </span>
                                            <span className="w-6 h-6 rounded-full bg-[#EAE0D0]/90 text-[#9A4D2E] grid place-items-center shrink-0">
                                                <Icon size={13} weight="bold" />
                                            </span>
                                        </div>
                                        <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-[#EAE0D0]/75 text-[#5C493C] border border-[#271811]/10 whitespace-nowrap">
                                            {badge}
                                        </span>
                                    </div>
                                    <div className="mt-1.5 text-[13px] xl:text-sm font-bold text-[#271811] leading-snug">
                                        {title}
                                    </div>
                                    <p className="mt-1 text-[11px] xl:text-[11.5px] text-[#5C493C] leading-[1.42]">
                                        {sub}
                                    </p>
                                    <div className="mt-2 h-[2px] w-full rounded-full bg-[#271811]/10 overflow-hidden">
                                        <motion.div
                                            style={prefersReducedMotion ? undefined : { scaleX: beat2ProgressVals[i] }}
                                            className="h-full w-full origin-left bg-[#9A4D2E]"
                                        />
                                    </div>
                                </div>
                            ))}
                        </motion.div>
                    </div>

                    {/* Subtle Bottom Reassurance Bar */}
                    <div
                        className="flex justify-center pt-1.5 shrink-0 pointer-events-none"
                        data-testid="beat2-reassurance-strip"
                    >
                        <p className="px-4 py-1 rounded-full bg-[#FAF6F0]/72 backdrop-blur-sm border border-[#271811]/10 text-[11px] font-medium text-[#5C493C] text-center shadow-[0_6px_18px_-12px_rgba(39,24,17,0.14)]">
                            {HOW_IT_WORKS_REASSURANCE}
                        </p>
                    </div>
                </motion.div>

                {/* ================================================= */}
                {/* OVERLAY BEAT 3 (0.39 -> 0.82): KDS + Why Table.AR */}
                {/* ================================================= */}
                <motion.div
                    style={prefersReducedMotion ? { opacity: 0 } : { opacity: beat3Opacity }}
                    className={`absolute inset-0 z-20 flex flex-col justify-between max-w-[1680px] mx-auto px-9 pt-[74px] pb-3 ${activeBeat === 3 ? "pointer-events-auto" : "pointer-events-none"
                        }`}
                    data-testid="beat3-section"
                >
                    {/* Top Area — Left Column (Full-Meal Visual Stays Open on Center / Right) */}
                    <motion.div
                        style={prefersReducedMotion ? undefined : { x: beat3X, y: beat3Y }}
                        className="w-full max-w-[332px] min-[1400px]:max-w-[368px]"
                        data-testid="beat3-left-column"
                    >
                        <div className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#9A4D2E]">
                            BIGGER BILLS. FASTER TURNS.
                        </div>
                        <div className="mt-0.5 flex items-center gap-3">
                            <h2 className="font-editorial text-[2.35rem] min-[1400px]:text-[2.75rem] font-semibold text-[#271811] leading-none">
                                Order
                            </h2>
                            <svg width="52" height="16" viewBox="0 0 68 18" fill="none" aria-hidden="true">
                                <motion.line
                                    x1="0"
                                    y1="9"
                                    x2="62"
                                    y2="9"
                                    stroke="#271811"
                                    strokeWidth="1.7"
                                    style={prefersReducedMotion ? undefined : { pathLength: beat3ArrowPath }}
                                />
                                <motion.path
                                    d="M56 3 L64 9 L56 15"
                                    stroke="#271811"
                                    strokeWidth="1.7"
                                    fill="none"
                                    style={prefersReducedMotion ? undefined : { pathLength: beat3ArrowPath }}
                                />
                            </svg>
                        </div>
                        <div className="font-editorial italic text-[1.75rem] min-[1400px]:text-[2rem] font-medium text-[#9A4D2E] leading-[1.04] mt-0.5 select-none">
                            straight to the kitchen.
                        </div>

                        <div className="mt-2.5">
                            <div className="font-editorial text-xl min-[1400px]:text-[1.35rem] font-semibold text-[#271811] leading-tight">
                                Serve smarter.
                            </div>
                            <p className="mt-1 text-[11.5px] min-[1400px]:text-[12.5px] text-[#271811]/86 font-medium leading-[1.42]">
                                Visual 3D previews naturally upsell drinks, sides, and desserts. Every QR order lands on your Kitchen Display with exact table tags, sound alerts, and live prep timers.
                            </p>
                        </div>

                        {/* Live Order Ticket Card */}
                        <div
                            className="mt-2.5 glass-linen rounded-2xl border border-[#271811]/12 px-3 py-2.5 space-y-1 max-w-[335px] shadow-sm"
                            data-testid="beat3-ticket-card"
                        >
                            {ORDER_TICKET_ITEMS.map((item, idx) => (
                                <motion.div
                                    key={item.label}
                                    style={prefersReducedMotion ? undefined : beat3RowMotion[idx]}
                                    className="flex items-center justify-between text-xs text-[#271811]"
                                >
                                    <span className="font-semibold">{item.label}</span>
                                    <span className="font-mono text-[#6A584C] tabular-nums">{item.price}</span>
                                </motion.div>
                            ))}
                            <div className="pt-1.5 mt-1 border-t border-[#271811]/12 flex items-center justify-between gap-2">
                                <div className="inline-flex items-center gap-1.5 min-w-0">
                                    <span className="text-[11px] font-semibold text-[#271811] whitespace-nowrap">
                                        Table T04 Total
                                    </span>
                                    <span className="text-[9.5px] font-semibold px-1.5 py-0.5 rounded-full bg-[#9A4D2E]/12 text-[#9A4D2E] border border-[#9A4D2E]/20 whitespace-nowrap">
                                        +2 visual upsells
                                    </span>
                                </div>
                                <span className="font-mono text-[13px] font-bold text-[#271811] tabular-nums shrink-0">
                                    ₹900
                                </span>
                            </div>
                        </div>

                        <motion.div
                            style={prefersReducedMotion ? undefined : { scale: beat3KdsScale }}
                            className="mt-2.5 origin-left flex flex-wrap items-center gap-2"
                        >
                            <Link
                                to="/kds"
                                data-testid="beat3-kds-btn"
                                className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#271811] text-[#FAF6F0] hover:bg-[#3A251B] transition-colors shadow-lg"
                            >
                                <span className="w-2 h-2 rounded-full bg-[#47A76A] animate-pulse shrink-0" />
                                <span className="font-mono text-[11px] font-semibold tabular-nums">
                                    Table T04 · Open Kitchen KDS
                                </span>
                                <ArrowUpRight size={13} className="text-[#D29876]" />
                            </Link>
                        </motion.div>
                    </motion.div>

                    {/* Bottom Area — Centered 4-Column Business Payoff Strip + Bottom Micro ROI Bar */}
                    <div
                        className="w-full flex flex-col items-center justify-center px-6 pt-2 border-t border-black/10 shrink-0"
                        data-testid="beat3-bottom-area"
                    >
                        <div
                            className="w-full max-w-5xl mx-auto rounded-2xl border border-black/10 bg-[#F7F3EC]/90 backdrop-blur-md px-6 py-3.5 shadow-[0_14px_34px_-16px_rgba(39,24,17,0.16)] overflow-hidden grid grid-cols-4 divide-x divide-black/10"
                            data-testid="beat3-payoff-strip"
                        >
                            {PAYOFF_ITEMS.map((item) => (
                                <div
                                    key={item.title}
                                    className="px-4 first:pl-0 last:pr-0 flex flex-col justify-center"
                                >
                                    <div className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-0.5">
                                        <span className="font-editorial font-semibold text-[15px] min-[1400px]:text-base text-[#9A4D2E] leading-none whitespace-nowrap">
                                            {item.metric}
                                        </span>
                                        <span className="text-xs font-bold text-[#271811] leading-tight">
                                            {item.title}
                                        </span>
                                    </div>
                                    <p className="mt-1 text-[10px] min-[1400px]:text-[11px] text-[#5C493C] leading-[1.3]">
                                        {item.desc}
                                    </p>
                                </div>
                            ))}
                        </div>

                        <div className="mt-2 w-full flex justify-center">
                            <div
                                className="mx-auto inline-flex flex-wrap items-center justify-center gap-x-2.5 gap-y-0.5 px-4 py-1.5 rounded-full bg-[#271811] text-[#FAF6F0] shadow-[0_10px_24px_-12px_rgba(39,24,17,0.34)] text-[11px]"
                                data-testid="beat3-roi-bar"
                            >
                                <span className="text-[#FAF6F0]/90 font-medium text-center">
                                    If Table.AR sells just 3 extra desserts a week, it has already paid for itself.
                                </span>
                                <button
                                    type="button"
                                    onClick={onScrollToPricing}
                                    data-testid="beat3-roi-cta"
                                    className="font-semibold text-[#E8B294] hover:text-[#FAF6F0] inline-flex items-center gap-1 transition-colors whitespace-nowrap"
                                >
                                    <span>See Pricing →</span>
                                </button>
                            </div>
                        </div>
                    </div>
                </motion.div>
            </div>
        </section>
    );
}
