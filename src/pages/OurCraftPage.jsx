import { useEffect } from "react";
import { Link } from "react-router-dom";
import "./OurCraftPage.css";

const CRAFT_PARTS = [
    {
        id: "cnc-aluminum",
        code: "PART-01 // CHASSIS",
        accent: "coral",
        title: "CNC-Milled Aluminum Yokes & Knobs",
        summary:
            "Every structural yoke, hinge pin, and knurled potentiometer is carved from solid 5-axis billet 6061 aluminum, then bead-blasted and anodized in our signature sunlit cream finish for cool-to-the-touch permanence.",
        specs: ["5-Axis Billet 6061", "Diamond-Knurled Dials", "Bead-Blasted Anodize"],
    },
    {
        id: "beryllium-planar",
        code: "PART-02 // TRANSDUCER",
        accent: "mint",
        title: "Custom Beryllium & Planar Drivers",
        summary:
            "We engineer ultra-low distortion diaphragms that react instantaneously to transients. Each left and right transducer is hand-binned and acoustically matched to within ±0.5 dB before it ever enters an earcup.",
        specs: ["±0.5 dB L/R Match", "Ultra-Low THD", "Beryllium & Planar"],
    },
    {
        id: "braided-aux",
        code: "PART-03 // INTERCONNECT",
        accent: "gold",
        title: "Hand-Braided Tangle-Free AUX Cables",
        summary:
            "High-purity oxygen-free copper cores are wrapped in a custom coral-and-mint textile weave that drapes cleanly across a studio desk, terminated with heavy-duty 24k gold-plated TRS plugs.",
        specs: ["OFC Copper Core", "Coral / Mint Weave", "24k Gold TRS Plugs"],
    },
];

const WORKSHOPS = [
    {
        station: "STN-01",
        iata: "OSA",
        city: "Osaka, Japan",
        coords: "34.6937° N · 135.5023° E",
        role: "Acoustic Driver Fabrication & Voice-Coil Winding",
        detail:
            "Cleanroom micro-winding of ultra-light copper-clad aluminum voice coils and tensioning of beryllium and planar magnetic diaphragms.",
        accent: "coral",
    },
    {
        station: "STN-02",
        iata: "PDX",
        city: "Portland, Oregon",
        coords: "45.5152° N · 122.6784° W",
        role: "CNC Aluminum Chassis, Rotary Knobs & Industrial Design",
        detail:
            "Precision 5-axis milling, knurl-cutting, tactile detent tuning, and sunlit powder-and-anodize color matching in our Pacific Northwest studio.",
        accent: "mint",
    },
    {
        station: "STN-03",
        iata: "CPH",
        city: "Copenhagen, Denmark",
        coords: "55.6761° N · 12.5683° E",
        role: "Final Hand-Assembly, Acoustic Calibration & QC",
        detail:
            "Serial-numbered hand assembly, individual frequency-sweep certification, braided cable pairing, and final listening-room sign-off.",
        accent: "gold",
    },
];

const LAB_TESTS = [
    {
        id: "anechoic",
        code: "LAB-01 // ACOUSTICS",
        metric: "10 Hz – 44 kHz",
        metricLabel: "VERIFIED SWEEP",
        title: "Anechoic Chamber Sweeps",
        detail:
            "Every serial-numbered unit undergoes a full 10 Hz – 44 kHz sine sweep inside our reflection-free chamber, logging phase coherence and ±0.5 dB channel balance onto its birth certificate.",
        accent: "mint",
    },
    {
        id: "endurance",
        code: "LAB-02 // MECHANICS",
        metric: "50,000 CYCLES",
        metricLabel: "TORQUE & JACK RIG",
        title: "50,000-Cycle Hardware Endurance",
        detail:
            "Pneumatic stress rigs twist every rotary potentiometer through 50,000 weighted rotations and cycle 1/4\" TRS jacks tens of thousands of times to guarantee zero crackle and buttery resistance.",
        accent: "coral",
    },
    {
        id: "listening",
        code: "LAB-03 // PSYCHOACOUSTICS",
        metric: "3-SOURCE BLIND",
        metricLabel: "GOLDEN-EAR GRADE",
        title: "Golden-Ear Listening Rooms",
        detail:
            "Before boxing, studio engineers blind-grade production batches across direct-cut vinyl, 24-bit studio masters, and spatial tracks to verify warmth, soundstage depth, and fatigue-free treble.",
        accent: "gold",
    },
];

