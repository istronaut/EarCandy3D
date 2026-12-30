import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import HamburgerMenu from "../HamburgerMenu/HamburgerMenu";
import { useCart } from "../../../context/CartContext";
import {
    isSoundMuted,
    playKnobTick,
    playPentatonicNote,
    setSoundMuted,
    subscribeSoundMuted,
} from "../../../utils/audioSynth";
import "./Header.css";

const NAV_ITEMS = [
    { label: "Shop", to: "/shop", note: "C5", hasDropdown: true },
    { label: "Collections", to: "/collections", note: "D5" },
    { label: "Sound Lab", to: "/sound-lab", note: "E5" },
    { label: "Compare", to: "/compare", note: "G5" },
    { label: "Our Craft", to: "/our-craft", note: "A5" },
];

const SHOP_CATEGORIES = [
    { label: "Headphones", to: "/shop?category=headphones", icon: "headphones", ch: "01" },
    { label: "Speakers", to: "/shop?category=speakers", icon: "speaker", ch: "02" },
    { label: "Soundbars", to: "/shop?category=soundbars", icon: "surround_sound", ch: "03" },
    { label: "Luxury Audio", to: "/shop?category=luxury", icon: "equalizer", ch: "04" },
    { label: "Accessories", to: "/shop?category=accessories", icon: "cable", ch: "05" },
];

function getDefaultActiveIndex(pathname) {
    if (pathname.startsWith("/shop")) return 0;
    if (pathname.startsWith("/collections")) return 1;
    if (pathname.startsWith("/sound-lab")) return 2;
    if (pathname.startsWith("/compare")) return 3;
    if (pathname.startsWith("/our-craft")) return 4;
    return -1;
}

