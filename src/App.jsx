import { lazy, Suspense } from "react";
import { Routes, Route } from "react-router-dom";
import SplitScreenComparison from "./pages/SplitScreenComparison";
import ProductShowcase from "./pages/ProductShowcase";
import ExperienceBlissCTA from "./pages/ExperienceBlissCTA";
import Footer from "./components/layout/Footer/Footer";

const ShopPage = lazy(() => import("./pages/ShopPage"));
const ProfilePage = lazy(() => import("./pages/ProfilePage"));
const CartPage = lazy(() => import("./pages/CartPage"));
const ThankYouPage = lazy(() => import("./pages/ThankYouPage"));
const CollectionsPage = lazy(() => import("./pages/CollectionsPage"));
const SeriesDetailPage = lazy(() => import("./pages/SeriesDetailPage"));
const SoundLabPage = lazy(() => import("./pages/SoundLabPage"));
const SoundLabCustomizerPage = lazy(() =>
    import("./pages/SoundLabCustomizerPage")
);
const ComparePage = lazy(() => import("./pages/ComparePage"));
const OurCraftPage = lazy(() => import("./pages/OurCraftPage"));

function App() {
    return (
        <>
            <Suspense fallback={<main style={{ minHeight: "100vh" }} />}>
                <Routes>
                    <Route
                        path="/"
                        element={
                            <>
                                <SplitScreenComparison />
                                <ProductShowcase />
                                <ExperienceBlissCTA />
                            </>
                        }
                    />
                    <Route path="/products/:id" element={<ProductShowcase />} />
                    <Route path="/shop" element={<ShopPage />} />
                    <Route path="/collections" element={<CollectionsPage />} />
                    <Route
                        path="/collections/:seriesId"
                        element={<SeriesDetailPage />}
                    />
                    <Route path="/sound-lab" element={<SoundLabPage />} />
                    <Route
                        path="/sound-lab/customize/:id"
                        element={<SoundLabCustomizerPage />}
                    />
                    <Route
                        path="/sound-lab/customize"
                        element={<SoundLabCustomizerPage />}
                    />
                    <Route path="/compare" element={<ComparePage />} />
                    <Route path="/our-craft" element={<OurCraftPage />} />
                    <Route path="/profile" element={<ProfilePage />} />
                    <Route path="/cart" element={<CartPage />} />
                    <Route path="/checkout" element={<CartPage />} />
                    <Route path="/thank-you" element={<ThankYouPage />} />
                </Routes>
            </Suspense>
            <Footer />
        </>
    );
}

export default App;
