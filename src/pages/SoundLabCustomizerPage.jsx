import {
    useState,
    useRef,
    useMemo,
    useCallback,
    useEffect,
    useLayoutEffect,
} from "react";
import { Link, useParams, useLocation, useNavigate } from "react-router-dom";
import { PRODUCTS } from "../data/products";
import { useCart } from "../context/CartContext";
import { playAuxPlugIn, playKnobTick } from "../utils/audioSynth";
import "./SoundLabCustomizerPage.css";

const CUSTOMISABLE_UNITS = [
    {
        id: "bassbeast-x",
        customName: "BassBeast X Custom",
        slot: "01",
    },
    {
        id: "audiomaster-alpha",
        customName: "Audiomaster Alpha Studio",
        slot: "02",
    },
    {
        id: "crystalsound-pro",
        customName: "CrystalSound Pro Desk",
        slot: "03",
    },
    {
        id: "luxury-audio-master",
        customName: "Luxury Audio Master Bespoke",
        slot: "04",
    },
];

const SHELL_FINISHES = [
    {
        id: "sunlit-cream",
        label: "Sunlit Cream",
        delta: 0,
        swatch: "#FEF8F1",
        frameBg: "#FAF2E8",
        frameBorder: "#1D1B17",
        tintOverlay: "rgba(254, 248, 241, 0.08)",
        glow: "rgba(238, 152, 0, 0.14)",
        tagBg: "#F3EDE6",
        tagText: "#1D1B17",
    },
    {
        id: "coral-pop",
        label: "Coral Pop",
        delta: 15,
        swatch: "#FF5A36",
        frameBg: "#FFDAD2",
        frameBorder: "#B52603",
        tintOverlay: "rgba(255, 90, 54, 0.13)",
        glow: "rgba(255, 90, 54, 0.28)",
        tagBg: "#FFDAD2",
        tagText: "#5A0C00",
    },
    {
        id: "mint-jack",
        label: "Mint Jack",
        delta: 15,
        swatch: "#00A576",
        frameBg: "#D7FAEA",
        frameBorder: "#006C4C",
        tintOverlay: "rgba(0, 165, 118, 0.12)",
        glow: "rgba(0, 165, 118, 0.26)",
        tagBg: "#78FAC3",
        tagText: "#003826",
    },
    {
        id: "butter-gold",
        label: "Butter Gold",
        delta: 25,
        swatch: "#EE9800",
        frameBg: "#FFE8C4",
        frameBorder: "#855300",
        tintOverlay: "rgba(238, 152, 0, 0.14)",
        glow: "rgba(238, 152, 0, 0.30)",
        tagBg: "#FFDDB8",
        tagText: "#402500",
    },
    {
        id: "espresso-matte",
        label: "Espresso Matte",
        delta: 10,
        swatch: "#1D1B17",
        frameBg: "#2E2A24",
        frameBorder: "#1D1B17",
        tintOverlay: "rgba(29, 27, 23, 0.16)",
        glow: "rgba(29, 27, 23, 0.22)",
        tagBg: "#1D1B17",
        tagText: "#FEF8F1",
    },
];

const PAD_MATERIALS = [
    {
        id: "memory-lambskin",
        label: "Memory Lambskin",
        note: "Supple acoustic seal",
        delta: 0,
    },
    {
        id: "breathable-velour",
        label: "Breathable Velour",
        note: "Airy studio marathon",
        delta: 20,
    },
    {
        id: "perforated-alcantara",
        label: "Perforated Alcantara",
        note: "Micro-vented precision",
        delta: 30,
    },
];

const BRAIDED_CABLES = [
    {
        id: "coral-braided",
        label: "Coral Braided",
        delta: 0,
        primary: "#FF5A36",
        secondary: "#B52603",
        stripe: "#FFDAD2",
    },
    {
        id: "mint-jack",
        label: "Mint Jack",
        delta: 10,
        primary: "#00A576",
        secondary: "#006C4C",
        stripe: "#78FAC3",
    },
    {
        id: "gold-weave",
        label: "Gold Weave",
        delta: 18,
        primary: "#EE9800",
        secondary: "#855300",
        stripe: "#FFDDB8",
    },
    {
        id: "obsidian",
        label: "Obsidian",
        delta: 0,
        primary: "#2C2924",
        secondary: "#1D1B17",
        stripe: "#6D655C",
    },
];