export default function Header() {
    const location = useLocation();
    const navigate = useNavigate();
    const { totalCount } = useCart();

    const [menuOpen, setMenuOpen] = useState(false);
    const [scrolled, setScrolled] = useState(false);
    const [soundMuted, setLocalSoundMuted] = useState(() => isSoundMuted());

    // Active / hovered nav tracking for the sliding coral tuner needle
    const [activeIdx, setActiveIdx] = useState(() =>
        getDefaultActiveIndex(location.pathname)
    );
    const [hoveredIdx, setHoveredIdx] = useState(null);
    const [needle, setNeedle] = useState({ left: 0, width: 0, visible: false });

    // Patch-Bay Shop dropdown
    const [shopDropdownOpen, setShopDropdownOpen] = useState(false);
    const shopCloseTimerRef = useRef(null);
    const shopGroupRef = useRef(null);

    // Expanding Studio Search
    const [searchOpen, setSearchOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState("");
    const searchInputRef = useRef(null);

    // Cart badge bounce + mint sound-wave ripple on count increase
    const prevCountRef = useRef(totalCount);
    const [cartPulse, setCartPulse] = useState(false);

    // Refs for measuring nav items on the tuner rail
    const navListRef = useRef(null);
    const navItemRefs = useRef([]);

    // Sync global mute state
    useEffect(() => {
        return subscribeSoundMuted(setLocalSoundMuted);
    }, []);

    // Sync active nav item when route changes externally
    useEffect(() => {
        setActiveIdx(getDefaultActiveIndex(location.pathname));
        setShopDropdownOpen(false);
        setMenuOpen(false);
    }, [location.pathname, location.search]);

    // Scroll-morph listener
    useEffect(() => {
        const handleScroll = () => {
            setScrolled(window.scrollY > 24);
        };
        handleScroll();
        window.addEventListener("scroll", handleScroll, { passive: true });
        return () => window.removeEventListener("scroll", handleScroll);
    }, []);

    // Cart increase spring-bounce + mint ripple
    useEffect(() => {
        if (totalCount > prevCountRef.current) {
            setCartPulse(true);
            const timer = window.setTimeout(() => setCartPulse(false), 680);
            prevCountRef.current = totalCount;
            return () => window.clearTimeout(timer);
        }
        prevCountRef.current = totalCount;
        return undefined;
    }, [totalCount]);

    // Focus inline search when opened
    useEffect(() => {
        if (searchOpen && searchInputRef.current) {
            searchInputRef.current.focus();
        }
    }, [searchOpen]);

    // Close dropdown / search on Escape or outside click
    useEffect(() => {
        const handleKeyDown = (e) => {
            if (e.key === "Escape") {
                setShopDropdownOpen(false);
                setSearchOpen(false);
                setMenuOpen(false);
            }
        };
        const handlePointerDown = (e) => {
            if (
                shopDropdownOpen &&
                shopGroupRef.current &&
                !shopGroupRef.current.contains(e.target)
            ) {
                setShopDropdownOpen(false);
            }
        };
        window.addEventListener("keydown", handleKeyDown);
        window.addEventListener("pointerdown", handlePointerDown);
        return () => {
            window.removeEventListener("keydown", handleKeyDown);
            window.removeEventListener("pointerdown", handlePointerDown);
        };
    }, [shopDropdownOpen]);

    // Clean up pending dropdown close timer on unmount
    useEffect(() => {
        return () => {
            if (shopCloseTimerRef.current) {
                window.clearTimeout(shopCloseTimerRef.current);
            }
        };
    }, []);

    const targetIdx = hoveredIdx !== null ? hoveredIdx : activeIdx;

    // Measure target nav item offsetLeft & offsetWidth for the sliding tuner needle
    useLayoutEffect(() => {
        const updateNeedle = () => {
            if (targetIdx < 0) {
                setNeedle((prev) =>
                    prev.visible ? { ...prev, visible: false } : prev
                );
                return;
            }
            const itemEl = navItemRefs.current[targetIdx];
            if (!itemEl) return;
            const nextLeft = itemEl.offsetLeft;
            const nextWidth = itemEl.offsetWidth;
            setNeedle((prev) => {
                if (
                    prev.left === nextLeft &&
                    prev.width === nextWidth &&
                    prev.visible
                ) {
                    return prev;
                }
                return { left: nextLeft, width: nextWidth, visible: true };
            });
        };

        updateNeedle();
        window.addEventListener("resize", updateNeedle);
        let resizeObserver;
        if (typeof ResizeObserver !== "undefined" && navListRef.current) {
            resizeObserver = new ResizeObserver(updateNeedle);
            resizeObserver.observe(navListRef.current);
        }
        return () => {
            window.removeEventListener("resize", updateNeedle);
            resizeObserver?.disconnect();
        };
    }, [targetIdx, scrolled, searchOpen]);

    const openShopDropdown = () => {
        if (shopCloseTimerRef.current) {
            window.clearTimeout(shopCloseTimerRef.current);
            shopCloseTimerRef.current = null;
        }
        setShopDropdownOpen(true);
    };

    const scheduleCloseShopDropdown = () => {
        if (shopCloseTimerRef.current) {
            window.clearTimeout(shopCloseTimerRef.current);
        }
        shopCloseTimerRef.current = window.setTimeout(() => {
            setShopDropdownOpen(false);
        }, 160);
    };

    const handleToggleSound = () => {
        const nextMuted = !soundMuted;
        setSoundMuted(nextMuted);
        if (!nextMuted) {
            playKnobTick();
        }
    };

    const handleSearchToggle = () => {
        playKnobTick();
        setSearchOpen((prev) => {
            if (prev) setSearchQuery("");
            return !prev;
        });
    };

    const handleSearchSubmit = (e) => {
        e.preventDefault();
        const trimmed = searchQuery.trim();
        playKnobTick();
        setSearchOpen(false);
        setSearchQuery("");
        if (trimmed) {
            navigate(`/shop?q=${encodeURIComponent(trimmed)}`);
        } else {
            navigate("/shop");
        }
    };

    const toggleMenu = () => {
        playKnobTick();
        setMenuOpen((prev) => !prev);
    };

    const closeMenu = () => setMenuOpen(false);

    return (
        <>
            <header
                className={`Header${scrolled ? " Header--scrolled" : ""}`}
            >
                <div className="header-inner">
                    {/* Brand mark + flush miniature 3-bar analog VU meter */}
                    <Link
                        to="/"
                        className="header-brand"
                        onClick={() => {
                            closeMenu();
                            setActiveIdx(2);
                            playKnobTick();
                        }}
                    >
                        <span
                            className={`header-vu-badge${soundMuted ? " is-muted" : ""}`}
                            aria-hidden="true"
                        >
                            <span className="vu-bar vu-bar--1" />
                            <span className="vu-bar vu-bar--2" />
                            <span className="vu-bar vu-bar--3" />
                        </span>
                        <h1>EARCANDY.CO</h1>
                    </Link>

                    {/* 5 Destinations + Recessed Milled Silkscreen Tuner Rail */}
                    <nav
                        className="header-nav-deck"
                        aria-label="Primary"
                        onMouseLeave={() => setHoveredIdx(null)}
                    >
                        <div className="header-options" ref={navListRef}>
                            {NAV_ITEMS.map((item, idx) => {
                                const isActive = activeIdx === idx;
                                const isHovered = hoveredIdx === idx;

                                if (item.hasDropdown) {
                                    return (
                                        <div
                                            key={item.label}
                                            ref={(el) => {
                                                navItemRefs.current[idx] = el;
                                                shopGroupRef.current = el;
                                            }}
                                            className={`header-nav-item header-shop-group${isActive ? " is-active" : ""}${isHovered ? " is-hovered" : ""}`}
                                            onMouseEnter={() => {
                                                setHoveredIdx(idx);
                                                playPentatonicNote(idx, true);
                                                openShopDropdown();
                                            }}
                                            onMouseLeave={
                                                scheduleCloseShopDropdown
                                            }
                                        >
                                            <Link
                                                to={item.to}
                                                className="header-option"
                                                onClick={() => {
                                                    setActiveIdx(idx);
                                                    playPentatonicNote(
                                                        idx,
                                                        false
                                                    );
                                                    setShopDropdownOpen(false);
                                                }}
                                            >
                                                <span
                                                    className={`header-nav-led${isActive ? " is-on" : ""}`}
                                                    aria-hidden="true"
                                                />
                                                <span>{item.label}</span>
                                            </Link>

                                            <button
                                                type="button"
                                                className={`header-shop-chevron${shopDropdownOpen ? " is-open" : ""}`}
                                                aria-label="Toggle shop categories"
                                                aria-expanded={shopDropdownOpen}
                                                aria-haspopup="true"
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    playKnobTick();
                                                    setShopDropdownOpen(
                                                        (prev) => !prev
                                                    );
                                                }}
                                            >
                                                <i
                                                    className="material-icons"
                                                    aria-hidden="true"
                                                >
                                                    expand_more
                                                </i>
                                            </button>

                                            {/* Compact Patch-Bay Shop Dropdown */}
                                            <div
                                                className={`header-patch-dropdown${shopDropdownOpen ? " is-open" : ""}`}
                                                role="region"
                                                aria-label="Shop categories"
                                                onMouseEnter={openShopDropdown}
                                                onMouseLeave={
                                                    scheduleCloseShopDropdown
                                                }
                                            >
                                                <div className="patch-dropdown-header">
                                                    <span className="patch-dropdown-title">
                                                        PATCH BAY // CATEGORIES
                                                    </span>
                                                    <span className="patch-dropdown-led" />
                                                </div>
                                                <div className="patch-dropdown-grid">
                                                    {SHOP_CATEGORIES.map(
                                                        (cat) => (
                                                            <Link
                                                                key={cat.label}
                                                                to={cat.to}
                                                                className="patch-cat-btn"
                                                                onClick={() => {
                                                                    setActiveIdx(
                                                                        0
                                                                    );
                                                                    playKnobTick();
                                                                    setShopDropdownOpen(
                                                                        false
                                                                    );
                                                                }}
                                                            >
                                                                <span className="patch-cat-ch">
                                                                    {cat.ch}
                                                                </span>
                                                                <i
                                                                    className="material-icons patch-cat-icon"
                                                                    aria-hidden="true"
                                                                >
                                                                    {cat.icon}
                                                                </i>
                                                                <span className="patch-cat-label">
                                                                    {cat.label}
                                                                </span>
                                                            </Link>
                                                        )
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    );
                                }

                                return (
                                    <div
                                        key={item.label}
                                        ref={(el) => {
                                            navItemRefs.current[idx] = el;
                                        }}
                                        className={`header-nav-item${isActive ? " is-active" : ""}${isHovered ? " is-hovered" : ""}`}
                                        onMouseEnter={() => {
                                            setHoveredIdx(idx);
                                            playPentatonicNote(idx, true);
                                        }}
                                    >
                                        <Link
                                            to={item.to}
                                            className="header-option"
                                            onClick={() => {
                                                setActiveIdx(idx);
                                                playPentatonicNote(idx, false);
                                            }}
                                        >
                                            <span
                                                className={`header-nav-led${isActive ? " is-on" : ""}`}
                                                aria-hidden="true"
                                            />
                                            <span>{item.label}</span>
                                        </Link>
                                    </div>
                                );
                            })}
                        </div>

                        {/* Recessed milled silkscreen tuner rail + coral-vermilion needle */}
                        <div className="header-tuner-rail" aria-hidden="true">
                            <span className="header-tuner-ticks" />
                            <span
                                className={`header-tuner-needle${needle.visible ? " is-visible" : ""}`}
                                style={{
                                    width: `${Math.max(needle.width, 0)}px`,
                                    transform: `translateX(${needle.left}px)`,
                                }}
                            >
                                <span className="header-tuner-pip" />
                            </span>
                        </div>
                    </nav>

                    {/* Right-Side Utilities */}
                    <div id="nav-icons-div">
                        {/* Global Sound FX Flush Switch */}
                        <button
                            type="button"
                            className={`header-icon-btn header-sound-btn${soundMuted ? " is-muted" : " is-active"}`}
                            onClick={handleToggleSound}
                            aria-label={
                                soundMuted
                                    ? "Unmute sound effects"
                                    : "Mute sound effects"
                            }
                            aria-pressed={!soundMuted}
                            title={
                                soundMuted
                                    ? "Sound FX: Muted"
                                    : "Sound FX: Active"
                            }
                        >
                            <span
                                className={`header-sound-led${soundMuted ? "" : " is-on"}`}
                                aria-hidden="true"
                            />
                            <i className="material-icons" aria-hidden="true">
                                {soundMuted ? "volume_off" : "volume_up"}
                            </i>
                        </button>

                        {/* Expanding Studio Search */}
                        <div
                            className={`header-search-shell${searchOpen ? " is-open" : ""}`}
                        >
                            <form
                                className="header-search-form"
                                onSubmit={handleSearchSubmit}
                                role="search"
                            >
                                <input
                                    ref={searchInputRef}
                                    type="search"
                                    className="header-search-input"
                                    placeholder="Search audio gear..."
                                    aria-label="Search catalog"
                                    value={searchQuery}
                                    onChange={(e) =>
                                        setSearchQuery(e.target.value)
                                    }
                                    tabIndex={searchOpen ? 0 : -1}
                                />
                                {searchOpen && (
                                    <button
                                        type="button"
                                        className="header-search-close"
                                        onClick={handleSearchToggle}
                                        aria-label="Close search"
                                    >
                                        <i
                                            className="material-icons"
                                            aria-hidden="true"
                                        >
                                            close
                                        </i>
                                    </button>
                                )}
                            </form>
                            <button
                                type="button"
                                className={`header-icon-btn header-search-trigger${searchOpen ? " is-open" : ""}`}
                                onClick={handleSearchToggle}
                                aria-label={
                                    searchOpen
                                        ? "Close search"
                                        : "Search catalog"
                                }
                                aria-expanded={searchOpen}
                            >
                                <i
                                    className="material-icons"
                                    aria-hidden="true"
                                >
                                    search
                                </i>
                            </button>
                        </div>

                        {/* Cart Button with live badge + spring-bounce + mint sound-wave ripple */}
                        <Link
                            to="/cart"
                            className={`header-icon-btn header-cart-btn${cartPulse ? " is-pulsing" : ""}`}
                            aria-label={`Shopping cart (${totalCount} items)`}
                            onClick={() => playKnobTick()}
                        >
                            <span
                                className="header-cart-ripple"
                                aria-hidden="true"
                            />
                            <i className="material-icons" aria-hidden="true">
                                shopping_cart
                            </i>
                            {totalCount > 0 && (
                                <span
                                    className={`header-cart-badge${cartPulse ? " is-bouncing" : ""}`}
                                >
                                    {totalCount}
                                </span>
                            )}
                        </Link>

                        {/* Profile Button */}
                        <Link
                            to="/profile"
                            className="header-icon-btn header-profile-btn"
                            aria-label="User profile"
                            onClick={() => playKnobTick()}
                        >
                            <i className="material-icons" aria-hidden="true">
                                person
                            </i>
                        </Link>

                        {/* Animated Hamburger -> X Button */}
                        <button
                            type="button"
                            id="hamburger-menu"
                            className={menuOpen ? "is-open" : ""}
                            onClick={toggleMenu}
                            aria-label={menuOpen ? "Close menu" : "Open menu"}
                            aria-expanded={menuOpen}
                        >
                            <span className="hamburger-box" aria-hidden="true">
                                <span className="hamburger-bar hamburger-bar--top" />
                                <span className="hamburger-bar hamburger-bar--mid" />
                                <span className="hamburger-bar hamburger-bar--bot" />
                            </span>
                        </button>
                    </div>
                </div>
            </header>

            {menuOpen && (
                <div className="hamburger-menu-backdrop" onClick={closeMenu}>
                    <HamburgerMenu onClose={closeMenu} />
                </div>
            )}
        </>
    );
}
