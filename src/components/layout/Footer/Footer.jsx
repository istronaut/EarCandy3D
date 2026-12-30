import { Link } from "react-router-dom";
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
                    <Link to="/shop?category=headphones">Headphones</Link>
                    <Link to="/shop?category=speakers">Speakers</Link>
                    <Link to="/shop?category=soundbars">Soundbars</Link>
                    <Link to="/shop?category=luxury">Luxury Audio</Link>
                    <Link to="/shop?category=accessories">Accessories</Link>
                </nav>

                <span className="footer-copy">© 2026 EARCANDY.CO</span>
            </div>
        </footer>
    );
}
