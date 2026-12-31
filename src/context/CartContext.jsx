import { createContext, useContext, useState, useMemo, useCallback } from "react";
import { PRODUCTS } from "../data/products";

const CartContext = createContext(null);

const INITIAL_CART = [
    { ...PRODUCTS.find((p) => p.id === "bassbeast-x"), quantity: 1 },
    { ...PRODUCTS.find((p) => p.id === "audiomaster-alpha"), quantity: 1 },
].filter(Boolean);

export function CartProvider({ children }) {
    const [items, setItems] = useState(INITIAL_CART);

    const addToCart = useCallback((product) => {
        setItems((prev) => {
            const existing = prev.find((item) => item.id === product.id);
            if (existing) {
                return prev.map((item) =>
                    item.id === product.id
                        ? { ...item, quantity: item.quantity + 1 }
                        : item
                );
            }
            return [...prev, { ...product, quantity: 1 }];
        });
    }, []);

    const updateQuantity = useCallback((id, nextQuantity) => {
        if (nextQuantity <= 0) {
            setItems((prev) => prev.filter((item) => item.id !== id));
            return;
        }
        setItems((prev) =>
            prev.map((item) =>
                item.id === id ? { ...item, quantity: nextQuantity } : item
            )
        );
    }, []);

    const removeItem = useCallback((id) => {
        setItems((prev) => prev.filter((item) => item.id !== id));
    }, []);

    const clearCart = useCallback(() => {
        setItems([]);
    }, []);

    const totalCount = useMemo(
        () => items.reduce((sum, item) => sum + item.quantity, 0),
        [items]
    );

    const subtotal = useMemo(
        () => items.reduce((sum, item) => sum + item.price * item.quantity, 0),
        [items]
    );

    const value = useMemo(
        () => ({
            items,
            totalCount,
            subtotal,
            addToCart,
            updateQuantity,
            removeItem,
            clearCart,
        }),
        [
            items,
            totalCount,
            subtotal,
            addToCart,
            updateQuantity,
            removeItem,
            clearCart,
        ]
    );

    return (
        <CartContext.Provider value={value}>{children}</CartContext.Provider>
    );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useCart() {
    const ctx = useContext(CartContext);
    if (!ctx) {
        throw new Error("useCart must be used within CartProvider");
    }
    return ctx;
}
