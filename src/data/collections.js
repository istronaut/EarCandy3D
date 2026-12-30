import { HERO_IMAGES, PRODUCTS } from "./products";

const productById = (id) => PRODUCTS.find((p) => p.id === id);

export const COLLECTIONS = [
    {
        id: "minimal",
        featured: true,
        title: "MINIMAL SERIES",
        shortDesc:
            "Sunlit architectural poise and uncolored reference clarity. Brushed aluminum yokes, quiet cream finishes, and zero acoustic fatigue for all-day studio focus.",
        story: "The Minimal Series strips audio hardware back to honest acoustics and calm industrial craft. Every curve is bead-blasted aluminum and warm sunlit cream—engineered to disappear on your desk while revealing the full micro-detail of every recording without listener fatigue.",
        philosophy: [
            {
                heading: "Uncolored Reference Tuning",
                body: "Flat, natural frequency response calibrated for studio monitoring and marathon listening.",
            },
            {
                heading: "Quiet Tactile Craft",
                body: "Recessed anodized controls, soft contact surfaces, and whisper-light clamping geometry.",
            },
        ],
        heroImage: HERO_IMAGES.minimal,
        modelsText: "Audiomaster Alpha · Studio Monitor Pro",
        ctaVariant: "primary",
        productIds: ["audiomaster-alpha", "studio-monitor-pro"],
        collageImages: [
            { src: HERO_IMAGES.minimal, alt: "Minimal Series Hero" },
            {
                src: productById("audiomaster-alpha")?.image || "",
                alt: "Audiomaster Alpha",
            },
            {
                src: productById("studio-monitor-pro")?.image || "",
                alt: "Studio Monitor Pro",
            },
        ],
    },
    {
        id: "funky",
        featured: true,
        title: "FUNKY SERIES",
        shortDesc:
            "Joyful color-pop shells, punchy sub-bass warmth, and bright braided AUX cords made to turn every commute and listening session into a live set.",
        story: "Built for pure rhythmic energy, the Funky Series pairs bold coral-vermilion and mint hardware accents with deep, physical low-end response. From hand-braided tangle-free patch cords to punchy planar drivers, every piece is tuned to make you move.",
        philosophy: [
            {
                heading: "Physical Sub-Bass Bloom",
                body: "Extended low-end impact that stays tight, musical, and never muddies vocals.",
            },
            {
                heading: "Expressive Color & Texture",
                body: "Cheerful sunlit palettes, knurled dials, and braided textile cables that celebrate analog joy.",
            },
        ],
        heroImage: HERO_IMAGES.funky,
        modelsText: "BassBeast X · EchoBuds 2",
        ctaVariant: "coral",
        productIds: ["bassbeast-x", "echobuds-2"],
        collageImages: [
            { src: HERO_IMAGES.funky, alt: "Funky Series Hero" },
            {
                src: productById("bassbeast-x")?.image || "",
                alt: "BassBeast X",
            },
            {
                src: productById("echobuds-2")?.image || "",
                alt: "EchoBuds 2",
            },
        ],
    },
    {
        id: "xmz",
        featured: false,
        title: "XMZ REFERENCE",
        shortDesc:
            "Time-aligned desktop and soundbar acoustics engineered for pinpoint stereo imaging and living-room presence.",
        story: "XMZ is our flagship reference line for spaces where sound fills the room. Combining acoustic-damped sealed enclosures, multi-driver spatial arrays, and effortless wireless connectivity, XMZ brings concert-hall scale into warm everyday interiors.",
        philosophy: [
            {
                heading: "Room-Filling Stereo Staging",
                body: "Time-aligned multi-driver arrays engineered for wide sweet spots and effortless clarity.",
            },
            {
                heading: "Zero-Friction Connectivity",
                body: "Lossless AirPlay 2, HDMI eARC, and LDAC wireless built seamlessly into warm analog cabinets.",
            },
        ],
        heroImage: productById("crystalsound-pro")?.image || "",
        modelsText: "CrystalSound · SoundWave",
        ctaVariant: "surface",
        productIds: ["crystalsound-pro", "soundwave-elite"],
        collageImages: [
            {
                src: productById("crystalsound-pro")?.image || "",
                alt: "CrystalSound Pro",
            },
            {
                src: productById("soundwave-elite")?.image || "",
                alt: "SoundWave Elite",
            },
        ],
    },
    {
        id: "audiphilic",
        featured: false,
        title: "AUDIPHILIC STUDIO",
        shortDesc:
            "Matched planar-magnetic transducers, solid brass hardware, and hand-calibrated open-back listening rigs.",
        story: "Created for critical ears and mastering desks, Audiphilic Studio represents our highest-tolerance acoustic engineering. Every unit is hand-matched to within ±0.5 dB left-to-right balance and housed in CNC-milled billet aluminum with discrete amplification.",
        philosophy: [
            {
                heading: "Discrete Reference Engineering",
                body: "Class-A/AB topologies, ribbon tweeters, and balanced XLR signal paths with vanishingly low distortion.",
            },
            {
                heading: "Individually Certified",
                body: "Every Audiphilic piece is swept in our anechoic chamber and paired with its own acoustic curve.",
            },
        ],
        heroImage: productById("luxury-audio-master")?.image || "",
        modelsText: "Luxury Master · Monitor Pro",
        ctaVariant: "surface",
        productIds: ["luxury-audio-master", "studio-monitor-pro"],
        collageImages: [
            {
                src: productById("luxury-audio-master")?.image || "",
                alt: "Luxury Audio Master",
            },
            {
                src: productById("studio-monitor-pro")?.image || "",
                alt: "Studio Monitor Pro",
            },
        ],
    },
    {
        id: "oompa",
        featured: false,
        title: "OOMPA LOOMPA PORTABLE",
        shortDesc:
            "Pocket-sized wireless acoustics and tangle-free braided travel kits built for joyful sound anywhere.",
        story: "Great sound shouldn't stay bolted to a desk. Oompa Loompa Portable packs our playful acoustic DNA into featherweight wireless headphones and pocket-ready earbuds with multi-day battery life, adaptive ANC, and sweat-resistant durability.",
        philosophy: [
            {
                heading: "All-Day Endurance",
                body: "Up to 60 hours of wireless listening and rapid USB-C top-ups built for flights and commutes.",
            },
            {
                heading: "Pocket-Ready Acoustics",
                body: "Bio-cellulose and graphene drivers tuned to stay lively even in noisy city streets.",
            },
        ],
        heroImage: productById("wireless-freedom")?.image || "",
        modelsText: "Wireless Freedom · EchoBuds 2",
        ctaVariant: "surface",
        productIds: ["wireless-freedom", "echobuds-2"],
        collageImages: [
            {
                src: productById("wireless-freedom")?.image || "",
                alt: "Wireless Freedom",
            },
            {
                src: productById("echobuds-2")?.image || "",
                alt: "EchoBuds 2",
            },
        ],
    },
];

export const CUSTOMISABLE_IDS = new Set([
    "bassbeast-x",
    "audiomaster-alpha",
    "crystalsound-pro",
    "luxury-audio-master",
]);
