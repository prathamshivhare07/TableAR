import React, { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import QRCode from "qrcode";
import {
    motion,
    useMotionValue,
    useReducedMotion,
    useScroll,
    useSpring,
    useTransform,
} from "framer-motion";
import {
    ArrowUpRight,
    Check,
    Copy,
    Cube,
    DeviceMobile,
    EnvelopeSimple,
    Heart,
    List,
    MapPin,
    Phone,
    QrCode,
    Sparkle,
    Storefront,
    X,
} from "@phosphor-icons/react";
import ModelViewer from "../components/ModelViewer";
import BrandWordmark from "../components/editorial/BrandWordmark";
import DesktopCinemaSection from "../components/editorial/DesktopCinemaSection";
import MobileLandingSections, { MobileNavDrawer } from "../components/editorial/MobileLandingSections";
import Tilt3DCard from "../components/editorial/Tilt3DCard";
import {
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
import {
    CAROUSEL_DISHES,
    CONTACT_DETAILS,
    HERO_MODELS,
    PLATFORM_FEATURES,
    PRICING_PERKS_ENTERPRISE,
    PRICING_PERKS_PRO,
} from "../data/landingContent";
import { getWhatsAppUrl, WHATSAPP_CTA_MESSAGES } from "../lib/whatsapp";
import heroCeramicImg from "../assets/studio/hero-ceramic-plate.jpg";

function useIsDesktop() {
    const [isDesktop, setIsDesktop] = useState(() => {
        if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
            return true;
        }
        return window.matchMedia("(min-width: 1024px)").matches;
    });

    useEffect(() => {
        if (typeof window === "undefined" || typeof window.matchMedia !== "function") return;
        const mql = window.matchMedia("(min-width: 1024px)");
        const onChange = (e) => setIsDesktop(e.matches);
        setIsDesktop(mql.matches);
        if (mql.addEventListener) {
            mql.addEventListener("change", onChange);
            return () => mql.removeEventListener("change", onChange);
        }
        mql.addListener(onChange);
        return () => mql.removeListener(onChange);
    }, []);

    return isDesktop;
}

export default function LandingPage() {
    const nav = useNavigate();
    const isDesktop = useIsDesktop();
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

    function scrollToCinemaProgress(targetP) {
        const el = cinemaTrackRef.current;
        if (!el) return;
        const rectTop = el.getBoundingClientRect().top + window.scrollY;
        const startY = rectTop;
        const endY = rectTop + el.offsetHeight - window.innerHeight;
        const top = Math.max(0, startY + Math.max(0, endY - startY) * targetP);
        window.scrollTo({ top, behavior: "smooth" });
    }

    function scrollToSection(id) {
        setMobileMenuOpen(false);
        if (id === "how" && isDesktop) {
            scrollToCinemaProgress(0.26);
            return;
        }
        document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
    }

    useEffect(() => {
        if (isDesktop && mobileMenuOpen) {
            setMobileMenuOpen(false);
        }
    }, [isDesktop, mobileMenuOpen]);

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

            {/* Fixed Frosted Cream Header */}
            <header className="fixed top-0 left-0 right-0 z-50 w-full bg-[#F3ECE1]/95 lg:bg-[#F3ECE1]/84 backdrop-blur-md border-b border-[#271811]/10">
                {/* Desktop Navbar (>= 1024px) */}
                <div className="hidden lg:grid max-w-[1680px] mx-auto px-9 h-16 grid-cols-[1fr_auto_1fr] items-center gap-4">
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

                    <nav className="flex items-center justify-center gap-8 text-xs font-semibold uppercase tracking-[0.14em] text-[#271811]/82 whitespace-nowrap">
                        <a
                            href="#how"
                            onClick={(e) => {
                                e.preventDefault();
                                scrollToSection("how");
                            }}
                            className="hover:text-[#9A4D2E] transition-colors py-1"
                        >
                            How It Works
                        </a>
                        <a
                            href="#menu-preview"
                            onClick={(e) => {
                                e.preventDefault();
                                scrollToSection("menu-preview");
                            }}
                            className="hover:text-[#9A4D2E] transition-colors py-1"
                        >
                            Menu Preview
                        </a>
                        <a
                            href="#features"
                            onClick={(e) => {
                                e.preventDefault();
                                scrollToSection("features");
                            }}
                            className="hover:text-[#9A4D2E] transition-colors py-1"
                        >
                            Features
                        </a>
                        <a
                            href="#pricing"
                            onClick={(e) => {
                                e.preventDefault();
                                scrollToSection("pricing");
                            }}
                            className="hover:text-[#9A4D2E] transition-colors py-1"
                        >
                            Pricing
                        </a>
                        <Link to="/m/spice-route" className="hover:text-[#9A4D2E] text-[#271811] transition-colors py-1 inline-flex items-center gap-1">
                            Live Demo <ArrowUpRight size={13} weight="bold" />
                        </Link>
                    </nav>

                    <div className="flex items-center justify-end gap-3 shrink-0">
                        <button
                            type="button"
                            onClick={() => nav("/login")}
                            className="inline-flex px-3 py-2 text-xs font-semibold text-[#271811]/90 hover:text-[#9A4D2E] transition-colors whitespace-nowrap"
                            data-testid="nav-login-btn"
                        >
                            Log In
                        </button>
                        <EspressoPillButton
                            onClick={() => nav("/register")}
                            className="px-5 py-2 text-xs"
                            data-testid="nav-register-btn"
                        >
                            Sign Up
                        </EspressoPillButton>
                    </div>
                </div>

                {/* Mobile & Tablet Navbar (< 1024px) */}
                <div className="flex lg:hidden items-center justify-between gap-3 px-5 h-16">
                    <Link
                        to="/"
                        onClick={() => setMobileMenuOpen(false)}
                        className="shrink-0 inline-flex items-center"
                        data-testid="brand-link-mobile"
                        aria-label="Table.AR Home"
                    >
                        <BrandWordmark />
                    </Link>

                    <div className="flex items-center gap-2 shrink-0">
                        <a
                            href={getWhatsAppUrl(WHATSAPP_CTA_MESSAGES.bookLiveDemo)}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={() => setMobileMenuOpen(false)}
                            className="btn-espresso px-3.5 py-2 text-[11px] font-semibold whitespace-nowrap inline-flex items-center justify-center"
                            data-testid="nav-book-demo-mobile"
                        >
                            Book a Live Demo
                        </a>
                        <button
                            type="button"
                            onClick={() => setMobileMenuOpen((prev) => !prev)}
                            className="w-10 h-10 rounded-full border border-[#271811]/15 bg-[#FAF6F0]/75 grid place-items-center text-[#271811]"
                            aria-label={mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
                            aria-expanded={mobileMenuOpen}
                            data-testid="mobile-menu-toggle"
                        >
                            {mobileMenuOpen ? <X size={18} weight="bold" /> : <List size={18} weight="regular" />}
                        </button>
                    </div>
                </div>
            </header>

            <MobileNavDrawer
                open={mobileMenuOpen}
                onClose={() => setMobileMenuOpen(false)}
                onNavigateSection={scrollToSection}
                onNavigateRoute={(to) => nav(to)}
            />

            <main id="main-content" className="w-full max-w-full overflow-x-clip">
                {/* ================================================================= */}
                {/* SECTIONS 1-3: Desktop Sticky Cinema (>=1024px) vs Mobile Static   */}
                {/* ================================================================= */}
                {isDesktop ? (
                    <DesktopCinemaSection
                        cinemaTrackRef={cinemaTrackRef}
                        onScrollToBeat2={() => scrollToCinemaProgress(0.26)}
                        onScrollToPricing={() => scrollToSection("pricing")}
                        onOpen3D={() => {
                            setActiveModelIdx(0);
                            setHero3DOpen(true);
                        }}
                        onOpenQrDemo={() => setQrDemoOpen(true)}
                        onOpenGuestMenu={() => nav(demoMenuPath)}
                    />
                ) : (
                    <MobileLandingSections
                        onOpen3D={() => {
                            setActiveModelIdx(0);
                            setHero3DOpen(true);
                        }}
                        onOpenQrDemo={() => setQrDemoOpen(true)}
                        onScrollToPricing={() => scrollToSection("pricing")}
                    />
                )}

                {/* ========================================================= */}
                {/* SECTION 4: Interactive Menu Preview (#menu-preview)       */}
                {/* ========================================================= */}
                {isDesktop ? (
                    <DesktopMenuPreviewSection
                        activeCarouselIdx={activeCarouselIdx}
                        likedDishes={likedDishes}
                        onSetActiveCarouselIdx={setActiveCarouselIdx}
                        onToggleLike={toggleLike}
                        onSelectDish={(idx, modelIdx) => {
                            setActiveCarouselIdx(idx);
                            setActiveModelIdx(modelIdx);
                            setHero3DOpen(true);
                        }}
                        onOpenMenu={() => nav(demoMenuPath)}
                        onOpen3D={() => setHero3DOpen(true)}
                    />
                ) : (
                    <MobileMenuPreviewSection
                        activeCarouselIdx={activeCarouselIdx}
                        likedDishes={likedDishes}
                        onToggleLike={toggleLike}
                        onSelectDish={(idx, modelIdx) => {
                            setActiveCarouselIdx(idx);
                            setActiveModelIdx(modelIdx);
                            setHero3DOpen(true);
                        }}
                        onOpenMenu={() => nav(demoMenuPath)}
                    />
                )}

                {/* ========================================================= */}
                {/* SECTION 5: Features for Restaurant Owners (#features)     */}
                {/* ========================================================= */}
                <section
                    id="features"
                    className="px-5 py-12 lg:px-8 lg:py-24 scroll-mt-16 border-b border-[#271811]/10 bg-[#FAF6F0] overflow-x-hidden lg:overflow-visible"
                >
                    <div className="max-w-[1380px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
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

                        <div className="lg:col-span-8 grid grid-cols-1 gap-4 lg:grid-cols-2 lg:gap-5">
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
                <section
                    id="pricing"
                    className="px-5 py-12 lg:px-8 lg:pt-28 lg:pb-24 scroll-mt-20 border-b border-[#271811]/10 bg-[#EFE7DA] overflow-x-hidden lg:overflow-visible"
                >
                    <div className="max-w-[1380px] mx-auto">
                        <div className="text-center max-w-2xl mx-auto mb-10 lg:mb-14">
                            <div className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#9A4D2E]">
                                SIMPLE, TRANSPARENT PRICING
                            </div>
                            <h2 className="font-editorial text-4xl sm:text-6xl text-[#271811] leading-[1.04] mt-2">
                                One flat plan. Built to pay for itself.
                            </h2>
                            <p className="mt-4 text-sm sm:text-base text-[#6A584C]">
                                Launch your restaurant&apos;s 3D menu with 30% off Month 1 (₹1,399). See real table results—cancel anytime.
                            </p>

                            {/* Centered Monthly / Yearly (Save 22%) Billing Toggle */}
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
                                        className={`px-4 min-h-[40px] lg:min-h-0 py-1.5 rounded-full text-xs font-semibold transition-all ${billingCycle === "monthly"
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
                                        className={`px-3.5 min-h-[40px] lg:min-h-0 py-1.5 rounded-full text-xs font-semibold inline-flex items-center gap-2 transition-all ${billingCycle === "yearly"
                                            ? "bg-[#271811] text-[#FAF6F0] shadow-sm"
                                            : "text-[#6A584C] hover:text-[#271811]"
                                            }`}
                                    >
                                        <span>Yearly</span>
                                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-[0.06em] ${billingCycle === "yearly"
                                            ? "bg-[#9A4D2E] text-[#FAF6F0]"
                                            : "bg-[#9A4D2E]/15 text-[#9A4D2E]"
                                            }`}>
                                            Save 22%
                                        </span>
                                    </button>
                                </div>
                            </div>
                        </div>

                        <div className="max-w-4xl mx-auto grid grid-cols-1 gap-4 lg:grid-cols-2 lg:gap-8 items-stretch">
                            {/* Card 1: Restaurant Pro (Featured Dark Charcoal) */}
                            <div
                                data-testid="pricing-card-pro"
                                className="p-7 sm:p-9 rounded-3xl flex flex-col justify-between transition-transform duration-200 bg-[#271811] text-[#FAF6F0] shadow-[0_24px_60px_-20px_rgba(39,24,17,0.45)] relative"
                            >
                                <span className="absolute -top-3 left-1/2 -translate-x-1/2 px-4 py-1 rounded-full bg-[#9A4D2E] text-[#FAF6F0] text-[11px] font-bold uppercase tracking-[0.14em] whitespace-nowrap">
                                    LAUNCH MONTH · 30% OFF
                                </span>

                                <div>
                                    <div className="flex items-center justify-between">
                                        <span className="text-xs font-bold uppercase tracking-[0.18em] text-[#D29876]">
                                            Restaurant Pro
                                        </span>
                                        <Sparkle size={16} weight="fill" className="text-[#D29876]" />
                                    </div>

                                    <div className="mt-4 flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
                                        <span
                                            className="font-editorial text-5xl tabular-nums text-[#FAF6F0]"
                                            data-testid="pricing-pro-amount"
                                        >
                                            {billingCycle === "yearly" ? "₹1,559" : "₹1,399"}
                                        </span>
                                        <span
                                            className="font-editorial text-xl tabular-nums text-[#F3ECE1]/45 line-through decoration-[#D29876]/75"
                                            data-testid="pricing-pro-compare"
                                        >
                                            ₹1,999
                                        </span>
                                        <span className="text-xs font-medium text-[#F3ECE1]/65 whitespace-nowrap">
                                            {billingCycle === "yearly" ? "/ month per location" : "/ first month"}
                                        </span>
                                    </div>
                                    <p
                                        className={`mt-1.5 text-xs font-medium ${billingCycle === "yearly" ? "text-[#D29876]" : "text-[#F3ECE1]/85"}`}
                                        data-testid={billingCycle === "yearly" ? "pricing-yearly-note" : "pricing-monthly-note"}
                                    >
                                        {billingCycle === "yearly"
                                            ? "Billed annually at ₹18,708/yr (Save ₹5,280 · 22% off)"
                                            : "Then ₹1,999/month from Month 2 onward · Cancel anytime"}
                                    </p>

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

                                <a
                                    href={getWhatsAppUrl(
                                        billingCycle === "yearly"
                                            ? WHATSAPP_CTA_MESSAGES.pricingYearly
                                            : WHATSAPP_CTA_MESSAGES.pricingMonthly
                                    )}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    data-testid="pricing-cta-pro"
                                    className="mt-8 w-full min-h-[48px] py-3.5 px-5 rounded-full text-xs font-bold uppercase tracking-[0.12em] transition-all active:scale-[0.98] bg-[#FAF6F0] text-[#271811] hover:bg-[#EAE0D0] inline-flex items-center justify-center text-center"
                                >
                                    {billingCycle === "yearly"
                                        ? "Claim Yearly Plan — Save 22%"
                                        : "Claim ₹1,399 Launch Month"}
                                </a>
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

                                <a
                                    href={getWhatsAppUrl(WHATSAPP_CTA_MESSAGES.enterprise)}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    data-testid="pricing-cta-enterprise"
                                    className="mt-8 w-full min-h-[48px] py-3.5 px-5 rounded-full text-xs font-bold uppercase tracking-[0.12em] transition-all active:scale-[0.98] btn-espresso inline-flex items-center justify-center text-center"
                                >
                                    Contact Sales
                                </a>
                            </div>
                        </div>
                    </div>
                </section>
            </main>

            {/* Editorial Footer with Dedicated Contact Details (#contact) */}
            <footer className="bg-[#EAE0D0] border-t border-[#271811]/12 text-[#271811] overflow-x-hidden">
                <div className="max-w-[1380px] mx-auto px-5 pt-12 pb-24 lg:px-8 lg:py-12">
                    <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-12 pb-10 border-b border-[#271811]/12">
                        <div className="sm:col-span-2 lg:col-span-4">
                            <BrandWordmark />
                            <p className="text-xs text-[#6A584C] mt-3 max-w-sm leading-relaxed">
                                Table QR menus with 1:1 3D dish previews and live kitchen display boards built for restaurants.
                            </p>
                            <div className="mt-4 inline-flex items-center gap-2 text-xs font-semibold text-[#271811]">
                                <span className="w-2 h-2 rounded-full bg-[#2E7D4F]" />
                                All systems running
                            </div>
                        </div>

                        <div className="lg:col-span-3">
                            <div className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#6A584C] mb-3">
                                Product Surfaces
                            </div>
                            <ul className="space-y-2 text-xs font-semibold">
                                <li><Link to="/m/spice-route" className="hover:text-[#9A4D2E] transition-colors">Diner WebAR Menu</Link></li>
                                <li><Link to="/kds" className="hover:text-[#9A4D2E] transition-colors">Kitchen Display System (KDS)</Link></li>
                                <li><Link to="/dashboard" className="hover:text-[#9A4D2E] transition-colors">Merchant Admin Console</Link></li>
                            </ul>
                        </div>

                        <div className="lg:col-span-2">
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
                                    <button
                                        type="button"
                                        onClick={() => scrollToSection("contact")}
                                        data-testid="footer-contact-link"
                                        className="hover:text-[#9A4D2E] transition-colors"
                                    >
                                        Contact Us
                                    </button>
                                </li>
                            </ul>
                        </div>

                        <div
                            id="contact"
                            className="sm:col-span-2 lg:col-span-3 scroll-mt-20"
                            data-testid="footer-contact-section"
                        >
                            <div className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#6A584C] mb-3">
                                CONTACT US
                            </div>
                            <ul className="space-y-2.5 text-xs font-semibold text-[#271811]">
                                <li>
                                    <a
                                        href={`mailto:${CONTACT_DETAILS.email}`}
                                        data-testid="contact-email-link"
                                        className="inline-flex items-center gap-2 hover:text-[#9A4D2E] transition-colors break-all"
                                    >
                                        <EnvelopeSimple size={14} weight="bold" className="text-[#9A4D2E] shrink-0" />
                                        <span>{CONTACT_DETAILS.email}</span>
                                    </a>
                                </li>
                                <li>
                                    <a
                                        href={getWhatsAppUrl(WHATSAPP_CTA_MESSAGES.directChat)}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        data-testid="contact-phone-link"
                                        className="inline-flex flex-wrap items-center gap-2 hover:text-[#9A4D2E] transition-colors group"
                                    >
                                        <span className="inline-flex items-center gap-2">
                                            <Phone size={14} weight="bold" className="text-[#9A4D2E] shrink-0" />
                                            <span>{CONTACT_DETAILS.phoneDisplay}</span>
                                        </span>
                                        <span className="px-2 py-0.5 rounded-full bg-emerald-600/12 border border-emerald-700/20 text-[10px] font-bold text-emerald-800 group-hover:bg-emerald-600/20 transition-colors whitespace-nowrap">
                                            Chat on WhatsApp ↗
                                        </span>
                                    </a>
                                </li>
                                <li className="inline-flex items-start gap-2 text-[#5C493C] font-medium">
                                    <MapPin size={14} weight="bold" className="text-[#9A4D2E] shrink-0 mt-0.5" />
                                    <span>{CONTACT_DETAILS.location}</span>
                                </li>
                            </ul>
                            <p className="mt-3 text-[11px] font-medium text-[#6A584C]">
                                {CONTACT_DETAILS.note}
                            </p>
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
                                nav(demoMenuPath);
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
                                Want to see your signature dishes in 1:1 3D before tonight&apos;s service? Reach us at{" "}
                                <a href={`mailto:${CONTACT_DETAILS.email}`} className="font-semibold text-[#9A4D2E] underline underline-offset-2">
                                    {CONTACT_DETAILS.email}
                                </a>{" "}
                                or message us on WhatsApp at{" "}
                                <a
                                    href={getWhatsAppUrl(WHATSAPP_CTA_MESSAGES.directChat)}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="font-semibold text-[#9A4D2E] underline underline-offset-2"
                                >
                                    {CONTACT_DETAILS.phoneDisplay}
                                </a>{" "}
                                ({CONTACT_DETAILS.location}).
                            </p>
                            <a
                                href={getWhatsAppUrl(WHATSAPP_CTA_MESSAGES.bookLiveDemo)}
                                target="_blank"
                                rel="noopener noreferrer"
                                onClick={() => setLegalDoc(null)}
                                className="btn-espresso w-full py-2.5 text-xs inline-flex items-center justify-center"
                            >
                                Book a Live Demo
                            </a>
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

/**
 * Desktop-only Section 4 (#menu-preview) preserving scroll sliding & cursor parallax intact.
 */
function DesktopMenuPreviewSection({
    activeCarouselIdx,
    likedDishes,
    onSetActiveCarouselIdx,
    onToggleLike,
    onSelectDish,
    onOpenMenu,
    onOpen3D,
}) {
    const prefersReducedMotion = useReducedMotion();
    const discoverRef = useRef(null);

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

    return (
        <section
            id="menu-preview"
            ref={discoverRef}
            onMouseMove={handleDiscoverMouseMove}
            onMouseLeave={handleDiscoverMouseLeave}
            className="relative py-24 scroll-mt-16 border-b border-[#271811]/10 sunlit-backdrop overflow-hidden"
            data-testid="menu-preview-section"
        >
            <div className="max-w-[1140px] mx-auto px-8 w-full">
                <div className="relative text-center max-w-2xl mx-auto pt-2">
                    <motion.div
                        style={prefersReducedMotion ? undefined : { rotate: orbitRotate, x: curOrbitX, y: curOrbitY }}
                        className="pointer-events-none absolute -top-9 left-1/2 -translate-x-1/2 w-[290px] opacity-75"
                    >
                        <SparkleOrbit className="w-full" />
                    </motion.div>

                    <motion.h2
                        style={prefersReducedMotion ? undefined : { opacity: discoverHeadlineOpacity }}
                        className="relative z-10 font-editorial text-[2.75rem] font-semibold text-[#271811] leading-[0.98]"
                    >
                        <motion.span
                            style={prefersReducedMotion ? undefined : { x: discoverHeadlineL1X }}
                            className="block"
                        >
                            <motion.span
                                style={prefersReducedMotion ? undefined : { x: curHeadL1X, y: curHeadL1Y }}
                                whileHover={prefersReducedMotion ? undefined : { scale: 1.03 }}
                                className="inline-block cursor-pointer transition-colors duration-200 hover:text-[#9A4D2E]"
                                onClick={onOpenMenu}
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
                                onClick={onOpen3D}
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
                                onClick={onOpenMenu}
                                className="px-6 py-2 text-xs uppercase tracking-[0.14em]"
                            >
                                Preview Guest View
                            </EspressoPillButton>
                        </motion.div>
                    </motion.div>
                </div>

                <div
                    className="mt-5 grid grid-cols-2 gap-4 max-w-[1020px] mx-auto"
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
                                    onMouseEnter={() => onSetActiveCarouselIdx(idx)}
                                >
                                    <ShowcaseFloatingCard
                                        dish={dish}
                                        index={idx}
                                        active={activeCarouselIdx === idx}
                                        liked={!!likedDishes[dish.title]}
                                        onToggleLike={() => onToggleLike(dish.title)}
                                        onSelect={() => onSelectDish(idx, dish.modelIdx)}
                                        onOrder={onOpenMenu}
                                    />
                                </motion.div>
                            </motion.div>
                        );
                    })}
                </div>
            </div>
        </section>
    );
}

