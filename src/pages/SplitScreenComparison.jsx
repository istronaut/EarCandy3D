import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import { HERO_IMAGES } from "../data/products";
import { playKnobTick } from "../utils/audioSynth";
import "./SplitScreenComparison.css";

const PRESETS = [
    { label: "Minimal", value: 85 },
    { label: "Blend", value: 50 },
    { label: "Funky", value: 15 },
];

/**
 * Compute pointer angle around the center of `rect` in degrees:
 * 0deg = 12 o'clock, +90deg = 3 o'clock, -90deg = 9 o'clock, +/-180deg = 6 o'clock.
 * Clamps smoothly inside [-maxSweep, +maxSweep] without 360-degree wrap jumps.
 */
function getPointerAngle(clientX, clientY, rect, maxSweep, prevAngle = null) {
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const dx = clientX - cx;
    const dy = clientY - cy;

    if (prevAngle !== null && Math.hypot(dx, dy) < 4) {
        return prevAngle;
    }

    let deg = (Math.atan2(dy, dx) * 180) / Math.PI + 90;
    if (deg > 180) deg -= 360;
    if (deg <= -180) deg += 360;

    if (Math.abs(deg) > maxSweep) {
        if (prevAngle !== null) {
            return prevAngle >= 0 ? maxSweep : -maxSweep;
        }
        return deg > 0 ? maxSweep : -maxSweep;
    }

    if (prevAngle !== null) {
        if (prevAngle >= maxSweep - 25 && deg < -maxSweep + 45) {
            return maxSweep;
        }
        if (prevAngle <= -maxSweep + 25 && deg > maxSweep - 45) {
            return -maxSweep;
        }
    }

    return deg;
}

