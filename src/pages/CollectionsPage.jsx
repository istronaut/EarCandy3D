import { Link } from "react-router-dom";
import { COLLECTIONS } from "../data/collections";
import "./CollectionsPage.css";

export default function CollectionsPage() {
    return (
        <main className="collections-page">
            <div className="collections-container">
                <section className="collections-header-block">
                    <div className="collections-header-copy">
                        <h1 className="collections-title">
                            EARCANDY COLLECTIONS
                        </h1>
                        <p className="collections-subtitle">
                            Five distinct sonic personalities housed in sunlit
                            aluminum, hand-braided cordage, and tactile analog
                            hardware.
                        </p>
                    </div>
                </section>

                {/* 12-Column Editorial Record Sleeve Grid */}
                <section
                    className="sleeves-grid"
                    aria-label="EarCandy Collection Sleeves"
                >
                    {COLLECTIONS.map((sleeve) => (
                        <article
                            key={sleeve.id}
                            className={`sleeve-card${sleeve.featured ? " sleeve-card--featured" : " sleeve-card--standard"}`}
                        >
                            <div
                                className={`sleeve-media${sleeve.featured ? " sleeve-media--triple" : " sleeve-media--double"}`}
                            >
                                {sleeve.featured ? (
                                    <>
                                        <img
                                            src={sleeve.collageImages[0].src}
                                            alt={sleeve.collageImages[0].alt}
                                            className="sleeve-img sleeve-img--hero"
                                        />
                                        <div className="sleeve-img-stack">
                                            <img
                                                src={
                                                    sleeve.collageImages[1].src
                                                }
                                                alt={
                                                    sleeve.collageImages[1].alt
                                                }
                                                className="sleeve-img sleeve-img--stack-top"
                                            />
                                            <img
                                                src={
                                                    sleeve.collageImages[2].src
                                                }
                                                alt={
                                                    sleeve.collageImages[2].alt
                                                }
                                                className="sleeve-img"
                                            />
                                        </div>
                                    </>
                                ) : (
                                    <>
                                        <img
                                            src={sleeve.collageImages[0].src}
                                            alt={sleeve.collageImages[0].alt}
                                            className="sleeve-img sleeve-img--split-left"
                                        />
                                        <img
                                            src={sleeve.collageImages[1].src}
                                            alt={sleeve.collageImages[1].alt}
                                            className="sleeve-img"
                                        />
                                    </>
                                )}
                            </div>

                            <div className="sleeve-body">
                                <div className="sleeve-copy">
                                    <div className="sleeve-title-row">
                                        <h2 className="sleeve-title">
                                            {sleeve.title}
                                        </h2>
                                    </div>
                                    <p className="sleeve-desc">
                                        {sleeve.shortDesc}
                                    </p>
                                </div>

                                <div className="sleeve-footer">
                                    <span className="sleeve-models">
                                        {sleeve.modelsText}
                                    </span>
                                    <Link
                                        to={`/collections/${sleeve.id}`}
                                        className={`sleeve-cta sleeve-cta--${sleeve.ctaVariant}`}
                                    >
                                        <span>Explore Series</span>
                                        <i
                                            className="material-icons"
                                            aria-hidden="true"
                                        >
                                            arrow_forward
                                        </i>
                                    </Link>
                                </div>
                            </div>
                        </article>
                    ))}
                </section>
            </div>
        </main>
    );
}