/**
 * Clean native-scrolling mobile/tablet Section 4 (#menu-preview) with zero scroll listeners.
 */
function MobileMenuPreviewSection({
    activeCarouselIdx,
    likedDishes,
    onToggleLike,
    onSelectDish,
    onOpenMenu,
}) {
    return (
        <section
            id="menu-preview"
            className="px-5 py-12 scroll-mt-16 border-b border-[#271811]/10 sunlit-backdrop overflow-x-hidden"
            data-testid="menu-preview-section"
        >
            <div className="max-w-xl mx-auto w-full">
                <div className="relative text-center pt-2">
                    <div className="pointer-events-none absolute -top-7 left-1/2 -translate-x-1/2 w-[230px] opacity-70">
                        <SparkleOrbit className="w-full" />
                    </div>

                    <h2 className="relative z-10 font-editorial text-3xl sm:text-4xl font-semibold text-[#271811] leading-[1.02]">
                        <span className="block">Put your signature</span>
                        <span className="block italic font-normal text-[#9A4D2E]">
                            plates on every table.
                        </span>
                    </h2>

                    <div className="mt-5">
                        <EspressoPillButton
                            onClick={onOpenMenu}
                            className="w-full sm:w-auto min-h-[48px] px-6 py-3 text-xs uppercase tracking-[0.14em] justify-center"
                        >
                            Preview Guest View
                        </EspressoPillButton>
                    </div>
                </div>

                <div className="mt-6 grid grid-cols-1 gap-4">
                    {CAROUSEL_DISHES.map((dish, idx) => (
                        <ShowcaseCardFrame
                            key={dish.title}
                            dish={dish}
                            active={activeCarouselIdx === idx}
                            liked={!!likedDishes[dish.title]}
                            mobileTouchFriendly
                            onToggleLike={() => onToggleLike(dish.title)}
                            onSelect={() => onSelectDish(idx, dish.modelIdx)}
                            onOrder={onOpenMenu}
                        />
                    ))}
                </div>
            </div>
        </section>
    );
}

