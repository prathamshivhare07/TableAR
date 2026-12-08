import {
    ChartLineUp,
    Cube,
    Lightning,
    QrCode,
    Receipt,
} from "@phosphor-icons/react";
import heroCeramicImg from "../assets/studio/hero-ceramic-plate.jpg";

export const HERO_MODELS = [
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

export const CAROUSEL_DISHES = [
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

export const HOW_IT_WORKS_STEPS = [
    {
        step: "01",
        title: "Scan the Table QR",
        sub: "Diners point their camera at your table standee. Your menu opens instantly in Safari or Chrome—zero downloads.",
        badge: "Works on iOS & Android",
        icon: QrCode,
    },
    {
        step: "02",
        title: "Preview in True-to-Scale 3D",
        sub: "They tap any dish to place a lifelike, real-size 3D model right on their table—checking portions before ordering.",
        badge: "1:1 Real-World Scale",
        icon: Cube,
    },
    {
        step: "03",
        title: "Order Straight to Kitchen",
        sub: "One tap sends the order live to your Kitchen Display (KDS)—faster decisions, bigger bills, zero confusion.",
        badge: "Live WebSocket Sync",
        icon: Receipt,
    },
];

export const HOW_IT_WORKS_REASSURANCE =
    "Live in your restaurant in under 48 hours. Start with our ₹1,399 Launch Month (30% off, then ₹1,999/mo)—cancel anytime.";

export const ORDER_TICKET_ITEMS = [
    { label: "1× Truffle Smash Burger", price: "₹490" },
    { label: "1× Yuzu Citrus Cooler", price: "₹220" },
    { label: "1× Rosemary Fries", price: "₹190" },
];

export const PAYOFF_ITEMS = [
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
];

export const PLATFORM_FEATURES = [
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

export const PRICING_PERKS_PRO = [
    "Interactive WebAR 3D QR menu (zero app downloads)",
    "Up to 25 custom true-to-scale 3D dishes included",
    "Live Kitchen Display System (KDS) with sound alerts",
    "Instant cloud dashboard for price & menu updates",
    "Printable per-table QR standees",
    "7-day sales & high-margin dish analytics",
    "Custom restaurant branding & dedicated link",
];

export const PRICING_PERKS_ENTERPRISE = [
    "Everything in Restaurant Pro",
    "Central multi-outlet admin dashboard",
    "Custom POS & inventory integrations",
    "Priority 3D dish modeling turnaround",
    "Staff role permissions & dedicated support",
];

export const CONTACT_DETAILS = {
    email: "prathamshivhare77@gmail.com",
    phoneDisplay: "+91 97136 13100",
    location: "Bhopal, Madhya Pradesh, India",
    note: "Live table demos available 7 days a week.",
};

export const MOBILE_STATIC_IMAGES = {
    heroBurger: "/flow-frames/mobile/clip1/frame_000.webp",
    explodedBurger: "/flow-frames/mobile/clip1/frame_097.webp",
    fullMeal: "/flow-frames/mobile/clip2/frame_097.webp",
};