export default function SplitScreenComparison() {
    const [splitPct, setSplitPct] = useState(50);
    const [isKnobDragging, setIsKnobDragging] = useState(false);
    const knobDragRef = useRef(null);
    const suppressKnobClickRef = useRef(false);

    const updateSplit = (raw) => {
        const clamped = Math.min(90, Math.max(10, Number(raw)));
        setSplitPct(clamped);
    };

    const handlePresetClick = (value) => {
        playKnobTick();
        updateSplit(value);
    };

    const handleCycleKnob = () => {
        playKnobTick();
        if (splitPct >= 68) updateSplit(50);
        else if (splitPct <= 32) updateSplit(85);
        else updateSplit(15);
    };

    const knobDeg = ((50 - splitPct) / 40) * 110;

    const handleKnobPointerDown = (e) => {
        e.currentTarget.setPointerCapture(e.pointerId);
        knobDragRef.current = {
            startX: e.clientX,
            startY: e.clientY,
            dragged: false,
            lastAngle: knobDeg,
            lastTickBucket: Math.round(splitPct / 10),
        };
    };

    const handleKnobPointerMove = (e) => {
        const drag = knobDragRef.current;
        if (!drag) return;

        if (!drag.dragged) {
            if (Math.hypot(e.clientX - drag.startX, e.clientY - drag.startY) <= 5) {
                return;
            }
            drag.dragged = true;
            setIsKnobDragging(true);
        }

        const rect = e.currentTarget.getBoundingClientRect();
        const nextAngle = getPointerAngle(
            e.clientX,
            e.clientY,
            rect,
            110,
            drag.lastAngle
        );
        drag.lastAngle = nextAngle;

        const nextPct = Math.round(50 - (nextAngle / 110) * 40);
        const clampedPct = Math.min(90, Math.max(10, nextPct));
        const tickBucket = Math.round(clampedPct / 10);
        if (tickBucket !== drag.lastTickBucket) {
            drag.lastTickBucket = tickBucket;
            playKnobTick();
        }
        setSplitPct(clampedPct);
    };

    const handleKnobPointerEnd = () => {
        const drag = knobDragRef.current;
        if (!drag) return;
        if (drag.dragged) {
            suppressKnobClickRef.current = true;
        }
        knobDragRef.current = null;
        setIsKnobDragging(false);
    };

    const handleKnobClick = () => {
        if (suppressKnobClickRef.current) {
            suppressKnobClickRef.current = false;
            return;
        }
        handleCycleKnob();
    };
    const modeLabel =
        splitPct >= 68
            ? "MINIMAL PURE"
            : splitPct <= 32
              ? "FUNKY BOOST"
              : "50/50 BLEND";

    return (
        <section
            className="hero-section"
            aria-label="Minimal vs Funky Acoustic Deck"
        >
            <div className="hero-inner">
                <div className="hero-heading-row">
                    <h1 className="hero-display-title">
                        SOUND THAT SMILES BACK.
                    </h1>
                    <span className="hero-deck-code">
                        DUAL-CHANNEL ACOUSTIC DECK // EC-01
                    </span>
                </div>

                {/* Sculptural Sunlit Editorial Chassis Bezel */}
                <div className="hero-chassis">
                    {/* Recessed Split-Screen Comparison Stage */}
                    <div className="hero-split-stage">
                        {/* RIGHT / FUNKY LAYER */}
                        <div className="hero-layer hero-layer--funky">
                            <div className="hero-layer-copy">
                                <span className="channel-tag channel-tag--funky">
                                    CH-02 // FUNKY
                                </span>
                                <h2>PUNCHY. COLORFUL. ALIVE.</h2>
                                <p>
                                    Warm sub-bass bloom, braided coral patch
                                    cables, and joyful studio energy built to
                                    move you.
                                </p>
                            </div>
                            <div className="hero-layer-art">
                                <img
                                    src={HERO_IMAGES.funky}
                                    alt="EarCandy3D Funky Edition Headphones"
                                />
                            </div>
                        </div>

                        {/* LEFT / MINIMAL LAYER (clipped by split %) */}
                        <div
                            className="hero-layer hero-layer--minimal"
                            style={{
                                clipPath: `inset(0 ${100 - splitPct}% 0 0)`,
                            }}
                        >
                            <div className="hero-layer-copy">
                                <span className="channel-tag channel-tag--minimal">
                                    CH-01 // MINIMAL
                                </span>
                                <h2>CRISP. AIRY. HONEST.</h2>
                                <p>
                                    Reference-grade planar clarity with sunlit
                                    cream chassis and effortless all-day
                                    comfort.
                                </p>
                            </div>
                            <div className="hero-layer-art">
                                <img
                                    src={HERO_IMAGES.minimal}
                                    alt="EarCandy3D Minimal Edition Headphones"
                                />
                            </div>
                        </div>

                        {/* Optical Split Hairline */}
                        <div
                            className="hero-split-line"
                            style={{ left: `${splitPct}%` }}
                            aria-hidden="true"
                        >
                            <span className="hero-split-pill">SPLIT</span>
                        </div>

                        {/* Direct Stage Drag Input */}
                        <input
                            type="range"
                            min={10}
                            max={90}
                            value={splitPct}
                            onChange={(e) => updateSplit(e.target.value)}
                            aria-label="Compare Minimal and Funky headphones"
                            className="hero-stage-range"
                        />
                    </div>

                    {/* Flush Integrated Crossfader Rail */}
                    <div className="hero-crossfader-rail">
                        <span className="rail-label rail-label--minimal">
                            MINIMAL
                        </span>
                        <div className="rail-track-wrap">
                            <div className="rail-ticks" aria-hidden="true">
                                <span className="tick tick--major" />
                                <span className="tick" />
                                <span className="tick" />
                                <span className="tick tick--center" />
                                <span className="tick" />
                                <span className="tick" />
                                <span className="tick tick--major" />
                            </div>
                            <div className="rail-groove" />
                            <div
                                className="rail-cap"
                                style={{ left: `${splitPct}%` }}
                                aria-hidden="true"
                            >
                                <span className="rail-cap-notch" />
                            </div>
                            <input
                                type="range"
                                min={10}
                                max={90}
                                value={splitPct}
                                onChange={(e) => updateSplit(e.target.value)}
                                aria-label="Analog crossfader rail"
                                className="rail-range-input"
                            />
                        </div>
                        <span className="rail-label rail-label--funky">
                            FUNKY
                        </span>
                    </div>

                    {/* Flush Embedded Control Deck: Recessed Rotary Knob + Hex-Nut Patch Cable + CTA */}
                    <div className="hero-control-deck">
                        <div className="deck-left">
                            <div className="vibe-knob-module">
                                <div className="vibe-knob-ring">
                                    <svg
                                        viewBox="0 0 64 64"
                                        className="vibe-knob-ticks"
                                        aria-hidden="true"
                                    >
                                        <circle
                                            cx="32"
                                            cy="32"
                                            r="29"
                                            fill="none"
                                            stroke="#E3BEB6"
                                            strokeWidth="1.2"
                                            strokeDasharray="2 4.5"
                                        />
                                        <line
                                            x1="11"
                                            y1="53"
                                            x2="15"
                                            y2="49"
                                            stroke="#1D1B17"
                                            strokeWidth="1.6"
                                            strokeLinecap="round"
                                        />
                                        <line
                                            x1="32"
                                            y1="2"
                                            x2="32"
                                            y2="7"
                                            stroke="#B52603"
                                            strokeWidth="2"
                                            strokeLinecap="round"
                                        />
                                        <line
                                            x1="53"
                                            y1="53"
                                            x2="49"
                                            y2="49"
                                            stroke="#1D1B17"
                                            strokeWidth="1.6"
                                            strokeLinecap="round"
                                        />
                                    </svg>
                                    <button
                                        type="button"
                                        className={`vibe-knob-well${isKnobDragging ? " is-dragging" : ""}`}
                                        onPointerDown={handleKnobPointerDown}
                                        onPointerMove={handleKnobPointerMove}
                                        onPointerUp={handleKnobPointerEnd}
                                        onPointerCancel={handleKnobPointerEnd}
                                        onClick={handleKnobClick}
                                        aria-label="Turn or click to adjust audio vibe mode"
                                    >
                                        <span
                                            className="vibe-knob-cap"
                                            style={{
                                                transform: `rotate(${knobDeg}deg)`,
                                            }}
                                        >
                                            <span className="vibe-knob-pointer" />
                                        </span>
                                    </button>
                                </div>
                                <div className="vibe-knob-readout">
                                    <span className="vibe-knob-eyebrow">
                                        VIBE SELECTOR
                                    </span>
                                    <span className="vibe-knob-mode">
                                        {modeLabel}
                                    </span>
                                </div>
                            </div>

                            <div className="vibe-presets">
                                {PRESETS.map((preset) => {
                                    const isActive =
                                        (preset.value === 85 &&
                                            splitPct >= 68) ||
                                        (preset.value === 15 &&
                                            splitPct <= 32) ||
                                        (preset.value === 50 &&
                                            splitPct > 32 &&
                                            splitPct < 68);
                                    return (
                                        <button
                                            key={preset.label}
                                            type="button"
                                            className={`vibe-preset-btn${isActive ? " is-active" : ""}`}
                                            onClick={() =>
                                                handlePresetClick(preset.value)
                                            }
                                        >
                                            {preset.label}
                                        </button>
                                    );
                                })}
                            </div>
                        </div>

                        {/* Flush Hex-Nut Sockets + Braided Coral AUX Cord */}
                        <div className="deck-patch-bridge" aria-hidden="true">
                            <span className="hex-socket deck-jack">
                                <span className="deck-jack-hole deck-jack-hole--gold" />
                            </span>
                            <svg
                                viewBox="0 0 420 48"
                                preserveAspectRatio="none"
                                className="deck-cord-svg"
                            >
                                <path
                                    d="M 6 24 C 85 8, 155 42, 210 24 C 265 6, 335 40, 414 24"
                                    fill="none"
                                    stroke="#1D1B17"
                                    strokeWidth="8"
                                    strokeLinecap="round"
                                />
                                <path
                                    d="M 6 24 C 85 8, 155 42, 210 24 C 265 6, 335 40, 414 24"
                                    fill="none"
                                    stroke="#FF5A36"
                                    strokeWidth="4"
                                    strokeDasharray="10 8"
                                    strokeLinecap="round"
                                />
                            </svg>
                            <span className="hex-socket deck-jack">
                                <span className="deck-jack-hole deck-jack-hole--mint" />
                            </span>
                        </div>

                        <Link to="/shop" className="hero-primary-cta">
                            <span>Shop All Gear</span>
                            <i className="material-icons" aria-hidden="true">
                                arrow_forward
                            </i>
                        </Link>
                    </div>
                </div>
            </div>
        </section>
    );
}