function ShowcaseCardFrame({
    dish,
    active,
    liked,
    mobileTouchFriendly = false,
    onToggleLike,
    onSelect,
    onOrder,
}) {
    return (
        <div
            className={`p-1 rounded-[22px] border transition-colors duration-200 shadow-[0_18px_40px_-18px_rgba(39,24,17,0.16)] group ${active
                ? "bg-[#9A4D2E]/[0.08] border-[#9A4D2E]/50"
                : "bg-[#271811]/[0.03] border-[#271811]/10 hover:border-[#271811]/25"
                }`}
        >
            <div className="rounded-[17px] bg-[#FAF6F0]/95 p-3 border border-[#271811]/10">
                <div className="flex items-center justify-between mb-1.5">
                    <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#6A584C]">
                        {dish.tag}
                    </span>
                    <button
                        type="button"
                        onClick={onToggleLike}
                        aria-label={`Favorite ${dish.title}`}
                        className={`${mobileTouchFriendly ? "w-9 h-9" : "w-6 h-6"} rounded-full hover:bg-[#EAE0D0] grid place-items-center text-[#271811] transition-colors`}
                    >
                        <Heart size={mobileTouchFriendly ? 15 : 13} weight={liked ? "fill" : "regular"} className={liked ? "text-[#9A4D2E]" : ""} />
                    </button>
                </div>

                <div className={mobileTouchFriendly ? "flex flex-col gap-3" : "flex items-center gap-3 min-h-[82px]"}>
                    <button
                        type="button"
                        onClick={onSelect}
                        aria-label={`Preview ${dish.title} in 3D`}
                        className={`${mobileTouchFriendly ? "w-full aspect-[16/9]" : dish.ratioClass} rounded-xl overflow-hidden bg-[#EAE0D0] shrink-0 relative focus:outline-none focus:ring-2 focus:ring-[#9A4D2E]/40`}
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
                        <p className={`text-xs text-[#6A584C] mt-0.5 ${mobileTouchFriendly ? "line-clamp-2" : "line-clamp-1"}`}>
                            {dish.note}
                        </p>

                        <div className={`${mobileTouchFriendly ? "mt-3 grid grid-cols-2 gap-2.5" : "mt-2 flex items-center gap-2"}`}>
                            <button
                                type="button"
                                onClick={onSelect}
                                className={`${mobileTouchFriendly ? "min-h-[48px] text-xs" : "flex-1 py-1.5 px-2.5 text-[11px]"} btn-espresso font-semibold inline-flex items-center justify-center gap-1.5 group/btn`}
                            >
                                <Cube size={mobileTouchFriendly ? 14 : 12} weight="bold" className="text-[#D29876] group-hover/btn:rotate-12 transition-transform" />
                                <span>3D Preview</span>
                            </button>
                            <button
                                type="button"
                                onClick={onOrder}
                                className={`${mobileTouchFriendly ? "min-h-[48px] text-xs" : "flex-1 py-1.5 px-2.5 text-[11px]"} btn-outline-espresso font-semibold`}
                            >
                                Open Menu
                            </button>
                        </div>
                    </div>
                </div>
            </div>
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
                <ShowcaseCardFrame
                    dish={dish}
                    active={active}
                    liked={liked}
                    onToggleLike={onToggleLike}
                    onSelect={onSelect}
                    onOrder={onOrder}
                />
            </Tilt3DCard>
        </motion.div>
    );
}
