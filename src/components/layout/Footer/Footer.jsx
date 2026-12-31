import { Link } from "react-router-dom";
import { SHOP_CATEGORIES } from "../../../data/navigation";
import "./Footer.css";

export default function Footer() {
    return (
        <footer className="Footer">
            <div className="footer-inner">
                <div className="footer-brand-block">
                    <span className="footer-wordmark">EARCANDY.CO</span>
                    <span className="footer-tagline">
                        Joyful Analog Acoustic Hardware
                    </span>
                </div>

                <nav className="footer-links" aria-label="Footer">
                    {SHOP_CATEGORIES.map((cat) => (
                        <Link key={cat.label} to={cat.to}>
                            {cat.label}
                        </Link>
                    ))}
                </nav>

                <span className="footer-copy">© 2026 EARCANDY.CO</span>
            </div>
        </footer>
    );
}
