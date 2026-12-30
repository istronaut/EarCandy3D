import { Link } from "react-router-dom";
import { PRODUCTS } from "../data/products";
import "./ProductShowcase.css";

const SPOTLIGHT_IDS = [
    { id: "bassbeast-x", tone: "coral", tag: "AUDIPHILIC", action: "Audition" },
    { id: "crystalsound-pro", tone: "mint", tag: "XMZ WIRELESS", action: "Explore" },
    { id: "soundwave-elite", tone: "coral", tag: "AUDIPHILIC", action: "Explore" },
    { id: "luxury-audio-master", tone: "gold", tag: "XMZ FLAGSHIP", action: "Explore" },
];

export default function ProductShowcase() {
    const spotlight = SPOTLIGHT_IDS.map((meta) => ({
        ...meta,
        product: PRODUCTS.find((p) => p.id === meta.id),
    })).filter((entry) => entry.product);

    return (
        <section
            className="spotlight-section"
            aria-label="Featured Hardware Showcase"
        >
            <div className="spotlight-inner">
                <div className="spotlight-header">
                    <div>
                        <span className="spotlight-eyebrow">
                            PATCH BAY // SPOTLIGHT
                        </span>
                        <h2 className="spotlight-title">
                            BUILT FOR PLAYFUL LISTENING
                        </h2>
                    </div>

                    <div className="spotlight-wave-pill" aria-hidden="true">
                        <span className="wave-dot" />
                        <svg viewBox="0 0 180 28" className="wave-svg">
                            <path
                                d="M 0 14 Q 15 2, 30 14 T 60 14 T 90 14 T 120 14 T 150 14 T 180 14"
                                fill="none"
                                stroke="#B52603"
                                strokeWidth="2.5"
                                strokeLinecap="round"
                            />
                        </svg>
                        <span className="wave-rate">44.1 kHz</span>
                    </div>
                </div>

                <div className="spotlight-grid">
                    {spotlight.map(({ product, tone, tag, action }) => (
                        <Link
                            key={product.id}
                            to={`/shop?category=${product.category}`}
                            className={`spotlight-card spotlight-card--${tone}`}
                        >
                            <div className="spotlight-card-top">
                                <div className="spotlight-card-img">
                                    <img
                                        src={product.image}
                                        alt={product.name}
                                        loading="lazy"
                                    />
                                </div>
                                <div className="spotlight-card-copy">
                                    <span className="spotlight-card-tag">
                                        {tag}
                                    </span>
                                    <h3>{product.name}</h3>
                                    <p>{product.description}</p>
                                </div>
                            </div>

                            <div className="spotlight-card-footer">
                                <span className="spotlight-card-price">
                                    ${product.price.toFixed(2)}
                                </span>
                                <span className="spotlight-card-link">
                                    <span>{action}</span>
                                    <i
                                        className="material-icons"
                                        aria-hidden="true"
                                    >
                                        arrow_forward
                                    </i>
                                </span>
                            </div>
                        </Link>
                    ))}
                </div>
            </div>
        </section>
    );
}
