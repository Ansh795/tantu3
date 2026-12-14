import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { useAuth } from "./AuthContext";
import { API_URL } from "../services/api";

function handleUnauthorized(logout) {
  try { logout(); } catch {}
}

// CartContext: one cart per customer.
// - Signed-in customers: the cart lives in MySQL and is read/written through
//   the authenticated /api/cart endpoints. The server decides the user from
//   the JWT, so one customer can never load another customer's cart.
// - Guests: the cart stays in this browser until they log in. On login the
//   guest items are copied to the account, then the local copy is removed.
const CartContext = createContext();

const MAX_QTY = 20;
const CART_KEY = "tantu_cart";
const SAVED_KEY = "tantu_saved_by_user";

function clampQty(value) {
  return Math.min(MAX_QTY, Math.max(1, Number(value) || 1));
}

function cleanRow(item) {
  return {
    cartItemId: item.cartItemId || null,
    id: item.id,
    name: item.name,
    image: item.image || "",
    sku: item.sku || "",
    category: item.category || "",
    size: item.size || "",
    colour: item.colour || "",
    qty: clampQty(item.qty),
    price: Number(item.price) || 0,
  };
}

// Row shape returned by GET /api/cart.
function fromServer(row) {
  return cleanRow({
    cartItemId: row.cart_item_id,
    id: row.id,
    name: row.name,
    image: row.image,
    sku: row.sku,
    category: row.category,
    size: row.size,
    colour: row.colour,
    qty: row.qty,
    price: row.price,
  });
}

function readList(key) {
  try {
    const saved = JSON.parse(localStorage.getItem(key));
    if (!Array.isArray(saved)) return [];
    // Keep only items that still have the details the cart needs.
    return saved.filter((item) => item && item.id != null && item.name).map(cleanRow);
  } catch {
    return [];
  }
}

function readSavedMap() {
  try {
    const saved = JSON.parse(localStorage.getItem(SAVED_KEY));
    return saved && typeof saved === "object" && !Array.isArray(saved) ? saved : {};
  } catch {
    return {};
  }
}

const readSavedList = (scope) => {
  const list = readSavedMap()[scope];
  return Array.isArray(list)
    ? list.filter((item) => item && item.id != null && item.name).map(cleanRow)
    : [];
};

function authHeaders(token) {
  return {
    Authorization: `Bearer ${token}`,
    "Content-Type": "application/json",
  };
}

