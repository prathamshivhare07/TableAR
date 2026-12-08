import React, { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import QRCode from "qrcode";
import {
    motion,
    useMotionValue,
    useMotionValueEvent,
    useReducedMotion,
    useScroll,
    useSpring,
    useTransform,
} from "framer-motion";
import {
    ArrowRight, ArrowUpRight, ChartLineUp, Check, Copy, Cube, DeviceMobile,
    Heart, Lightning, List, QrCode,
    Receipt, Sparkle, Storefront
} from "@phosphor-icons/react";
import ModelViewer from "../components/ModelViewer";
import BrandWordmark from "../components/editorial/BrandWordmark";
import FlowCanvasStage from "../components/editorial/FlowCanvasStage";
import Tilt3DCard from "../components/editorial/Tilt3DCard";
import {
    CircleArrowButton,
    EspressoPillButton,
    FloatingDemoBubble,
    SparkleOrbit,
} from "../components/editorial/EditorialPrimitives";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from "../components/ui/dialog";

import flowManifest from "../data/flowScrollManifest.json";
import flowAnchorStartImg from "../assets/studio/flow-anchor-start.jpg";
import heroCeramicImg from "../assets/studio/hero-ceramic-plate.jpg";

const HERO_MODELS = [
    {
        id: "avocado",
        name: "Avocado Tartare",
        category: "Signature Brunch",
        price: "₹450",
        url: "https://raw.githubusercontent.com/KhronosGroup/glTF-Sample-Models/master/2.0/Avocado/glTF-Binary/Avocado.glb",
    },
    {
        id: "barramundi",
        name: "Barramundi Grill",
        category: "Chef Catch · 1:1",
        price: "₹780",
        url: "https://raw.githubusercontent.com/KhronosGroup/glTF-Sample-Models/master/2.0/BarramundiFish/glTF-Binary/BarramundiFish.glb",
    },
    {
        id: "flask",
        name: "Yuzu Infusion",
        category: "Botanical Cooler",
        price: "₹240",
        url: "https://raw.githubusercontent.com/KhronosGroup/glTF-Sample-Models/master/2.0/WaterBottle/glTF-Binary/WaterBottle.glb",
    },
];

const CAROUSEL_DISHES = [
    {
        tag: "SIGNATURE",
        title: "Truffle Smash",
        note: "Double dry-aged patty, cheddar, truffle aioli.",
        price: "₹450",
        img: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=720&auto=format&fit=crop&q=85",
        modelIdx: 0,
        ratioClass: "w-28 sm:w-32 aspect-[16/10]",
    },
    {
        tag: "AR PLATE",
        title: "Barramundi Grill",
        note: "Charred citrus, herb oil, matched to real plate size.",
        price: "₹780",
        img: heroCeramicImg,
        modelIdx: 1,
        ratioClass: "w-20 sm:w-24 aspect-square",
    },
    {
        tag: "WOOD-FIRED",
        title: "Margherita",
        note: "San Marzano, fior di latte, torn basil.",
        price: "₹520",
        img: "https://images.unsplash.com/photo-1544982503-9f984c14501a?w=720&auto=format&fit=crop&q=85",
        modelIdx: 0,
        ratioClass: "w-20 sm:w-[82px] aspect-[4/5]",
    },
    {
        tag: "COOLER",
        title: "Yuzu Cooler",
        note: "Fresh yuzu, ginger beer, chilled mint.",
        price: "₹240",
        img: "https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?w=720&auto=format&fit=crop&q=85",
        modelIdx: 2,
        ratioClass: "w-28 sm:w-32 aspect-[16/9]",
    },
];

const PLATFORM_FEATURES = [
    {
        title: "Upload dish clips once",
        desc: "Send quick walkaround clips from your kitchen. We prepare compact 3D dishes sized accurately to your actual plates.",
        icon: Cube,
        badge: "Done for you",
    },
    {
        title: "Live kitchen board",
        desc: "Run Incoming, Preparing, and Ready columns on any kitchen tablet with elapsed timers and chime alerts.",
        icon: Lightning,
        badge: "Live KDS",
    },
    {
        title: "Table-locked QR sheets",
        desc: "Generate printable QR sets tied directly to each table number so runners never guess where a plate belongs.",
        icon: QrCode,
        badge: "Zero mix-ups",
    },
    {
        title: "Sales & margin view",
        desc: "Monitor 7-day revenue, average check value, and which 3D dishes convert guests at the highest margin.",
        icon: ChartLineUp,
        badge: "Venue reports",
    },
];

const PRICING_PERKS_PRO = [
    "Interactive WebAR 3D QR menu (zero app downloads)",
    "Up to 25 custom true-to-scale 3D dishes included",
    "Live Kitchen Display System (KDS) with sound alerts",
    "Instant cloud dashboard for price & menu updates",
    "Printable per-table QR standees",
    "7-day sales & high-margin dish analytics",
    "Custom restaurant branding & dedicated link",
];

const PRICING_PERKS_ENTERPRISE = [
    "Everything in Restaurant Pro",
    "Central multi-outlet admin dashboard",
    "Custom POS & inventory integrations",
    "Priority 3D dish modeling turnaround",
    "Staff role permissions & dedicated support",
];

export default function LandingPage() {
    const nav = useNavigate();
    const prefersReducedMotion = useReducedMotion();
    const [activeBeat, setActiveBeat] = useState(1);
    const [billingCycle, setBillingCycle] = useState("monthly");
    const [hero3DOpen, setHero3DOpen] = useState(false);
    const [activeModelIdx, setActiveModelIdx] = useState(0);
    const [isSwitchingModel, setIsSwitchingModel] = useState(false);
    const [activeCarouselIdx, setActiveCarouselIdx] = useState(0);
    const [likedDishes, setLikedDishes] = useState({});
    const [qrDemoOpen, setQrDemoOpen] = useState(false);
    const [demoQrDataUrl, setDemoQrDataUrl] = useState("");
    const [demoLinkCopied, setDemoLinkCopied] = useState(false);
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const [legalDoc, setLegalDoc] = useState(null);

    const cinemaTrackRef = useRef(null);
    const discoverRef = useRef(null);

    // =====================================================
    // UNIFIED 3-CLIP CINEMA TRACK (Clip 1 -> Clip 2 -> Clip 3)
    // =====================================================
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

    function scrollToCinemaProgress(targetP) {
        const el = cinemaTrackRef.current;
        if (!el) return;
        const rectTop = el.getBoundingClientRect().top + window.scrollY;
        const startY = rectTop;
        const endY = rectTop + el.offsetHeight - window.innerHeight;
        const top = Math.max(0, startY + Math.max(0, endY - startY) * targetP);
        window.scrollTo({ top, behavior: "smooth" });
    }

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
    const beat3KdsScale = useTransform(cinemaProgress, [0.62, 0.68], [0.96, 1]);

    // =====================================================
    // SECTION 4: Scroll Sliding & Cursor Parallax (#menu-preview)
    // =====================================================
    const { scrollYProgress: discoverRaw } = useScroll({
        target: discoverRef,
        offset: ["start end", "end start"],
    });
    const discoverProgress = useSpring(discoverRaw, { stiffness: 120, damping: 24 });
    const discoverHeadlineL1X = useTransform(discoverProgress, [0.05, 0.36, 0.62, 0.95], [-84, 0, 0, 48]);
    const discoverHeadlineL2X = useTransform(discoverProgress, [0.05, 0.36, 0.62, 0.95], [84, 0, 0, -48]);
    const discoverHeadlineOpacity = useTransform(discoverProgress, [0.04, 0.32, 0.68, 0.96], [0.18, 1, 1, 0.72]);
    const discoverCtaY = useTransform(discoverProgress, [0.08, 0.38, 0.65, 0.95], [24, 0, 0, -14]);
    const leftCardsRotateY = useTransform(discoverProgress, [0.06, 0.38, 0.64, 0.95], [14, 0, 0, -6]);
    const leftCardsX = useTransform(discoverProgress, [0.06, 0.38, 0.64, 0.95], [-74, 0, 0, -34]);
    const rightCardsRotateY = useTransform(discoverProgress, [0.06, 0.38, 0.64, 0.95], [-14, 0, 0, 6]);
    const rightCardsX = useTransform(discoverProgress, [0.06, 0.38, 0.64, 0.95], [74, 0, 0, 34]);
    const cardsRow2Y = useTransform(discoverProgress, [0.08, 0.4, 0.65, 0.95], [34, 0, 0, -16]);
    const cardsOpacity = useTransform(discoverProgress, [0.05, 0.34, 0.7, 0.96], [0.22, 1, 1, 0.78]);
    const orbitRotate = useTransform(discoverProgress, [0, 1], [-14, 14]);

    const discoverMouseX = useMotionValue(0);
    const discoverMouseY = useMotionValue(0);
    const curSpringX = useSpring(discoverMouseX, { stiffness: 150, damping: 20, mass: 0.35 });
    const curSpringY = useSpring(discoverMouseY, { stiffness: 150, damping: 20, mass: 0.35 });
    const curHeadL1X = useTransform(curSpringX, [-1, 1], [-18, 18]);
    const curHeadL1Y = useTransform(curSpringY, [-1, 1], [-6, 6]);
    const curHeadL2X = useTransform(curSpringX, [-1, 1], [22, -22]);
    const curHeadL2Y = useTransform(curSpringY, [-1, 1], [6, -6]);
    const curOrbitX = useTransform(curSpringX, [-1, 1], [26, -26]);
    const curOrbitY = useTransform(curSpringY, [-1, 1], [10, -10]);
    const curCtaX = useTransform(curSpringX, [-1, 1], [10, -10]);
    const curCtaY = useTransform(curSpringY, [-1, 1], [5, -5]);
    const curGridLeftX = useTransform(curSpringX, [-1, 1], [-8, 8]);
    const curGridRightX = useTransform(curSpringX, [-1, 1], [8, -8]);

    function handleDiscoverMouseMove(e) {
        if (prefersReducedMotion || !discoverRef.current) return;
        const rect = discoverRef.current.getBoundingClientRect();
        const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
        discoverMouseX.set(nx);
        discoverMouseY.set(ny);
    }

    function handleDiscoverMouseLeave() {
        discoverMouseX.set(0);
        discoverMouseY.set(0);
    }

    const activeModel = HERO_MODELS[activeModelIdx];
    const demoMenuPath = "/m/spice-route?table=T01";
    const demoQrTargetUrl = typeof window !== "undefined"
        ? `${window.location.origin}${demoMenuPath}`
        : `https://tablear.app${demoMenuPath}`;

    useEffect(() => {
        let active = true;
        QRCode.toDataURL(demoQrTargetUrl, {
            width: 240,
            margin: 2,
            color: { dark: "#271811", light: "#FAF6F0" },
        })
            .then((url) => {
                if (active) setDemoQrDataUrl(url);
            })
            .catch(() => { });
        return () => {
            active = false;
        };
    }, [demoQrTargetUrl]);

    function switchModel(idx) {
        if (idx === activeModelIdx) return;
        setIsSwitchingModel(true);
        setActiveModelIdx(idx);
        setTimeout(() => setIsSwitchingModel(false), 180);
    }

    function toggleLike(title) {
        setLikedDishes((prev) => ({ ...prev, [title]: !prev[title] }));
    }

    function copyDemoLink() {
        if (navigator?.clipboard?.writeText) {
            navigator.clipboard.writeText(demoQrTargetUrl).catch(() => { });
        }
        setDemoLinkCopied(true);
        setTimeout(() => setDemoLinkCopied(false), 1800);
    }

    return (
        <div
            className="min-h-[100dvh] w-full max-w-full overflow-x-clip sunlit-backdrop text-[#271811]"
            data-testid="landing-page"
        >
            <a
                href="#main-content"
                className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:px-4 focus:py-2 focus:bg-[#271811] focus:text-[#FAF6F0] focus:rounded-full focus:font-semibold"
            >
                Skip to main content
            </a>

            {/* Fixed Frosted Cream Header (84% opacity, consistent blur from y=0, soft hairline border) */}
            <header className="fixed top-0 left-0 right-0 z-40 w-full bg-[#F3ECE1]/84 backdrop-blur-md border-b border-[#271811]/10">
                <div className="max-w-[1680px] mx-auto px-5 sm:px-8 lg:px-9 h-16 flex items-center justify-between md:grid md:grid-cols-[1fr_auto_1fr] gap-4">
                    <div className="flex items-center justify-start">
                        <Link
                            to="/"
                            className="shrink-0 inline-flex items-center"
                            data-testid="brand-link"
                            aria-label="Table.AR Home"
                        >
                            <BrandWordmark />
                        </Link>
                    </div>

                    <nav className="hidden md:flex items-center justify-center md:gap-4 lg:gap-8 text-[10.5px] lg:text-xs font-semibold uppercase tracking-[0.12em] lg:tracking-[0.14em] text-[#271811]/82 whitespace-nowrap">
                        <a
                            href="#how"
                            onClick={(e) => {
                                e.preventDefault();
                                scrollToCinemaProgress(0.26);
                            }}
                            className="hover:text-[#9A4D2E] transition-colors py-1"
                        >
                            How It Works
                        </a>
                        <a href="#menu-preview" className="hover:text-[#9A4D2E] transition-colors py-1">Menu Preview</a>
                        <a href="#features" className="hover:text-[#9A4D2E] transition-colors py-1">Features</a>
                        <a href="#pricing" className="hover:text-[#9A4D2E] transition-colors py-1">Pricing</a>
                        <Link to="/m/spice-route" className="hover:text-[#9A4D2E] text-[#271811] transition-colors py-1 inline-flex items-center gap-1">
                            Live Demo <ArrowUpRight size={13} weight="bold" />
                        </Link>
                    </nav>

                    <div className="flex items-center justify-end gap-2 sm:gap-3 shrink-0">
                        <button
                            type="button"
                            onClick={() => nav("/login")}
                            className="hidden sm:inline-flex px-2.5 lg:px-3 py-2 text-xs font-semibold text-[#271811]/90 hover:text-[#9A4D2E] transition-colors whitespace-nowrap"
                            data-testid="nav-login-btn"
                        >
                            Log In
                        </button>
                        <EspressoPillButton
                            onClick={() => nav("/register")}
                            className="px-4 sm:px-5 py-2 text-xs"
                            data-testid="nav-register-btn"
                        >
                            Sign Up
                        </EspressoPillButton>

                        <button
                            type="button"
                            onClick={() => setMobileMenuOpen(true)}
                            className="md:hidden w-9 h-9 rounded-full border border-[#271811]/15 bg-[#FAF6F0]/65 grid place-items-center text-[#271811]"
                            aria-label="Open navigation menu"
                        >
                            <List size={18} weight="regular" />
                        </button>
                    </div>
                </div>
            </header>

            <main id="main-content" className="w-full max-w-full overflow-x-clip">
                {/* ================================================================= */}
                {/* CONTINUOUS 3-CLIP GOOGLE FLOW CINEMA STAGE (BEATS 1 -> 4)         */}
                {/* ================================================================= */}
                <section
                    ref={cinemaTrackRef}
                    className="relative h-[380vh] lg:h-[520vh] border-b border-[#271811]/10"
                >
                    <div className="sticky top-0 h-[100dvh] w-full overflow-hidden bg-[#DFD3C1]">
                        {/* Full-Bleed Continuous Flow Frame Sequence Canvas */}
                        <FlowCanvasStage
                            progress={cinemaProgress}
                            manifest={flowManifest}
                            fallbackImg={flowAnchorStartImg}
                        />

                        {/* Gentle Left & Bottom Protective Scrims for Mobile Readability */}
                        <div
                            aria-hidden="true"
                            className="lg:hidden pointer-events-none absolute inset-0 z-10"
                            style={{
                                background: "linear-gradient(to top, rgba(239,231,218,0.97) 0%, rgba(239,231,218,0.92) 34%, rgba(239,231,218,0.52) 52%, rgba(239,231,218,0) 72%)",
                            }}
                        />
                        <div
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-r from-[#E5D8BF]/72 via-[#E5D8BF]/25 to-transparent lg:from-[#E5D8BF]/45 lg:via-[#E5D8BF]/15 lg:to-transparent"
                        />

                        {/* ================================================= */}
                        {/* OVERLAY BEAT 1 (0.00 -> 0.15): Hero Lockup        */}
                        {/* ================================================= */}
                        <motion.div
                            style={prefersReducedMotion ? undefined : { opacity: beat1Opacity }}
                            className={`absolute inset-0 z-20 flex flex-col justify-between max-w-[1680px] mx-auto px-5 sm:px-8 lg:px-9 pt-[74px] sm:pt-20 pb-5 sm:pb-7 ${activeBeat === 1 ? "pointer-events-auto" : "pointer-events-none"
                                }`}
                        >
                            {/* Centered Magazine Masthead Tagline + Symmetrical Split Headline */}
                            <div className="pointer-events-none select-none">
                                <motion.p
                                    style={prefersReducedMotion ? undefined : { y: beat1ScanY }}
                                    className="text-center font-sans text-[10px] sm:text-[11px] font-medium uppercase tracking-[0.2em] text-[#5C493C]/85 leading-tight mb-2.5 sm:mb-3 lg:mb-[1.8dvh]"
                                >
                                    Interactive 3D Menus for Modern Restaurants &amp; Cafes
                                </motion.p>

                                <div className="hidden lg:flex items-start justify-between w-full gap-8">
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

                                <div className="lg:hidden flex flex-col items-center text-center">
                                    <div className="font-editorial font-normal text-[2.45rem] sm:text-5xl tracking-tight leading-[0.92]">
                                        <span className="text-[#271811]">Kill the </span>
                                        <span className="text-[#271811] font-semibold">Menu.</span>
                                        <br />
                                        <span className="text-[#9A4D2E]">Serve the </span>
                                        <span className="text-[#9A4D2E] italic font-medium">experience.</span>
                                    </div>
                                    {/* Mobile / Tablet Dish 3D Trigger + Caption tethered cleanly to burger visual */}
                                    <div className="mt-3 flex flex-col items-center gap-1 pointer-events-auto">
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setActiveModelIdx(0);
                                                setHero3DOpen(true);
                                            }}
                                            data-testid="hero-dish-3d-btn-mobile"
                                            className="glass-linen px-3.5 py-1.5 rounded-full border border-[#271811]/15 text-[11px] font-semibold text-[#271811] inline-flex items-center gap-1.5 shadow-sm hover:bg-[#FAF6F0] active:scale-95 transition-[transform,background-color]"
                                        >
                                            <Cube size={13} weight="bold" className="text-[#9A4D2E]" />
                                            <span>View 3D</span>
                                        </button>
                                        <span className="text-[10px] text-[#6A584C] font-medium max-w-[260px]">
                                            Drag to rotate — or scan with your phone to place on your table.
                                        </span>
                                    </div>
                                </div>
                            </div>

                            {/* Floating Desktop 3D Pill & Micro-Caption Anchored Near Centerpiece Burger Plate */}
                            <motion.div
                                style={prefersReducedMotion ? undefined : { x: beat1ServeX }}
                                className={`hidden lg:flex flex-col items-start gap-1.5 absolute right-[5%] xl:right-[9%] bottom-[31%] max-w-[205px] ${activeBeat === 1 ? "pointer-events-auto" : "pointer-events-none"}`}
                            >
                                <button
                                    type="button"
                                    onClick={() => {
                                        setActiveModelIdx(0);
                                        setHero3DOpen(true);
                                    }}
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
                                className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 sm:gap-5"
                            >
                                <div
                                    className="w-full max-w-[360px] sm:max-w-[460px] lg:max-w-[288px] xl:max-w-[292px] 2xl:max-w-[300px]"
                                    data-testid="hero-bottom-left"
                                >
                                    <p className="text-[12.5px] xl:text-[13px] text-[#271811]/90 leading-[1.48] font-medium">
                                        Customers scan a QR code and see true-to-scale 3D models of your dishes right on their table—straight from their phone browser. No app download. Faster decisions. Bigger bills.
                                    </p>
                                    <div className="mt-3 flex flex-wrap lg:flex-col items-start gap-2">
                                        <EspressoPillButton
                                            onClick={() => nav("/register")}
                                            className="px-4 py-2 text-[11.5px] tracking-[0.03em] whitespace-nowrap"
                                            data-testid="hero-cta-register"
                                        >
                                            Book a Live Demo
                                        </EspressoPillButton>
                                        <button
                                            type="button"
                                            onClick={() => setQrDemoOpen(true)}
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
                                        <span aria-hidden="true" className="hidden sm:inline lg:hidden text-[#271811]/25">|</span>
                                        <span className="inline-flex items-center gap-1 whitespace-nowrap">
                                            <Check size={11} weight="bold" className="text-[#9A4D2E] shrink-0" />
                                            <span>Live menu updates in seconds</span>
                                        </span>
                                    </div>
                                </div>

                                <button
                                    type="button"
                                    onClick={() => scrollToCinemaProgress(0.26)}
                                    className="hidden sm:inline-flex items-center gap-3 mr-14 sm:mr-16 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#271811]/80 hover:text-[#271811] transition-colors shrink-0"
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
                            className={`absolute inset-0 z-20 flex flex-col justify-end lg:justify-between max-w-[1680px] mx-auto px-5 sm:px-8 lg:px-9 pt-20 pb-4 sm:pb-5 lg:pt-[76px] lg:pb-4 ${activeBeat === 2 ? "pointer-events-auto" : "pointer-events-none"
                                }`}
                            data-testid="beat2-section"
                        >
                            <div className="flex-1 flex flex-col lg:flex-row items-start lg:items-center justify-end lg:justify-between gap-4 min-h-0">
                                {/* Left Bare Column: How It Works Narrative & CTA */}
                                <motion.div
                                    style={prefersReducedMotion ? undefined : { x: beat2LeftX, y: beat2LeftY }}
                                    className="w-full max-w-[360px] sm:max-w-lg lg:max-w-[304px] min-[1400px]:max-w-[340px] 2xl:max-w-[370px]"
                                    data-testid="beat2-left-block"
                                >
                                    <div className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#9A4D2E] mb-2">
                                        HOW IT WORKS
                                    </div>
                                    <h2 className="font-editorial font-normal text-2xl sm:text-4xl lg:text-[2.25rem] xl:text-[2.65rem] text-[#271811] leading-[0.98] tracking-[-0.02em]">
                                        From QR scan to 3D table preview in{" "}
                                        <span className="italic font-medium text-[#9A4D2E]">5 seconds.</span>
                                    </h2>
                                    <p className="mt-2.5 text-xs sm:text-[13px] xl:text-[13.5px] text-[#271811]/85 leading-relaxed font-medium">
                                        No app downloads for diners. No extra hardware for your staff. Just scan, preview true-to-scale dishes, and serve faster.
                                    </p>

                                    {/* Micro-specs Row */}
                                    <div
                                        className="mt-3 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[10px] sm:text-[10.5px] font-mono font-medium uppercase tracking-[0.16em] text-[#5C493C]"
                                        data-testid="beat2-micro-specs"
                                    >
                                        <span>NO APP REQUIRED</span>
                                        <span aria-hidden="true" className="text-[#271811]/30">|</span>
                                        <span className="text-[#9A4D2E] font-semibold">LIVE IN 48 HOURS</span>
                                    </div>

                                    {/* Mobile & Tablet Compact 3-Step Strip (<lg) */}
                                    <div
                                        className="mt-3 lg:hidden grid grid-cols-3 gap-1.5 sm:gap-2.5"
                                        data-testid="beat2-mobile-steps"
                                    >
                                        {[
                                            { step: "01", label: "Scan the Table QR", badge: "iOS & Android", icon: QrCode },
                                            { step: "02", label: "Preview in 1:1 3D", badge: "True-to-Scale", icon: Cube },
                                            { step: "03", label: "Order to Kitchen", badge: "Live KDS Sync", icon: Receipt },
                                        ].map(({ step, label, badge, icon: Icon }) => (
                                            <div
                                                key={step}
                                                className="glass-linen rounded-xl border border-[#271811]/12 p-2 sm:p-2.5 text-left"
                                            >
                                                <div className="flex items-center justify-between gap-1">
                                                    <span className="font-editorial font-semibold text-sm text-[#9A4D2E] leading-none">
                                                        {step}
                                                    </span>
                                                    <Icon size={12} weight="bold" className="text-[#9A4D2E] shrink-0" />
                                                </div>
                                                <div className="mt-1 text-[10.5px] sm:text-[11px] font-bold text-[#271811] leading-tight">
                                                    {label}
                                                </div>
                                                <div className="mt-0.5 text-[9px] sm:text-[10px] font-medium text-[#6A584C] leading-tight">
                                                    {badge}
                                                </div>
                                            </div>
                                        ))}
                                    </div>

                                    <div className="mt-4 flex items-center gap-2.5">
                                        <EspressoPillButton
                                            onClick={() => nav("/register")}
                                            className="px-4 sm:px-5 py-2.5 text-xs font-semibold tracking-[0.02em] whitespace-nowrap"
                                            data-testid="beat2-cta-register"
                                        >
                                            Book a Live Demo
                                        </EspressoPillButton>
                                        <CircleArrowButton
                                            label="Preview guest menu"
                                            onClick={() => nav("/m/spice-route?table=T01")}
                                        />
                                    </div>
                                </motion.div>

                                {/* Right Bare Column: 3-Step Operator Flow Cards */}
                                <motion.div
                                    style={prefersReducedMotion ? undefined : { x: beat2RightX }}
                                    className="hidden lg:flex flex-col gap-2.5 min-[1400px]:gap-3.5 items-end w-[288px] min-[1400px]:w-[332px] 2xl:w-[356px]"
                                    data-testid="beat2-right-cards"
                                >
                                    {[
                                        {
                                            step: "01",
                                            title: "Scan the Table QR",
                                            sub: "Diners point their camera at your table standee. Your menu opens instantly in Safari or Chrome—zero downloads.",
                                            badge: "Works on iOS & Android",
                                            icon: QrCode,
                                            progressVal: beat2Line1,
                                        },
                                        {
                                            step: "02",
                                            title: "Preview in True-to-Scale 3D",
                                            sub: "They tap any dish to place a lifelike, real-size 3D model right on their table—checking portions before ordering.",
                                            badge: "1:1 Real-World Scale",
                                            icon: Cube,
                                            progressVal: beat2Line2,
                                        },
                                        {
                                            step: "03",
                                            title: "Order Straight to Kitchen",
                                            sub: "One tap sends the order live to your Kitchen Display (KDS)—faster decisions, bigger bills, zero confusion.",
                                            badge: "Live WebSocket Sync",
                                            icon: Receipt,
                                            progressVal: beat2Line3,
                                        },
                                    ].map(({ step, title, sub, badge, icon: Icon, progressVal }) => (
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
                                                    style={prefersReducedMotion ? undefined : { scaleX: progressVal }}
                                                    className="h-full w-full origin-left bg-[#9A4D2E]"
                                                />
                                            </div>
                                        </div>
                                    ))}
                                </motion.div>
                            </div>

                            {/* Subtle Bottom Reassurance Bar */}
                            <div
                                className="hidden lg:flex justify-center pt-1.5 shrink-0 pointer-events-none"
                                data-testid="beat2-reassurance-strip"
                            >
                                <p className="px-4 py-1 rounded-full bg-[#FAF6F0]/72 backdrop-blur-sm border border-[#271811]/10 text-[11px] font-medium text-[#5C493C] text-center shadow-[0_6px_18px_-12px_rgba(39,24,17,0.14)]">
                                    Live in your restaurant in under 48 hours. Plans start at ₹1,099/month—no extra hardware required.
                                </p>
                            </div>
                        </motion.div>

                        {/* ================================================= */}
                        {/* OVERLAY BEAT 3 (0.39 -> 0.82): KDS + Why Table.AR */}
                        {/* ================================================= */}
                        <motion.div
                            style={prefersReducedMotion ? { opacity: 0 } : { opacity: beat3Opacity }}
                            className={`absolute inset-0 z-20 flex flex-col justify-between max-w-[1680px] mx-auto px-4 sm:px-8 lg:px-9 pt-[70px] sm:pt-[74px] pb-2.5 sm:pb-3 lg:pb-3 ${activeBeat === 3 ? "pointer-events-auto" : "pointer-events-none"
                                }`}
                            data-testid="beat3-section"
                        >
                            {/* Top Area — Left Column (Full-Meal Visual Stays Open on Center / Right) */}
                            <motion.div
                                style={prefersReducedMotion ? undefined : { x: beat3X, y: beat3Y }}
                                className="w-full max-w-[360px] sm:max-w-[380px] lg:max-w-[332px] min-[1400px]:max-w-[368px]"
                                data-testid="beat3-left-column"
                            >
                                <div className="text-[10.5px] sm:text-[11px] font-semibold uppercase tracking-[0.2em] text-[#9A4D2E]">
                                    BIGGER BILLS. FASTER TURNS.
                                </div>
                                <div className="mt-0.5 flex items-center gap-2.5 sm:gap-3">
                                    <h2 className="font-editorial text-3xl sm:text-[2.35rem] min-[1400px]:text-[2.75rem] font-semibold text-[#271811] leading-none">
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
                                <div className="font-editorial italic text-[1.45rem] sm:text-[1.75rem] min-[1400px]:text-[2rem] font-medium text-[#9A4D2E] leading-[1.04] mt-0.5 select-none">
                                    straight to the kitchen.
                                </div>

                                <div className="mt-2 sm:mt-2.5">
                                    <div className="font-editorial text-lg sm:text-xl min-[1400px]:text-[1.35rem] font-semibold text-[#271811] leading-tight">
                                        Serve smarter.
                                    </div>
                                    <p className="mt-1 text-[11px] sm:text-[11.5px] min-[1400px]:text-[12.5px] text-[#271811]/86 font-medium leading-[1.42]">
                                        Visual 3D previews naturally upsell drinks, sides, and desserts. Every QR order lands on your Kitchen Display with exact table tags, sound alerts, and live prep timers.
                                    </p>
                                </div>

                                {/* Live Order Ticket Card */}
                                <div
                                    className="mt-2 sm:mt-2.5 glass-linen rounded-xl sm:rounded-2xl border border-[#271811]/12 px-2.5 py-2 sm:px-3 sm:py-2.5 space-y-1 max-w-[335px] shadow-sm"
                                    data-testid="beat3-ticket-card"
                                >
                                    <motion.div
                                        style={prefersReducedMotion ? undefined : { opacity: beat3Row1Opacity, y: beat3Row1Y }}
                                        className="flex items-center justify-between text-[11px] sm:text-xs text-[#271811]"
                                    >
                                        <span className="font-semibold">1× Truffle Smash Burger</span>
                                        <span className="font-mono text-[#6A584C] tabular-nums">₹490</span>
                                    </motion.div>
                                    <motion.div
                                        style={prefersReducedMotion ? undefined : { opacity: beat3Row2Opacity, y: beat3Row2Y }}
                                        className="flex items-center justify-between text-[11px] sm:text-xs text-[#271811]"
                                    >
                                        <span className="font-semibold">1× Yuzu Citrus Cooler</span>
                                        <span className="font-mono text-[#6A584C] tabular-nums">₹220</span>
                                    </motion.div>
                                    <motion.div
                                        style={prefersReducedMotion ? undefined : { opacity: beat3Row3Opacity, y: beat3Row3Y }}
                                        className="flex items-center justify-between text-[11px] sm:text-xs text-[#271811]"
                                    >
                                        <span className="font-semibold">1× Rosemary Fries</span>
                                        <span className="font-mono text-[#6A584C] tabular-nums">₹190</span>
                                    </motion.div>
                                    <div className="pt-1.5 mt-1 border-t border-[#271811]/12 flex items-center justify-between gap-2">
                                        <div className="inline-flex items-center gap-1.5 min-w-0">
                                            <span className="text-[10.5px] sm:text-[11px] font-semibold text-[#271811] whitespace-nowrap">
                                                Table T04 Total
                                            </span>
                                            <span className="text-[9.5px] font-semibold px-1.5 py-0.5 rounded-full bg-[#9A4D2E]/12 text-[#9A4D2E] border border-[#9A4D2E]/20 whitespace-nowrap">
                                                +2 visual upsells
                                            </span>
                                        </div>
                                        <span className="font-mono text-xs sm:text-[13px] font-bold text-[#271811] tabular-nums shrink-0">
                                            ₹900
                                        </span>
                                    </div>
                                </div>

                                <motion.div
                                    style={prefersReducedMotion ? undefined : { scale: beat3KdsScale }}
                                    className="mt-2 sm:mt-2.5 origin-left flex flex-wrap items-center gap-2"
                                >
                                    <Link
                                        to="/kds"
                                        data-testid="beat3-kds-btn"
                                        className="inline-flex items-center gap-2 px-3.5 py-1.5 sm:px-4 sm:py-2 rounded-full bg-[#271811] text-[#FAF6F0] hover:bg-[#3A251B] transition-colors shadow-lg"
                                    >
                                        <span className="w-2 h-2 rounded-full bg-[#47A76A] animate-pulse shrink-0" />
                                        <span className="font-mono text-[10.5px] sm:text-[11px] font-semibold tabular-nums">
                                            Table T04 · Open Kitchen KDS
                                        </span>
                                        <ArrowUpRight size={13} className="text-[#D29876]" />
                                    </Link>
                                </motion.div>
                            </motion.div>

                            {/* Bottom Area — Centered 4-Column Business Payoff Strip + Bottom Micro ROI Bar */}
                            <div
                                className="w-full flex flex-col items-center justify-center px-6 pt-1.5 sm:pt-2 border-t border-black/10 shrink-0"
                                data-testid="beat3-bottom-area"
                            >
                                <div
                                    className="w-full max-w-5xl mx-auto rounded-2xl border border-black/10 bg-[#F7F3EC]/90 backdrop-blur-md px-3 sm:px-6 py-2 sm:py-3 lg:py-3.5 shadow-[0_14px_34px_-16px_rgba(39,24,17,0.16)] overflow-hidden grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 lg:divide-x divide-black/10"
                                    data-testid="beat3-payoff-strip"
                                >
                                    {[
                                        {
                                            metric: "Up to +25%",
                                            title: "Bigger Bills",
                                            desc: "3D previews upsell high-margin desserts, sides, and drinks.",
                                        },
                                        {
                                            metric: "₹0 Printing",
                                            title: "10-Second Updates",
                                            desc: "Change prices or specials once—every table QR updates live.",
                                        },
                                        {
                                            metric: "Free Reach",
                                            title: "Instagram-Ready",
                                            desc: "Diners film 3D dishes on their table and share organically.",
                                        },
                                        {
                                            metric: "Zero Guesswork",
                                            title: "Faster Decisions",
                                            desc: "True-to-scale portions cut floor questions and order regret.",
                                        },
                                    ].map((item, idx) => (
                                        <div
                                            key={item.title}
                                            className={`py-1.5 sm:py-0 sm:px-3.5 lg:px-4 first:lg:pl-0 last:lg:pr-0 flex flex-col justify-center ${idx % 2 === 1 ? "sm:border-l sm:border-black/10 lg:border-l-0" : ""
                                                } ${idx >= 2 ? "sm:border-t sm:border-black/10 sm:pt-2.5 lg:pt-0 lg:border-t-0" : ""
                                                } ${idx < 2 ? "sm:pb-2.5 lg:pb-0" : ""
                                                }`}
                                        >
                                            <div className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-0.5">
                                                <span className="font-editorial font-semibold text-sm sm:text-[15px] min-[1400px]:text-base text-[#9A4D2E] leading-none whitespace-nowrap">
                                                    {item.metric}
                                                </span>
                                                <span className="text-[11px] sm:text-xs font-bold text-[#271811] leading-tight">
                                                    {item.title}
                                                </span>
                                            </div>
                                            <p className="mt-0.5 sm:mt-1 text-[10px] min-[1400px]:text-[11px] text-[#5C493C] leading-[1.3]">
                                                {item.desc}
                                            </p>
                                        </div>
                                    ))}
                                </div>

                                <div className="mt-1.5 sm:mt-2 w-full flex justify-center">
                                    <div
                                        className="mx-auto max-w-[232px] sm:max-w-none inline-flex flex-wrap items-center justify-center gap-x-2.5 gap-y-0.5 px-3 sm:px-4 py-1 sm:py-1.5 rounded-2xl sm:rounded-full bg-[#271811] text-[#FAF6F0] shadow-[0_10px_24px_-12px_rgba(39,24,17,0.34)] text-[10px] sm:text-[11px]"
                                        data-testid="beat3-roi-bar"
                                    >
                                        <span className="text-[#FAF6F0]/90 font-medium text-center">
                                            If Table.AR sells just 3 extra desserts a week, it has already paid for itself.
                                        </span>
                                        <button
                                            type="button"
                                            onClick={() => document.getElementById("pricing")?.scrollIntoView({ behavior: "smooth" })}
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

                {/* ========================================================= */}
                {/* SECTION 4: Interactive Menu Preview (#menu-preview)       */}
                {/* ========================================================= */}
                <section
                    id="menu-preview"
                    ref={discoverRef}
                    onMouseMove={handleDiscoverMouseMove}
                    onMouseLeave={handleDiscoverMouseLeave}
                    className="relative py-16 sm:py-20 lg:py-24 scroll-mt-16 border-b border-[#271811]/10 sunlit-backdrop overflow-hidden"
                    data-testid="menu-preview-section"
                >
                    <div className="max-w-[1140px] mx-auto px-4 sm:px-8 w-full">
                        <div className="relative text-center max-w-2xl mx-auto pt-2">
                            <motion.div
                                style={prefersReducedMotion ? undefined : { rotate: orbitRotate, x: curOrbitX, y: curOrbitY }}
                                className="pointer-events-none absolute -top-9 left-1/2 -translate-x-1/2 w-[250px] sm:w-[290px] opacity-75"
                            >
                                <SparkleOrbit className="w-full" />
                            </motion.div>

                            <motion.h2
                                style={prefersReducedMotion ? undefined : { opacity: discoverHeadlineOpacity }}
                                className="relative z-10 font-editorial text-3xl sm:text-4xl lg:text-[2.75rem] font-semibold text-[#271811] leading-[0.98]"
                            >
                                <motion.span
                                    style={prefersReducedMotion ? undefined : { x: discoverHeadlineL1X }}
                                    className="block"
                                >
                                    <motion.span
                                        style={prefersReducedMotion ? undefined : { x: curHeadL1X, y: curHeadL1Y }}
                                        whileHover={prefersReducedMotion ? undefined : { scale: 1.03 }}
                                        className="inline-block cursor-pointer transition-colors duration-200 hover:text-[#9A4D2E]"
                                        onClick={() => nav("/m/spice-route?table=T01")}
                                    >
                                        Put your signature
                                    </motion.span>
                                </motion.span>
                                <motion.span
                                    style={prefersReducedMotion ? undefined : { x: discoverHeadlineL2X }}
                                    className="block italic font-normal text-[#9A4D2E]"
                                >
                                    <motion.span
                                        style={prefersReducedMotion ? undefined : { x: curHeadL2X, y: curHeadL2Y }}
                                        whileHover={prefersReducedMotion ? undefined : { scale: 1.03 }}
                                        className="inline-block cursor-pointer transition-colors duration-200 hover:text-[#271811]"
                                        onClick={() => setHero3DOpen(true)}
                                    >
                                        plates on every table.
                                    </motion.span>
                                </motion.span>
                            </motion.h2>

                            <motion.div
                                style={prefersReducedMotion ? undefined : { y: discoverCtaY }}
                                className="mt-3 flex justify-center"
                            >
                                <motion.div
                                    style={prefersReducedMotion ? undefined : { x: curCtaX, y: curCtaY }}
                                    whileHover={prefersReducedMotion ? undefined : { scale: 1.04 }}
                                    whileTap={prefersReducedMotion ? undefined : { scale: 0.97 }}
                                >
                                    <EspressoPillButton
                                        onClick={() => nav("/m/spice-route?table=T01")}
                                        className="px-6 py-2 text-xs uppercase tracking-[0.14em]"
                                    >
                                        Preview Guest View
                                    </EspressoPillButton>
                                </motion.div>
                            </motion.div>
                        </div>

                        <div
                            className="mt-4 lg:mt-5 grid grid-cols-1 md:grid-cols-2 gap-3.5 lg:gap-4 max-w-[1020px] mx-auto"
                            style={{ perspective: 1400 }}
                        >
                            {CAROUSEL_DISHES.map((dish, idx) => {
                                const isRightCol = idx % 2 === 1;
                                const isBottomRow = idx >= 2;
                                return (
                                    <motion.div
                                        key={dish.title}
                                        style={
                                            prefersReducedMotion
                                                ? undefined
                                                : {
                                                    x: isRightCol ? rightCardsX : leftCardsX,
                                                    y: isBottomRow ? cardsRow2Y : 0,
                                                    rotateY: isRightCol ? rightCardsRotateY : leftCardsRotateY,
                                                    opacity: cardsOpacity,
                                                }
                                        }
                                    >
                                        <motion.div
                                            style={
                                                prefersReducedMotion
                                                    ? undefined
                                                    : { x: isRightCol ? curGridRightX : curGridLeftX }
                                            }
                                            onMouseEnter={() => setActiveCarouselIdx(idx)}
                                        >
                                            <ShowcaseFloatingCard
                                                dish={dish}
                                                index={idx}
                                                active={activeCarouselIdx === idx}
                                                liked={!!likedDishes[dish.title]}
                                                onToggleLike={() => toggleLike(dish.title)}
                                                onSelect={() => {
                                                    setActiveCarouselIdx(idx);
                                                    setActiveModelIdx(dish.modelIdx);
                                                    setHero3DOpen(true);
                                                }}
                                                onOrder={() => nav("/m/spice-route?table=T01")}
                                            />
                                        </motion.div>
                                    </motion.div>
                                );
                            })}
                        </div>
                    </div>
                </section>

                {/* ========================================================= */}
                {/* SECTION 5: Features for Restaurant Owners (#features)     */}
                {/* ========================================================= */}
                <section id="features" className="py-20 sm:py-24 scroll-mt-16 border-b border-[#271811]/10 bg-[#FAF6F0]">
                    <div className="max-w-[1380px] mx-auto px-4 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
                        <div className="lg:col-span-4">
                            <div className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#9A4D2E]">
                                BUILT FOR BUSY DINING ROOMS
                            </div>
                            <h2 className="font-editorial text-4xl sm:text-5xl text-[#271811] mt-3 leading-[1.02]">
                                Everything you need.<br />Zero IT headaches.
                            </h2>
                            <p className="mt-4 text-sm sm:text-base text-[#6A584C] leading-relaxed">
                                Your menu, your branding, and your live orders—all managed from one simple dashboard. No servers to maintain, no apps to update.
                            </p>
                            <ul className="mt-7 space-y-3 text-xs font-semibold uppercase tracking-[0.12em] text-[#271811]">
                                {[
                                    { icon: DeviceMobile, label: "WORKS ON EVERY IPHONE & ANDROID BROWSER" },
                                    { icon: Storefront, label: "DEDICATED MENU LINK & CUSTOM BRANDING" },
                                    { icon: Cube, label: "FAST-LOADING 3D MODELS BUILT FOR 4G" },
                                ].map(({ icon: Icon, label }) => (
                                    <li key={label} className="flex items-center gap-2.5">
                                        <span className="w-6 h-6 rounded-full bg-[#EAE0D0] text-[#9A4D2E] grid place-items-center shrink-0">
                                            <Icon size={13} weight="bold" />
                                        </span>
                                        <span>{label}</span>
                                    </li>
                                ))}
                            </ul>
                        </div>

                        <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-5">
                            {PLATFORM_FEATURES.map((f) => {
                                const Icon = f.icon;
                                return (
                                    <div
                                        key={f.title}
                                        className="editorial-card p-6 bg-[#F3ECE1]/65 hover:bg-[#F3ECE1] transition-colors flex flex-col justify-between"
                                    >
                                        <div>
                                            <div className="flex items-center justify-between mb-4">
                                                <span className="w-10 h-10 rounded-full bg-[#271811] text-[#FAF6F0] grid place-items-center">
                                                    <Icon size={18} weight="bold" />
                                                </span>
                                                <span className="text-[11px] font-semibold uppercase tracking-[0.14em] px-2.5 py-1 rounded-full bg-[#FAF6F0] border border-[#271811]/12 text-[#9A4D2E]">
                                                    {f.badge}
                                                </span>
                                            </div>
                                            <h3 className="font-editorial text-2xl text-[#271811]">{f.title}</h3>
                                            <p className="mt-2 text-sm text-[#6A584C] leading-relaxed">{f.desc}</p>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </section>

                {/* ========================================================= */}
                {/* SECTION 6: Transparent Pricing (#pricing)                 */}
                {/* ========================================================= */}
                <section id="pricing" className="pt-24 sm:pt-28 pb-20 sm:pb-24 scroll-mt-20 border-b border-[#271811]/10 bg-[#EFE7DA]">
                    <div className="max-w-[1380px] mx-auto px-4 sm:px-8">
                        <div className="text-center max-w-2xl mx-auto mb-12 sm:mb-14">
                            <div className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#9A4D2E]">
                                SIMPLE, TRANSPARENT PRICING
                            </div>
                            <h2 className="font-editorial text-4xl sm:text-6xl text-[#271811] leading-[1.04] mt-2">
                                One flat plan. Built to pay for itself.
                            </h2>
                            <p className="mt-4 text-sm sm:text-base text-[#6A584C]">
                                Try our live demo first—then launch your restaurant&apos;s 3D menu in under 48 hours.
                            </p>

                            {/* Centered Monthly / Yearly (Save 7%) Billing Toggle */}
                            <div className="mt-7 flex justify-center">
                                <div
                                    role="group"
                                    aria-label="Billing cycle"
                                    data-testid="pricing-billing-toggle"
                                    className="inline-flex items-center p-1 rounded-full bg-[#FAF6F0] border border-[#271811]/12 shadow-sm"
                                >
                                    <button
                                        type="button"
                                        onClick={() => setBillingCycle("monthly")}
                                        data-testid="toggle-monthly"
                                        aria-pressed={billingCycle === "monthly"}
                                        className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-all ${billingCycle === "monthly"
                                            ? "bg-[#271811] text-[#FAF6F0] shadow-sm"
                                            : "text-[#6A584C] hover:text-[#271811]"
                                            }`}
                                    >
                                        Monthly
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setBillingCycle("yearly")}
                                        data-testid="toggle-yearly"
                                        aria-pressed={billingCycle === "yearly"}
                                        className={`px-3.5 py-1.5 rounded-full text-xs font-semibold inline-flex items-center gap-2 transition-all ${billingCycle === "yearly"
                                            ? "bg-[#271811] text-[#FAF6F0] shadow-sm"
                                            : "text-[#6A584C] hover:text-[#271811]"
                                            }`}
                                    >
                                        <span>Yearly</span>
                                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-[0.06em] ${billingCycle === "yearly"
                                            ? "bg-[#9A4D2E] text-[#FAF6F0]"
                                            : "bg-[#9A4D2E]/15 text-[#9A4D2E]"
                                            }`}>
                                            Save 7%
                                        </span>
                                    </button>
                                </div>
                            </div>
                        </div>

                        <div className="max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8 items-stretch">
                            {/* Card 1: Restaurant Pro (Featured Dark Charcoal) */}
                            <div
                                data-testid="pricing-card-pro"
                                className="p-7 sm:p-9 rounded-3xl flex flex-col justify-between transition-transform duration-200 bg-[#271811] text-[#FAF6F0] shadow-[0_24px_60px_-20px_rgba(39,24,17,0.45)] relative"
                            >
                                <span className="absolute -top-3 left-1/2 -translate-x-1/2 px-4 py-1 rounded-full bg-[#9A4D2E] text-[#FAF6F0] text-[11px] font-bold uppercase tracking-[0.14em] whitespace-nowrap">
                                    MOST POPULAR
                                </span>

                                <div>
                                    <div className="flex items-center justify-between">
                                        <span className="text-xs font-bold uppercase tracking-[0.18em] text-[#D29876]">
                                            Restaurant Pro
                                        </span>
                                        <Sparkle size={16} weight="fill" className="text-[#D29876]" />
                                    </div>

                                    <div className="mt-4 flex items-baseline gap-2">
                                        <span
                                            className="font-editorial text-5xl tabular-nums text-[#FAF6F0]"
                                            data-testid="pricing-pro-amount"
                                        >
                                            {billingCycle === "yearly" ? "₹1,022" : "₹1,099"}
                                        </span>
                                        <span className="text-xs font-medium text-[#F3ECE1]/65">
                                            / month per location
                                        </span>
                                    </div>
                                    {billingCycle === "yearly" && (
                                        <p
                                            className="mt-1.5 text-xs font-medium text-[#D29876]"
                                            data-testid="pricing-yearly-note"
                                        >
                                            Billed annually at ₹12,265/yr (Save ₹923)
                                        </p>
                                    )}

                                    <p className="text-xs sm:text-[13px] mt-3 pb-4 border-b text-[#F3ECE1]/80 border-[#FAF6F0]/15 leading-relaxed">
                                        Everything a single cafe or restaurant needs to sell more with 3D menus.
                                    </p>

                                    <ul className="mt-6 space-y-3">
                                        {PRICING_PERKS_PRO.map((perk) => (
                                            <li
                                                key={perk}
                                                className="flex items-start gap-2.5 text-sm text-[#F3ECE1]/90"
                                            >
                                                <Check
                                                    size={16}
                                                    weight="bold"
                                                    className="shrink-0 mt-0.5 text-[#D29876]"
                                                />
                                                <span>{perk}</span>
                                            </li>
                                        ))}
                                    </ul>
                                </div>

                                <button
                                    type="button"
                                    onClick={() => nav("/register")}
                                    data-testid="pricing-cta-pro"
                                    className="mt-8 w-full py-3.5 px-5 rounded-full text-xs font-bold uppercase tracking-[0.12em] transition-all active:scale-[0.98] bg-[#FAF6F0] text-[#271811] hover:bg-[#EAE0D0]"
                                >
                                    Get Started — Launch My Menu
                                </button>
                            </div>

                            {/* Card 2: Enterprise (Clean Warm Off-White) */}
                            <div
                                data-testid="pricing-card-enterprise"
                                className="p-7 sm:p-9 rounded-3xl flex flex-col justify-between transition-transform duration-200 editorial-card bg-[#FAF6F0]"
                            >
                                <div>
                                    <div className="flex items-center justify-between">
                                        <span className="text-xs font-bold uppercase tracking-[0.18em] text-[#6A584C]">
                                            Enterprise
                                        </span>
                                    </div>

                                    <div className="mt-4 flex items-baseline gap-2">
                                        <span className="font-editorial text-5xl tabular-nums text-[#271811]">
                                            Custom
                                        </span>
                                        <span className="text-xs font-medium text-[#6A584C]">
                                            for multi-location groups
                                        </span>
                                    </div>

                                    <p className="text-xs sm:text-[13px] mt-3 pb-4 border-b text-[#6A584C] border-[#271811]/10 leading-relaxed">
                                        Built for restaurant chains, hotel dining, and hospitality groups (5+ outlets).
                                    </p>

                                    <ul className="mt-6 space-y-3">
                                        {PRICING_PERKS_ENTERPRISE.map((perk) => (
                                            <li
                                                key={perk}
                                                className="flex items-start gap-2.5 text-sm text-[#271811]/85"
                                            >
                                                <Check
                                                    size={16}
                                                    weight="bold"
                                                    className="shrink-0 mt-0.5 text-[#2E7D4F]"
                                                />
                                                <span>{perk}</span>
                                            </li>
                                        ))}
                                    </ul>
                                </div>

                                <button
                                    type="button"
                                    onClick={() => setLegalDoc("contact")}
                                    data-testid="pricing-cta-enterprise"
                                    className="mt-8 w-full py-3.5 px-5 rounded-full text-xs font-bold uppercase tracking-[0.12em] transition-all active:scale-[0.98] btn-espresso"
                                >
                                    Contact Sales
                                </button>
                            </div>
                        </div>
                    </div>
                </section>
            </main>

            {/* Editorial Footer */}
            <footer className="bg-[#EAE0D0] border-t border-[#271811]/12 text-[#271811]">
                <div className="max-w-[1380px] mx-auto px-4 sm:px-8 py-12">
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-8 pb-10 border-b border-[#271811]/12">
                        <div className="md:col-span-2">
                            <BrandWordmark />
                            <p className="text-xs text-[#6A584C] mt-3 max-w-sm leading-relaxed">
                                Table QR menus with 1:1 3D dish previews and live kitchen display boards built for restaurants.
                            </p>
                            <div className="mt-4 inline-flex items-center gap-2 text-xs font-semibold text-[#271811]">
                                <span className="w-2 h-2 rounded-full bg-[#2E7D4F]" />
                                All systems running
                            </div>
                        </div>

                        <div>
                            <div className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#6A584C] mb-3">
                                Product Surfaces
                            </div>
                            <ul className="space-y-2 text-xs font-semibold">
                                <li><Link to="/m/spice-route" className="hover:text-[#9A4D2E] transition-colors">Diner WebAR Menu</Link></li>
                                <li><Link to="/kds" className="hover:text-[#9A4D2E] transition-colors">Kitchen Display System (KDS)</Link></li>
                                <li><Link to="/dashboard" className="hover:text-[#9A4D2E] transition-colors">Merchant Admin Console</Link></li>
                            </ul>
                        </div>

                        <div>
                            <div className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#6A584C] mb-3">
                                Trust & Legal
                            </div>
                            <ul className="space-y-2 text-xs font-semibold">
                                <li>
                                    <button type="button" onClick={() => setLegalDoc("privacy")} className="hover:text-[#9A4D2E] transition-colors">
                                        Privacy Policy
                                    </button>
                                </li>
                                <li>
                                    <button type="button" onClick={() => setLegalDoc("terms")} className="hover:text-[#9A4D2E] transition-colors">
                                        Terms of Service
                                    </button>
                                </li>
                                <li>
                                    <button type="button" onClick={() => setLegalDoc("contact")} className="hover:text-[#9A4D2E] transition-colors">
                                        Contact Us
                                    </button>
                                </li>
                            </ul>
                        </div>
                    </div>

                    <div className="pt-6 pr-14 sm:pr-16 flex flex-wrap items-center justify-between gap-4 text-xs text-[#6A584C]">
                        <div>© 2026 Table.AR</div>
                        <div className="flex items-center gap-4 font-semibold">
                            <Link to="/login" className="hover:text-[#271811] transition-colors">Merchant Portal</Link>
                            <span>·</span>
                            <Link to="/register" className="hover:text-[#271811] transition-colors">Register Location</Link>
                        </div>
                    </div>
                </div>
            </footer>

            <FloatingDemoBubble />

            {/* On-Demand Interactive 3D Dish Inspector Modal */}
            <Dialog open={hero3DOpen} onOpenChange={setHero3DOpen}>
                <DialogContent className="bg-[#FAF6F0] border-[#271811]/15 text-[#271811] rounded-3xl max-w-xl">
                    <DialogHeader>
                        <DialogTitle className="font-editorial text-2xl">
                            {activeModel.name} · 1:1 WebAR
                        </DialogTitle>
                        <DialogDescription className="text-xs text-[#6A584C]">
                            Drag to orbit the live GLB model or switch sample dishes.
                        </DialogDescription>
                    </DialogHeader>

                    <div className={`h-[340px] w-full rounded-2xl bg-[#EAE0D0]/65 border border-[#271811]/10 overflow-hidden transition-[opacity,filter] duration-200 ${isSwitchingModel ? "opacity-55 blur-[2px]" : "opacity-100"}`}>
                        <ModelViewer
                            key={activeModel.url}
                            src={activeModel.url}
                            alt={activeModel.name}
                            interactionPrompt="none"
                            className="w-full h-full"
                        />
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                        <div className="flex flex-wrap gap-1.5">
                            {HERO_MODELS.map((m, idx) => (
                                <button
                                    key={m.id}
                                    type="button"
                                    onClick={() => switchModel(idx)}
                                    className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-colors ${activeModelIdx === idx
                                        ? "bg-[#271811] text-[#FAF6F0]"
                                        : "bg-[#EAE0D0] text-[#271811] hover:bg-[#DFD3C1]"
                                        }`}
                                >
                                    {m.name.split(" ")[0]}
                                </button>
                            ))}
                        </div>

                        <EspressoPillButton
                            onClick={() => {
                                setHero3DOpen(false);
                                nav("/m/spice-route?table=T01");
                            }}
                            className="px-4 py-2 text-xs"
                        >
                            Open Full AR Menu →
                        </EspressoPillButton>
                    </div>
                </DialogContent>
            </Dialog>

            {/* QR Desk-Scan Live Demo Modal */}
            <Dialog open={qrDemoOpen} onOpenChange={setQrDemoOpen}>
                <DialogContent className="bg-[#FAF6F0] border-[#271811]/15 text-[#271811] rounded-3xl max-w-sm overflow-hidden">
                    <DialogHeader className="pr-5">
                        <DialogTitle className="font-editorial text-2xl">
                            Scan to See It on Your Desk
                        </DialogTitle>
                        <DialogDescription className="text-xs text-[#6A584C] leading-relaxed">
                            Point your phone camera below to launch the interactive menu and place a 1:1 3D dish right on your desk—no app required.
                        </DialogDescription>
                    </DialogHeader>

                    <div className="flex flex-col items-center py-1 w-full min-w-0">
                        <div className="p-3 rounded-2xl bg-[#F3ECE1] border border-[#271811]/12 shadow-sm">
                            {demoQrDataUrl ? (
                                <img
                                    src={demoQrDataUrl}
                                    alt="QR code for Table.AR live restaurant menu demo"
                                    className="w-48 h-48 rounded-xl object-contain bg-[#FAF6F0]"
                                />
                            ) : (
                                <div className="w-48 h-48 rounded-xl bg-[#FAF6F0] border border-[#271811]/10 flex flex-col items-center justify-center p-4 text-center">
                                    <QrCode size={42} className="text-[#9A4D2E] mb-2" />
                                    <div className="text-xs font-semibold text-[#271811]">Spice Route · Table T01</div>
                                </div>
                            )}
                        </div>

                        <div className="mt-3 w-full min-w-0 overflow-hidden flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-[#EAE0D0]/65 border border-[#271811]/10">
                            <span className="min-w-0 flex-1 font-mono text-[11px] text-[#6A584C] truncate">
                                {demoQrTargetUrl}
                            </span>
                            <button
                                type="button"
                                onClick={copyDemoLink}
                                className="shrink-0 inline-flex items-center gap-1 text-[11px] font-semibold text-[#271811] hover:text-[#9A4D2E] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#9A4D2E]/40 rounded px-1.5 py-0.5 transition-colors"
                            >
                                {demoLinkCopied ? (
                                    <>
                                        <Check size={12} weight="bold" className="text-[#2E7D4F]" />
                                        <span>Copied</span>
                                    </>
                                ) : (
                                    <>
                                        <Copy size={12} weight="regular" />
                                        <span>Copy</span>
                                    </>
                                )}
                            </button>
                        </div>

                        <div className="mt-4 w-full flex items-center gap-2">
                            <EspressoPillButton
                                autoFocus
                                onClick={() => {
                                    setQrDemoOpen(false);
                                    nav(demoMenuPath);
                                }}
                                className="flex-1 py-2.5 text-xs"
                            >
                                Open Live Demo Here →
                            </EspressoPillButton>
                        </div>
                    </div>
                </DialogContent>
            </Dialog>

            {/* Mobile Drawer */}
            <Dialog open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
                <DialogContent className="bg-[#FAF6F0] border-[#271811]/15 text-[#271811] rounded-2xl max-w-xs">
                    <DialogHeader>
                        <DialogTitle className="text-left">
                            <BrandWordmark />
                        </DialogTitle>
                    </DialogHeader>
                    <div className="flex flex-col gap-1.5 pt-2">
                        <button
                            type="button"
                            onClick={() => {
                                setMobileMenuOpen(false);
                                scrollToCinemaProgress(0.26);
                            }}
                            className="w-full text-left px-3.5 py-2 rounded-xl hover:bg-[#EAE0D0] text-sm font-semibold flex items-center justify-between"
                        >
                            How It Works
                            <ArrowRight size={14} />
                        </button>
                        {[
                            { label: "Menu Preview", id: "menu-preview" },
                            { label: "Features", id: "features" },
                            { label: "Pricing", id: "pricing" },
                        ].map((sec) => (
                            <button
                                key={sec.id}
                                type="button"
                                onClick={() => {
                                    setMobileMenuOpen(false);
                                    document.getElementById(sec.id)?.scrollIntoView({ behavior: "smooth" });
                                }}
                                className="w-full text-left px-3.5 py-2 rounded-xl hover:bg-[#EAE0D0] text-sm font-semibold flex items-center justify-between"
                            >
                                {sec.label}
                                <ArrowRight size={14} />
                            </button>
                        ))}
                        <div className="my-1 border-t border-[#271811]/10" />
                        {[
                            { label: "Live Diner WebAR Demo", to: "/m/spice-route?table=T01" },
                            { label: "Merchant Login", to: "/login" },
                            { label: "Register Restaurant", to: "/register" },
                            { label: "Kitchen Display (KDS)", to: "/kds" },
                        ].map((link) => (
                            <button
                                key={link.to}
                                type="button"
                                onClick={() => {
                                    setMobileMenuOpen(false);
                                    nav(link.to);
                                }}
                                className="w-full text-left px-3.5 py-2 rounded-xl hover:bg-[#EAE0D0] text-sm font-semibold flex items-center justify-between"
                            >
                                {link.label}
                                <ArrowRight size={14} />
                            </button>
                        ))}
                    </div>
                </DialogContent>
            </Dialog>

            {/* Legal & Contact Dialog */}
            <Dialog open={!!legalDoc} onOpenChange={(o) => !o && setLegalDoc(null)}>
                <DialogContent className="bg-[#FAF6F0] border-[#271811]/15 text-[#271811] rounded-2xl max-w-md">
                    <DialogHeader>
                        <DialogTitle className="font-editorial text-2xl">
                            {legalDoc === "privacy"
                                ? "Privacy Policy"
                                : legalDoc === "terms"
                                    ? "Terms of Service"
                                    : "Contact Table.AR"}
                        </DialogTitle>
                    </DialogHeader>
                    {legalDoc === "contact" ? (
                        <div className="space-y-3 text-sm text-[#6A584C] leading-relaxed">
                            <p>
                                Want to see your signature dishes in 1:1 3D before tonight&apos;s service? Schedule a live walkthrough or reach our restaurant onboarding team at{" "}
                                <a href="mailto:hello@tablear.app" className="font-semibold text-[#9A4D2E] underline underline-offset-2">
                                    hello@tablear.app
                                </a>.
                            </p>
                            <EspressoPillButton
                                onClick={() => {
                                    setLegalDoc(null);
                                    nav("/register");
                                }}
                                className="w-full py-2.5 text-xs"
                            >
                                Book a Live Demo
                            </EspressoPillButton>
                        </div>
                    ) : (
                        <p className="text-sm text-[#6A584C] leading-relaxed">
                            {legalDoc === "privacy"
                                ? "Table.AR keeps analytics lightweight without third-party ad tracking cookies. Every restaurant's menus, tables, and kitchen orders remain completely private and separated."
                                : "Table.AR includes multi-location QR menu hosting, real-time Kitchen Display System order routing, and fast 3D model hosting."}
                        </p>
                    )}
                </DialogContent>
            </Dialog>
        </div>
    );
}

function ShowcaseFloatingCard({ dish, index = 0, active, liked, onToggleLike, onSelect, onOrder }) {
    const prefersReducedMotion = useReducedMotion();

    return (
        <motion.div
            data-showcase-card="true"
            initial={prefersReducedMotion ? false : { opacity: 0, y: 18, scale: 0.97 }}
            whileInView={{ opacity: 1, y: 0, scale: 1 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{
                duration: 0.45,
                delay: index * 0.06,
                ease: [0.22, 1, 0.36, 1],
            }}
            whileHover={prefersReducedMotion ? undefined : { y: -4, transition: { duration: 0.2, ease: [0.22, 1, 0.36, 1] } }}
            className="w-full"
        >
            <Tilt3DCard maxTilt={9}>
                {/* Double-bezel gallery housing */}
                <div
                    className={`p-1 rounded-[22px] border transition-colors duration-200 shadow-[0_18px_40px_-18px_rgba(39,24,17,0.16)] group ${active
                        ? "bg-[#9A4D2E]/[0.08] border-[#9A4D2E]/50"
                        : "bg-[#271811]/[0.03] border-[#271811]/10 hover:border-[#271811]/25"
                        }`}
                >
                    <div className="rounded-[17px] bg-[#FAF6F0]/95 p-2.5 sm:p-3 border border-[#271811]/10">
                        <div className="flex items-center justify-between mb-1.5">
                            <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#6A584C]">
                                {dish.tag}
                            </span>
                            <motion.button
                                type="button"
                                whileTap={{ scale: 0.85 }}
                                onClick={onToggleLike}
                                aria-label={`Favorite ${dish.title}`}
                                className="w-6 h-6 rounded-full hover:bg-[#EAE0D0] grid place-items-center text-[#271811] transition-colors"
                            >
                                <Heart size={13} weight={liked ? "fill" : "regular"} className={liked ? "text-[#9A4D2E]" : ""} />
                            </motion.button>
                        </div>

                        <div className="flex items-center gap-3 min-h-[82px]">
                            <button
                                type="button"
                                onClick={onSelect}
                                aria-label={`Preview ${dish.title} in 3D`}
                                className={`${dish.ratioClass} rounded-xl overflow-hidden bg-[#EAE0D0] shrink-0 relative focus:outline-none focus:ring-2 focus:ring-[#9A4D2E]/40`}
                            >
                                <img
                                    src={dish.img}
                                    alt={dish.title}
                                    onError={(e) => {
                                        e.currentTarget.onerror = null;
                                        e.currentTarget.src = heroCeramicImg;
                                    }}
                                    className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                                />
                                <span className="absolute bottom-1.5 right-1.5 w-6 h-6 rounded-full glass-linen border border-[#271811]/15 grid place-items-center text-[#9A4D2E] opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                                    <Cube size={11} weight="bold" />
                                </span>
                            </button>

                            <div className="min-w-0 flex-1">
                                <div className="flex items-baseline justify-between gap-2">
                                    <div className="font-editorial text-lg text-[#271811] truncate">{dish.title}</div>
                                    <span className="font-mono text-xs font-bold text-[#9A4D2E] tabular-nums">{dish.price}</span>
                                </div>
                                <p className="text-xs text-[#6A584C] line-clamp-1 mt-0.5">{dish.note}</p>

                                <div className="mt-2 flex items-center gap-2">
                                    <button
                                        type="button"
                                        onClick={onSelect}
                                        className="flex-1 btn-espresso py-1.5 px-2.5 text-[11px] font-semibold inline-flex items-center justify-center gap-1.5 group/btn"
                                    >
                                        <Cube size={12} weight="bold" className="text-[#D29876] group-hover/btn:rotate-12 transition-transform" />
                                        <span>3D Preview</span>
                                    </button>
                                    <button
                                        type="button"
                                        onClick={onOrder}
                                        className="flex-1 btn-outline-espresso py-1.5 px-2.5 text-[11px] font-semibold"
                                    >
                                        Open Menu
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </Tilt3DCard>
        </motion.div>
    );
}
