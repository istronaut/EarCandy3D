import { useState, useRef } from "react";
import { useCart } from "../../../context/CartContext";
import { playKickDrum } from "../../../utils/audioSynth";
import "./ResponsiveProductCard.css";

export default function ResponsiveProductCard({ product }) {
    const { addToCart } = useCart();
    const [showSpecs, setShowSpecs] = useState(false);
    const [isBouncing, setIsBouncing] = useState(false);
    const [rippleKey, setRippleKey] = useState(0);
    const [added, setAdded] = useState(false);
    const bounceTimerRef = useRef(null);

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
        addToCart(product);
        setAdded(true);
        setTimeout(() => setAdded(false), 1200);
    };

    const specs = product.specs ?? [];

    return (
        <article
            className={`whimsy-product-card${showSpecs ? " is-specs" : ""}${isBouncing ? " is-bouncing" : ""}`}
            data-card-id={product.id}
        >
            {/* Expanding concentric sound-wave ripples triggered by the kick-drum pedal */}
            {rippleKey > 0 && (
                <div
                    key={rippleKey}
                    className="pedal-sound-waves"
                    aria-hidden="true"
                >
                    <span className="sound-wave-ring sound-wave-ring--one" />
                    <span className="sound-wave-ring sound-wave-ring--two" />
                </div>
            )}

            {/* Embedded Stompbox / Kick-Drum Pedal Switch */}
            {specs.length > 0 && (
                <button
                    type="button"
                    className={`stomp-pedal-btn${showSpecs ? " is-engaged" : ""}`}
                    onClick={handlePedalPress}
                    aria-label={
                        showSpecs
                            ? `Return to ${product.name} photo`
                            : `Stomp pedal to view specs for ${product.name}`
                    }
                    aria-pressed={showSpecs}
                    title={showSpecs ? "Back to Photo" : "Stomp for Specs"}
                >
                    <span className="stomp-led" aria-hidden="true" />
                    <span className="stomp-tread" aria-hidden="true">
                        <span />
                        <span />
                        <span />
                    </span>
                    <span className="stomp-label">
                        {showSpecs ? "BACK" : "SPECS"}
                    </span>
                </button>
            )}

            {!showSpecs ? (
                /* FRONT VIEW — Bright, uncluttered sunlit studio hardware card */
                <div className="whimsy-card-front">
                    <div className="whimsy-image-box">
                        <img
                            src={product.image}
                            alt={product.name}
                            loading="lazy"
                        />
                    </div>
                    <div className="whimsy-copy">
                        <h3 className="whimsy-product-name">{product.name}</h3>
                        <p className="whimsy-product-desc">
                            {product.description}
                        </p>
                    </div>
                </div>
            ) : (
                /* SPECS VIEW — Crisp analog datasheet revealed on kick-drum bounce */
                <div className="whimsy-card-specs">
                    <div className="whimsy-specs-header">
                        <span className="whimsy-specs-eyebrow">
                            {product.categoryLabel || product.category}
                            {product.series ? ` · ${product.series}` : ""}
                        </span>
                        <h3 className="whimsy-product-name">{product.name}</h3>
                    </div>

                    <dl className="whimsy-spec-sheet">
                        {specs.map(([label, value]) => (
                            <div className="whimsy-spec-row" key={label}>
                                <dt className="whimsy-spec-label">{label}</dt>
                                <dd className="whimsy-spec-value">{value}</dd>
                            </div>
                        ))}
                    </dl>
                </div>
            )}

            <div className="whimsy-card-footer">
                <span className="whimsy-price">
                    ${product.price.toFixed(2)}
                </span>
                <button
                    type="button"
                    className={`whimsy-add-btn${added ? " is-added" : ""}`}
                    onClick={handleAddToCart}
                >
                    {added ? "Added!" : "Add to Cart"}
                </button>
            </div>
        </article>
    );
}
