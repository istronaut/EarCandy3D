import { useState, useMemo, useCallback, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { PRODUCTS } from "../data/products";
import { useCart } from "../context/CartContext";
import { playKnobTick, playPentatonicNote } from "../utils/audioSynth";
import "./ComparePage.css";

const DEFAULT_SELECTED_IDS = [
    "bassbeast-x",
    "audiomaster-alpha",
    "studio-monitor-pro",
];

const CHANNEL_LABELS = ["CH 01", "CH 02", "CH 03"];

const HARDWARE_SPEC_ROWS = [
    {
        id: "driver-topology",
        label: "Driver / Topology",
        keys: ["Driver", "Drivers", "Topology"],
    },
    {
        id: "impedance-power",
        label: "Impedance / Power",
        keys: ["Impedance", "Output Power", "Total Power", "Amplification"],
    },
    {
        id: "spl-sensitivity",
        label: "Max SPL / Sensitivity",
        keys: ["Max Power / SPL", "Max SPL", "Sensitivity", "Dynamic Range"],
    },
    {
        id: "frequency-response",
        label: "Frequency Response",
        keys: ["Freq. Response", "DAC / THD+N", "Channels"],
    },
    {
        id: "anc-calibration",
        label: "ANC / Calibration",
        keys: ["ANC", "Calibration", "Crossover", "Enclosure", "Chassis"],
    },
    {
        id: "battery-io",
        label: "Battery / I/O",
        keys: [
            "Codecs / Battery",
            "Battery",
            "Inputs",
            "I/O",
            "Wireless",
            "Microphones",
            "Codecs",
            "Rating",
        ],
    },
];

function extractSpecMatches(product, keys) {
    if (!product?.specs) return [];
    return product.specs.filter(([label]) => keys.includes(label));
}

function ComparePage() {
    const { items: cartItems, addToCart } = useCart();
    const [selectedIds, setSelectedIds] = useState(DEFAULT_SELECTED_IDS);
    const [highlightDiffs, setHighlightDiffs] = useState(true);
    const [recentlyAddedSlot, setRecentlyAddedSlot] = useState(null);
    const addedTimerRef = useRef(null);

    useEffect(() => {
        return () => {
            if (addedTimerRef.current) {
                clearTimeout(addedTimerRef.current);
            }
        };
    }, []);

    const productById = useMemo(() => {
        const map = new Map();
        PRODUCTS.forEach((p) => map.set(p.id, p));
        return map;
    }, []);

    const selectedProducts = useMemo(
        () =>
            selectedIds.map(
                (id, idx) =>
                    productById.get(id) ||
                    PRODUCTS[idx % PRODUCTS.length]
            ),
        [selectedIds, productById]
    );

    const cartQtyById = useMemo(() => {
        const map = new Map();
        cartItems.forEach((item) => map.set(item.id, item.quantity));
        return map;
    }, [cartItems]);

    const isDefaultSelection = useMemo(
        () =>
            selectedIds.every((id, idx) => id === DEFAULT_SELECTED_IDS[idx]),
        [selectedIds]
    );

    const handleSelectChange = useCallback((slotIndex, nextId) => {
        playKnobTick();
        setSelectedIds((prev) => {
            const next = [...prev];
            next[slotIndex] = nextId;
            return next;
        });
    }, []);

    const handleToggleDiffs = useCallback(() => {
        playKnobTick();
        setHighlightDiffs((prev) => !prev);
    }, []);

    const handleResetDefaults = useCallback(() => {
        playKnobTick();
        setSelectedIds(DEFAULT_SELECTED_IDS);
    }, []);

    const handleAddToCart = useCallback(
        (product, slotIndex) => {
            addToCart(product);
            playPentatonicNote(slotIndex);
            setRecentlyAddedSlot(slotIndex);
            if (addedTimerRef.current) {
                clearTimeout(addedTimerRef.current);
            }
            addedTimerRef.current = setTimeout(() => {
                setRecentlyAddedSlot(null);
            }, 1300);
        },
        [addToCart]
    );

    const profileRows = useMemo(() => {
        const defs = [
            {
                id: "category",
                label: "Category",
                getCompareValue: (p) => p.categoryLabel,
                renderValue: (p) => (
                    <span className="compare-pill compare-pill--category">
                        {p.categoryLabel}
                    </span>
                ),
            },
            {
                id: "series",
                label: "Series",
                getCompareValue: (p) => p.series,
                renderValue: (p) => (
                    <span className="compare-mono-value">{p.series}</span>
                ),
            },
            {
                id: "finish",
                label: "Finish",
                getCompareValue: (p) => p.finish,
                renderValue: (p) => (
                    <span className="compare-text-value">{p.finish}</span>
                ),
            },
            {
                id: "rating",
                label: "Rating",
                getCompareValue: (p) => String(p.rating),
                renderValue: (p) => (
                    <span className="compare-rating-value">
                        <i
                            className="material-icons compare-rating-star"
                            aria-hidden="true"
                        >
                            star
                        </i>
                        <span className="compare-tabular">
                            {p.rating.toFixed(1)}
                        </span>
                        <span className="compare-rating-scale">/ 5.0</span>
                    </span>
                ),
            },
            {
                id: "anc",
                label: "Noise Cancellation",
                getCompareValue: (p) => p.anc,
                renderValue: (p) => (
                    <span
                        className={`compare-anc-badge ${
                            p.anc.toLowerCase().includes("passive")
                                ? "is-passive"
                                : "is-active-anc"
                        }`}
                    >
                        {p.anc}
                    </span>
                ),
            },
            {
                id: "connectivity",
                label: "Connectivity",
                getCompareValue: (p) =>
                    [...p.connectivity].sort().join(" | "),
                renderValue: (p) => (
                    <div className="compare-chip-stack">
                        {p.connectivity.map((conn) => (
                            <span key={conn} className="compare-conn-chip">
                                {conn}
                            </span>
                        ))}
                    </div>
                ),
            },
        ];

        return defs.map((row) => {
            const values = selectedProducts.map((p) => row.getCompareValue(p));
            const isDiff = new Set(values).size > 1;
            return { ...row, isDiff };
        });
    }, [selectedProducts]);

    const specRows = useMemo(() => {
        return HARDWARE_SPEC_ROWS.map((row) => {
            const cellMatches = selectedProducts.map((product) =>
                extractSpecMatches(product, row.keys)
            );
            const normalized = cellMatches.map((matches) =>
                matches.length > 0
                    ? matches.map(([k, v]) => `${k}: ${v}`).join(" / ")
                    : "—"
            );
            const isDiff = new Set(normalized).size > 1;
            return {
                ...row,
                cellMatches,
                isDiff,
            };
        });
    }, [selectedProducts]);

    const totalRowsCount = profileRows.length + specRows.length;
    const diffRowsCount = useMemo(
        () =>
            profileRows.filter((r) => r.isDiff).length +
            specRows.filter((r) => r.isDiff).length,
        [profileRows, specRows]
    );

    return (
        <main className="compare-page">
            <div className="compare-container">
                {/* ── Header Bar ── */}
                <header className="compare-header">
                    <div className="compare-header-left">
                        <Link to="/shop" className="compare-back-pill">
                            <i className="material-icons" aria-hidden="true">
                                arrow_back
                            </i>
                            <span>Back to Shop</span>
                        </Link>
                        <div className="compare-title-row">
                            <h1 className="compare-title">COMPARE HARDWARE</h1>
                        </div>
                        <p className="compare-subtitle">
                            Swap any hardware unit across three channels to
                            inspect acoustic architecture, drivers, and specs
                            side by side.
                        </p>
                    </div>

                    <div className="compare-header-controls">
                        <button
                            type="button"
                            role="switch"
                            aria-checked={highlightDiffs}
                            className={`synth-diff-toggle ${
                                highlightDiffs ? "is-on" : "is-off"
                            }`}
                            onClick={handleToggleDiffs}
                        >
                            <span
                                className="synth-toggle-led"
                                aria-hidden="true"
                            />
                            <span className="synth-toggle-copy">
                                <span className="synth-toggle-label">
                                    Highlight Differences
                                </span>
                                <span className="synth-toggle-meta">
                                    {highlightDiffs
                                        ? `${diffRowsCount} OF ${totalRowsCount} ROWS DIFFER`
                                        : "ALL ROWS NEUTRAL"}
                                </span>
                            </span>
                            <span
                                className="synth-rocker-track"
                                aria-hidden="true"
                            >
                                <span className="synth-rocker-thumb" />
                            </span>
                            <span
                                className="synth-toggle-state"
                                aria-hidden="true"
                            >
                                {highlightDiffs ? "ON" : "OFF"}
                            </span>
                        </button>
                    </div>
                </header>

                {/* ── 3-Column Comparison Desk ── */}
                <section
                    className="compare-desk-shell"
                    aria-label="Hardware comparison matrix"
                >
                    <div className="compare-scroll-frame">
                        <div className="compare-matrix">
                            {/* Top Row: Legend + 3 Product Cards */}
                            <div className="compare-corner-cell">
                                <div className="compare-corner-top">
                                    <span className="compare-corner-kicker">
                                        SIGNAL MATRIX
                                    </span>
                                    <h2 className="compare-corner-heading">
                                        SPEC DESK
                                    </h2>
                                    <p className="compare-corner-desc">
                                        Select any of the {PRODUCTS.length}{" "}
                                        EarCandy units to compare real hardware
                                        specifications.
                                    </p>
                                </div>

                                <div className="compare-corner-footer">
                                    <div className="compare-diff-summary">
                                        <span
                                            className={`compare-summary-dot ${
                                                highlightDiffs ? "is-lit" : ""
                                            }`}
                                            aria-hidden="true"
                                        />
                                        <span>
                                            {diffRowsCount} / {totalRowsCount}{" "}
                                            spec rows differ
                                        </span>
                                    </div>
                                    {!isDefaultSelection && (
                                        <button
                                            type="button"
                                            className="compare-reset-btn"
                                            onClick={handleResetDefaults}
                                        >
                                            <i
                                                className="material-icons"
                                                aria-hidden="true"
                                            >
                                                restart_alt
                                            </i>
                                            <span>Reset Trio</span>
                                        </button>
                                    )}
                                </div>
                            </div>

                            {selectedProducts.map((product, slotIndex) => {
                                const qtyInCart =
                                    cartQtyById.get(product.id) || 0;
                                const isJustAdded =
                                    recentlyAddedSlot === slotIndex;

                                return (
                                    <div
                                        key={`slot-${slotIndex}`}
                                        className="compare-product-col-head"
                                    >
                                        <div className="compare-channel-bar">
                                            <span className="compare-channel-badge">
                                                {CHANNEL_LABELS[slotIndex]}
                                            </span>
                                            <span className="compare-finish-tag">
                                                {product.finish}
                                            </span>
                                        </div>

                                        <div className="compare-select-wrap">
                                            <select
                                                className="compare-select"
                                                aria-label={`Select hardware for ${CHANNEL_LABELS[slotIndex]}`}
                                                value={product.id}
                                                onChange={(e) =>
                                                    handleSelectChange(
                                                        slotIndex,
                                                        e.target.value
                                                    )
                                                }
                                            >
                                                {PRODUCTS.map((option) => (
                                                    <option
                                                        key={option.id}
                                                        value={option.id}
                                                    >
                                                        {option.name} ($
                                                        {option.price.toFixed(
                                                            2
                                                        )}
                                                        )
                                                    </option>
                                                ))}
                                            </select>
                                            <i
                                                className="material-icons compare-select-chevron"
                                                aria-hidden="true"
                                            >
                                                expand_more
                                            </i>
                                        </div>

                                        <Link
                                            to={`/products/${product.id}`}
                                            className="compare-photo-frame"
                                            aria-label={`View ${product.name}`}
                                        >
                                            <img
                                                src={product.image}
                                                alt={product.name}
                                                className="compare-photo-img"
                                                loading="lazy"
                                            />
                                        </Link>

                                        <div className="compare-product-meta">
                                            <Link
                                                to={`/products/${product.id}`}
                                                className="compare-product-name"
                                            >
                                                {product.name}
                                            </Link>
                                            <div className="compare-price-row">
                                                <span className="compare-product-price compare-tabular">
                                                    ${product.price.toFixed(2)}
                                                </span>
                                                {qtyInCart > 0 && (
                                                    <span className="compare-in-cart-pill">
                                                        {qtyInCart} in cart
                                                    </span>
                                                )}
                                            </div>
                                        </div>

                                        <button
                                            type="button"
                                            className={`compare-add-btn ${
                                                isJustAdded ? "is-added" : ""
                                            }`}
                                            onClick={() =>
                                                handleAddToCart(
                                                    product,
                                                    slotIndex
                                                )
                                            }
                                        >
                                            <i
                                                className="material-icons"
                                                aria-hidden="true"
                                            >
                                                {isJustAdded
                                                    ? "check"
                                                    : "add_shopping_cart"}
                                            </i>
                                            <span>
                                                {isJustAdded
                                                    ? "Added to Cart"
                                                    : "Add to Cart"}
                                            </span>
                                        </button>
                                    </div>
                                );
                            })}

                            {/* ── Section 1: Acoustic Profile ── */}
                            <div className="compare-section-divider">
                                <span className="compare-section-title">
                                    01 // ACOUSTIC PROFILE
                                </span>
                                <span className="compare-section-note">
                                    Core Identity &amp; Connectivity
                                </span>
                            </div>

                            {profileRows.map((row) => {
                                const showDiff = highlightDiffs && row.isDiff;
                                const showSame = highlightDiffs && !row.isDiff;

                                return (
                                    <div
                                        key={row.id}
                                        className={`compare-row ${
                                            showDiff ? "is-diff-row" : ""
                                        } ${showSame ? "is-same-row" : ""}`}
                                    >
                                        <div className="compare-row-label">
                                            <span>{row.label}</span>
                                            {showDiff && (
                                                <span className="compare-diff-badge">
                                                    DIFF
                                                </span>
                                            )}
                                        </div>
                                        {selectedProducts.map(
                                            (product, slotIndex) => (
                                                <div
                                                    key={`${row.id}-${slotIndex}`}
                                                    className="compare-row-cell"
                                                >
                                                    {row.renderValue(product)}
                                                </div>
                                            )
                                        )}
                                    </div>
                                );
                            })}

                            {/* ── Section 2: Hardware Specifications ── */}
                            <div className="compare-section-divider">
                                <span className="compare-section-title">
                                    02 // HARDWARE SPECIFICATIONS
                                </span>
                                <span className="compare-section-note">
                                    Bench-Verified Technical Specs
                                </span>
                            </div>

                            {specRows.map((row) => {
                                const showDiff = highlightDiffs && row.isDiff;
                                const showSame = highlightDiffs && !row.isDiff;

                                return (
                                    <div
                                        key={row.id}
                                        className={`compare-row ${
                                            showDiff ? "is-diff-row" : ""
                                        } ${showSame ? "is-same-row" : ""}`}
                                    >
                                        <div className="compare-row-label">
                                            <span>{row.label}</span>
                                            {showDiff && (
                                                <span className="compare-diff-badge">
                                                    DIFF
                                                </span>
                                            )}
                                        </div>
                                        {row.cellMatches.map(
                                            (matches, slotIndex) => (
                                                <div
                                                    key={`${row.id}-${slotIndex}`}
                                                    className="compare-row-cell"
                                                >
                                                    {matches.length > 0 ? (
                                                        <div className="compare-spec-stack">
                                                            {matches.map(
                                                                ([
                                                                    specKey,
                                                                    specVal,
                                                                ]) => (
                                                                    <div
                                                                        key={
                                                                            specKey
                                                                        }
                                                                        className="compare-spec-entry"
                                                                    >
                                                                        <span className="compare-spec-subkey">
                                                                            {
                                                                                specKey
                                                                            }
                                                                        </span>
                                                                        <span className="compare-spec-val">
                                                                            {
                                                                                specVal
                                                                            }
                                                                        </span>
                                                                    </div>
                                                                )
                                                            )}
                                                        </div>
                                                    ) : (
                                                        <span className="compare-spec-empty">
                                                            —
                                                        </span>
                                                    )}
                                                </div>
                                            )
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </section>
            </div>
        </main>
    );
}

export default ComparePage;
