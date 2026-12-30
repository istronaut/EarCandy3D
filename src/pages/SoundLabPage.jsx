import { useState, useEffect, useLayoutEffect, useCallback, useRef } from "react";
import { useNavigate, useLocation } from "react-router-dom";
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
    const location = useLocation();
    const returnFromRect = location.state?.fromRect || null;
    const returnUnitId = location.state?.returnUnitId || null;

    const [activeIndex, setActiveIndex] = useState(() => {
        if (returnUnitId) {
            const idx = LAB_UNITS.findIndex((u) => u.id === returnUnitId);
            if (idx !== -1) return idx;
        }
        return 0;
    });
    const [isReturning, setIsReturning] = useState(Boolean(returnFromRect));
    const frameRefs = useRef({});
    const total = LAB_UNITS.length;

    // Seamless reverse FLIP glide when returning from the Customizer
    useLayoutEffect(() => {
        if (!returnFromRect || !returnUnitId) return;
        const el = frameRefs.current[returnUnitId];
        if (!el) return;

        const prefersReduced =
            typeof window !== "undefined" &&
            window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        if (prefersReduced) {
            setIsReturning(false);
            return;
        }

        window.scrollTo(0, 0);

        const toRect = el.getBoundingClientRect();
        if (
            !toRect.width ||
            !toRect.height ||
            !returnFromRect.width ||
            !returnFromRect.height
        ) {
            setIsReturning(false);
            return;
        }

        const dx =
            returnFromRect.left +
            returnFromRect.width / 2 -
            (toRect.left + toRect.width / 2);
        const dy =
            returnFromRect.top +
            returnFromRect.height / 2 -
            (toRect.top + toRect.height / 2);
        const sx = returnFromRect.width / toRect.width;
        const sy = returnFromRect.height / toRect.height;

        el.style.zIndex = "40";
        el.style.position = "relative";

        const anim = el.animate(
            [
                {
                    transform: `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0) scale(${sx.toFixed(4)}, ${sy.toFixed(4)})`,
                },
                {
                    transform: "translate3d(0px, 0px, 0) scale(1, 1)",
                },
            ],
            {
                duration: 840,
                easing: "cubic-bezier(0.22, 1, 0.36, 1)",
                fill: "both",
            }
        );

        const cleanup = () => {
            el.style.zIndex = "";
            el.style.position = "";
            setIsReturning(false);
        };

        anim.onfinish = () => {
            anim.cancel();
            cleanup();
        };

        return () => {
            anim.cancel();
            el.style.zIndex = "";
            el.style.position = "";
        };
    }, [returnFromRect, returnUnitId]);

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
            const rect = frameEl ? frameEl.getBoundingClientRect() : null;
            const navState = rect
                ? {
                      fromRect: {
                          left: rect.left,
                          top: rect.top,
                          width: rect.width,
                          height: rect.height,
                      },
                  }
                : undefined;

            // Navigate immediately with exact fromRect so the image begins gliding on frame 0 with zero pause
            navigate(`/sound-lab/customize/${unitId}`, {
                state: navState,
            });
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
        <main
            className={`soundlab-page${isReturning ? " is-returning" : ""}`}
        >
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
