// Use an absolute root path so nested routes like /sound-lab/customize/:id
// and /collections/:seriesId never resolve images relative to the route path.
const BASE =
    typeof window !== "undefined" &&
    window.location.pathname.startsWith("/EarCandy3D")
        ? "/EarCandy3D/"
        : "/";

export const HERO_IMAGES = {
    minimal: `${BASE}products/bright_hero_minimal.jpg`,
    funky: `${BASE}products/bright_hero_funky.jpg`,
};

export const PRODUCTS = [
    {
        id: "audiomaster-alpha",
        name: "Audiomaster Alpha",
        image: `${BASE}products/bright_audiomaster_alpha.jpg`,
        description:
            "High-quality sound with a sleek design perfect for audiophiles.",
        price: 129.99,
        category: "headphones",
        categoryLabel: "Headphones",
        series: "XMZ",
        finish: "Studio Cream",
        rating: 4.5,
        anc: "Hybrid Adaptive ANC",
        connectivity: ["Bluetooth / LDAC", "USB-C Lossless"],
        inStock: true,
        newest: 4,
        specs: [
            ["Driver", "40mm Beryllium Dynamic"],
            ["Impedance", "32 Ω @ 1 kHz"],
            ["Sensitivity", "104 dB SPL/mW"],
            ["Freq. Response", "10 Hz – 40 kHz"],
            ["ANC", "Hybrid 4-Mic (-36 dB)"],
            ["Codecs / Battery", "LDAC, AAC · 40h"],
        ],
    },
    {
        id: "bassbeast-x",
        name: "BassBeast X",
        image: `${BASE}products/bright_bassbeast_x.jpg`,
        description:
            "Deep bass and crystal clarity for an immersive experience.",
        price: 159.99,
        category: "headphones",
        categoryLabel: "Headphones",
        series: "Audiphilic",
        finish: "Coral Pop",
        rating: 4.8,
        anc: "Hybrid Adaptive ANC",
        connectivity: ["Bluetooth / LDAC", "USB-C Lossless"],
        inStock: true,
        newest: 7,
        specs: [
            ["Driver", "50mm Planar Magnetic"],
            ["Impedance", "28 Ω"],
            ["Max Power / SPL", "1,000 mW · 112 dB"],
            ["Freq. Response", "6 Hz – 44 kHz"],
            ["ANC", "6-Mic Adaptive Hybrid (-44 dB)"],
            ["Microphones", "6x MEMS Beamforming"],
        ],
    },
    {
        id: "crystalsound-pro",
        name: "CrystalSound Pro",
        image: `${BASE}products/bright_crystalsound_pro.jpg`,
        description: "True wireless experience with premium sound quality.",
        price: 199.99,
        category: "speakers",
        categoryLabel: "Speakers",
        series: "XMZ",
        finish: "Mint Jack",
        rating: 4.2,
        anc: "Passive / Acoustic",
        connectivity: ["Bluetooth / LDAC"],
        inStock: true,
        newest: 2,
        specs: [
            ["Drivers", '4" Kevlar + 1" Silk Dome'],
            ["Output Power", "80W RMS Class-D"],
            ["Max SPL", "101 dB @ 1m"],
            ["Freq. Response", "48 Hz – 24 kHz (±3 dB)"],
            ["Wireless", "AirPlay 2 · BT 5.3 LDAC"],
            ["Enclosure", "Acoustic-Damped Sealed"],
        ],
    },
    {
        id: "echobuds-2",
        name: "EchoBuds 2",
        image: `${BASE}products/bright_echobuds_2.jpg`,
        description: "Alexa built-in, all-day battery life for convenience.",
        price: 89.99,
        category: "accessories",
        categoryLabel: "Accessories",
        series: "Oompa Loompa",
        finish: "Sunlit Cream",
        rating: 3.9,
        anc: "Feedforward ANC",
        connectivity: ["Bluetooth / LDAC"],
        inStock: true,
        newest: 1,
        specs: [
            ["Driver", "10mm Graphene Dynamic"],
            ["Impedance", "16 Ω"],
            ["ANC", "Dual-Mic Feedforward (-32 dB)"],
            ["Microphones", "4x Voice-Isolated Mics"],
            ["Battery", "8h Buds + 24h Case"],
            ["Rating", "IPX5 Sweat-Resistant"],
        ],
    },
    {
        id: "soundwave-elite",
        name: "SoundWave Elite",
        image: `${BASE}products/bright_soundwave_elite.jpg`,
        description: "Premium soundbar with surround sound technology.",
        price: 299.99,
        category: "soundbars",
        categoryLabel: "Soundbars",
        series: "Audiphilic",
        finish: "Warm Linen",
        rating: 4.6,
        anc: "Passive / Acoustic",
        connectivity: ["HDMI eARC"],
        inStock: true,
        newest: 5,
        specs: [
            ["Channels", "7.1.4 Dolby Atmos / DTS:X"],
            ["Total Power", "480W RMS (720W Peak)"],
            ["Drivers", "11-Driver Array + Dual Sub"],
            ["Max SPL", "105 dB SPL"],
            ["Calibration", "4-Mic RoomSense Array"],
            ["I/O", "HDMI eARC · Optical · Wi-Fi"],
        ],
    },
    {
        id: "luxury-audio-master",
        name: "Luxury Audio Master",
        image: `${BASE}products/bright_luxury_audio_master.jpg`,
        description:
            "High-end luxury audio system for the discerning listener.",
        price: 799.99,
        category: "luxury",
        categoryLabel: "Luxury",
        series: "XMZ",
        finish: "Butter Gold",
        rating: 4.9,
        anc: "Passive / Acoustic",
        connectivity: ["Wired Balanced"],
        inStock: true,
        newest: 8,
        specs: [
            ["Topology", "Discrete Class-A/AB Dual Mono"],
            ["Output Power", "2 × 250W @ 8 Ω"],
            ["DAC / THD+N", "32-bit/768 kHz · 0.0003%"],
            ["Dynamic Range", "126 dB (A-Weighted)"],
            ["Inputs", "Balanced XLR · Phono MM/MC"],
            ["Chassis", "CNC 6061 Billet Aluminum"],
        ],
    },
    {
        id: "studio-monitor-pro",
        name: "Studio Monitor Pro",
        image: `${BASE}products/bright_studio_monitor_pro.jpg`,
        description:
            "Professional studio monitors for accurate sound reproduction.",
        price: 449.99,
        category: "speakers",
        categoryLabel: "Speakers",
        series: "Audiphilic",
        finish: "Cream Birch",
        rating: 4.7,
        anc: "Passive / Acoustic",
        connectivity: ["Wired Balanced"],
        inStock: true,
        newest: 6,
        specs: [
            ["Drivers", '5.25" Aramid + 1" AMT Ribbon'],
            ["Amplification", "140W Bi-Amp (90W / 50W)"],
            ["Max SPL", "110 dB Peak (Pair @ 1m)"],
            ["Freq. Response", "40 Hz – 35 kHz (±1.5 dB)"],
            ["Crossover", "2.4 kHz Linkwitz-Riley"],
            ["Inputs", 'Balanced XLR · 1/4" TRS'],
        ],
    },
    {
        id: "wireless-freedom",
        name: "Wireless Freedom",
        image: `${BASE}products/bright_wireless_freedom.jpg`,
        description: "Complete wireless freedom with exceptional battery life.",
        price: 179.99,
        category: "headphones",
        categoryLabel: "Headphones",
        series: "Oompa Loompa",
        finish: "Coral Mist",
        rating: 4.3,
        anc: "Hybrid Adaptive ANC",
        connectivity: ["USB-C Lossless", "Bluetooth / LDAC"],
        inStock: true,
        newest: 3,
        specs: [
            ["Driver", "45mm Bio-Cellulose Dynamic"],
            ["Impedance", "38 Ω (Passive Wired)"],
            ["Sensitivity", "102 dB SPL/mW"],
            ["ANC", "5-Mic Hybrid Adaptive (-40 dB)"],
            ["Battery", "60h Off · 45h ANC On"],
            ["Codecs", "aptX Lossless · BT 5.4"],
        ],
    },
];

// Closest clean round hundred slightly above the most expensive in-stock item
const maxInStockPrice = Math.max(
    ...PRODUCTS.filter((p) => p.inStock).map((p) => p.price),
    0
);
export const MAX_BUDGET = Math.ceil((maxInStockPrice + 1) / 100) * 100;

export const CATEGORIES = [
    { value: "headphones", label: "Headphones" },
    { value: "speakers", label: "Speakers" },
    { value: "soundbars", label: "Soundbars" },
    { value: "luxury", label: "Luxury" },
    { value: "accessories", label: "Accessories" },
];

export const SERIES_OPTIONS = ["XMZ", "Audiphilic", "Oompa Loompa"];

export const ANC_OPTIONS = [
    { value: "Hybrid Adaptive ANC", label: "Hybrid Adaptive ANC", fullWidth: true },
    { value: "Feedforward ANC", label: "Feedforward", fullWidth: false },
    { value: "Passive / Acoustic", label: "Passive", fullWidth: false },
];

export const CONNECTIVITY_OPTIONS = [
    "Bluetooth / LDAC",
    "Wired Balanced",
    "HDMI eARC",
    "USB-C Lossless",
];

export const RATING_OPTIONS = [0, 2, 3, 4];
