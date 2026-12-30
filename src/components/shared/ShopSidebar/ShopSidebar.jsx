import { useRef, useState } from "react";
import {
    PRODUCTS,
    MAX_BUDGET,
    CATEGORIES,
    SERIES_OPTIONS,
    ANC_OPTIONS,
    CONNECTIVITY_OPTIONS,
    RATING_OPTIONS,
} from "../../../data/products";
import { playKnobTick } from "../../../utils/audioSynth";
import "./ShopSidebar.css";

const countBy = (predicate) => PRODUCTS.filter(predicate).length;

const RATING_DETENTS = [
    { value: 0, angle: -105 },
    { value: 2, angle: -35 },
    { value: 3, angle: 35 },
    { value: 4, angle: 105 },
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

function RotaryBudgetKnob({ label, value, min, max, onChange }) {
    const dragRef = useRef(null);
    const [isDragging, setIsDragging] = useState(false);
    const ratio = max > 0 ? Math.min(1, Math.max(0, value / MAX_BUDGET)) : 0;
    // Sweep from -135deg ($0) to +135deg ($900)
    const angle = -135 + ratio * 270;

    const clampValue = (v) =>
        Math.round(Math.max(min, Math.min(max, v)) / 10) * 10;

    const angleToValue = (deg) =>
        clampValue(((deg + 135) / 270) * MAX_BUDGET);

    const handlePointerDown = (e) => {
        e.currentTarget.setPointerCapture(e.pointerId);
        const rect = e.currentTarget.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        const distFromCenter = Math.hypot(e.clientX - cx, e.clientY - cy);

        let initialAngle = angle;
        let initialVal = value;

        if (distFromCenter >= 6) {
            initialAngle = getPointerAngle(e.clientX, e.clientY, rect, 135, null);
            initialVal = angleToValue(initialAngle);
            if (initialVal !== value) {
                playKnobTick();
                onChange(initialVal);
            }
        }

        dragRef.current = {
            lastAngle: initialAngle,
            lastVal: initialVal,
        };
        setIsDragging(true);
    };

    const handlePointerMove = (e) => {
        if (!dragRef.current) return;
        const rect = e.currentTarget.getBoundingClientRect();
        const nextAngle = getPointerAngle(
            e.clientX,
            e.clientY,
            rect,
            135,
            dragRef.current.lastAngle
        );
        dragRef.current.lastAngle = nextAngle;
        const nextVal = angleToValue(nextAngle);
        if (nextVal !== dragRef.current.lastVal) {
            dragRef.current.lastVal = nextVal;
            playKnobTick();
            onChange(nextVal);
        }
    };

    const handlePointerEnd = () => {
        if (dragRef.current) {
            dragRef.current = null;
            setIsDragging(false);
        }
    };

    return (
        <div className="budget-knob-unit">
            <span className="budget-knob-label">{label}</span>
            <div className="budget-knob-dial-wrap">
                <svg
                    viewBox="0 0 72 72"
                    className="budget-knob-ticks"
                    aria-hidden="true"
                >
                    <circle
                        cx="36"
                        cy="36"
                        r="32"
                        fill="none"
                        stroke="#E3BEB6"
                        strokeWidth="1.5"
                        strokeDasharray="2 5.2"
                    />
                    <line
                        x1="12"
                        y1="58"
                        x2="17"
                        y2="53"
                        stroke="#1D1B17"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                    />
                    <line
                        x1="36"
                        y1="3"
                        x2="36"
                        y2="8"
                        stroke="#B52603"
                        strokeWidth="2"
                        strokeLinecap="round"
                    />
                    <line
                        x1="60"
                        y1="58"
                        x2="55"
                        y2="53"
                        stroke="#1D1B17"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                    />
                </svg>
                <div
                    role="slider"
                    tabIndex={0}
                    aria-label={`${label} budget rotary knob`}
                    aria-valuemin={0}
                    aria-valuemax={MAX_BUDGET}
                    aria-valuenow={value}
                    className={`budget-knob-well${isDragging ? " is-dragging" : ""}`}
                    onPointerDown={handlePointerDown}
                    onPointerMove={handlePointerMove}
                    onPointerUp={handlePointerEnd}
                    onPointerCancel={handlePointerEnd}
                    onKeyDown={(e) => {
                        if (e.key === "ArrowUp" || e.key === "ArrowRight") {
                            e.preventDefault();
                            playKnobTick();
                            onChange(clampValue(value + 20));
                        } else if (
                            e.key === "ArrowDown" ||
                            e.key === "ArrowLeft"
                        ) {
                            e.preventDefault();
                            playKnobTick();
                            onChange(clampValue(value - 20));
                        }
                    }}
                >
                    <span
                        className="budget-knob-cap"
                        style={{ transform: `rotate(${angle}deg)` }}
                    >
                        <span className="budget-knob-pointer" />
                    </span>
                </div>
            </div>
            <div className="budget-knob-input-wrap">
                <span className="budget-dollar">$</span>
                <input
                    type="number"
                    min={0}
                    max={MAX_BUDGET}
                    value={value}
                    aria-label={`${label} budget in dollars`}
                    onChange={(e) => {
                        const parsed = Number(e.target.value);
                        if (!Number.isNaN(parsed)) {
                            onChange(Math.max(min, Math.min(max, parsed)));
                        }
                    }}
                />
            </div>
        </div>
    );
}

const ShopSidebar = ({
    filters,
    onFiltersChange,
    onReset,
    isOpen = false,
    onClose,
    resultCount = 0,
}) => {
    const [minPrice, maxPrice] = filters.priceRange;
    const ratingDragRef = useRef(null);
    const suppressRatingClickRef = useRef(false);
    const [isRatingDragging, setIsRatingDragging] = useState(false);

    const toggleMulti = (field, value) => {
        playKnobTick();
        const current = filters[field];
        const next = current.includes(value)
            ? current.filter((item) => item !== value)
            : [...current, value];
        onFiltersChange({ ...filters, [field]: next });
    };

    const handleCycleRating = () => {
        playKnobTick();
        const idx = RATING_OPTIONS.indexOf(filters.rating);
        const next = RATING_OPTIONS[(idx + 1) % RATING_OPTIONS.length];
        onFiltersChange({ ...filters, rating: next });
    };

    const ratingAngle =
        filters.rating === 0
            ? -105
            : filters.rating === 2
              ? -35
              : filters.rating === 3
                ? 35
                : 105;

    const handleRatingPointerDown = (e) => {
        e.currentTarget.setPointerCapture(e.pointerId);
        ratingDragRef.current = {
            startX: e.clientX,
            startY: e.clientY,
            dragged: false,
            lastAngle: ratingAngle,
            lastRating: filters.rating,
        };
    };

    const handleRatingPointerMove = (e) => {
        const drag = ratingDragRef.current;
        if (!drag) return;

        if (!drag.dragged) {
            if (Math.hypot(e.clientX - drag.startX, e.clientY - drag.startY) <= 5) {
                return;
            }
            drag.dragged = true;
            setIsRatingDragging(true);
        }

        const rect = e.currentTarget.getBoundingClientRect();
        const nextAngle = getPointerAngle(
            e.clientX,
            e.clientY,
            rect,
            105,
            drag.lastAngle
        );
        drag.lastAngle = nextAngle;

        const nearest = RATING_DETENTS.reduce((best, curr) =>
            Math.abs(curr.angle - nextAngle) < Math.abs(best.angle - nextAngle)
                ? curr
                : best
        );

        if (nearest.value !== drag.lastRating) {
            drag.lastRating = nearest.value;
            playKnobTick();
            onFiltersChange({ ...filters, rating: nearest.value });
        }
    };

    const handleRatingPointerEnd = () => {
        const drag = ratingDragRef.current;
        if (!drag) return;
        if (drag.dragged) {
            suppressRatingClickRef.current = true;
        }
        ratingDragRef.current = null;
        setIsRatingDragging(false);
    };

    const handleRatingClick = () => {
        if (suppressRatingClickRef.current) {
            suppressRatingClickRef.current = false;
            return;
        }
        handleCycleRating();
    };

    return (
        <>
            {isOpen && (
                <div
                    className="sidebar-backdrop"
                    onClick={onClose}
                    aria-hidden="true"
                />
            )}
            <aside
                className={`shop-sidebar${isOpen ? " is-open" : ""}`}
                aria-label="Patch Bay Filters"
            >
                <div className="sidebar-header">
                    <div className="sidebar-title-wrap">
                        <span className="sidebar-led" aria-hidden="true" />
                        <span className="sidebar-title">PATCH BAY</span>
                    </div>
                    <div className="sidebar-header-actions">
                        <button
                            type="button"
                            className="reset-filters-link"
                            onClick={() => {
                                playKnobTick();
                                onReset();
                            }}
                        >
                            Reset Patch
                        </button>
                        {onClose && (
                            <button
                                type="button"
                                className="sidebar-close-btn"
                                onClick={onClose}
                                aria-label="Close filters"
                            >
                                <i
                                    className="material-icons"
                                    aria-hidden="true"
                                >
                                    close
                                </i>
                            </button>
                        )}
                    </div>
                </div>

                <div className="sidebar-scroll-body">
                    {/* CATEGORY */}
                    <section className="filter-group">
                        <h2 className="filter-group-title">CATEGORY</h2>
                        <div className="synth-grid synth-grid--two">
                            {CATEGORIES.map((cat, idx) => {
                                const active = filters.categories.includes(
                                    cat.value
                                );
                                const isFull =
                                    idx === CATEGORIES.length - 1 &&
                                    CATEGORIES.length % 2 === 1;
                                return (
                                    <button
                                        key={cat.value}
                                        type="button"
                                        aria-pressed={active}
                                        className={`synth-btn${isFull ? " synth-btn--full" : ""}`}
                                        onClick={() =>
                                            toggleMulti("categories", cat.value)
                                        }
                                    >
                                        <span className="synth-btn-left">
                                            <span className="synth-led" />
                                            <span className="synth-label">
                                                {cat.label}
                                            </span>
                                        </span>
                                        <span className="synth-count">
                                            {countBy(
                                                (p) => p.category === cat.value
                                            )}
                                        </span>
                                    </button>
                                );
                            })}
                        </div>
                    </section>

                    {/* BUDGET — Dual Interactive Rotary Knobs */}
                    <section className="filter-group filter-group--divided">
                        <div className="filter-group-header">
                            <h2 className="filter-group-title">BUDGET KNOBS</h2>
                            <span className="filter-group-hint">
                                DRAG OR TYPE
                            </span>
                        </div>
                        <div className="budget-knobs-row">
                            <RotaryBudgetKnob
                                label="MIN"
                                value={minPrice}
                                min={0}
                                max={Math.max(0, maxPrice - 10)}
                                onChange={(val) =>
                                    onFiltersChange({
                                        ...filters,
                                        priceRange: [val, maxPrice],
                                    })
                                }
                            />
                            <RotaryBudgetKnob
                                label="MAX"
                                value={maxPrice}
                                min={Math.min(MAX_BUDGET, minPrice + 10)}
                                max={MAX_BUDGET}
                                onChange={(val) =>
                                    onFiltersChange({
                                        ...filters,
                                        priceRange: [minPrice, val],
                                    })
                                }
                            />
                        </div>
                    </section>

                    {/* SERIES */}
                    <section className="filter-group filter-group--divided">
                        <h2 className="filter-group-title">SERIES</h2>
                        <div className="synth-grid synth-grid--two">
                            {SERIES_OPTIONS.map((series, idx) => {
                                const active = filters.series.includes(series);
                                const isFull =
                                    idx === SERIES_OPTIONS.length - 1 &&
                                    SERIES_OPTIONS.length % 2 === 1;
                                return (
                                    <button
                                        key={series}
                                        type="button"
                                        aria-pressed={active}
                                        className={`synth-btn${isFull ? " synth-btn--full" : ""}`}
                                        onClick={() =>
                                            toggleMulti("series", series)
                                        }
                                    >
                                        <span className="synth-btn-left">
                                            <span className="synth-led" />
                                            <span className="synth-label">
                                                {series}
                                            </span>
                                        </span>
                                        <span className="synth-count">
                                            {countBy(
                                                (p) => p.series === series
                                            )}
                                        </span>
                                    </button>
                                );
                            })}
                        </div>
                    </section>

                    {/* NOISE CANCELLATION */}
                    <section className="filter-group filter-group--divided">
                        <h2 className="filter-group-title">
                            NOISE CANCELLATION
                        </h2>
                        <div className="synth-grid synth-grid--two">
                            {ANC_OPTIONS.map((anc) => {
                                const active = filters.anc.includes(anc.value);
                                return (
                                    <button
                                        key={anc.value}
                                        type="button"
                                        aria-pressed={active}
                                        className={`synth-btn${anc.fullWidth ? " synth-btn--full" : ""}`}
                                        onClick={() =>
                                            toggleMulti("anc", anc.value)
                                        }
                                    >
                                        <span className="synth-btn-left">
                                            <span className="synth-led" />
                                            <span className="synth-label">
                                                {anc.label}
                                            </span>
                                        </span>
                                        <span className="synth-count">
                                            {countBy((p) => p.anc === anc.value)}
                                        </span>
                                    </button>
                                );
                            })}
                        </div>
                    </section>

                    {/* CONNECTIVITY */}
                    <section className="filter-group filter-group--divided">
                        <h2 className="filter-group-title">CONNECTIVITY</h2>
                        <div className="synth-grid synth-grid--two">
                            {CONNECTIVITY_OPTIONS.map((conn) => {
                                const active =
                                    filters.connectivity.includes(conn);
                                return (
                                    <button
                                        key={conn}
                                        type="button"
                                        aria-pressed={active}
                                        className="synth-btn synth-btn--compact"
                                        onClick={() =>
                                            toggleMulti("connectivity", conn)
                                        }
                                    >
                                        <span className="synth-btn-left">
                                            <span className="synth-led" />
                                            <span className="synth-label">
                                                {conn}
                                            </span>
                                        </span>
                                    </button>
                                );
                            })}
                        </div>
                    </section>

                    {/* RATING — Recessed Rotary Rating Dial */}
                    <section className="filter-group filter-group--divided">
                        <h2 className="filter-group-title">RATING DIAL</h2>
                        <div className="rating-dial-panel">
                            <button
                                type="button"
                                className={`rating-knob-well${isRatingDragging ? " is-dragging" : ""}`}
                                onPointerDown={handleRatingPointerDown}
                                onPointerMove={handleRatingPointerMove}
                                onPointerUp={handleRatingPointerEnd}
                                onPointerCancel={handleRatingPointerEnd}
                                onClick={handleRatingClick}
                                aria-label="Turn or click to select minimum customer rating"
                            >
                                <span
                                    className="rating-knob-cap"
                                    style={{
                                        transform: `rotate(${ratingAngle}deg)`,
                                    }}
                                >
                                    <span className="rating-knob-pointer" />
                                </span>
                            </button>
                            <div className="rating-detents">
                                {RATING_OPTIONS.map((r) => (
                                    <button
                                        key={r}
                                        type="button"
                                        aria-pressed={filters.rating === r}
                                        className="rating-detent-btn"
                                        onClick={() => {
                                            playKnobTick();
                                            onFiltersChange({
                                                ...filters,
                                                rating: r,
                                            });
                                        }}
                                    >
                                        {r === 0 ? "All" : `${r}★+`}
                                    </button>
                                ))}
                            </div>
                        </div>
                    </section>
                </div>

                {onClose && (
                    <div className="sidebar-mobile-footer">
                        <button
                            type="button"
                            className="sidebar-apply-btn"
                            onClick={onClose}
                        >
                            Show {resultCount}{" "}
                            {resultCount === 1 ? "Product" : "Products"}
                        </button>
                    </div>
                )}
            </aside>
        </>
    );
};

export default ShopSidebar;
