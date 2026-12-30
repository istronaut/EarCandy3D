import "./App.css";
import { Routes, Route } from "react-router-dom";
import ExperienceBlissCTA from "./pages/ExperienceBlissCTA";
import Footer from "./components/layout/Footer/Footer";
import ProductShowcase from "./pages/ProductShowcase";
import ShopPage from "./pages/ShopPage";
import SplitScreenComparison from "./pages/SplitScreenComparison";
import ProfilePage from "./pages/ProfilePage";
import CartPage from "./pages/CartPage";
import ThankYouPage from "./pages/ThankYouPage";
import CollectionsPage from "./pages/CollectionsPage";
import SeriesDetailPage from "./pages/SeriesDetailPage";
import SoundLabPage from "./pages/SoundLabPage";
import SoundLabCustomizerPage from "./pages/SoundLabCustomizerPage";
import ComparePage from "./pages/ComparePage";
import OurCraftPage from "./pages/OurCraftPage";

function App() {
    return (
        <>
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
            <Footer />
        </>
    );
}

export default App;
