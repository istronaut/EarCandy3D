import { useState, useRef, useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import { COLLECTIONS, CUSTOMISABLE_IDS } from "../data/collections";
import { PRODUCTS } from "../data/products";
import { useCart } from "../context/CartContext";
import { playKnobTick, playPentatonicNote } from "../utils/audioSynth";
import "./SeriesDetailPage.css";

export default function SeriesDetailPage() {
    const { seriesId } = useParams();
    const { addToCart } = useCart();
    const [addedId, setAddedId] = useState(null);
    const timerRef = useRef(null);

    useEffect(() => {
        window.scrollTo({ top: 0, behavior: "smooth" });
        return () => {
            if (timerRef.current) clearTimeout(timerRef.current);
        };
    }, [seriesId]);

    const series =
        COLLECTIONS.find((c) => c.id === seriesId) || COLLECTIONS[0];

    const seriesProducts = series.productIds
        .map((id) => PRODUCTS.find((p) => p.id === id))
        .filter(Boolean);

    const otherSeries = COLLECTIONS.filter((c) => c.id !== series.id);

    const handleAdd = (product, idx) => {
        addToCart(product);
        playPentatonicNote(idx % 5, false);
        setAddedId(product.id);
        if (timerRef.current) clearTimeout(timerRef.current);
        timerRef.current = setTimeout(() => setAddedId(null), 1300);
    };

    return (
        <main className="series-detail-page">
            <div className="series-detail-container">
                <Link
                    to="/collections"
                    className="series-back-link"
                    onClick={() => playKnobTick()}
                >
                    <i className="material-icons" aria-hidden="true">
                        arrow_back
                    </i>
                    <span>Back to Collections</span>
                </Link>

                {/* ── Part 1: Full Series Editorial Overview ── */}
                <section
                    className="series-hero"
                    aria-labelledby="series-hero-title"
                >
                    <div className="series-hero-copy">
                        <h1 id="series-hero-title" className="series-hero-title">
                            {series.title}
                        </h1>
                        <p className="series-hero-story">{series.story}</p>

                        <div className="series-pillars">
                            {series.philosophy.map((pillar) => (
                                <div
                                    key={pillar.heading}
                                    className="series-pillar-card"
                                >
                                    <h2>{pillar.heading}</h2>
                                    <p>{pillar.body}</p>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="series-hero-media">
                        <img src={series.heroImage} alt={series.title} />
                    </div>
                </section>

                {/* ── Part 2: Product-by-Product Walkthrough ── */}
                <section
                    className="series-walkthrough"
                    aria-label={`${series.title} Hardware Lineup`}
                >
                    <div className="series-walkthrough-head">
                        <h2>IN THIS SERIES</h2>
                    </div>

                    <div className="series-products-list">
                        {seriesProducts.map((product, idx) => {
                            const isReversed = idx % 2 === 1;
                            const isAdded = addedId === product.id;
                            const canCustomize = CUSTOMISABLE_IDS.has(
                                product.id
                            );

                            return (
                                <article
                                    key={product.id}
                                    className={`series-product-feature${isReversed ? " is-reversed" : ""}`}
                                >
                                    <div className="series-product-media">
                                        <img
                                            src={product.image}
                                            alt={product.name}
                                        />
                                    </div>

                                    <div className="series-product-info">
                                        <div className="series-product-meta">
                                            <span className="series-product-index">
                                                0{idx + 1}
                                            </span>
                                            <span className="series-product-cat">
                                                {product.categoryLabel.toUpperCase()}
                                            </span>
                                        </div>

                                        <h3 className="series-product-name">
                                            {product.name}
                                        </h3>
                                        <p className="series-product-desc">
                                            {product.description}
                                        </p>

                                        <dl className="series-product-specs">
                                            {product.specs.map(([k, v]) => (
                                                <div
                                                    key={k}
                                                    className="series-spec-row"
                                                >
                                                    <dt>{k}</dt>
                                                    <dd>{v}</dd>
                                                </div>
                                            ))}
                                        </dl>

                                        <div className="series-product-actions">
                                            <span className="series-product-price">
                                                ${product.price.toFixed(2)}
                                            </span>

                                            <div className="series-product-btns">
                                                <button
                                                    type="button"
                                                    className={`series-add-btn${isAdded ? " is-added" : ""}`}
                                                    onClick={() =>
                                                        handleAdd(product, idx)
                                                    }
                                                >
                                                    {isAdded
                                                        ? "Added ✓"
                                                        : "Add to Cart"}
                                                </button>

                                                {canCustomize && (
                                                    <Link
                                                        to={`/sound-lab/customize/${product.id}`}
                                                        className="series-custom-btn"
                                                        onClick={() =>
                                                            playKnobTick()
                                                        }
                                                    >
                                                        Customize →
                                                    </Link>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                </article>
                            );
                        })}
                    </div>
                </section>

                {/* ── Explore Other Series ── */}
                <section
                    className="series-more"
                    aria-label="Explore Other Series"
                >
                    <h2>EXPLORE OTHER SERIES</h2>
                    <div className="series-more-grid">
                        {otherSeries.map((item) => (
                            <Link
                                key={item.id}
                                to={`/collections/${item.id}`}
                                className="series-more-card"
                                onClick={() => playKnobTick()}
                            >
                                <span className="series-more-title">
                                    {item.title}
                                </span>
                                <span className="series-more-models">
                                    {item.modelsText}
                                </span>
                            </Link>
                        ))}
                    </div>
                </section>
            </div>
        </main>
    );
}