function PartIllustration({ id }) {
    if (id === "cnc-aluminum") {
        return (
            <svg
                viewBox="0 0 220 112"
                className="craft-part-svg"
                aria-hidden="true"
            >
                {/* Base deck groove */}
                <rect
                    x="14"
                    y="16"
                    width="192"
                    height="80"
                    rx="14"
                    fill="#F3EDE6"
                    stroke="#1D1B17"
                    strokeWidth="2"
                />
                {/* Tick arc around rotary knob */}
                <path
                    d="M 74 80 A 38 38 0 1 1 146 80"
                    fill="none"
                    stroke="#8A6C66"
                    strokeWidth="2"
                    strokeDasharray="3 6"
                    strokeLinecap="round"
                />
                {/* Outer knurled aluminum ring */}
                <circle
                    cx="110"
                    cy="56"
                    r="28"
                    fill="#FFFFFF"
                    stroke="#1D1B17"
                    strokeWidth="2.2"
                />
                <circle
                    cx="110"
                    cy="56"
                    r="23"
                    fill="#FEF8F1"
                    stroke="#1D1B17"
                    strokeWidth="1.5"
                    strokeDasharray="2.5 3"
                />
                {/* Inner coral cap & indicator notch */}
                <circle
                    cx="110"
                    cy="56"
                    r="14"
                    fill="#FF5A36"
                    stroke="#1D1B17"
                    strokeWidth="2"
                />
                <line
                    x1="110"
                    y1="56"
                    x2="120"
                    y2="46"
                    stroke="#FFFFFF"
                    strokeWidth="3"
                    strokeLinecap="round"
                />
                {/* Side caliper dimension marks */}
                <line x1="34" y1="36" x2="34" y2="76" stroke="#1D1B17" strokeWidth="1.5" />
                <line x1="29" y1="36" x2="39" y2="36" stroke="#1D1B17" strokeWidth="1.5" />
                <line x1="29" y1="76" x2="39" y2="76" stroke="#1D1B17" strokeWidth="1.5" />
                <text
                    x="176"
                    y="60"
                    textAnchor="middle"
                    fontFamily="Source Code Pro, monospace"
                    fontSize="10"
                    fontWeight="700"
                    fill="#1D1B17"
                >
                    6061
                </text>
            </svg>
        );
    }

    if (id === "beryllium-planar") {
        return (
            <svg
                viewBox="0 0 220 112"
                className="craft-part-svg"
                aria-hidden="true"
            >
                <rect
                    x="14"
                    y="16"
                    width="192"
                    height="80"
                    rx="14"
                    fill="#F3EDE6"
                    stroke="#1D1B17"
                    strokeWidth="2"
                />
                {/* Acoustic driver basket & concentric waves */}
                <circle
                    cx="110"
                    cy="56"
                    r="32"
                    fill="#FFFFFF"
                    stroke="#1D1B17"
                    strokeWidth="2"
                />
                <circle
                    cx="110"
                    cy="56"
                    r="23"
                    fill="#78FAC3"
                    fillOpacity="0.45"
                    stroke="#006C4C"
                    strokeWidth="1.75"
                />
                <circle
                    cx="110"
                    cy="56"
                    r="13"
                    fill="#00A576"
                    stroke="#1D1B17"
                    strokeWidth="2"
                />
                <circle cx="110" cy="56" r="4" fill="#FEF8F1" />
                {/* Left/right acoustic wave arcs */}
                <path
                    d="M 56 38 Q 44 56 56 74"
                    fill="none"
                    stroke="#006C4C"
                    strokeWidth="2"
                    strokeLinecap="round"
                />
                <path
                    d="M 45 44 Q 37 56 45 68"
                    fill="none"
                    stroke="#00A576"
                    strokeWidth="2"
                    strokeLinecap="round"
                />
                <path
                    d="M 164 38 Q 176 56 164 74"
                    fill="none"
                    stroke="#006C4C"
                    strokeWidth="2"
                    strokeLinecap="round"
                />
                <path
                    d="M 175 44 Q 183 56 175 68"
                    fill="none"
                    stroke="#00A576"
                    strokeWidth="2"
                    strokeLinecap="round"
                />
            </svg>
        );
    }

    return (
        <svg
            viewBox="0 0 220 112"
            className="craft-part-svg"
            aria-hidden="true"
        >
            <rect
                x="14"
                y="16"
                width="192"
                height="80"
                rx="14"
                fill="#F3EDE6"
                stroke="#1D1B17"
                strokeWidth="2"
            />
            {/* Braided cable weave */}
            <path
                d="M 28 62 C 52 40, 76 80, 100 58 C 110 49, 118 54, 126 56"
                fill="none"
                stroke="#FF5A36"
                strokeWidth="7"
                strokeLinecap="round"
            />
            <path
                d="M 28 62 C 52 40, 76 80, 100 58 C 110 49, 118 54, 126 56"
                fill="none"
                stroke="#00A576"
                strokeWidth="7"
                strokeDasharray="6 8"
                strokeLinecap="round"
            />
            <path
                d="M 28 62 C 52 40, 76 80, 100 58 C 110 49, 118 54, 126 56"
                fill="none"
                stroke="#1D1B17"
                strokeWidth="1.5"
                strokeDasharray="1 13"
                strokeLinecap="round"
            />
            {/* TRS plug barrel */}
            <rect
                x="124"
                y="46"
                width="28"
                height="20"
                rx="4"
                fill="#FFFFFF"
                stroke="#1D1B17"
                strokeWidth="2"
            />
            {/* 24k Gold TRS shaft + black insulator rings */}
            <rect
                x="152"
                y="51"
                width="34"
                height="10"
                rx="2"
                fill="#EE9800"
                stroke="#1D1B17"
                strokeWidth="2"
            />
            <line x1="164" y1="51" x2="164" y2="61" stroke="#1D1B17" strokeWidth="2.5" />
            <line x1="173" y1="51" x2="173" y2="61" stroke="#1D1B17" strokeWidth="2.5" />
            <polygon
                points="186,51 194,56 186,61"
                fill="#EE9800"
                stroke="#1D1B17"
                strokeWidth="2"
                strokeLinejoin="round"
            />
        </svg>
    );
}

