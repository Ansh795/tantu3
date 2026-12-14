import React, { useEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { useCart } from "../context/CartContext";
import { useWishlist } from "../context/WishlistContext";
import { useAuth } from "../context/AuthContext";
import { API_URL } from "../services/api";
import "./Header.css";

const RECENT_KEY = "tantu_recent_searches";

// Main navigation: these six links, in this order. Shop and Collections are
// gone; products and galleries are reached from their own links.
const NAV_ITEMS = [
  { label: "Home", path: "/" },
  { label: "Products", path: "/products" },
  { label: "Gallery", path: "/gallery" },
  { label: "Services", path: "/services" },
  { label: "About", path: "/about" },
  { label: "Contact", path: "/contact" },
];

function readRecentSearches() {
  try {
    const saved = JSON.parse(localStorage.getItem(RECENT_KEY));
    return Array.isArray(saved) ? saved.slice(0, 5) : [];
  } catch {
    return [];
  }
}

function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [catalogue, setCatalogue] = useState([]);
  const [recent, setRecent] = useState(readRecentSearches);
  const [accountOpen, setAccountOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const searchWrapRef = useRef(null);
  const searchInputRef = useRef(null);

  const { count } = useCart();
  const { count: wishlistCount } = useWishlist();
  const { user, logout } = useAuth();

  // Load a lightweight copy of the catalogue for name/SKU/category suggestions.
  useEffect(() => {
    let active = true;
    fetch(API_URL("products?limit=200"))
      .then((response) => (response.ok ? response.json() : []))
      .then((data) => {
        if (active && Array.isArray(data)) setCatalogue(data);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  // Close menus whenever the route changes.
  useEffect(() => {
    setMenuOpen(false);
    setSearchOpen(false);
    setShowSuggestions(false);
    setAccountOpen(false);
  }, [location.pathname, location.search]);

  useEffect(() => {
    const onDocumentClick = (event) => {
      if (searchWrapRef.current && !searchWrapRef.current.contains(event.target)) {
        setShowSuggestions(false);
      }
    };
    const onKeyDown = (event) => {
      if (event.key === "Escape") {
        setShowSuggestions(false);
        setAccountOpen(false);
        setMenuOpen(false);
        setSearchOpen(false);
      }
    };
    document.addEventListener("mousedown", onDocumentClick);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onDocumentClick);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, []);

  // Subtle shadow once the page is scrolled.
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Focus the input when the search panel opens.
  useEffect(() => {
    if (searchOpen && searchInputRef.current) searchInputRef.current.focus();
  }, [searchOpen]);

  const rememberSearch = (query) => {
    const next = [query, ...recent.filter((item) => item !== query)].slice(0, 5);
    setRecent(next);
    localStorage.setItem(RECENT_KEY, JSON.stringify(next));
  };

  const goToSearch = (query) => {
    const value = String(query || "").trim();
    if (!value) return;
    rememberSearch(value);
    setSearchQuery(value);
    setShowSuggestions(false);
    setMenuOpen(false);
    setSearchOpen(false);
    navigate(`/products?search=${encodeURIComponent(value)}`);
  };

  const handleSearchSubmit = (event) => {
    event.preventDefault();
    goToSearch(searchQuery);
  };

  const term = searchQuery.trim().toLowerCase();
  const suggestions =
    term.length < 2
      ? []
      : catalogue
          .filter((product) => {
            const haystack = [
              product.name,
              product.sku,
              product.category_name || product.category,
              product.collection,
              product.fabric,
              product.colors,
              product.gender,
            ]
              .filter(Boolean)
              .join(" ")
              .toLowerCase();
            return haystack.includes(term);
          })
          .slice(0, 6);

  const closeMenu = () => setMenuOpen(false);

  return (
    <header className={"tantu-header" + (scrolled ? " is-scrolled" : "")}>
      <div className="tantu-announce">
        <div className="container announce-inner">
          <span className="announce-item announce-tagline">
            <span className="announce-dot" aria-hidden="true" />
            DISCOVER TIMELESS MEN&rsquo;S FASHION
          </span>
          <span className="announce-link-set">
            <Link to="/services">Services</Link>
            <Link to="/faqs">FAQs</Link>
            <Link to="/contact">Book Fitting</Link>
          </span>
        </div>
      </div>

      <div className="header-main">
        <div className="container header-main-inner">
          <Link className="tantu-brand" to="/" onClick={closeMenu} aria-label="TANTU home">
            <svg
              className="brand-logo"
              viewBox="0 0 56 56"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
            >
              <circle cx="28" cy="28" r="26" stroke="currentColor" strokeWidth="1" opacity="0.35" />
              {/* Minimal thread symbol: a needle with a looping thread */}
              <g
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M38 14 L24 34" />
                <path d="M38 14 l3.2 1.2 -1.2 3.2" strokeWidth="1.4" />
                <ellipse cx="31.6" cy="23.4" rx="1.5" ry="3" transform="rotate(-55 31.6 23.4)" opacity="0.75" />
                <path d="M24 34 C 18 40, 26 46, 19 44 C 12 42, 17 32, 12 34" strokeWidth="1.3" opacity="0.8" />
              </g>
              <circle cx="28" cy="28" r="2" fill="currentColor" opacity="0.55" />
            </svg>
            <span className="brand-text">
              <span className="brand-main">TANTU</span>
              <span className="brand-tagline">The Art of Tailoring</span>
            </span>
          </Link>

          <nav className="header-nav-center" aria-label="Main navigation">
            <ul id="tantu-main-nav" className={"nav-list" + (menuOpen ? " open" : "")}>
              {NAV_ITEMS.map((item) => (
                <li key={item.path}>
                  <NavLink
                    to={item.path}
                    end={item.path === "/"}
                    onClick={closeMenu}
                    className={({ isActive }) => "nav-link" + (isActive ? " active-nav" : "")}
                  >
                    <span className="nav-link-label">{item.label}</span>
                  </NavLink>
                </li>
              ))}
            </ul>
          </nav>

          <div className="header-actions">
            <button
              type="button"
              className={"header-action header-search-toggle" + (searchOpen ? " is-open" : "")}
              aria-label="Search products"
              aria-expanded={searchOpen}
              aria-controls="tantu-search-panel"
              onClick={() => {
                setSearchOpen((open) => !open);
                setMenuOpen(false);
                setAccountOpen(false);
              }}
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true">
                <circle cx="11" cy="11" r="7.5" />
                <line x1="21" y1="21" x2="16.65" y2="16.65" />
              </svg>
              <span className="header-action-text">Search</span>
            </button>

            <div className="account-wrap">
              <button
                type="button"
                className="header-action"
                onClick={() => {
                  setAccountOpen((open) => !open);
                  setMenuOpen(false);
                }}
                aria-expanded={accountOpen}
                aria-haspopup="true"
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true">
                  <circle cx="12" cy="8" r="4" />
                  <path d="M4 21c0-4 3.6-7 8-7s8 3 8 7" />
                </svg>
                <span className="header-action-text">
                  {user ? user.name.split(" ")[0] : "Account"}
                </span>
              </button>
              {accountOpen && (
                <div className="account-menu">
                  {user ? (
                    <>
                      <span className="account-menu-hello">Hi, {user.name}</span>
                      <Link to="/account">My Account</Link>
                      <Link to="/account/orders">My Orders</Link>
                      <Link to="/account/addresses">Addresses</Link>
                      <Link to="/wishlist">Wishlist</Link>
                      {user.role === "admin" && <Link to="/admin">Admin Dashboard</Link>}
                      <button
                        type="button"
                        onClick={() => {
                          logout();
                          setAccountOpen(false);
                        }}
                      >
                        Logout
                      </button>
                    </>
                  ) : (
                    <>
                      <Link to="/login">Login</Link>
                      <Link to="/register">Create Account</Link>
                      <Link to="/forgot-password">Forgot Password</Link>
                    </>
                  )}
                </div>
              )}
            </div>

            <Link to="/wishlist" className="header-action" aria-label={`Wishlist, ${wishlistCount} items`}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.6l-1-1a5.5 5.5 0 0 0-7.8 7.8l1 1L12 21l7.8-7.6 1-1a5.5 5.5 0 0 0 0-7.8z" />
              </svg>
              <span className="header-action-text">Wishlist</span>
              {wishlistCount > 0 && <span className="count-badge">{wishlistCount}</span>}
            </Link>

            <Link to="/cart" className="header-action" aria-label={`Cart, ${count} items`}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" />
                <line x1="3" y1="6" x2="21" y2="6" />
                <path d="M16 10a4 4 0 0 1-8 0" />
              </svg>
              <span className="header-action-text">Cart</span>
              {count > 0 && <span className="count-badge">{count}</span>}
            </Link>

            <button
              type="button"
              className={"nav-toggle" + (menuOpen ? " is-open" : "")}
              aria-controls="tantu-main-nav"
              aria-expanded={menuOpen}
              aria-label="Toggle navigation"
              onClick={() => {
                setMenuOpen((open) => !open);
                setSearchOpen(false);
                setAccountOpen(false);
              }}
            >
              <span />
              <span />
              <span />
            </button>
          </div>
        </div>

        <div
          id="tantu-search-panel"
          className={"header-search-panel" + (searchOpen ? " open" : "")}
          hidden={!searchOpen}
        >
          <div className="container header-search-inner">
            <div className="header-search-wrap" ref={searchWrapRef}>
              <form className="header-search" onSubmit={handleSearchSubmit} role="search">
                <svg className="search-field-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
                  <circle cx="11" cy="11" r="7.5" />
                  <line x1="21" y1="21" x2="16.65" y2="16.65" />
                </svg>
                <input
                  ref={searchInputRef}
                  type="search"
                  className="header-search-input"
                  placeholder="Search sherwanis, suits, shirts, SKU..."
                  value={searchQuery}
                  onChange={(event) => {
                    setSearchQuery(event.target.value);
                    setShowSuggestions(true);
                  }}
                  onFocus={() => setShowSuggestions(true)}
                  aria-label="Search products"
                  autoComplete="off"
                />
                <button type="submit" className="header-search-btn">
                  Search
                </button>
              </form>

              <button
                type="button"
                className="search-close"
                aria-label="Close search"
                onClick={() => {
                  setSearchOpen(false);
                  setShowSuggestions(false);
                }}
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
                  <line x1="5" y1="5" x2="19" y2="19" />
                  <line x1="19" y1="5" x2="5" y2="19" />
                </svg>
              </button>

              {showSuggestions && (term.length >= 2 || recent.length > 0) && (
                <div className="search-suggestions">
                  {term.length < 2 && recent.length > 0 && (
                    <div className="suggestion-group">
                      <span className="suggestion-heading">Recent searches</span>
                      {recent.map((item) => (
                        <button
                          key={item}
                          type="button"
                          className="suggestion-row"
                          onMouseDown={(event) => event.preventDefault()}
                          onClick={() => goToSearch(item)}
                        >
                          <span className="suggestion-icon" aria-hidden="true">↺</span>
                          {item}
                        </button>
                      ))}
                    </div>
                  )}

                  {term.length >= 2 && (
                    <div className="suggestion-group">
                      <span className="suggestion-heading">
                        {suggestions.length} match{suggestions.length === 1 ? "" : "es"}
                      </span>
                      {suggestions.length === 0 && (
                        <p className="suggestion-empty mb-0">No products match "{searchQuery}".</p>
                      )}
                      {suggestions.map((product) => (
                        <Link
                          key={product.id}
                          className="suggestion-row"
                          to={`/product/${product.id}`}
                          onClick={() => setShowSuggestions(false)}
                        >
                          <span className="suggestion-name">{product.name}</span>
                          <span className="suggestion-meta">
                            {product.category} {product.sku ? `· ${product.sku}` : ""}
                          </span>
                        </Link>
                      ))}
                      {suggestions.length > 0 && (
                        <button
                          type="button"
                          className="suggestion-all"
                          onMouseDown={(event) => event.preventDefault()}
                          onClick={() => goToSearch(searchQuery)}
                        >
                          See all results for "{searchQuery}" →
                        </button>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}

export default Header;
