import { useState, useEffect, useCallback, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { PRODUCTS } from "../data/products";
import { playKnobTick } from "../utils/audioSynth";
import "./SoundLabPage.css";

const LAB_UNITS_CONFIG = [
    {
        id: "bassbeast-x",
        customName: "BassBeast X Custom",
        slot: "01",
        accent: "coral",
        editionTag: "PLANAR FLAGSHIP · CUSTOM CHASSIS",
        blurb: "Tune the 50mm planar magnetic drivers with custom anodized shells, acoustic plates, and hand-braided AUX cabling.",
    },
    {
        id: "audiomaster-alpha",
        customName: "Audiomaster Alpha Studio",
        slot: "02",
        accent: "mint",
        editionTag: "BERYLLIUM STUDIO · REFERENCE BUILD",
        blurb: "Dial in studio-grade 40mm beryllium acoustics with breathable velour or alcantara pads and laser-etched yoke ID.",
    },
    {
        id: "crystalsound-pro",
        customName: "CrystalSound Pro Desk",
        slot: "03",
        accent: "gold",
        editionTag: "DESKTOP MONITOR · ACOUSTIC ENCLOSURE",
        blurb: "Personalize the sealed Kevlar + silk dome desktop monitor with bespoke cabinet finishes and custom grille textiles.",
    },
    {
        id: "luxury-audio-master",
        customName: "Luxury Audio Master Bespoke",
        slot: "04",
        accent: "coral",
        editionTag: "CNC BILLET MONO · MASTER EDITION",
        blurb: "Commission a dual-mono Class-A/AB centerpiece with bespoke CNC finish, engraved nameplate, and balanced loom.",
    },
];

const LAB_UNITS = LAB_UNITS_CONFIG.map((cfg) => {
    const product = PRODUCTS.find((p) => p.id === cfg.id);
    return { ...cfg, product };
}).filter((u) => Boolean(u.product));

export default function SoundLabPage() {
    const navigate = useNavigate();
    const [activeIndex, setActiveIndex] = useState(0);
    const frameRefs = useRef({});
    const total = LAB_UNITS.length;

    const handlePrev = useCallback(() => {
        playKnobTick();
        setActiveIndex((curr) => (curr - 1 + total) % total);
    }, [total]);

    const handleNext = useCallback(() => {
        playKnobTick();
        setActiveIndex((curr) => (curr + 1) % total);
    }, [total]);

    const handleSelectIndex = useCallback(
        (idx) => {
            if (idx === activeIndex) return;
            playKnobTick();
            setActiveIndex(idx);
        },
        [activeIndex]
    );

    const handleOpenCustomizer = useCallback(
        (unitId) => {
            playKnobTick();
            const frameEl = frameRefs.current[unitId];
            if (frameEl) {
                const rect = frameEl.getBoundingClientRect();
                navigate(`/sound-lab/customize/${unitId}`, {
                    state: {
                        fromRect: {
                            left: rect.left,
                            top: rect.top,
                            width: rect.width,
                            height: rect.height,
                        },
                    },
                });
                return;
            }
            navigate(`/sound-lab/customize/${unitId}`);
        },
        [navigate]
    );

    useEffect(() => {
        const onKeyDown = (e) => {
            if (e.key === "ArrowLeft") {
                handlePrev();
            } else if (e.key === "ArrowRight") {
                handleNext();
            }
        };
        window.addEventListener("keydown", onKeyDown);
        return () => window.removeEventListener("keydown", onKeyDown);
    }, [handlePrev, handleNext]);

    const getSlot = (index) => {
        let diff = (index - activeIndex + total) % total;
        if (diff === total - 1) diff = -1;
        return diff; // 0 = center, 1 = right peek, -1 = left peek, 2 = hidden back
    };

    return (
        <main className="soundlab-page">
            <div className="soundlab-ambient" aria-hidden="true">
                <div className="soundlab-orb soundlab-orb--mint" />
                <div className="soundlab-orb soundlab-orb--coral" />
                <div className="soundlab-orb soundlab-orb--gold" />
            </div>

            <div className="soundlab-container">
                <header className="soundlab-header">
                    <div className="soundlab-header-copy">
                        <h1 className="soundlab-title">
                            BUILD YOUR SIGNATURE UNIT
                        </h1>
                        <p className="soundlab-subtitle">
                            Pick one of four customisable studio platforms below
                            to configure shell finishes, pad textiles, braided
                            cables, acoustic plates, and custom yoke engraving.
                        </p>
                    </div>
                </header>

                {/* ── Animated Showcase Carousel Stage ── */}
                <section
                    className="soundlab-carousel-stage"
                    aria-label="Customisable Products Carousel"
                >
                    <button
                        type="button"
                        className="soundlab-arrow soundlab-arrow--prev"
                        onClick={handlePrev}
                        aria-label="Previous customisable unit"
                    >
                        <span aria-hidden="true">‹</span>
                    </button>

                    <div className="soundlab-carousel-viewport">
                        {LAB_UNITS.map((unit, idx) => {
                            const slot = getSlot(idx);
                            const isActive = slot === 0;

                            return (
                                <article
                                    key={unit.id}
                                    data-slot={slot}
                                    className={`soundlab-slide-card soundlab-accent--${unit.accent}${isActive ? " is-active" : ""}`}
                                    onClick={() => {
                                        if (isActive) {
                                            handleOpenCustomizer(unit.id);
                                        } else {
                                            handleSelectIndex(idx);
                                        }
                                    }}
                                    role="button"
                                    tabIndex={isActive ? 0 : -1}
                                    aria-hidden={slot === 2}
                                    aria-label={
                                        isActive
                                            ? `Customize ${unit.customName}`
                                            : `Focus ${unit.customName}`
                                    }
                                    onKeyDown={(e) => {
                                        if (
                                            isActive &&
                                            (e.key === "Enter" ||
                                                e.key === " ")
                                        ) {
                                            e.preventDefault();
                                            handleOpenCustomizer(unit.id);
                                        }
                                    }}
                                >
                                    <div className="soundlab-pedestal-body">
                                        <div className="soundlab-pedestal-media">
                                            <div
                                                className="soundlab-pedestal-frame"
                                                ref={(el) => {
                                                    if (el) {
                                                        frameRefs.current[
                                                            unit.id
                                                        ] = el;
                                                    } else {
                                                        delete frameRefs.current[
                                                            unit.id
                                                        ];
                                                    }
                                                }}
                                            >
                                                <img
                                                    src={unit.product.image}
                                                    alt={unit.customName}
                                                />
                                            </div>
                                        </div>

                                        <div className="soundlab-pedestal-details">
                                            <span className="soundlab-cat-tag">
                                                {unit.product.categoryLabel.toUpperCase()}
                                            </span>
                                            <h2 className="soundlab-unit-name">
                                                {unit.customName}
                                            </h2>
                                            <p className="soundlab-unit-blurb">
                                                {unit.blurb}
                                            </p>

                                            <ul className="soundlab-spec-chips">
                                                {unit.product.specs
                                                    .slice(0, 3)
                                                    .map(([label, val]) => (
                                                        <li key={label}>
                                                            <span className="spec-chip-k">
                                                                {label}
                                                            </span>
                                                            <span className="spec-chip-v">
                                                                {val}
                                                            </span>
                                                        </li>
                                                    ))}
                                            </ul>

                                            <div className="soundlab-pedestal-footer">
                                                <div className="soundlab-price-block">
                                                    <span className="soundlab-price-label">
                                                        STARTING AT
                                                    </span>
                                                    <span className="soundlab-price-value">
                                                        $
                                                        {unit.product.price.toFixed(
                                                            2
                                                        )}
                                                    </span>
                                                </div>

                                                <button
                                                    type="button"
                                                    className="soundlab-customize-btn"
                                                    tabIndex={isActive ? 0 : -1}
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        handleOpenCustomizer(
                                                            unit.id
                                                        );
                                                    }}
                                                >
                                                    Customize This Unit →
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                </article>
                            );
                        })}
                    </div>

                    <button
                        type="button"
                        className="soundlab-arrow soundlab-arrow--next"
                        onClick={handleNext}
                        aria-label="Next customisable unit"
                    >
                        <span aria-hidden="true">›</span>
                    </button>
                </section>
            </div>
        </main>
    );
}
