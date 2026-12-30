import { useState, useRef } from "react";
import { useCart } from "../../../context/CartContext";
import { playKickDrum, playKnobTick } from "../../../utils/audioSynth";
import "./ResponsiveProductCard.css";

export default function ResponsiveProductCard({ product }) {
    const { items, addToCart, updateQuantity } = useCart();
    const [showSpecs, setShowSpecs] = useState(false);
    const [isBouncing, setIsBouncing] = useState(false);
    const [rippleKey, setRippleKey] = useState(0);
    const bounceTimerRef = useRef(null);

    const cartItem = items.find((i) => i.id === product.id);
    const qty = cartItem ? cartItem.quantity : 0;

    const handlePedalPress = () => {
        playKickDrum();
        setShowSpecs((prev) => !prev);
        setRippleKey((k) => k + 1);
        setIsBouncing(false);
        if (bounceTimerRef.current) clearTimeout(bounceTimerRef.current);
        requestAnimationFrame(() => {
            setIsBouncing(true);
            bounceTimerRef.current = setTimeout(
                () => setIsBouncing(false),
                520
            );
        });
    };

    const handleAddToCart = () => {
        playKnobTick();
        addToCart(product);
    };

    const handleDecrement = () => {
        playKnobTick();
        updateQuantity(product.id, qty - 1);
    };

    const handleIncrement = () => {
        playKnobTick();
        updateQuantity(product.id, qty + 1);
    };

    const specs = product.specs ?? [];

    const renderCartControl = (isHidden) =>
        qty === 0 ? (
            <button
                type="button"
                className="whimsy-add-btn"
                tabIndex={isHidden ? -1 : 0}
                onClick={handleAddToCart}
            >
                Add to Cart
            </button>
        ) : (
            <div
                className="whimsy-qty-stepper"
                role="group"
                aria-label={`Quantity for ${product.name}`}
            >
                <button
                    type="button"
                    className="whimsy-qty-btn"
                    tabIndex={isHidden ? -1 : 0}
                    aria-label={`Decrease quantity of ${product.name}`}
                    onClick={handleDecrement}
                >
                    −
                </button>
                <span className="whimsy-qty-value" aria-live="polite">
                    {qty}
                </span>
                <button
                    type="button"
                    className="whimsy-qty-btn"
                    tabIndex={isHidden ? -1 : 0}
                    aria-label={`Increase quantity of ${product.name}`}
                    onClick={handleIncrement}
                >
                    +
                </button>
            </div>
        );

    return (
        <article
            className={`flip-card-wrap${showSpecs ? " is-specs" : ""}${isBouncing ? " is-bouncing" : ""}`}
            data-card-id={product.id}
        >
            <div className="flip-card-inner">
                {/* FRONT FACE — Bright, uncluttered sunlit studio hardware card */}
                <div
                    className="whimsy-product-card flip-face-front"
                    aria-hidden={showSpecs}
                >
                    {rippleKey > 0 && !showSpecs && (
                        <div
                            key={`front-${rippleKey}`}
                            className="pedal-sound-waves"
                            aria-hidden="true"
                        >
                            <span className="sound-wave-ring sound-wave-ring--one" />
                            <span className="sound-wave-ring sound-wave-ring--two" />
                        </div>
                    )}

                    {specs.length > 0 && (
                        <button
                            type="button"
                            className="stomp-pedal-btn"
                            onClick={handlePedalPress}
                            tabIndex={showSpecs ? -1 : 0}
                            aria-label={`Stomp pedal to view specs for ${product.name}`}
                            aria-pressed={showSpecs}
                            title="Stomp for Specs"
                        >
                            <span className="stomp-led" aria-hidden="true" />
                            <span className="stomp-tread" aria-hidden="true">
                                <span />
                                <span />
                                <span />
                            </span>
                            <span className="stomp-label">SPECS</span>
                        </button>
                    )}

                    <div className="whimsy-card-front">
                        <div className="whimsy-image-box">
                            <img
                                src={product.image}
                                alt={product.name}
                                loading="lazy"
                            />
                        </div>
                        <div className="whimsy-copy">
                            <h3 className="whimsy-product-name">
                                {product.name}
                            </h3>
                            <p className="whimsy-product-desc">
                                {product.description}
                            </p>
                        </div>
                    </div>

                    <div className="whimsy-card-footer">
                        <span className="whimsy-price">
                            ${product.price.toFixed(2)}
                        </span>
                        {renderCartControl(showSpecs)}
                    </div>
                </div>

                {/* BACK FACE — Crisp analog datasheet revealed on flip */}
                <div
                    className="whimsy-product-card flip-face-back is-specs"
                    aria-hidden={!showSpecs}
                >
                    {rippleKey > 0 && showSpecs && (
                        <div
                            key={`back-${rippleKey}`}
                            className="pedal-sound-waves"
                            aria-hidden="true"
                        >
                            <span className="sound-wave-ring sound-wave-ring--one" />
                            <span className="sound-wave-ring sound-wave-ring--two" />
                        </div>
                    )}

                    {specs.length > 0 && (
                        <button
                            type="button"
                            className="stomp-pedal-btn is-engaged"
                            onClick={handlePedalPress}
                            tabIndex={showSpecs ? 0 : -1}
                            aria-label={`Return to ${product.name} photo`}
                            aria-pressed={showSpecs}
                            title="Back to Photo"
                        >
                            <span className="stomp-led" aria-hidden="true" />
                            <span className="stomp-tread" aria-hidden="true">
                                <span />
                                <span />
                                <span />
                            </span>
                            <span className="stomp-label">BACK</span>
                        </button>
                    )}

                    <div className="whimsy-card-specs">
                        <div className="whimsy-specs-header">
                            <span className="whimsy-specs-eyebrow">
                                {product.categoryLabel || product.category}
                                {product.series ? ` · ${product.series}` : ""}
                            </span>
                            <h3 className="whimsy-product-name">
                                {product.name}
                            </h3>
                        </div>

                        <dl className="whimsy-spec-sheet">
                            {specs.map(([label, value]) => (
                                <div className="whimsy-spec-row" key={label}>
                                    <dt className="whimsy-spec-label">
                                        {label}
                                    </dt>
                                    <dd className="whimsy-spec-value">
                                        {value}
                                    </dd>
                                </div>
                            ))}
                        </dl>
                    </div>

                    <div className="whimsy-card-footer">
                        <span className="whimsy-price">
                            ${product.price.toFixed(2)}
                        </span>
                        {renderCartControl(!showSpecs)}
                    </div>
                </div>
            </div>
        </article>
    );
}