function LabMeterSvg({ id }) {
    if (id === "anechoic") {
        return (
            <svg
                viewBox="0 0 240 88"
                className="craft-lab-svg"
                aria-hidden="true"
            >
                <rect
                    x="2"
                    y="2"
                    width="236"
                    height="84"
                    rx="12"
                    fill="#FEF8F1"
                    stroke="#1D1B17"
                    strokeWidth="2"
                />
                {/* Frequency grid lines */}
                <line x1="20" y1="22" x2="220" y2="22" stroke="#E3BEB6" strokeWidth="1" />
                <line x1="20" y1="44" x2="220" y2="44" stroke="#E3BEB6" strokeWidth="1" strokeDasharray="3 3" />
                <line x1="20" y1="66" x2="220" y2="66" stroke="#E3BEB6" strokeWidth="1" />
                <line x1="68" y1="14" x2="68" y2="74" stroke="#E3BEB6" strokeWidth="1" />
                <line x1="120" y1="14" x2="120" y2="74" stroke="#E3BEB6" strokeWidth="1" />
                <line x1="172" y1="14" x2="172" y2="74" stroke="#E3BEB6" strokeWidth="1" />
                {/* ±0.5 dB target corridor */}
                <rect x="20" y="36" width="200" height="16" fill="#78FAC3" fillOpacity="0.35" />
                {/* Measured frequency response curve */}
                <path
                    d="M 20 48 C 46 43, 66 40, 96 43 C 128 46, 152 39, 184 42 C 202 44, 212 45, 220 47"
                    fill="none"
                    stroke="#006C4C"
                    strokeWidth="3"
                    strokeLinecap="round"
                />
                <circle cx="96" cy="43" r="3.5" fill="#FF5A36" stroke="#1D1B17" strokeWidth="1.5" />
                <circle cx="184" cy="42" r="3.5" fill="#FF5A36" stroke="#1D1B17" strokeWidth="1.5" />
                <text x="24" y="79" fontFamily="Source Code Pro, monospace" fontSize="8.5" fontWeight="700" fill="#5B403A">
                    10Hz
                </text>
                <text x="110" y="79" fontFamily="Source Code Pro, monospace" fontSize="8.5" fontWeight="700" fill="#5B403A">
                    1kHz
                </text>
                <text x="194" y="79" fontFamily="Source Code Pro, monospace" fontSize="8.5" fontWeight="700" fill="#5B403A">
                    44kHz
                </text>
            </svg>
        );
    }

    if (id === "endurance") {
        return (
            <svg
                viewBox="0 0 240 88"
                className="craft-lab-svg"
                aria-hidden="true"
            >
                <rect
                    x="2"
                    y="2"
                    width="236"
                    height="84"
                    rx="12"
                    fill="#FEF8F1"
                    stroke="#1D1B17"
                    strokeWidth="2"
                />
                {/* Mechanical odometer cells for 50,000 */}
                {["5", "0", "0", "0", "0"].map((digit, idx) => (
                    <g key={idx} transform={`translate(${18 + idx * 32}, 20)`}>
                        <rect
                            x="0"
                            y="0"
                            width="26"
                            height="34"
                            rx="5"
                            fill="#FFFFFF"
                            stroke="#1D1B17"
                            strokeWidth="2"
                        />
                        <line x1="0" y1="17" x2="26" y2="17" stroke="#DFD9D2" strokeWidth="1" />
                        <text
                            x="13"
                            y="23"
                            textAnchor="middle"
                            fontFamily="Source Code Pro, monospace"
                            fontSize="16"
                            fontWeight="700"
                            fill={idx === 0 ? "#B52603" : "#1D1B17"}
                        >
                            {digit}
                        </text>
                    </g>
                ))}
                {/* Status lamp + pass bar */}
                <circle cx="204" cy="37" r="10" fill="#FF5A36" stroke="#1D1B17" strokeWidth="2" />
                <circle cx="204" cy="37" r="4" fill="#FFDAD2" />
                <rect x="18" y="64" width="204" height="10" rx="5" fill="#EDE7E0" stroke="#1D1B17" strokeWidth="1.5" />
                <rect x="20" y="66" width="184" height="6" rx="3" fill="#FF5A36" />
            </svg>
        );
    }

    return (
        <svg
            viewBox="0 0 240 88"
            className="craft-lab-svg"
            aria-hidden="true"
        >
            <rect
                x="2"
                y="2"
                width="236"
                height="84"
                rx="12"
                fill="#FFDDB8"
                stroke="#1D1B17"
                strokeWidth="2"
            />
            {/* Analog VU Meter window */}
            <rect
                x="14"
                y="12"
                width="212"
                height="64"
                rx="8"
                fill="#FEF8F1"
                stroke="#1D1B17"
                strokeWidth="1.8"
            />
            {/* VU scale arc */}
            <path
                d="M 46 62 A 84 84 0 0 1 162 34"
                fill="none"
                stroke="#1D1B17"
                strokeWidth="2.5"
                strokeLinecap="round"
            />
            <path
                d="M 164 34 A 84 84 0 0 1 196 62"
                fill="none"
                stroke="#B52603"
                strokeWidth="3.5"
                strokeLinecap="round"
            />
            {/* Scale tick labels */}
            <text x="42" y="34" fontFamily="Source Code Pro, monospace" fontSize="9" fontWeight="700" fill="#5B403A">
                -20
            </text>
            <text x="112" y="25" fontFamily="Source Code Pro, monospace" fontSize="9" fontWeight="700" fill="#1D1B17">
                0 dB
            </text>
            <text x="176" y="34" fontFamily="Source Code Pro, monospace" fontSize="9" fontWeight="700" fill="#B52603">
                +3
            </text>
            {/* VU needle */}
            <line
                x1="120"
                y1="74"
                x2="152"
                y2="30"
                stroke="#FF5A36"
                strokeWidth="2.5"
                strokeLinecap="round"
            />
            <circle cx="120" cy="74" r="6" fill="#1D1B17" />
            <text x="120" y="59" textAnchor="middle" fontFamily="Source Code Pro, monospace" fontSize="9" fontWeight="700" fill="#855300">
                VU · PASS
            </text>
        </svg>
    );
}

