import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { HERO_IMAGES } from "../data/products";
import { playKnobTick } from "../utils/audioSynth";
import SpeedLever from "../components/shared/SpeedLever/SpeedLever";
import "./SplitScreenComparison.css";

const MODE_META = {
    minimal: {
        title: "CH-01 AIRY PLANAR",
        sub: "Sunlit Cream · Open-Air Studio",
        image: HERO_IMAGES.minimal,
        alt: "EarCandy3D Minimal Edition Headphones on Turntable",
    },
    funky: {
        title: "CH-02 FUNKY BOOST",
        sub: "Coral Pop · Sub-Bass Bloom",
        image: HERO_IMAGES.funky,
        alt: "EarCandy3D Funky Edition Headphones on Turntable",
    },
};

export default function SplitScreenComparison() {
    const [mode, setMode] = useState("minimal");
    const [rpm, setRpm] = useState(33.3);
    const platterRef = useRef(null);
    const rpmRef = useRef(rpm);
    const angleRef = useRef(0);

    useEffect(() => {
        rpmRef.current = rpm;
    }, [rpm]);

    // Smooth rAF platter rotation so dragging the Speed Lever accelerates/decelerates with zero angle jump
    useEffect(() => {
        const prefersReduced = window.matchMedia(
            "(prefers-reduced-motion: reduce)"
        ).matches;
        if (prefersReduced) return;

        let rafId = 0;
        let lastTime = performance.now();

        const tick = (now) => {
            const dt = Math.min((now - lastTime) / 1000, 0.1);
            lastTime = now;
            // Gentle visual scaling: 33.3 RPM -> ~20 deg/sec, 78 RPM -> ~47 deg/sec
            const degPerSec = rpmRef.current * 0.6;
            angleRef.current = (angleRef.current + dt * degPerSec) % 360;
            if (platterRef.current) {
                platterRef.current.style.transform = `rotate(${angleRef.current.toFixed(2)}deg)`;
            }
            rafId = requestAnimationFrame(tick);
        };

        rafId = requestAnimationFrame(tick);
        return () => cancelAnimationFrame(rafId);
    }, []);

    const handleModeSelect = (nextMode) => {
        if (nextMode === mode) return;
        playKnobTick();
        setMode(nextMode);
    };

    const active = MODE_META[mode];

    return (
        <section
            className="turntable-hero"
            aria-label="EarCandy Turntable Platter Stage"
        >
            <div className="turntable-hero-inner">
                {/* LEFT: Clean Sunlit Editorial Copy & Dot-Free Minimal/Funky Toggle */}
                <div className="turntable-copy-col">
                    <h1 className="turntable-headline">
                        SOUND THAT SMILES BACK.
                    </h1>

                    <p className="turntable-pitch">
                        Switch between sunlit planar clarity and studio-warm
                        bass bloom, or drag the speed lever to dial in your
                        groove.
                    </p>

                    {/* Clean Dot-Free Minimal / Funky Toggle */}
                    <div
                        className="turntable-mode-toggle"
                        role="group"
                        aria-label="Audio vibe mode"
                    >
                        <button
                            type="button"
                            aria-pressed={mode === "minimal"}
                            className={`mode-switch-btn${mode === "minimal" ? " is-active" : ""}`}
                            onClick={() => handleModeSelect("minimal")}
                        >
                            MINIMAL
                        </button>
                        <button
                            type="button"
                            aria-pressed={mode === "funky"}
                            className={`mode-switch-btn${mode === "funky" ? " is-active" : ""}`}
                            onClick={() => handleModeSelect("funky")}
                        >
                            FUNKY
                        </button>
                    </div>

                    <div className="turntable-cta-row">
                        <Link to="/shop" className="turntable-primary-cta">
                            <span>Shop All Gear</span>
                            <i className="material-icons" aria-hidden="true">
                                arrow_forward
                            </i>
                        </Link>
                        <div className="turntable-track-meta">
                            <span className="track-meta-title">
                                {active.title}
                            </span>
                            <span className="track-meta-sub">{active.sub}</span>
                        </div>
                    </div>
                </div>

                {/* RIGHT: Naturally Recessed Sunlit Turntable Deck */}
                <div className="turntable-deck-col">
                    <div className="turntable-plinth">
                        <div className="turntable-deck-plate">
                            {/* Corner Hardware Screws */}
                            <span
                                className="deck-screw deck-screw--tl"
                                aria-hidden="true"
                            />
                            <span
                                className="deck-screw deck-screw--tr"
                                aria-hidden="true"
                            />
                            <span
                                className="deck-screw deck-screw--bl"
                                aria-hidden="true"
                            />
                            <span
                                className="deck-screw deck-screw--br"
                                aria-hidden="true"
                            />

                            {/* Recessed Circular Platter Well */}
                            <div className="platter-well">
                                <div className="platter-strobe-rim">
                                    <div
                                        ref={platterRef}
                                        className={`platter-disc platter-disc--${mode}`}
                                    >
                                        <div className="platter-inner-ring">
                                            <div className="platter-picture-label">
                                                <img
                                                    src={active.image}
                                                    alt={active.alt}
                                                />
                                            </div>
                                        </div>
                                        <div
                                            className="platter-spindle"
                                            aria-hidden="true"
                                        >
                                            <span />
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Right Control Column: Visual Metallic Tonearm + Draggable Speed Lever */}
                            <div className="turntable-controls-col">
                                <div
                                    className="tonearm-stage"
                                    aria-hidden="true"
                                >
                                    <div className="tonearm-gimbal">
                                        <div className="tonearm-gimbal-well">
                                            <span />
                                        </div>
                                    </div>
                                    <svg
                                        viewBox="0 0 112 248"
                                        className={`tonearm-svg tonearm-svg--${mode}`}
                                    >
                                        <rect
                                            x="38"
                                            y="6"
                                            width="20"
                                            height="24"
                                            rx="4"
                                            fill="#DFD9D2"
                                            stroke="#1D1B17"
                                            strokeWidth="2.5"
                                        />
                                        <line
                                            x1="41"
                                            y1="12"
                                            x2="55"
                                            y2="12"
                                            stroke="#1D1B17"
                                            strokeWidth="1.5"
                                        />
                                        <line
                                            x1="41"
                                            y1="18"
                                            x2="55"
                                            y2="18"
                                            stroke="#1D1B17"
                                            strokeWidth="1.5"
                                        />
                                        <path
                                            d="M 48 44 L 48 148 Q 48 182 28 206 L 16 226"
                                            fill="none"
                                            stroke="#1D1B17"
                                            strokeWidth="8"
                                            strokeLinecap="round"
                                        />
                                        <path
                                            d="M 48 44 L 48 148 Q 48 182 28 206 L 16 226"
                                            fill="none"
                                            stroke="#FFFFFF"
                                            strokeWidth="3"
                                            strokeLinecap="round"
                                        />
                                        <circle
                                            cx="48"
                                            cy="44"
                                            r="8"
                                            fill="#FEF8F1"
                                            stroke="#1D1B17"
                                            strokeWidth="2.5"
                                        />
                                        <g transform="translate(5, 218) rotate(26)">
                                            <path
                                                d="M 16 6 L 26 2"
                                                stroke="#1D1B17"
                                                strokeWidth="2.5"
                                                strokeLinecap="round"
                                            />
                                            <rect
                                                x="0"
                                                y="0"
                                                width="16"
                                                height="26"
                                                rx="3"
                                                fill={
                                                    mode === "minimal"
                                                        ? "#00A576"
                                                        : "#FF5A36"
                                                }
                                                stroke="#1D1B17"
                                                strokeWidth="2.5"
                                            />
                                            <circle
                                                cx="8"
                                                cy="20"
                                                r="2.5"
                                                fill="#1D1B17"
                                            />
                                        </g>
                                    </svg>
                                </div>

                                <SpeedLever rpm={rpm} onChange={setRpm} />
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}
