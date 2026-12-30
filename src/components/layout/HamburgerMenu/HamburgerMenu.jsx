import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
    isSoundMuted,
    playKnobTick,
    playPentatonicNote,
    setSoundMuted,
    subscribeSoundMuted,
} from "../../../utils/audioSynth";
import "./HamburgerMenu.css";

const DRAWER_DESTINATIONS = [
    { label: "Shop", to: "/shop", note: "C5" },
    { label: "Collections", to: "/collections", note: "D5" },
    { label: "Sound Lab", to: "/sound-lab", note: "E5" },
    { label: "Compare", to: "/compare", note: "G5" },
    { label: "Our Craft", to: "/our-craft", note: "A5" },
];

const QUICK_CATEGORIES = [
    { label: "Headphones", to: "/shop?category=headphones" },
    { label: "Speakers", to: "/shop?category=speakers" },
    { label: "Soundbars", to: "/shop?category=soundbars" },
    { label: "Luxury Audio", to: "/shop?category=luxury" },
    { label: "Accessories", to: "/shop?category=accessories" },
];

export default function HamburgerMenu({ onClose }) {
    const [soundMuted, setLocalSoundMuted] = useState(() => isSoundMuted());

    useEffect(() => {
        return subscribeSoundMuted(setLocalSoundMuted);
    }, []);

    const handleDestinationClick = (idx) => {
        playPentatonicNote(idx, false);
        onClose?.();
    };

    const handleChipClick = () => {
        playKnobTick();
        onClose?.();
    };

    const handleToggleSound = () => {
        const nextMuted = !soundMuted;
        setSoundMuted(nextMuted);
        if (!nextMuted) {
            playKnobTick();
        }
    };

    return (
        <div
            className="hamburger-menu-overlay"
            onClick={(e) => e.stopPropagation()}
        >
            <nav
                className="hamburger-menu-content"
                aria-label="Mobile navigation"
            >
                <div className="drawer-deck-header">
                    <span className="drawer-deck-label">
                        SYNTH DECK // NAVIGATION
                    </span>
                    <span className="drawer-deck-dots" aria-hidden="true">
                        <span className="drawer-dot drawer-dot--mint" />
                        <span className="drawer-dot drawer-dot--gold" />
                        <span className="drawer-dot drawer-dot--coral" />
                    </span>
                </div>

                {/* Staggered Synth-Key Destinations */}
                <ul className="drawer-synth-keys">
                    {DRAWER_DESTINATIONS.map((item, idx) => (
                        <li
                            key={item.label}
                            className="drawer-synth-key-item"
                            style={{ "--key-idx": idx }}
                        >
                            <Link
                                to={item.to}
                                className="drawer-synth-key"
                                onClick={() => handleDestinationClick(idx)}
                            >
                                <span className="drawer-key-title">
                                    {item.label}
                                </span>
                                <span className="drawer-key-note">
                                    {item.note}
                                </span>
                            </Link>
                        </li>
                    ))}
                </ul>

                {/* Quick Category Chips */}
                <div className="drawer-section">
                    <span className="drawer-section-label">
                        PATCH BAY // QUICK CATEGORIES
                    </span>
                    <div className="drawer-category-chips">
                        {QUICK_CATEGORIES.map((cat) => (
                            <Link
                                key={cat.label}
                                to={cat.to}
                                className="drawer-chip"
                                onClick={handleChipClick}
                            >
                                {cat.label}
                            </Link>
                        ))}
                    </div>
                </div>

                {/* Synced Global Sound FX Flush Switch */}
                <div className="drawer-footer">
                    <button
                        type="button"
                        className={`drawer-sound-switch${soundMuted ? " is-muted" : " is-active"}`}
                        onClick={handleToggleSound}
                        aria-pressed={!soundMuted}
                    >
                        <span className="drawer-sound-left">
                            <span
                                className={`drawer-sound-led${soundMuted ? "" : " is-on"}`}
                                aria-hidden="true"
                            />
                            <i className="material-icons" aria-hidden="true">
                                {soundMuted ? "volume_off" : "volume_up"}
                            </i>
                            <span>SOUND FX</span>
                        </span>
                        <span className="drawer-sound-state">
                            {soundMuted ? "MUTED" : "ON"}
                        </span>
                    </button>

                    <div className="drawer-utility-links">
                        <Link
                            to="/cart"
                            className="drawer-utility-link"
                            onClick={handleChipClick}
                        >
                            <i className="material-icons" aria-hidden="true">
                                shopping_cart
                            </i>
                            <span>Cart</span>
                        </Link>
                        <Link
                            to="/profile"
                            className="drawer-utility-link"
                            onClick={handleChipClick}
                        >
                            <i className="material-icons" aria-hidden="true">
                                person
                            </i>
                            <span>Profile</span>
                        </Link>
                    </div>
                </div>
            </nav>
        </div>
    );
}