export default function OurCraftPage() {
    useEffect(() => {
        window.scrollTo(0, 0);
    }, []);

    return (
        <main className="craft-page">
            {/* Soft sunlit ambient accents */}
            <div className="craft-ambient-bg" aria-hidden="true">
                <div className="craft-orb craft-orb--coral" />
                <div className="craft-orb craft-orb--mint" />
                <div className="craft-orb craft-orb--gold" />
            </div>

            <div className="craft-container">
                {/* ── 1. Our Story Hero ── */}
                <section
                    className="craft-hero"
                    aria-labelledby="craft-hero-title"
                >
                    <div className="craft-hero-copy">
                        <h1 id="craft-hero-title" className="craft-hero-title">
                            BUILT TO BE TOUCHED, TUNED TO SMILE.
                        </h1>

                        <p className="craft-hero-lead">
                            Most modern audio gear hides behind anonymous black
                            plastic and guesswork touch panels. EarCandy started
                            with a warmer conviction: serious studio acoustics
                            belong inside joyful, tactile hardware you actually
                            want to reach out and dial in.
                        </p>

                        <p className="craft-hero-body">
                            We pair precision-matched beryllium and planar
                            drivers with real studio materials—knurled 6061
                            aluminum knobs, hand-braided coral and mint cables,
                            and satisfying 1/4&quot; TRS hardware—so every click,
                            plug, and chorus feels unmistakably alive.
                        </p>
                    </div>

                    <aside
                        className="craft-hero-plaque"
                        aria-label="EarCandy Workshop Spec Plaque"
                    >
                        <div className="craft-plaque-top">
                            <span className="craft-plaque-tag">
                                STUDIO BENCH SPEC // EC-01
                            </span>
                            <span className="hex-socket craft-hex-pin" aria-hidden="true" />
                        </div>

                        <div className="craft-plaque-dial" aria-hidden="true">
                            <div className="craft-dial-well">
                                <div className="craft-dial-cap">
                                    <span className="craft-dial-notch" />
                                </div>
                            </div>
                            <div className="craft-dial-readout">
                                <span className="craft-dial-kicker">
                                    TACTILE DETENT
                                </span>
                                <span className="craft-dial-value">
                                    32-STEP ALPS
                                </span>
                            </div>
                        </div>

                        <dl className="craft-plaque-stats">
                            <div className="craft-stat-cell">
                                <dt>DRIVER MATCH</dt>
                                <dd className="is-mint">±0.5 dB</dd>
                            </div>
                            <div className="craft-stat-cell">
                                <dt>CHASSIS ALLOY</dt>
                                <dd>6061 CNC</dd>
                            </div>
                            <div className="craft-stat-cell">
                                <dt>ENDURANCE</dt>
                                <dd className="is-coral">50K CYCLES</dd>
                            </div>
                            <div className="craft-stat-cell">
                                <dt>WORKSHOPS</dt>
                                <dd className="is-gold">OSA · PDX · CPH</dd>
                            </div>
                        </dl>
                    </aside>
                </section>

                {/* ── 2. How Parts Are Built ── */}
                <section
                    className="craft-section"
                    aria-labelledby="craft-parts-heading"
                >
                    <header className="craft-section-header">
                        <span className="craft-section-index">
                            01 // MATERIALITY &amp; FABRICATION
                        </span>
                        <h2 id="craft-parts-heading">HOW PARTS ARE BUILT</h2>
                        <p>
                            Honest metals, hand-matched transducers, and
                            textile-woven copper—engineered for decades of
                            everyday listening.
                        </p>
                    </header>

                    <div className="craft-card-grid">
                        {CRAFT_PARTS.map((part) => (
                            <article
                                key={part.id}
                                className={`craft-part-card craft-part-card--${part.accent}`}
                            >
                                <div className="craft-part-top">
                                    <span className="craft-mono-chip">
                                        {part.code}
                                    </span>
                                    <span
                                        className={`craft-accent-dot craft-accent-dot--${part.accent}`}
                                        aria-hidden="true"
                                    />
                                </div>

                                <div className="craft-part-visual">
                                    <PartIllustration id={part.id} />
                                </div>

                                <h3 className="craft-card-title">
                                    {part.title}
                                </h3>
                                <p className="craft-card-copy">{part.summary}</p>

                                <ul className="craft-spec-pills">
                                    {part.specs.map((spec) => (
                                        <li key={spec}>{spec}</li>
                                    ))}
                                </ul>
                            </article>
                        ))}
                    </div>
                </section>

                {/* ── 3. Where They Are Built ── */}
                <section
                    className="craft-section"
                    aria-labelledby="craft-origin-heading"
                >
                    <header className="craft-section-header">
                        <span className="craft-section-index">
                            02 // GLOBAL WORKSHOPS
                        </span>
                        <h2 id="craft-origin-heading">WHERE THEY ARE BUILT</h2>
                        <p>
                            Rather than cutting corners under one roof, each
                            EarCandy component is crafted in the city that does
                            it best.
                        </p>
                    </header>

                    <div className="craft-origin-grid">
                        {WORKSHOPS.map((shop, idx) => (
                            <article
                                key={shop.iata}
                                className={`craft-origin-card craft-origin-card--${shop.accent}`}
                            >
                                <div className="craft-origin-bar">
                                    <span className="craft-station-badge">
                                        {shop.station} // {shop.iata}
                                    </span>
                                    <span className="craft-step-num">
                                        0{idx + 1}
                                    </span>
                                </div>

                                <div className="craft-origin-body">
                                    <p className="craft-coords">{shop.coords}</p>
                                    <h3 className="craft-origin-city">
                                        {shop.city}
                                    </h3>
                                    <p className="craft-origin-role">
                                        {shop.role}
                                    </p>
                                    <p className="craft-card-copy">
                                        {shop.detail}
                                    </p>
                                </div>

                                <div className="craft-origin-footer">
                                    <span
                                        className="hex-socket craft-hex-pin"
                                        aria-hidden="true"
                                    />
                                    <span className="craft-origin-route">
                                        SIGNAL STAGE 0{idx + 1} OF 03
                                    </span>
                                </div>
                            </article>
                        ))}
                    </div>
                </section>

                {/* ── 4. How They Are Tested ── */}
                <section
                    className="craft-section"
                    aria-labelledby="craft-testing-heading"
                >
                    <header className="craft-section-header">
                        <span className="craft-section-index">
                            03 // ACOUSTIC VERIFICATION LAB
                        </span>
                        <h2 id="craft-testing-heading">HOW THEY ARE TESTED</h2>
                        <p>
                            Playful on the outside, ruthless on the test bench.
                            No unit ships until it clears all three verification
                            rigs.
                        </p>
                    </header>

                    <div className="craft-lab-grid">
                        {LAB_TESTS.map((test) => (
                            <article
                                key={test.id}
                                className={`craft-lab-card craft-lab-card--${test.accent}`}
                            >
                                <div className="craft-lab-header">
                                    <span className="craft-mono-chip">
                                        {test.code}
                                    </span>
                                    <span
                                        className={`craft-lab-metric craft-lab-metric--${test.accent}`}
                                    >
                                        {test.metric}
                                    </span>
                                </div>

                                <div className="craft-lab-meter">
                                    <LabMeterSvg id={test.id} />
                                </div>

                                <span className="craft-lab-kicker">
                                    {test.metricLabel}
                                </span>
                                <h3 className="craft-card-title">
                                    {test.title}
                                </h3>
                                <p className="craft-card-copy">{test.detail}</p>
                            </article>
                        ))}
                    </div>
                </section>

                {/* ── 5. Bottom Bridge CTA ── */}
                <section
                    className="craft-cta-section"
                    aria-labelledby="craft-cta-title"
                >
                    <div className="craft-cta-card">
                        <div className="craft-cta-copy">
                            <span className="craft-cta-eyebrow">
                                <span
                                    className="craft-led craft-led--coral"
                                    aria-hidden="true"
                                />
                                READY FOR YOUR DESK OR STUDIO
                            </span>
                            <h2 id="craft-cta-title">
                                HEAR THE CRAFT IN YOUR HANDS.
                            </h2>
                            <p>
                                Explore our full lineup of studio-calibrated
                                headphones and speakers, or dial in your own
                                colorway and acoustic signature in the Sound
                                Lab.
                            </p>
                        </div>

                        <div className="craft-cta-actions">
                            <Link
                                to="/shop"
                                className="craft-btn craft-btn--primary"
                            >
                                <span>Browse All Gear</span>
                                <span aria-hidden="true">→</span>
                            </Link>
                            <Link
                                to="/sound-lab"
                                className="craft-btn craft-btn--secondary"
                            >
                                <span>Customize in Sound Lab</span>
                                <span aria-hidden="true">↗</span>
                            </Link>
                        </div>
                    </div>
                </section>
            </div>
        </main>
    );
}
