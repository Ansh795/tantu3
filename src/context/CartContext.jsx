import React, { createContext, useContext, useEffect, useState } from "react";

// CartContext: keeps the shopping cart state in one place so the Header
// (cart count) and the Cart page can share the same data.
const CartContext = createContext();

export function CartProvider({ children }) {
  // Load any saved cart from the browser (localStorage) so it survives refresh.
  const [items, setItems] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("tantu_cart")) || [];
    } catch {
      return [];
    }
  });

  // Save the cart to localStorage every time it changes
  useEffect(() => {
    localStorage.setItem("tantu_cart", JSON.stringify(items));
  }, [items]);

  // Add a product to the cart. If the same product + size + colour already
  // exists, we just increase its quantity instead of adding a duplicate.
  const addItem = (product, size, colour, qty) => {
    setItems((prev) => {
      const index = prev.findIndex(
        (it) =>
          String(it.id) === String(product.id || product._id) &&
          it.size === size &&
          it.colour === colour
      );
      if (index >= 0) {
        const copy = [...prev];
        copy[index] = { ...copy[index], qty: copy[index].qty + qty };
        return copy;
      }
      return [
        ...prev,
        {
          id: product.id || product._id,
          name: product.name,
          price: product.price,
          image: product.image,
          size,
          colour,
          qty,
        },
      ];
    });
  };

  // Remove an item by its position in the array
  const removeItem = (index) => {
    setItems((prev) => prev.filter((_, i) => i !== index));
  };

  // Change the quantity of an item
  const updateQty = (index, qty) => {
    setItems((prev) => prev.map((it, i) => (i === index ? { ...it, qty } : it)));
  };

  // Remove all items from the cart
  const clearCart = () => {
    setItems([]);
  };

  // Total number of items (for the Header badge)
  const count = items.reduce((sum, it) => sum + it.qty, 0);
  // Total price of everything in the cart
  const total = items.reduce((sum, it) => sum + it.price * it.qty, 0);

  return (
    <CartContext.Provider
      value={{ items, addItem, removeItem, updateQty, clearCart, count, total }}
    >
      {children}
    </CartContext.Provider>
  );
}

// Small helper so any component can read the cart easily
export const useCart = () => useContext(CartContext);