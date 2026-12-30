import { useState, useEffect, useMemo, useCallback, useRef } from "react";
import { useSearchParams } from "react-router-dom";
import "./ShopPage.css";
import ShopSidebar from "../components/shared/ShopSidebar/ShopSidebar";
import ShopSearch from "../components/shared/ShopSearch/ShopSearch";
import ResponsiveProductCard from "../components/shared/ResponsiveProductCard/ResponsiveProductCard";
import { PRODUCTS, MAX_BUDGET, CATEGORIES } from "../data/products";

const createDefaultFilters = () => ({
    priceRange: [0, MAX_BUDGET],
    categories: [],
    series: [],
    anc: [],
    connectivity: [],
    rating: 0,
});

function ShopPage() {
    const [searchParams, setSearchParams] = useSearchParams();
    const [searchTerm, setSearchTerm] = useState(
        () => searchParams.get("q") || ""
    );
    const [sortBy, setSortBy] = useState("featured");
    const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
    const [rubberOffset, setRubberOffset] = useState(0);
    const [isRebounding, setIsRebounding] = useState(false);
    const wheelResetTimer = useRef(null);
    const touchStartY = useRef(null);
    const [filters, setFilters] = useState(() => {
        const cat = searchParams.get("category");
        const initial = createDefaultFilters();
        if (cat) initial.categories = [cat.toLowerCase()];
        return initial;
    });

    // Lock body scroll & handle Escape while mobile filter drawer is open
    useEffect(() => {
        if (!mobileFiltersOpen) return;
        const prevOverflow = document.body.style.overflow;
        document.body.style.overflow = "hidden";
        const handleKeyDown = (e) => {
            if (e.key === "Escape") setMobileFiltersOpen(false);
        };
        window.addEventListener("keydown", handleKeyDown);
        return () => {
            document.body.style.overflow = prevOverflow;
            window.removeEventListener("keydown", handleKeyDown);
        };
    }, [mobileFiltersOpen]);

    // Elastic rubberband overscroll at top & bottom boundaries of the product list
    useEffect(() => {
        const prefersReduced = window.matchMedia(
            "(prefers-reduced-motion: reduce)"
        ).matches;
        if (prefersReduced) return;

        const MAX_PULL = 34;
        const damp = (delta) => MAX_PULL * Math.tanh(delta / 140);

        const triggerRebound = () => {
            setIsRebounding(true);
            setRubberOffset(0);
        };

        const handleWheel = (e) => {
            if (mobileFiltersOpen) return;
            const atTop = window.scrollY <= 0;
            const atBottom =
                window.scrollY + window.innerHeight >=
                document.documentElement.scrollHeight - 2;

            if ((atTop && e.deltaY < 0) || (atBottom && e.deltaY > 0)) {
                setIsRebounding(false);
                setRubberOffset((prev) => {
                    const next = prev - e.deltaY * 0.28;
                    return Math.max(-MAX_PULL, Math.min(MAX_PULL, next));
                });
                if (wheelResetTimer.current) {
                    clearTimeout(wheelResetTimer.current);
                }
                wheelResetTimer.current = setTimeout(triggerRebound, 140);
            }
        };

        const handleTouchStart = (e) => {
            if (mobileFiltersOpen) return;
            touchStartY.current = e.touches[0].clientY;
            setIsRebounding(false);
        };

        const handleTouchMove = (e) => {
            if (mobileFiltersOpen || touchStartY.current === null) return;
            const dy = e.touches[0].clientY - touchStartY.current;
            const atTop = window.scrollY <= 0;
            const atBottom =
                window.scrollY + window.innerHeight >=
                document.documentElement.scrollHeight - 2;

            if (atTop && dy > 0) {
                setRubberOffset(damp(dy));
            } else if (atBottom && dy < 0) {
                setRubberOffset(damp(dy));
            }
        };

        const handleTouchEnd = () => {
            touchStartY.current = null;
            triggerRebound();
        };

        window.addEventListener("wheel", handleWheel, { passive: true });
        window.addEventListener("touchstart", handleTouchStart, {
            passive: true,
        });
        window.addEventListener("touchmove", handleTouchMove, {
            passive: true,
        });
        window.addEventListener("touchend", handleTouchEnd, { passive: true });

        return () => {
            window.removeEventListener("wheel", handleWheel);
            window.removeEventListener("touchstart", handleTouchStart);
            window.removeEventListener("touchmove", handleTouchMove);
            window.removeEventListener("touchend", handleTouchEnd);
            if (wheelResetTimer.current) clearTimeout(wheelResetTimer.current);
        };
    }, [mobileFiltersOpen]);

    // Sync category & search query when user navigates from the top navbar
    useEffect(() => {
        const urlQuery = searchParams.get("q");
        if (urlQuery !== null) {
            setSearchTerm(urlQuery);
        }
        const urlCategory = searchParams.get("category")?.toLowerCase() || null;
        setFilters((prev) => {
            if (urlCategory) {
                if (
                    prev.categories.length === 1 &&
                    prev.categories[0] === urlCategory
                ) {
                    return prev;
                }
                return { ...prev, categories: [urlCategory] };
            }
            return prev;
        });
    }, [searchParams]);

    const handleFiltersChange = useCallback(
        (nextFilters) => {
            setFilters(nextFilters);
            const params = new URLSearchParams(searchParams);
            if (nextFilters.categories.length === 1) {
                params.set("category", nextFilters.categories[0]);
            } else {
                params.delete("category");
            }
            setSearchParams(params, { replace: true });
        },
        [searchParams, setSearchParams]
    );

    const handleResetAll = () => {
        setSearchTerm("");
        setSortBy("featured");
        setFilters(createDefaultFilters());
        setSearchParams(new URLSearchParams(), { replace: true });
    };

    const filteredProducts = useMemo(() => {
        const query = searchTerm.trim().toLowerCase();
        const [minPrice, maxPrice] = filters.priceRange;

        let list = PRODUCTS.filter((product) => {
            if (
                query &&
                !product.name.toLowerCase().includes(query) &&
                !product.description.toLowerCase().includes(query)
            ) {
                return false;
            }
            if (product.price < minPrice || product.price > maxPrice) {
                return false;
            }
            if (
                filters.categories.length > 0 &&
                !filters.categories.includes(product.category)
            ) {
                return false;
            }
            if (
                filters.series.length > 0 &&
                !filters.series.includes(product.series)
            ) {
                return false;
            }
            if (filters.anc.length > 0 && !filters.anc.includes(product.anc)) {
                return false;
            }
            if (
                filters.connectivity.length > 0 &&
                !filters.connectivity.some((conn) =>
                    product.connectivity.includes(conn)
                )
            ) {
                return false;
            }
            if (filters.rating > 0 && product.rating < filters.rating) {
                return false;
            }
            return true;
        });

        list = [...list];
        switch (sortBy) {
            case "price-low":
                list.sort((a, b) => a.price - b.price);
                break;
            case "price-high":
                list.sort((a, b) => b.price - a.price);
                break;
            case "rating":
                list.sort((a, b) => b.rating - a.rating);
                break;
            case "newest":
                list.sort((a, b) => b.newest - a.newest);
                break;
            default:
                break;
        }
        return list;
    }, [filters, searchTerm, sortBy]);

    // Build active filter pills for the quiet bar above the grid
    const activePills = useMemo(() => {
        const pills = [];
        const catMap = Object.fromEntries(
            CATEGORIES.map((c) => [c.value, c.label])
        );

        filters.categories.forEach((cat) =>
            pills.push({
                id: `cat-${cat}`,
                label: catMap[cat] || cat,
                onRemove: () =>
                    handleFiltersChange({
                        ...filters,
                        categories: filters.categories.filter((c) => c !== cat),
                    }),
            })
        );
        filters.series.forEach((s) =>
            pills.push({
                id: `series-${s}`,
                label: s,
                onRemove: () =>
                    handleFiltersChange({
                        ...filters,
                        series: filters.series.filter((item) => item !== s),
                    }),
            })
        );
        filters.anc.forEach((anc) =>
            pills.push({
                id: `anc-${anc}`,
                label: anc,
                onRemove: () =>
                    handleFiltersChange({
                        ...filters,
                        anc: filters.anc.filter((item) => item !== anc),
                    }),
            })
        );
        filters.connectivity.forEach((conn) =>
            pills.push({
                id: `conn-${conn}`,
                label: conn,
                onRemove: () =>
                    handleFiltersChange({
                        ...filters,
                        connectivity: filters.connectivity.filter(
                            (item) => item !== conn
                        ),
                    }),
            })
        );
        if (filters.rating > 0) {
            pills.push({
                id: "rating",
                label: `${filters.rating}★+`,
                onRemove: () => handleFiltersChange({ ...filters, rating: 0 }),
            });
        }
        if (filters.priceRange[0] > 0 || filters.priceRange[1] < MAX_BUDGET) {
            pills.push({
                id: "price",
                label: `$${filters.priceRange[0]}–$${filters.priceRange[1]}`,
                onRemove: () =>
                    handleFiltersChange({
                        ...filters,
                        priceRange: [0, MAX_BUDGET],
                    }),
            });
        }
        return pills;
    }, [filters, handleFiltersChange]);

    return (
        <main className="shop-page">
            {/* Moving, bobbing, intersecting heavily blurred abstract background */}
            <div className="shop-ambient-bg" aria-hidden="true">
                <div className="ambient-orb ambient-orb--emerald" />
                <div className="ambient-orb ambient-orb--violet" />
                <div className="ambient-orb ambient-orb--teal" />
                <div className="ambient-orb ambient-orb--coral" />
            </div>

            <div
                className={`shop-container${isRebounding ? " is-rebounding" : ""}`}
                style={{
                    transform:
                        rubberOffset !== 0
                            ? `translate3d(0, ${rubberOffset.toFixed(1)}px, 0)`
                            : undefined,
                }}
            >
                {/* Tight, Refined Catalog Header Bar */}
                <section
                    className="catalog-header"
                    aria-label="Catalog Header"
                >
                    <div className="catalog-title-group">
                        <h1 className="shop-title">ALL PRODUCTS</h1>
                        <span className="products-count">
                            {filteredProducts.length}{" "}
                            {filteredProducts.length === 1
                                ? "Product"
                                : "Products"}
                        </span>
                    </div>

                    <div className="catalog-controls">
                        <ShopSearch
                            value={searchTerm}
                            onSearch={setSearchTerm}
                        />
                        <div className="catalog-action-row">
                            <button
                                type="button"
                                className="mobile-filter-trigger"
                                onClick={() => setMobileFiltersOpen(true)}
                                aria-expanded={mobileFiltersOpen}
                            >
                                <i
                                    className="material-icons"
                                    aria-hidden="true"
                                >
                                    tune
                                </i>
                                <span>Filters</span>
                                {activePills.length > 0 && (
                                    <span className="mobile-filter-badge">
                                        {activePills.length}
                                    </span>
                                )}
                            </button>
                            <select
                                className="catalog-sort-select"
                                aria-label="Sort products"
                                value={sortBy}
                                onChange={(e) => setSortBy(e.target.value)}
                            >
                                <option value="featured">Sort: Featured</option>
                                <option value="price-low">
                                    Price: Low to High
                                </option>
                                <option value="price-high">
                                    Price: High to Low
                                </option>
                                <option value="rating">
                                    Rating: High to Low
                                </option>
                                <option value="newest">Newest</option>
                            </select>
                        </div>
                    </div>
                </section>

                {/* Filter Rail (290px) + Product Grid */}
                <div className="shop-layout">
                    <ShopSidebar
                        filters={filters}
                        onFiltersChange={handleFiltersChange}
                        onReset={handleResetAll}
                        isOpen={mobileFiltersOpen}
                        onClose={() => setMobileFiltersOpen(false)}
                        resultCount={filteredProducts.length}
                    />

                    <section
                        className="shop-content"
                        aria-label="Product Listing"
                    >
                        {activePills.length > 0 && (
                            <div className="active-filters-bar">
                                <span className="active-filters-label">
                                    Active:
                                </span>
                                <div className="active-filter-pills">
                                    {activePills.map((pill) => (
                                        <button
                                            key={pill.id}
                                            type="button"
                                            className="active-filter-pill"
                                            onClick={pill.onRemove}
                                        >
                                            <span>{pill.label}</span>
                                            <i
                                                className="material-icons"
                                                aria-hidden="true"
                                            >
                                                close
                                            </i>
                                        </button>
                                    ))}
                                </div>
                            </div>
                        )}

                        {filteredProducts.length > 0 ? (
                            <div className="products-grid">
                                {filteredProducts.map((product) => (
                                    <ResponsiveProductCard
                                        key={product.id}
                                        product={product}
                                    />
                                ))}
                            </div>
                        ) : (
                            <div className="no-products">
                                <h2>NO PRODUCTS FOUND</h2>
                                <p>
                                    No hardware matches your current filter
                                    selection.
                                </p>
                                <button
                                    type="button"
                                    className="no-products-clear-btn"
                                    onClick={handleResetAll}
                                >
                                    Clear Filters
                                </button>
                            </div>
                        )}
                    </section>
                </div>
            </div>
        </main>
    );
}

export default ShopPage;
