import React, {
  createContext,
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

const WishlistContext = createContext();
const STORAGE_KEY = "tantu_wishlist";

function readSavedWishlist() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (!Array.isArray(saved)) return [];
    return saved.filter((item) => item && item.id != null && item.name);
  } catch {
    return [];
  }
}

// Wishlist shared by the header badge, product cards, product page and the
// wishlist page. Guests get localStorage. Signed-in customers read and write
// the MySQL wishlist with their own token, so lists never mix.
export function WishlistProvider({ children }) {
  const { token, logout } = useAuth();
  const tokenRef = useRef(token);
  tokenRef.current = token;

  const [items, setItems] = useState(() => (token ? [] : readSavedWishlist()));
  const previousTokenRef = useRef(token);

  // Only a guest list is stored in this browser. A logged-in list stays in
  // MySQL, so the next customer on this device cannot see it.
  useEffect(() => {
    if (token) return;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  }, [items, token]);

  // Merge the guest list into the account once, then read the server list.
  // On logout, clear the list from the browser but keep the server rows.
  useEffect(() => {
    const previousToken = previousTokenRef.current;
    previousTokenRef.current = token;
    let active = true;

    if (!token) {
      if (previousToken) setItems([]);
      localStorage.removeItem(STORAGE_KEY);
      return undefined;
    }

    const sync = async () => {
      const headers = {
        Authorization: `Bearer ${tokenRef.current || token}`,
        "Content-Type": "application/json",
      };
      try {
        if (!previousToken) {
          const guestItems = readSavedWishlist();
          for (const item of guestItems) {
            await fetch(API_URL("wishlist"), {
              method: "POST",
              headers,
              body: JSON.stringify({ product_id: item.id }),
            }).catch(() => {});
          }
          localStorage.removeItem(STORAGE_KEY);
        }
        const response = await fetch(API_URL("wishlist"), { headers });
        if (response.status === 401) {
          handleUnauthorized(logout);
          return;
        }
        const data = await response.json();
        if (!response.ok) throw new Error(data.message || "Could not load wishlist.");
        if (active && Array.isArray(data.products)) {
          setItems(data.products);
        }
      } catch {
        // Keep whatever is already on screen if the server is unreachable.
      }
    };

    sync();
    return () => {
      active = false;
    };
  }, [token]);

  const isWishlisted = (id) =>
    items.some((item) => String(item.id) === String(id));

  const addItem = async (product) => {
    if (!product || product.id == null) return;
    setItems((previous) => {
      if (previous.some((item) => String(item.id) === String(product.id))) {
        return previous;
      }
      return [product, ...previous];
    });
    const activeToken = tokenRef.current || localStorage.getItem("tantu_token") || "";
    if (activeToken) {
      try {
        const response = await fetch(API_URL("wishlist"), {
          method: "POST",
          headers: {
            Authorization: `Bearer ${activeToken}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ product_id: product.id }),
        });
        if (response.status === 401) {
          handleUnauthorized(logout);
          return;
        }
      } catch {
        // The local copy still holds the item.
      }
    }
  };

  const removeItem = async (id) => {
    setItems((previous) =>
      previous.filter((item) => String(item.id) !== String(id))
    );
    const activeToken = tokenRef.current || localStorage.getItem("tantu_token") || "";
    if (activeToken) {
      try {
        const response = await fetch(API_URL(`wishlist/${id}`), {
          method: "DELETE",
          headers: { Authorization: `Bearer ${activeToken}` },
        });
        if (response.status === 401) {
          handleUnauthorized(logout);
          return;
        }
      } catch {
        // Ignore network errors; the item is already gone locally.
      }
    }
  };

  const toggleItem = async (product) => {
    if (!product || product.id == null) return;
    if (isWishlisted(product.id)) {
      await removeItem(product.id);
    } else {
      await addItem(product);
    }
  };

  const clearWishlist = () => setItems([]);

  return (
    <WishlistContext.Provider
      value={{
        items,
        count: items.length,
        isWishlisted,
        addItem,
        removeItem,
        toggleItem,
        clearWishlist,
      }}
    >
      {children}
    </WishlistContext.Provider>
  );
}

export const useWishlist = () => useContext(WishlistContext);
