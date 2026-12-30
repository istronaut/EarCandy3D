import { useState, useRef, useEffect, useCallback } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useCart } from "../context/CartContext";
import { playAuxPlugIn, playKnobTick } from "../utils/audioSynth";
import "./CartPage.css";

const MIN_PLUG_X = 6;
const STAGE_HEIGHT = 116;

export default function CartPage() {
    const navigate = useNavigate();
    const { items, subtotal, updateQuantity, removeItem, clearCart } =
        useCart();

    const [orderId] = useState(
        () => `EC-2026-${Math.floor(1000 + Math.random() * 9000)}`
    );
    const [customer, setCustomer] = useState({
        fullName: "Maya Lin",
        email: "maya.lin@studioaudio.co",
        address: "742 Analog Way, Suite 4B",
        city: "Portland",
        state: "OR",
        zip: "97205",
    });

    const [shippingMode, setShippingMode] = useState("standard");
    const [isPlugged, setIsPlugged] = useState(false);
    const [isDragging, setIsDragging] = useState(false);
    const [stageMetrics, setStageMetrics] = useState({
        stageWidth: 420,
        maxPlugX: 220,
        restPlugX: 24,
    });
    const [plugX, setPlugX] = useState(24);

    const stageRef = useRef(null);
    const plugRef = useRef(null);
    const gripRef = useRef(null);
    const socketFaceRef = useRef(null);

    const plugXRef = useRef(24);
    const isPluggedRef = useRef(false);
    const isDraggingRef = useRef(false);
    const confirmedRef = useRef(false);
    const rafRef = useRef(null);
    const redirectTimerRef = useRef(null);
    const dragRef = useRef({
        active: false,
        startClientX: 0,
        startPlugX: 24,
        moved: false,
    });

    const shippingCost = shippingMode === "express" ? 18 : 0;
    const total = subtotal + shippingCost;

    const measureStage = useCallback(() => {
        const stageEl = stageRef.current;
        const plugEl = plugRef.current;
        const gripEl = gripRef.current;
        const socketFaceEl = socketFaceRef.current;
        if (!stageEl || !plugEl || !gripEl || !socketFaceEl) return;

        const stageRect = stageEl.getBoundingClientRect();
        const plugRect = plugEl.getBoundingClientRect();
        const gripRect = gripEl.getBoundingClientRect();
        const socketRect = socketFaceEl.getBoundingClientRect();

        if (stageRect.width <= 0) return;

        const gripRightOffset = gripRect.right - plugRect.left;
        const socketFaceX = socketRect.left - stageRect.left;
        const maxPlugX = Math.max(
            MIN_PLUG_X + 24,
            Math.round(socketFaceX - gripRightOffset + 6)
        );
        const restPlugX = Math.min(
            26,
            Math.max(MIN_PLUG_X + 4, Math.round(maxPlugX * 0.14))
        );

        setStageMetrics({
            stageWidth: Math.round(stageRect.width),
            maxPlugX,
            restPlugX,
        });

        if (isPluggedRef.current) {
            plugXRef.current = maxPlugX;
            setPlugX(maxPlugX);
        } else if (!isDraggingRef.current) {
            const clamped = Math.min(
                maxPlugX,
                Math.max(MIN_PLUG_X, restPlugX)
            );
            plugXRef.current = clamped;
            setPlugX(clamped);
        }
    }, []);

    useEffect(() => {
        measureStage();

        const stageEl = stageRef.current;
        let observer = null;
        if (typeof ResizeObserver !== "undefined" && stageEl) {
            observer = new ResizeObserver(() => {
                measureStage();
            });
            observer.observe(stageEl);
        }

        window.addEventListener("resize", measureStage);
        return () => {
            window.removeEventListener("resize", measureStage);
            if (observer) observer.disconnect();
        };
    }, [measureStage, items.length]);

    useEffect(() => {
        return () => {
            if (rafRef.current) cancelAnimationFrame(rafRef.current);
            if (redirectTimerRef.current) {
                clearTimeout(redirectTimerRef.current);
            }
        };
    }, []);

    const cancelPlugAnimation = useCallback(() => {
        if (rafRef.current) {
            cancelAnimationFrame(rafRef.current);
            rafRef.current = null;
        }
    }, []);

    const animatePlugTo = useCallback(
        (targetX, durationMs, onComplete) => {
            cancelPlugAnimation();
            const startX = plugXRef.current;
            const delta = targetX - startX;
            if (Math.abs(delta) < 0.5 || durationMs <= 0) {
                plugXRef.current = targetX;
                setPlugX(targetX);
                if (onComplete) onComplete();
                return;
            }

            const startTime = performance.now();
            const step = (now) => {
                const elapsed = now - startTime;
                const t = Math.min(1, elapsed / durationMs);
                const eased = 1 - Math.pow(1 - t, 3);
                const currentX = startX + delta * eased;
                plugXRef.current = currentX;
                setPlugX(currentX);

                if (t < 1) {
                    rafRef.current = requestAnimationFrame(step);
                } else {
                    rafRef.current = null;
                    plugXRef.current = targetX;
                    setPlugX(targetX);
                    if (onComplete) onComplete();
                }
            };
            rafRef.current = requestAnimationFrame(step);
        },
        [cancelPlugAnimation]
    );

    const handleCustomerChange = (field) => (e) => {
        const value = e.target.value;
        setCustomer((prev) => ({ ...prev, [field]: value }));
    };

    const handleShippingChange = (mode) => {
        if (isPluggedRef.current) return;
        playKnobTick();
        setShippingMode(mode);
    };

    const completePlugIn = useCallback(() => {
        if (confirmedRef.current) return;
        confirmedRef.current = true;
        isPluggedRef.current = true;
        isDraggingRef.current = false;

        setIsDragging(false);
        setIsPlugged(true);
        plugXRef.current = stageMetrics.maxPlugX;
        setPlugX(stageMetrics.maxPlugX);
        playAuxPlugIn();

        const orderSnapshot = {
            orderId,
            items: items.map((item) => ({ ...item })),
            subtotal,
            shippingCost,
            shippingMode,
            total,
            customer: { ...customer },
            placedAt: new Date().toISOString(),
        };

        redirectTimerRef.current = setTimeout(() => {
            clearCart();
            navigate("/thank-you", {
                replace: true,
                state: { order: orderSnapshot },
            });
        }, 1100);
    }, [
        clearCart,
        customer,
        items,
        navigate,
        orderId,
        shippingCost,
        shippingMode,
        stageMetrics.maxPlugX,
        subtotal,
        total,
    ]);

    const triggerAutoPlugIn = useCallback(() => {
        if (isPluggedRef.current || confirmedRef.current) return;
        animatePlugTo(stageMetrics.maxPlugX, 240, completePlugIn);
    }, [animatePlugTo, completePlugIn, stageMetrics.maxPlugX]);

    const handlePointerDown = (e) => {
        if (isPluggedRef.current || confirmedRef.current) return;
        cancelPlugAnimation();
        e.currentTarget.setPointerCapture(e.pointerId);
        dragRef.current = {
            active: true,
            startClientX: e.clientX,
            startPlugX: plugXRef.current,
            moved: false,
        };
        isDraggingRef.current = true;
        setIsDragging(true);
    };

    const handlePointerMove = (e) => {
        if (
            !dragRef.current.active ||
            isPluggedRef.current ||
            confirmedRef.current
        ) {
            return;
        }
        const delta = e.clientX - dragRef.current.startClientX;
        if (Math.abs(delta) > 4) {
            dragRef.current.moved = true;
        }
        const nextX = Math.max(
            MIN_PLUG_X,
            Math.min(stageMetrics.maxPlugX, dragRef.current.startPlugX + delta)
        );
        plugXRef.current = nextX;
        setPlugX(nextX);

        if (nextX >= stageMetrics.maxPlugX - 14) {
            dragRef.current.active = false;
            isDraggingRef.current = false;
            setIsDragging(false);
            completePlugIn();
        }
    };

    const handlePointerUp = () => {
        if (!dragRef.current.active) return;
        const moved = dragRef.current.moved;
        dragRef.current.active = false;
        isDraggingRef.current = false;
        setIsDragging(false);

        if (!moved) {
            triggerAutoPlugIn();
        } else if (plugXRef.current >= stageMetrics.maxPlugX - 28) {
            animatePlugTo(stageMetrics.maxPlugX, 120, completePlugIn);
        } else {
            animatePlugTo(stageMetrics.restPlugX, 220);
        }
    };

    const handlePlugKeyDown = (e) => {
        if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            triggerAutoPlugIn();
        }
    };

    const progressDenom = Math.max(
        1,
        stageMetrics.maxPlugX - stageMetrics.restPlugX
    );
    const plugProgress = Math.max(
        0,
        Math.min(1, (plugX - stageMetrics.restPlugX) / progressDenom)
    );
    const cableEndX = Math.max(10, plugX + 8);
    const centerY = STAGE_HEIGHT / 2;
    const cableSagY = centerY + (1 - plugProgress) * 24;
    const cablePath = `M -4 ${centerY} C ${(cableEndX * 0.35).toFixed(1)} ${centerY}, ${(cableEndX * 0.68).toFixed(1)} ${cableSagY.toFixed(1)}, ${cableEndX.toFixed(1)} ${centerY}`;

    return (
        <main className="checkout-page">
            <div className="checkout-container">
                <div className="checkout-header">
                    <div className="checkout-header-left">
                        <Link to="/shop" className="checkout-back-pill">
                            <i className="material-icons" aria-hidden="true">
                                arrow_back
                            </i>
                            <span>Back to All Products</span>
                        </Link>
                        <h1>STUDIO CHECKOUT</h1>
                    </div>
                    <span className="checkout-slip-id">
                        ORDER SLIP // {orderId}
                    </span>
                </div>

                {items.length === 0 ? (
                    <div className="checkout-empty">
                        <i className="material-icons" aria-hidden="true">
                            cable
                        </i>
                        <h2>YOUR PATCH BAY IS EMPTY</h2>
                        <p>
                            Add some joyful audio gear to plug in &amp; check
                            out.
                        </p>
                        <Link to="/shop" className="checkout-empty-cta">
                            Explore All Products
                        </Link>
                    </div>
                ) : (
                    <div className="checkout-grid">
                        {/* LEFT: Shipping & Payment Forms */}
                        <div className="checkout-forms">
                            <section
                                className="checkout-card"
                                aria-label="Shipping Details"
                            >
                                <div className="checkout-card-header">
                                    <h2>SHIPPING DETAILS</h2>
                                    <span className="status-tag status-tag--mint">
                                        DISPATCH READY
                                    </span>
                                </div>

                                <div className="form-grid">
                                    <label className="form-field">
                                        <span>FULL NAME</span>
                                        <input
                                            type="text"
                                            value={customer.fullName}
                                            onChange={handleCustomerChange(
                                                "fullName"
                                            )}
                                        />
                                    </label>
                                    <label className="form-field">
                                        <span>EMAIL ADDRESS</span>
                                        <input
                                            type="email"
                                            value={customer.email}
                                            onChange={handleCustomerChange(
                                                "email"
                                            )}
                                        />
                                    </label>
                                    <label className="form-field form-field--full">
                                        <span>STREET ADDRESS</span>
                                        <input
                                            type="text"
                                            value={customer.address}
                                            onChange={handleCustomerChange(
                                                "address"
                                            )}
                                        />
                                    </label>
                                    <label className="form-field">
                                        <span>CITY</span>
                                        <input
                                            type="text"
                                            value={customer.city}
                                            onChange={handleCustomerChange(
                                                "city"
                                            )}
                                        />
                                    </label>
                                    <div className="form-subgrid">
                                        <label className="form-field">
                                            <span>STATE</span>
                                            <input
                                                type="text"
                                                value={customer.state}
                                                onChange={handleCustomerChange(
                                                    "state"
                                                )}
                                            />
                                        </label>
                                        <label className="form-field">
                                            <span>ZIP</span>
                                            <input
                                                type="text"
                                                value={customer.zip}
                                                onChange={handleCustomerChange(
                                                    "zip"
                                                )}
                                                className="mono-input"
                                            />
                                        </label>
                                    </div>
                                </div>

                                <div
                                    className="shipping-switches"
                                    role="radiogroup"
                                    aria-label="Shipping Speed"
                                >
                                    <button
                                        type="button"
                                        role="radio"
                                        aria-checked={
                                            shippingMode === "standard"
                                        }
                                        className="shipping-switch"
                                        onClick={() =>
                                            handleShippingChange("standard")
                                        }
                                    >
                                        <div>
                                            <strong>Standard Courier</strong>
                                            <span>3–5 business days</span>
                                        </div>
                                        <em className="ship-price ship-price--free">
                                            FREE
                                        </em>
                                    </button>
                                    <button
                                        type="button"
                                        role="radio"
                                        aria-checked={
                                            shippingMode === "express"
                                        }
                                        className="shipping-switch"
                                        onClick={() =>
                                            handleShippingChange("express")
                                        }
                                    >
                                        <div>
                                            <strong>Express Air</strong>
                                            <span>Next-day studio drop</span>
                                        </div>
                                        <em className="ship-price">$18.00</em>
                                    </button>
                                </div>
                            </section>

                            <section
                                className="checkout-card"
                                aria-label="Payment Method"
                            >
                                <div className="checkout-card-header">
                                    <h2>PAYMENT METHOD</h2>
                                    <span className="status-tag">
                                        <i
                                            className="material-icons"
                                            aria-hidden="true"
                                        >
                                            lock
                                        </i>
                                        ENCRYPTED
                                    </span>
                                </div>

                                <div className="form-grid">
                                    <label className="form-field form-field--full">
                                        <span>CARD NUMBER</span>
                                        <input
                                            type="text"
                                            defaultValue="4242  ••••  ••••  4242"
                                            className="mono-input"
                                        />
                                    </label>
                                    <label className="form-field">
                                        <span>EXPIRY</span>
                                        <input
                                            type="text"
                                            defaultValue="08 / 28"
                                            className="mono-input"
                                        />
                                    </label>
                                    <label className="form-field">
                                        <span>SECURITY CODE</span>
                                        <input
                                            type="text"
                                            defaultValue="842"
                                            className="mono-input"
                                        />
                                    </label>
                                </div>
                            </section>
                        </div>

                        {/* RIGHT: Order Summary + 3D AUX Plug Confirmation */}
                        <aside
                            className="checkout-summary-card"
                            aria-label="Order Summary"
                        >
                            <div className="checkout-card-header checkout-card-header--strong">
                                <h2>ORDER SUMMARY</h2>
                                <span className="status-tag status-tag--coral">
                                    {items.reduce(
                                        (s, i) => s + i.quantity,
                                        0
                                    )}{" "}
                                    ITEMS
                                </span>
                            </div>

                            <div className="summary-items">
                                {items.map((item) => (
                                    <div
                                        key={item.id}
                                        className="summary-item-row"
                                    >
                                        <div className="summary-item-img">
                                            <img
                                                src={item.image}
                                                alt={item.name}
                                            />
                                        </div>
                                        <div className="summary-item-info">
                                            <h3>{item.name}</h3>
                                            <p>
                                                {item.series}
                                                {item.finish
                                                    ? ` · ${item.finish}`
                                                    : ""}
                                            </p>
                                            <div className="summary-qty-bar">
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        updateQuantity(
                                                            item.id,
                                                            item.quantity - 1
                                                        )
                                                    }
                                                    aria-label={`Decrease ${item.name} quantity`}
                                                >
                                                    −
                                                </button>
                                                <span>{item.quantity}</span>
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        updateQuantity(
                                                            item.id,
                                                            item.quantity + 1
                                                        )
                                                    }
                                                    aria-label={`Increase ${item.name} quantity`}
                                                >
                                                    +
                                                </button>
                                                <button
                                                    type="button"
                                                    className="summary-remove-btn"
                                                    onClick={() =>
                                                        removeItem(item.id)
                                                    }
                                                    aria-label={`Remove ${item.name}`}
                                                >
                                                    <i
                                                        className="material-icons"
                                                        aria-hidden="true"
                                                    >
                                                        delete_outline
                                                    </i>
                                                </button>
                                            </div>
                                        </div>
                                        <span className="summary-item-price">
                                            $
                                            {(
                                                item.price * item.quantity
                                            ).toFixed(2)}
                                        </span>
                                    </div>
                                ))}
                            </div>

                            <div className="summary-totals">
                                <div className="totals-row">
                                    <span>Subtotal</span>
                                    <span className="mono-val">
                                        ${subtotal.toFixed(2)}
                                    </span>
                                </div>
                                <div className="totals-row">
                                    <span>
                                        Shipping (
                                        {shippingMode === "express"
                                            ? "Express"
                                            : "Standard"}
                                        )
                                    </span>
                                    <span
                                        className={`mono-val${shippingCost === 0 ? " is-free" : ""}`}
                                    >
                                        {shippingCost === 0
                                            ? "FREE"
                                            : `$${shippingCost.toFixed(2)}`}
                                    </span>
                                </div>
                                <div className="totals-row totals-row--grand">
                                    <strong>TOTAL</strong>
                                    <span className="mono-val">
                                        ${total.toFixed(2)}
                                    </span>
                                </div>
                            </div>

                            {/* SIGNATURE 3D AUX CORD CHECKOUT CONFIRMATION */}
                            <div
                                className={`aux-confirm-bay${isPlugged ? " is-plugged" : ""}`}
                            >
                                <div className="aux-bay-header">
                                    <div className="aux-status-group">
                                        <span className="aux-status-led" />
                                        <span className="aux-status-text">
                                            {isPlugged
                                                ? "PLUGGED IN — ORDER CONFIRMED"
                                                : "READY TO PATCH"}
                                        </span>
                                    </div>
                                    <span className="aux-hint">
                                        {isPlugged
                                            ? "LOCKED 24K TRS"
                                            : "DRAG OR CLICK PLUG"}
                                    </span>
                                </div>

                                <div
                                    className="aux-jack-stage"
                                    ref={stageRef}
                                >
                                    <div
                                        className="aux-track-guide"
                                        aria-hidden="true"
                                    />

                                    <svg
                                        viewBox={`0 0 ${stageMetrics.stageWidth} ${STAGE_HEIGHT}`}
                                        preserveAspectRatio="none"
                                        className="aux-cable-svg"
                                        aria-hidden="true"
                                    >
                                        <path
                                            d={cablePath}
                                            fill="none"
                                            stroke="#1D1B17"
                                            strokeWidth="10"
                                            strokeLinecap="round"
                                        />
                                        <path
                                            d={cablePath}
                                            fill="none"
                                            stroke="#FF5A36"
                                            strokeWidth="5"
                                            strokeDasharray="9 6"
                                            strokeLinecap="round"
                                        />
                                    </svg>

                                    {/* BACK LAYER OF 3D SOCKET HOLE (behind sliding TRS shaft) */}
                                    <div
                                        className="aux-socket-back-rim"
                                        ref={socketFaceRef}
                                        aria-hidden="true"
                                    >
                                        <span className="aux-socket-hole-well" />
                                    </div>

                                    {/* 3D Metallic 1/4" TRS AUX Plug (slides INTO the socket hole) */}
                                    <button
                                        ref={plugRef}
                                        type="button"
                                        className={`aux-plug-3d${isDragging ? " is-dragging" : ""}${isPlugged ? " is-locked" : ""}`}
                                        style={{
                                            transform: `translate3d(${plugX}px, -50%, 0)`,
                                        }}
                                        onPointerDown={handlePointerDown}
                                        onPointerMove={handlePointerMove}
                                        onPointerUp={handlePointerUp}
                                        onPointerCancel={handlePointerUp}
                                        onKeyDown={handlePlugKeyDown}
                                        aria-label="Drag or click 3D AUX plug into jack socket to confirm order"
                                    >
                                        <span className="aux-boot" />
                                        <span
                                            className="aux-grip"
                                            ref={gripRef}
                                        >
                                            <span />
                                            <span />
                                            <span />
                                            <span />
                                            <span />
                                        </span>
                                        <span className="aux-barrel" />
                                        <span className="aux-ring" />
                                        <span className="aux-sleeve" />
                                        <span className="aux-ring" />
                                        <span className="aux-tip" />
                                    </button>

                                    {/* FRONT SHROUD + CHROME HEX-NUT BEZEL (higher z-index so shaft vanishes inside!) */}
                                    <button
                                        type="button"
                                        className="aux-socket-shroud"
                                        onClick={triggerAutoPlugIn}
                                        aria-label="Confirm order jack socket"
                                    >
                                        <span
                                            className="aux-hex-bezel-front"
                                            aria-hidden="true"
                                        >
                                            <span className="aux-hex-facet-top" />
                                            <span className="aux-hex-facet-mid" />
                                            <span className="aux-hex-facet-bot" />
                                        </span>
                                        <span className="aux-bulkhead-plate">
                                            <span
                                                className="aux-plate-rivet aux-plate-rivet--top"
                                                aria-hidden="true"
                                            />
                                            <span className="aux-socket-label">
                                                {isPlugged ? (
                                                    <>
                                                        LOCKED
                                                        <br />
                                                        24K TRS
                                                    </>
                                                ) : (
                                                    <>
                                                        PLUG IN
                                                        <br />
                                                        CONFIRM
                                                    </>
                                                )}
                                            </span>
                                            <span
                                                className="aux-plate-led"
                                                aria-hidden="true"
                                            />
                                            <span
                                                className="aux-plate-rivet aux-plate-rivet--bot"
                                                aria-hidden="true"
                                            />
                                        </span>
                                    </button>
                                </div>

                                {isPlugged && (
                                    <div
                                        className="aux-confirmed-banner"
                                        role="status"
                                    >
                                        <div className="aux-confirmed-left">
                                            <i
                                                className="material-icons"
                                                aria-hidden="true"
                                            >
                                                check_circle
                                            </i>
                                            <span>
                                                PLUGGED IN — ORDER CONFIRMED
                                            </span>
                                        </div>
                                        <span className="aux-confirmed-paid">
                                            ${total.toFixed(2)} PAID
                                        </span>
                                    </div>
                                )}
                            </div>
                        </aside>
                    </div>
                )}
            </div>
        </main>
    );
}