export function CartProvider({ children }) {
  const { token, user, logout } = useAuth();
  const tokenRef = useRef(token);
  tokenRef.current = token;

  const scope = token && user?.id ? String(user.id) : "guest";

  const [items, setItems] = useState(() => (token ? [] : readList(CART_KEY)));
  const [savedItems, setSavedItems] = useState(() => readSavedList(scope));
  const [loading, setLoading] = useState(Boolean(token));
  const [error, setError] = useState("");
  // Friendly note, for example about guest items that could not be moved.
  const [notice, setNotice] = useState("");

  const previousTokenRef = useRef(token);
  const previousScopeRef = useRef(scope);
  const savedScopeRef = useRef(scope);
  // Tracks the login load/merge, so a fast "add to cart" waits for it and
  // cannot be overwritten by the older cart response.
  const syncRef = useRef(Promise.resolve());
  // Ignore late replies that belong to a previous session, and stop an older
  // cart fetch from undoing a just-completed add or remove.
  const mutationRef = useRef(0);
  const requestSeqRef = useRef(0);

  // Guests keep their cart in this browser. Signed-in carts are never saved
  // here, so a logout can never leave another customer's cart on the device.
  useEffect(() => {
    if (token) return;
    localStorage.setItem(CART_KEY, JSON.stringify(items));
  }, [items, token]);

  // "Saved for later" lists are kept per account scope.
  useEffect(() => {
    if (savedScopeRef.current !== scope) return;
    const map = readSavedMap();
    map[scope] = savedItems;
    localStorage.setItem(SAVED_KEY, JSON.stringify(map));
  }, [savedItems, scope]);

  useEffect(() => {
    if (savedScopeRef.current === scope) return;
    savedScopeRef.current = scope;
    setSavedItems(readSavedList(scope));
  }, [scope]);

  const currentToken = () => tokenRef.current || localStorage.getItem("tantu_token") || "";

  const applyServerCart = useCallback((data, requestToken) => {
    if (requestToken !== undefined) {
      const liveToken = tokenRef.current || localStorage.getItem("tantu_token") || "";
      // The session changed (logout or another account) while this request was
      // in flight, so its rows must not appear on screen.
      if (requestToken !== liveToken) return;
    }
    const cart = Array.isArray(data?.cart) ? data.cart : [];
    setItems(cart.map(fromServer));
  }, []);

  const waitForSync = async () => {
    try {
      await syncRef.current;
    } catch {
      // A failed load should not block the user's action.
    }
  };

  const refresh = useCallback(
    async () => {
      const activeToken = tokenRef.current || localStorage.getItem("tantu_token") || "";
      if (!activeToken) return false;

      const seq = requestSeqRef.current + 1;
      requestSeqRef.current = seq;
      const mutationsAtStart = mutationRef.current;

      const response = await fetch(API_URL("cart"), {
        headers: { Authorization: `Bearer ${activeToken}` },
      });
      if (response.status === 401) {
        handleUnauthorized(logout);
        return false;
      }
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Could not load your cart.");

      // A newer request, or an add/remove that finished after this fetch
      // started, already holds the correct cart.
      if (seq !== requestSeqRef.current) return true;
      if (mutationRef.current !== mutationsAtStart) return true;

      applyServerCart(data, activeToken);
      return true;
    },
    [applyServerCart]
  );

  // Load the signed-in customer's cart. On a fresh login, copy any guest cart
  // to the account first, then delete the local copy.
  useEffect(() => {
    const previousToken = previousTokenRef.current;
    const previousScope = previousScopeRef.current;
    previousTokenRef.current = token;
    previousScopeRef.current = scope;

    if (token) {
      let active = true;
      const start = async () => {
        setLoading(true);
        setError("");
        setNotice("");
        // A different account is now signed in: never show the old rows.
        if (previousScope !== scope) setItems([]);

        try {
          if (!previousToken) {
            const guestItems = readList(CART_KEY);
            if (guestItems.length > 0) {
              // One request. Valid rows are saved, invalid old rows are
              // reported instead of causing a 400 for each item.
              const mergeResponse = await fetch(API_URL("cart/merge"), {
                method: "POST",
                headers: authHeaders(tokenRef.current || token),
                body: JSON.stringify({
                  items: guestItems.map((item) => ({
                    product_id: item.id,
                    quantity: item.qty,
                    selected_size: item.size || "",
                    selected_color: item.colour || "",
                  })),
                }),
              });
              if (mergeResponse.status === 401) {
                handleUnauthorized(logout);
                return;
              }
              const mergeData = await mergeResponse.json().catch(() => ({}));
              if (mergeResponse.ok) {
                localStorage.removeItem(CART_KEY);
                if (Array.isArray(mergeData.skipped) && mergeData.skipped.length > 0) {
                  setNotice(
                    `${mergeData.skipped.length} item(s) from your earlier cart could not be saved because the size or colour is no longer available. Please add them again from the product page.`
                  );
                }
              }
              // If the merge failed, keep the guest rows in this browser.
            }
          }
          const loaded = await refresh();
          if (!loaded && active) setItems([]);
        } catch (err) {
          if (active) setError(err.message || "Could not load your cart.");
        } finally {
          if (active) setLoading(false);
        }
      };
      syncRef.current = start();
      return () => {
        active = false;
      };
    }

    if (previousToken) {
      // Logout: clear this customer's cart from the browser only. The rows in
      // MySQL stay, so their cart comes back on the next login.
      setItems([]);
      setSavedItems([]);
      setLoading(false);
      setError("");
      setNotice("");
      localStorage.removeItem(CART_KEY);
    }
    return undefined;
  }, [token, scope, refresh]);

  // Add a product. If the same product + size + colour is already in the
  // cart, the server increases its quantity instead of adding a new row.
  const addItem = async (product, size, colour, qty = 1) => {
    const quantity = clampQty(qty);
    const productId = product.id ?? product._id;
    const activeToken = currentToken();

    if (activeToken) {
      await waitForSync();
      try {
        const response = await fetch(API_URL("cart"), {
          method: "POST",
          headers: authHeaders(activeToken),
          body: JSON.stringify({
            product_id: productId,
            quantity,
            selected_size: size || "",
            selected_color: colour || "",
          }),
        });
        const data = await response.json().catch(() => ({}));
        if (!response.ok) {
          if (response.status === 401) {
            handleUnauthorized(logout);
            return { ok: false, message: "Session expired. Please log in again." };
          }
          const message =
            data?.message ||
            "Could not add this garment to your cart.";
          setError(message);
          return { ok: false, message };
        }
        mutationRef.current += 1;
        applyServerCart(data, activeToken);
        setError("");
        return { ok: true };
      } catch (err) {
        const message =
          err.message || "Could not reach the server. Please try again.";
        setError(message);
        return { ok: false, message };
      }
    }

    setItems((previous) => {
      const index = previous.findIndex(
        (item) =>
          String(item.id) === String(productId) &&
          item.size === (size || "") &&
          item.colour === (colour || "")
      );

      if (index >= 0) {
        const copy = [...previous];
        copy[index] = {
          ...copy[index],
          qty: Math.min(MAX_QTY, copy[index].qty + quantity),
        };
        return copy;
      }

      return [
        ...previous,
        cleanRow({
          id: productId,
          name: product.name,
          image:
            product.image ||
            (product.images && product.images[0]) ||
            product.front_image ||
            "",
          sku: product.sku || "",
          category: product.category || "",
          size: size || "",
          colour: colour || "",
          qty: quantity,
          price: Number(product.price) || 0,
        }),
      ];
    });
    return { ok: true };
  };

  const removeItem = async (index) => {
    const found = items[index];
    if (!found) return { ok: false, message: "This item is no longer in your cart." };
    const activeToken = currentToken();
    if (activeToken && found.cartItemId) {
      await waitForSync();
      try {
        const response = await fetch(API_URL(`cart/${found.cartItemId}`), {
          method: "DELETE",
          headers: { Authorization: `Bearer ${activeToken}` },
        });
        const data = await response.json().catch(() => ({}));
        if (!response.ok) {
          if (response.status === 401) {
            handleUnauthorized(logout);
            return { ok: false, message: "Session expired. Please log in again." };
          }
          const message = data?.message || "Could not remove the item.";
          setError(message);
          return { ok: false, message };
        }
        mutationRef.current += 1;
        applyServerCart(data, activeToken);
        setError("");
        return { ok: true };
      } catch (err) {
        const message = err.message || "Could not remove the item.";
        setError(message);
        return { ok: false, message };
      }
    }
    setItems((previous) => previous.filter((_, itemIndex) => itemIndex !== index));
    return { ok: true };
  };

  const updateQty = async (index, qty) => {
    const found = items[index];
    if (!found) return { ok: false, message: "This item is no longer in your cart." };
    const quantity = clampQty(qty);
    const activeToken = currentToken();
    if (activeToken && found.cartItemId) {
      await waitForSync();
      try {
        const response = await fetch(API_URL(`cart/${found.cartItemId}`), {
          method: "PUT",
          headers: authHeaders(activeToken),
          body: JSON.stringify({ quantity }),
        });
        const data = await response.json().catch(() => ({}));
        if (!response.ok) {
          if (response.status === 401) {
            handleUnauthorized(logout);
            return { ok: false, message: "Session expired. Please log in again." };
          }
          const message = data?.message || "Could not update the quantity.";
          setError(message);
          return { ok: false, message };
        }
        mutationRef.current += 1;
        applyServerCart(data, activeToken);
        setError("");
        return { ok: true };
      } catch (err) {
        const message = err.message || "Could not update the quantity.";
        setError(message);
        return { ok: false, message };
      }
    }
    setItems((previous) =>
      previous.map((item, itemIndex) =>
        itemIndex === index ? { ...item, qty: quantity } : item
      )
    );
    return { ok: true };
  };

  // Move a cart row to the "saved for later" list.
  const saveForLater = async (index) => {
    const found = items[index];
    if (!found) return;
    // Remove from the server first. If that fails, keep the row in the cart.
    const result = await removeItem(index);
    if (!result || result.ok === false) return;
    setSavedItems((saved) => {
      if (
        saved.some(
          (item) =>
            String(item.id) === String(found.id) &&
            item.size === found.size &&
            item.colour === found.colour
        )
      ) {
        return saved;
      }
      return [found, ...saved];
    });
  };

  // Move a saved-for-later row back into the cart.
  const moveToCart = async (index) => {
    const found = savedItems[index];
    if (!found) return;
    setSavedItems((previous) => previous.filter((_, itemIndex) => itemIndex !== index));
    await addItem(
      {
        id: found.id,
        name: found.name,
        image: found.image,
        sku: found.sku,
        category: found.category,
        price: found.price,
      },
      found.size,
      found.colour,
      found.qty
    );
  };

  const removeSaved = (index) => {
    setSavedItems((previous) => previous.filter((_, itemIndex) => itemIndex !== index));
  };

  // Empty the cart (used after a verified payment or by the Clear button).
  // For a signed-in customer this also clears their MySQL rows.
  const clearCart = async () => {
    const activeToken = currentToken();
    if (activeToken) {
      await waitForSync();
      try {
        const response = await fetch(API_URL("cart"), {
          method: "DELETE",
          headers: { Authorization: `Bearer ${activeToken}` },
        });
        if (response.status === 401) {
          handleUnauthorized(logout);
        } else {
          mutationRef.current += 1;
        }
      } catch {
        // The cart is still cleared in the browser below.
      }
    }
    setItems([]);
  };

  // Total number of garments, used for the header badge and summaries.
  const count = items.reduce((sum, item) => sum + item.qty, 0);
  // Cart money. The server re-prices every line at checkout, so this total is
  // for display only and is never trusted to charge a customer.
  const subtotal = items.reduce(
    (sum, item) => sum + Number(item.price || 0) * item.qty,
    0
  );

  return (
    <CartContext.Provider
      value={{
        items,
        savedItems,
        loading,
        error,
        notice,
        addItem,
        removeItem,
        updateQty,
        saveForLater,
        moveToCart,
        removeSaved,
        clearCart,
        refresh,
        count,
        subtotal,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

// Small helper so any component can read the cart easily.
export const useCart = () => useContext(CartContext);
