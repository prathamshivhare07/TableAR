export const WHATSAPP_NUMBER = "919713613100";

export function getWhatsAppUrl(message) {
    return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

export const WHATSAPP_QUICK_QUERIES = [
    {
        label: "Book a 2-min live 3D demo",
        message: "Hi Table.AR, please send me the live 3D menu demo and video for my restaurant.",
    },
    {
        label: "Claim ₹1,399 Launch Month (30% off)",
        message: "Hi Table.AR, I want to start with the ₹1,399 Launch Month plan for my restaurant.",
    },
    {
        label: "How do you turn our dishes into 3D?",
        message: "Hi Table.AR, how does the 3D dish setup work and how long does it take to go live?",
    },
    {
        label: "Chat directly on WhatsApp",
        message: "Hi Table.AR, I have a quick question about 3D menus for my restaurant.",
    },
];

export const WHATSAPP_CTA_MESSAGES = {
    bookLiveDemo:
        "Hi Table.AR, I'd like to see the 20-sec demo video and book a live 3D menu demo for my restaurant.",
    pricingMonthly:
        "Hi Table.AR, I want to claim the ₹1,399 Launch Month offer (30% off) for my restaurant.",
    pricingYearly:
        "Hi Table.AR, I'm interested in the Yearly plan (₹18,708/yr — 22% off) for my restaurant.",
    enterprise:
        "Hi Table.AR, I run multiple outlets and want to discuss an Enterprise 3D menu plan.",
    directChat:
        "Hi Table.AR, I have a quick question about 3D menus for my restaurant.",
};