const ACOUSTIC_PLATES = [
    {
        id: "reference-neutral",
        label: "Reference Neutral",
        curve: "FLAT ±0.5 dB",
    },
    {
        id: "warm-sub-bloom",
        label: "Warm Sub-Bloom",
        curve: "+3 dB LOW SHELF",
    },
    {
        id: "studio-analytical",
        label: "Studio Analytical",
        curve: "+2 dB AIR / DETAIL",
    },
];

const TURNTABLE_DETENTS = [0, 45, 90, 180];
const ENGRAVING_PRICE = 15;
const MAX_ENGRAVING_LEN = 14;

export default function SoundLabCustomizerPage() {
    const { id } = useParams();
    const location = useLocation();
    const navigate = useNavigate();
    const { addToCart } = useCart();
    const fromRect = location.state?.fromRect || null;

    const unit = useMemo(() => {
        const matched =
            CUSTOMISABLE_UNITS.find((u) => u.id === id) ||
            CUSTOMISABLE_UNITS[0];
        const product =
            PRODUCTS.find((p) => p.id === matched.id) || PRODUCTS[1];
        return { ...matched, product };
    }, [id]);

    const [finishId, setFinishId] = useState(SHELL_FINISHES[0].id);
    const [materialId, setMaterialId] = useState(PAD_MATERIALS[0].id);
    const [cableId, setCableId] = useState(BRAIDED_CABLES[0].id);
    const [plateId, setPlateId] = useState(ACOUSTIC_PLATES[0].id);
    const [engraving, setEngraving] = useState("STUDIO 04");
    const [angle, setAngle] = useState(0);
    const [isDraggingDial, setIsDraggingDial] = useState(false);
    const [addedFeedback, setAddedFeedback] = useState(false);

    const dialRef = useRef(null);
    const imageFrameRef = useRef(null);
    const lastTickBucketRef = useRef(0);
    const feedbackTimerRef = useRef(null);

    useLayoutEffect(() => {
        const el = imageFrameRef.current;
        if (!el || !fromRect) return;

        const prefersReducedMotion =
            typeof window !== "undefined" &&
            window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        if (prefersReducedMotion) return;

        window.scrollTo(0, 0);

        const toRect = el.getBoundingClientRect();
        if (
            !toRect.width ||
            !toRect.height ||
            !fromRect.width ||
            !fromRect.height
        ) {
            return;
        }

        const dx =
            fromRect.left +
            fromRect.width / 2 -
            (toRect.left + toRect.width / 2);
        const dy =
            fromRect.top +
            fromRect.height / 2 -
            (toRect.top + toRect.height / 2);
        const sx = fromRect.width / toRect.width;
        const sy = fromRect.height / toRect.height;

        el.style.zIndex = "40";
        el.style.position = "relative";

        // Web Animations API guarantees interpolation from frame 0 without browser pre-paint coalescing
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
        };

        anim.onfinish = () => {
            anim.cancel();
            cleanup();
        };

        return () => {
            anim.cancel();
            cleanup();
        };
    }, [fromRect]);

    useEffect(() => {
        return () => {
            if (feedbackTimerRef.current) {
                clearTimeout(feedbackTimerRef.current);
            }
        };
    }, []);

    const selectedFinish =
        SHELL_FINISHES.find((f) => f.id === finishId) || SHELL_FINISHES[0];
    const selectedMaterial =
        PAD_MATERIALS.find((m) => m.id === materialId) || PAD_MATERIALS[0];
    const selectedCable =
        BRAIDED_CABLES.find((c) => c.id === cableId) || BRAIDED_CABLES[0];
    const selectedPlate =
        ACOUSTIC_PLATES.find((p) => p.id === plateId) || ACOUSTIC_PLATES[0];

    const trimmedEngraving = engraving.trim();
    const engravingDelta = trimmedEngraving.length > 0 ? ENGRAVING_PRICE : 0;

    const upgradesTotal =
        selectedFinish.delta +
        selectedMaterial.delta +
        selectedCable.delta +
        engravingDelta;
    const totalPrice = unit.product.price + upgradesTotal;

    const handleSelectFinish = (nextId) => {
        if (nextId === finishId) return;
        playKnobTick();
        setFinishId(nextId);
    };

    const handleSelectMaterial = (nextId) => {
        if (nextId === materialId) return;
        playKnobTick();
        setMaterialId(nextId);
    };

    const handleSelectCable = (nextId) => {
        if (nextId === cableId) return;
        playKnobTick();
        setCableId(nextId);
    };

    const handleSelectPlate = (nextId) => {
        if (nextId === plateId) return;
        playKnobTick();
        setPlateId(nextId);
    };

    const handleDetentClick = (detentAngle) => {
        playKnobTick();
        setAngle(detentAngle);
        lastTickBucketRef.current = Math.round(detentAngle / 15);
    };

    const updateAngleFromPointer = useCallback((clientX, clientY) => {
        const dialEl = dialRef.current;
        if (!dialEl) return;
        const rect = dialEl.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;

        // Compute angle from center using Math.atan2 (0° at top, clockwise to 180°)
        const rad = Math.atan2(clientY - cy, clientX - cx);
        let deg = (rad * 180) / Math.PI + 90;
        if (deg < 0) deg += 360;

        // Map circular pointer position into 0°..180° turntable sweep
        const clamped = deg > 270 ? 0 : Math.min(180, Math.max(0, Math.round(deg)));
        setAngle(clamped);

        const bucket = Math.round(clamped / 15);
        if (bucket !== lastTickBucketRef.current) {
            lastTickBucketRef.current = bucket;
            playKnobTick();
        }
    }, []);

    const handleDialPointerDown = (e) => {
        e.preventDefault();
        setIsDraggingDial(true);
        e.currentTarget.setPointerCapture(e.pointerId);
        updateAngleFromPointer(e.clientX, e.clientY);
    };

    const handleDialPointerMove = (e) => {
        if (!isDraggingDial) return;
        updateAngleFromPointer(e.clientX, e.clientY);
    };

    const handleDialPointerUp = (e) => {
        if (!isDraggingDial) return;
        setIsDraggingDial(false);
        try {
            e.currentTarget.releasePointerCapture(e.pointerId);
        } catch {
            // Ignore if pointer capture already released
        }
    };

    // Subtle 3D tilt/rotation driven by the turntable angle (0°..180°)
    const previewTransform = useMemo(() => {
        const rad = (angle * Math.PI) / 180;
        const rotY = -Math.sin(rad) * 18 + (angle > 120 ? (angle - 120) * 0.25 : 0);
        const rotX = Math.sin(rad) * 4.5;
        const rotZ = ((angle - 45) / 180) * 3.2;
        return `perspective(900px) rotateY(${rotY.toFixed(1)}deg) rotateX(${rotX.toFixed(1)}deg) rotateZ(${rotZ.toFixed(1)}deg)`;
    }, [angle]);

    const activeDetent = useMemo(() => {
        return TURNTABLE_DETENTS.reduce((closest, curr) =>
            Math.abs(curr - angle) < Math.abs(closest - angle) ? curr : closest
        );
    }, [angle]);

    const handleAddCustomBuild = () => {
        const engravingSlug = trimmedEngraving
            ? trimmedEngraving.toLowerCase().replace(/[^a-z0-9]+/g, "-")
            : "plain";
        const uniqueBuildId = `custom-${unit.id}-${selectedFinish.id}-${selectedMaterial.id}-${selectedCable.id}-${selectedPlate.id}-${engravingSlug}`;

        const summaryParts = [
            selectedFinish.label,
            selectedMaterial.label,
            `${selectedCable.label} AUX`,
            selectedPlate.label,
        ];
        if (trimmedEngraving) {
            summaryParts.push(`"${trimmedEngraving}"`);
        }
        const summary = summaryParts.join(" · ");

        addToCart({
            id: uniqueBuildId,
            name: unit.customName,
            series: "Sound Lab Custom",
            finish: summary,
            description: `Custom Sound Lab build: ${summary}`,
            image: unit.product.image,
            price: Number(totalPrice.toFixed(2)),
            category: unit.product.category,
            categoryLabel: unit.product.categoryLabel,
        });

        playAuxPlugIn();
        setAddedFeedback(true);

        if (feedbackTimerRef.current) {
            clearTimeout(feedbackTimerRef.current);
        }
        feedbackTimerRef.current = setTimeout(() => {
            setAddedFeedback(false);
        }, 5000);
    };

    const handleBackToSoundLab = (e) => {
        e.preventDefault();
        playKnobTick();
        const el = imageFrameRef.current;
        const rect = el ? el.getBoundingClientRect() : null;
        navigate("/sound-lab", {
            state: rect
                ? {
                      returnUnitId: unit.id,
                      fromRect: {
                          left: rect.left,
                          top: rect.top,
                          width: rect.width,
                          height: rect.height,
                      },
                  }
                : { returnUnitId: unit.id },
        });
    };

    const braidedPatternStyle = {
        backgroundImage: `repeating-linear-gradient(
            -45deg,
            ${selectedCable.primary} 0px,
            ${selectedCable.primary} 7px,
            ${selectedCable.secondary} 7px,
            ${selectedCable.secondary} 12px,
            ${selectedCable.stripe} 12px,
            ${selectedCable.stripe} 15px
        )`,
    };

    return (
        <main
            className={`customizer-page${fromRect ? "" : " customizer-page--direct"}`}
        >
            <div className="customizer-container">
                {/* ── Top Navigation Bar ── */}
                <div className="customizer-topbar">
                    <Link
                        to="/sound-lab"
                        className="customizer-back-pill"
                        onClick={handleBackToSoundLab}
                    >
                        ← Back to Sound Lab
                    </Link>
                </div>

                {/* ── Two-Column Studio Workbench ── */}
                <div className="customizer-grid">
                    {/* LEFT COLUMN: Sunlit Studio Preview Pedestal */}
                    <section
                        className="studio-pedestal-col"
                        aria-label="Live custom hardware preview"
                    >
                        <div
                            className="studio-pedestal-card"
                            style={{
                                "--finish-bg": selectedFinish.frameBg,
                                "--finish-border": selectedFinish.frameBorder,
                                "--finish-glow": selectedFinish.glow,
                                "--finish-overlay": selectedFinish.tintOverlay,
                            }}
                        >
                            {/* Visual Frame with Live Finish Tint & 3D Turntable Tilt */}
                            <div className="studio-stage-well">
                                <div
                                    className="studio-preview-card"
                                    style={{ transform: previewTransform }}
                                >
                                    <div
                                        ref={imageFrameRef}
                                        className="studio-image-frame"
                                    >
                                        <img
                                            src={unit.product.image}
                                            alt={`${unit.customName} in ${selectedFinish.label}`}
                                        />
                                        <div
                                            className="studio-tint-layer"
                                            aria-hidden="true"
                                        />
                                    </div>
                                </div>

                                {/* Engraved Yoke Tag Preview */}
                                <div
                                    className="studio-yoke-tag"
                                    aria-label="Live engraved yoke tag preview"
                                >
                                    <span
                                        className="yoke-rivet"
                                        aria-hidden="true"
                                    />
                                    <div className="yoke-tag-content">
                                        <span className="yoke-tag-kicker">
                                            YOKE ENGRAVING
                                        </span>
                                        <span
                                            className={`yoke-tag-text ${
                                                trimmedEngraving
                                                    ? ""
                                                    : "is-empty"
                                            }`}
                                        >
                                            {trimmedEngraving || "UNENGRAVED"}
                                        </span>
                                    </div>
                                    <span
                                        className="yoke-rivet"
                                        aria-hidden="true"
                                    />
                                </div>

                                {/* Braided AUX Cable Indicator Strip */}
                                <div
                                    className="studio-cable-strip"
                                    aria-label={`Selected braided AUX cable: ${selectedCable.label}`}
                                >
                                    <span className="cable-jack-cap">
                                        1/4&quot; TRS
                                    </span>
                                    <div
                                        className="cable-braid-track"
                                        style={braidedPatternStyle}
                                    />
                                    <span className="cable-name-tag">
                                        {selectedCable.label}
                                    </span>
                                </div>
                            </div>

                            {/* Recessed Turntable Angle Dial */}
                            <div className="turntable-deck">
                                <div className="turntable-info">
                                    <span className="turntable-label">
                                        TURNTABLE ANGLE DIAL
                                    </span>
                                </div>

                                <div className="turntable-controls">
                                    <div className="turntable-dial-well">
                                        <div
                                            ref={dialRef}
                                            className={`turntable-dial ${
                                                isDraggingDial
                                                    ? "is-dragging"
                                                    : ""
                                            }`}
                                            role="slider"
                                            tabIndex={0}
                                            aria-label="Turntable angle in degrees"
                                            aria-valuemin={0}
                                            aria-valuemax={180}
                                            aria-valuenow={angle}
                                            onPointerDown={
                                                handleDialPointerDown
                                            }
                                            onPointerMove={
                                                handleDialPointerMove
                                            }
                                            onPointerUp={handleDialPointerUp}
                                            onPointerCancel={
                                                handleDialPointerUp
                                            }
                                            onKeyDown={(e) => {
                                                if (
                                                    e.key === "ArrowRight" ||
                                                    e.key === "ArrowUp"
                                                ) {
                                                    e.preventDefault();
                                                    const next = Math.min(
                                                        180,
                                                        angle + 15
                                                    );
                                                    playKnobTick();
                                                    setAngle(next);
                                                } else if (
                                                    e.key === "ArrowLeft" ||
                                                    e.key === "ArrowDown"
                                                ) {
                                                    e.preventDefault();
                                                    const next = Math.max(
                                                        0,
                                                        angle - 15
                                                    );
                                                    playKnobTick();
                                                    setAngle(next);
                                                }
                                            }}
                                        >
                                            <div
                                                className="turntable-dial-cap"
                                                style={{
                                                    transform: `rotate(${angle}deg)`,
                                                }}
                                            >
                                                <span className="turntable-dial-marker" />
                                            </div>
                                        </div>
                                        <span className="turntable-angle-readout">
                                            {angle}°
                                        </span>
                                    </div>

                                    <div
                                        className="turntable-detents"
                                        role="group"
                                        aria-label="Angle detents"
                                    >
                                        {TURNTABLE_DETENTS.map((deg) => (
                                            <button
                                                key={deg}
                                                type="button"
                                                className={`detent-btn ${
                                                    activeDetent === deg
                                                        ? "is-active"
                                                        : ""
                                                }`}
                                                onClick={() =>
                                                    handleDetentClick(deg)
                                                }
                                            >
                                                {deg}°
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </section>

                    {/* RIGHT COLUMN: Customisation Patch Console */}
                    <section
                        className="patch-console-col"
                        aria-label="Customisation Patch Console"
                    >
                        <div className="patch-console-card">
                            <header className="patch-console-header">
                                <div>
                                    <span className="patch-console-eyebrow">
                                        CUSTOMISATION PATCH CONSOLE
                                    </span>
                                    <h1 className="patch-console-title">
                                        {unit.customName}
                                    </h1>
                                </div>
                                <div className="patch-base-price">
                                    <span>BASE</span>
                                    <strong>
                                        ${unit.product.price.toFixed(2)}
                                    </strong>
                                </div>
                            </header>

                            {/* 1. Shell Finish Swatches */}
                            <div className="patch-group">
                                <div className="patch-group-head">
                                    <span className="patch-group-label">
                                        01 · SHELL FINISH
                                    </span>
                                    <span className="patch-group-selected">
                                        {selectedFinish.label}
                                        {selectedFinish.delta > 0
                                            ? ` (+$${selectedFinish.delta})`
                                            : " (+$0)"}
                                    </span>
                                </div>
                                <div
                                    className="swatch-grid"
                                    role="radiogroup"
                                    aria-label="Shell Finish"
                                >
                                    {SHELL_FINISHES.map((fin) => {
                                        const isSelected =
                                            fin.id === selectedFinish.id;
                                        return (
                                            <button
                                                key={fin.id}
                                                type="button"
                                                role="radio"
                                                aria-checked={isSelected}
                                                className={`swatch-btn ${
                                                    isSelected
                                                        ? "is-selected"
                                                        : ""
                                                }`}
                                                onClick={() =>
                                                    handleSelectFinish(fin.id)
                                                }
                                            >
                                                <span
                                                    className="swatch-chip"
                                                    style={{
                                                        backgroundColor:
                                                            fin.swatch,
                                                    }}
                                                    aria-hidden="true"
                                                />
                                                <span className="swatch-name">
                                                    {fin.label}
                                                </span>
                                                <span className="swatch-delta">
                                                    +${fin.delta}
                                                </span>
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>

                            {/* 2. Pad / Grille Material Synth Push-Buttons */}
                            <div className="patch-group">
                                <div className="patch-group-head">
                                    <span className="patch-group-label">
                                        02 · PAD / GRILLE MATERIAL
                                    </span>
                                    <span className="patch-group-selected">
                                        {selectedMaterial.label} (+$
                                        {selectedMaterial.delta})
                                    </span>
                                </div>
                                <div
                                    className="synth-btn-grid"
                                    role="radiogroup"
                                    aria-label="Pad or Grille Material"
                                >
                                    {PAD_MATERIALS.map((mat) => {
                                        const isSelected =
                                            mat.id === selectedMaterial.id;
                                        return (
                                            <button
                                                key={mat.id}
                                                type="button"
                                                role="radio"
                                                aria-checked={isSelected}
                                                className={`synth-push-btn ${
                                                    isSelected
                                                        ? "is-selected"
                                                        : ""
                                                }`}
                                                onClick={() =>
                                                    handleSelectMaterial(mat.id)
                                                }
                                            >
                                                <span
                                                    className="synth-led"
                                                    aria-hidden="true"
                                                />
                                                <span className="synth-btn-title">
                                                    {mat.label}
                                                </span>
                                                <span className="synth-btn-note">
                                                    {mat.note}
                                                </span>
                                                <span className="synth-btn-price">
                                                    +${mat.delta}
                                                </span>
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>

                            {/* 3. Braided AUX Cable Swatches */}
                            <div className="patch-group">
                                <div className="patch-group-head">
                                    <span className="patch-group-label">
                                        03 · BRAIDED AUX CABLE
                                    </span>
                                    <span className="patch-group-selected">
                                        {selectedCable.label} (+$
                                        {selectedCable.delta})
                                    </span>
                                </div>
                                <div
                                    className="cable-grid"
                                    role="radiogroup"
                                    aria-label="Braided AUX Cable"
                                >
                                    {BRAIDED_CABLES.map((cab) => {
                                        const isSelected =
                                            cab.id === selectedCable.id;
                                        return (
                                            <button
                                                key={cab.id}
                                                type="button"
                                                role="radio"
                                                aria-checked={isSelected}
                                                className={`cable-swatch-btn ${
                                                    isSelected
                                                        ? "is-selected"
                                                        : ""
                                                }`}
                                                onClick={() =>
                                                    handleSelectCable(cab.id)
                                                }
                                            >
                                                <span
                                                    className="cable-swatch-bar"
                                                    style={{
                                                        backgroundImage: `repeating-linear-gradient(-45deg, ${cab.primary} 0 5px, ${cab.secondary} 5px 9px, ${cab.stripe} 9px 11px)`,
                                                    }}
                                                    aria-hidden="true"
                                                />
                                                <span className="cable-swatch-name">
                                                    {cab.label}
                                                </span>
                                                <span className="cable-swatch-delta">
                                                    +${cab.delta}
                                                </span>
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>

                            {/* 4. Acoustic Plate Switches */}
                            <div className="patch-group">
                                <div className="patch-group-head">
                                    <span className="patch-group-label">
                                        04 · ACOUSTIC PLATE
                                    </span>
                                    <span className="patch-group-selected">
                                        {selectedPlate.curve}
                                    </span>
                                </div>
                                <div
                                    className="plate-switch-grid"
                                    role="radiogroup"
                                    aria-label="Acoustic Plate"
                                >
                                    {ACOUSTIC_PLATES.map((plate) => {
                                        const isSelected =
                                            plate.id === selectedPlate.id;
                                        return (
                                            <button
                                                key={plate.id}
                                                type="button"
                                                role="radio"
                                                aria-checked={isSelected}
                                                className={`plate-switch-btn ${
                                                    isSelected
                                                        ? "is-selected"
                                                        : ""
                                                }`}
                                                onClick={() =>
                                                    handleSelectPlate(plate.id)
                                                }
                                            >
                                                <span className="plate-switch-name">
                                                    {plate.label}
                                                </span>
                                                <span className="plate-switch-curve">
                                                    {plate.curve}
                                                </span>
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>

                            {/* 5. Custom Yoke Engraving */}
                            <div className="patch-group">
                                <div className="patch-group-head">
                                    <label
                                        htmlFor="yoke-engraving-input"
                                        className="patch-group-label"
                                    >
                                        05 · CUSTOM YOKE ENGRAVING
                                    </label>
                                    <span className="patch-group-selected">
                                        {engravingDelta > 0
                                            ? `+$${ENGRAVING_PRICE}`
                                            : "OPTIONAL (+$15)"}
                                    </span>
                                </div>
                                <div className="engraving-input-row">
                                    <input
                                        id="yoke-engraving-input"
                                        type="text"
                                        maxLength={MAX_ENGRAVING_LEN}
                                        value={engraving}
                                        onChange={(e) =>
                                            setEngraving(
                                                e.target.value.toUpperCase()
                                            )
                                        }
                                        placeholder="STUDIO 04"
                                        className="engraving-input"
                                    />
                                    <span className="engraving-counter">
                                        {engraving.length}/{MAX_ENGRAVING_LEN}
                                    </span>
                                </div>
                            </div>

                            {/* 6. Live Total & Add Custom Build to Cart */}
                            <div className="patch-checkout-bar">
                                <div className="patch-price-summary">
                                    <div className="patch-price-breakdown">
                                        <span>
                                            BASE $
                                            {unit.product.price.toFixed(2)}
                                        </span>
                                        <span>
                                            UPGRADES +$
                                            {upgradesTotal.toFixed(2)}
                                        </span>
                                    </div>
                                    <div className="patch-total-row">
                                        <span className="patch-total-label">
                                            CUSTOM BUILD TOTAL
                                        </span>
                                        <span className="patch-total-value">
                                            ${totalPrice.toFixed(2)}
                                        </span>
                                    </div>
                                </div>

                                <button
                                    type="button"
                                    className="add-custom-btn"
                                    onClick={handleAddCustomBuild}
                                >
                                    Add Custom Build to Cart
                                </button>

                                {addedFeedback && (
                                    <div
                                        className="patch-feedback-banner"
                                        role="status"
                                        aria-live="polite"
                                    >
                                        <span className="feedback-text">
                                            <span
                                                className="feedback-led"
                                                aria-hidden="true"
                                            />
                                            Added to Patch Bay!
                                        </span>
                                        <Link
                                            to="/cart"
                                            className="feedback-cart-link"
                                            onClick={() => playKnobTick()}
                                        >
                                            Go to Cart →
                                        </Link>
                                    </div>
                                )}
                            </div>
                        </div>
                    </section>
                </div>
            </div>
        </main>
    );
}
