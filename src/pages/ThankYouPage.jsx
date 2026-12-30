import { useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import "./ThankYouPage.css";

export default function ThankYouPage() {
    const location = useLocation();
    const order = location.state?.order ?? null;

    useEffect(() => {
        window.scrollTo(0, 0);
    }, []);

    const shippingLabel =
        order?.shippingMode === "express"
            ? "Express Air · Next-day studio drop"
            : "Standard Courier · 3–5 business days";

    return (
        <main className="thankyou-page">
            <div className="thankyou-container">
                <article
                    className="thankyou-receipt-card"
                    aria-label="Order Confirmation Receipt"
                >
                    <header className="thankyou-hero">
                        <div className="thankyou-badge" role="status">
                            <span
                                className="thankyou-badge-led"
                                aria-hidden="true"
                            />
                            <span>24K TRS LOCKED // ORDER CONFIRMED</span>
                        </div>

                        <h1>THANK YOU FOR PLUGGING IN.</h1>

                        <p className="thankyou-subtitle">
                            {order
                                ? `Your EarCandy3D gear is locked in for studio calibration and dispatch. A receipt has been routed to ${order.customer?.email || "your inbox"}.`
                                : "Your EarCandy3D studio order is confirmed and queued for acoustic calibration and dispatch."}
                        </p>

                        <div className="thankyou-meta-strip">
                            <div className="thankyou-meta-cell">
                                <span className="thankyou-meta-label">
                                    ORDER ID
                                </span>
                                <span className="thankyou-meta-value">
                                    {order?.orderId || "EC-2026-DISPATCH"}
                                </span>
                            </div>
                            <div className="thankyou-meta-cell">
                                <span className="thankyou-meta-label">
                                    SIGNAL STATUS
                                </span>
                                <span className="thankyou-meta-value thankyou-meta-value--mint">
                                    PATCHED &amp; PAID
                                </span>
                            </div>
                            {order && (
                                <div className="thankyou-meta-cell">
                                    <span className="thankyou-meta-label">
                                        TOTAL CHARGED
                                    </span>
                                    <span className="thankyou-meta-value">
                                        ${order.total.toFixed(2)}
                                    </span>
                                </div>
                            )}
                        </div>
                    </header>

                    {order ? (
                        <div className="thankyou-body-grid">
                            <section
                                className="thankyou-section"
                                aria-label="Purchased Hardware"
                            >
                                <div className="thankyou-section-header">
                                    <h2>HARDWARE MANIFEST</h2>
                                    <span className="thankyou-count-pill">
                                        {order.items.reduce(
                                            (sum, item) => sum + item.quantity,
                                            0
                                        )}{" "}
                                        UNITS
                                    </span>
                                </div>

                                <div className="thankyou-items-list">
                                    {order.items.map((item) => (
                                        <div
                                            key={item.id}
                                            className="thankyou-item-row"
                                        >
                                            <div className="thankyou-item-thumb">
                                                <img
                                                    src={item.image}
                                                    alt={item.name}
                                                />
                                            </div>
                                            <div className="thankyou-item-info">
                                                <h3>{item.name}</h3>
                                                <p>
                                                    {item.series}
                                                    {item.finish
                                                        ? ` · ${item.finish}`
                                                        : ""}
                                                </p>
                                                <span className="thankyou-item-qty">
                                                    QTY {item.quantity}
                                                </span>
                                            </div>
                                            <span className="thankyou-item-price">
                                                $
                                                {(
                                                    item.price * item.quantity
                                                ).toFixed(2)}
                                            </span>
                                        </div>
                                    ))}
                                </div>

                                <div className="thankyou-totals">
                                    <div className="thankyou-total-row">
                                        <span>Subtotal</span>
                                        <span className="thankyou-mono">
                                            ${order.subtotal.toFixed(2)}
                                        </span>
                                    </div>
                                    <div className="thankyou-total-row">
                                        <span>
                                            Shipping (
                                            {order.shippingMode === "express"
                                                ? "Express"
                                                : "Standard"}
                                            )
                                        </span>
                                        <span
                                            className={`thankyou-mono${order.shippingCost === 0 ? " is-free" : ""}`}
                                        >
                                            {order.shippingCost === 0
                                                ? "FREE"
                                                : `$${order.shippingCost.toFixed(2)}`}
                                        </span>
                                    </div>
                                    <div className="thankyou-total-row thankyou-total-row--grand">
                                        <strong>TOTAL PAID</strong>
                                        <span className="thankyou-mono">
                                            ${order.total.toFixed(2)}
                                        </span>
                                    </div>
                                </div>
                            </section>

                            <section
                                className="thankyou-section thankyou-section--dispatch"
                                aria-label="Shipping Summary"
                            >
                                <div className="thankyou-section-header">
                                    <h2>STUDIO DISPATCH</h2>
                                    <span className="thankyou-dispatch-tag">
                                        QUEUED
                                    </span>
                                </div>

                                <dl className="thankyou-dispatch-list">
                                    <div>
                                        <dt>RECIPIENT</dt>
                                        <dd>
                                            {order.customer?.fullName ||
                                                "Studio Customer"}
                                        </dd>
                                    </div>
                                    <div>
                                        <dt>CONFIRMATION EMAIL</dt>
                                        <dd className="thankyou-mono">
                                            {order.customer?.email || "—"}
                                        </dd>
                                    </div>
                                    <div>
                                        <dt>DESTINATION</dt>
                                        <dd>
                                            {order.customer?.address}
                                            <br />
                                            {[
                                                order.customer?.city,
                                                order.customer?.state,
                                            ]
                                                .filter(Boolean)
                                                .join(", ")}{" "}
                                            {order.customer?.zip}
                                        </dd>
                                    </div>
                                    <div>
                                        <dt>COURIER MODE</dt>
                                        <dd>{shippingLabel}</dd>
                                    </div>
                                </dl>

                                <div className="thankyou-jack-stamp">
                                    <span
                                        className="hex-socket thankyou-stamp-hex"
                                        aria-hidden="true"
                                    >
                                        <span className="thankyou-stamp-core" />
                                    </span>
                                    <div>
                                        <strong>
                                            Hand-Checked Before Dispatch
                                        </strong>
                                        <span>
                                            Every driver &amp; 24K TRS jack is
                                            frequency-swept in our Portland lab.
                                        </span>
                                    </div>
                                </div>
                            </section>
                        </div>
                    ) : (
                        <div className="thankyou-fallback-box">
                            <i className="material-icons" aria-hidden="true">
                                verified
                            </i>
                            <p>
                                Looking for a fresh piece of tactile audio gear?
                                Jump back into the catalog to audition our
                                latest acoustic instruments.
                            </p>
                        </div>
                    )}

                    <footer className="thankyou-actions">
                        <Link
                            to="/shop"
                            className="thankyou-btn thankyou-btn--primary"
                        >
                            <span>Explore More Gear</span>
                            <i className="material-icons" aria-hidden="true">
                                arrow_forward
                            </i>
                        </Link>
                        <Link
                            to="/"
                            className="thankyou-btn thankyou-btn--secondary"
                        >
                            <span>Back to Home</span>
                        </Link>
                    </footer>
                </article>
            </div>
        </main>
    );
}
