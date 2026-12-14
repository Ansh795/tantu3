import React, { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { API_URL } from "../services/api";
import { uniqueCommaSeparatedValues } from "../utils/productOptions";
import { swatchStyle } from "../utils/catalog";
import ProductCard from "../Components/ProductCard";
import QuickView from "../Components/QuickView";
import "./Product.css";

const PAGE_SIZE = 9;

const CATEGORY_COPY = {
  "Ethnic Suits": "Bandhgalas and Jodhpuri silhouettes cut for ceremonies and receptions.",
  "Wedding Wear": "Sherwanis, achkans and groom couture finished with hand embroidery.",
  "Bespoke Suits": "Two-piece suits, tuxedos and blazers drafted from your own paper pattern.",
  "Premium Shirts": "Egyptian cotton, oxford and silk shirting with hand-finished collars.",
  "Ethnic Wear": "Handloom kurtas and kurta-pyjama sets for festive and everyday wear.",
  "Designer Jackets": "Nehru jackets, bandhgala jackets and unstructured blazers.",
  "Fashion Accessories": "Pocket squares, ties, cufflinks, stoles and brooches.",
};

function FilterGroup({ title, options, value, onChange, swatches = false, collapsible = true }) {
  return (
    <div className="filter-group">
      <h3 className="filter-title">{title}</h3>
      <div className={"filter-options" + (collapsible ? "" : " always-open")}>
        {options.map((option) => (
          <button
            key={option}
            type="button"
            className={"filter-option" + (value === option ? " active" : "")}
            onClick={() => onChange(option)}
            aria-pressed={value === option}
          >
            {swatches && option !== "All" && (
              <span className="filter-swatch" style={swatchStyle(option)} />
            )}
            <span className="filter-option-label">{option}</span>
            {value === option && <span className="filter-check">✓</span>}
          </button>
        ))}
      </div>
    </div>
  );
}

function Product() {
  const [searchParams, setSearchParams] = useSearchParams();

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState(searchParams.get("search") || "");
  const [sortBy, setSortBy] = useState(searchParams.get("sort") || "featured");
  const [filters, setFilters] = useState({
    category: searchParams.get("category") || "All",
    gender: searchParams.get("gender") === "Unisex" ? "All" : searchParams.get("gender") || "All",
    collection: searchParams.get("collection") || "All",
    colour: "All",
    size: "All",
    fabric: "All",
    availability: "All",
  });
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [quickView, setQuickView] = useState(null);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  // Keep the visible filters in step with header/category links.
  useEffect(() => {
    setFilters((previous) => ({
      ...previous,
      category: searchParams.get("category") || "All",
      gender: searchParams.get("gender") === "Unisex" ? "All" : searchParams.get("gender") || "All",
      collection: searchParams.get("collection") || "All",
    }));
    setSearch(searchParams.get("search") || "");
    setSortBy(searchParams.get("sort") || "featured");
    setVisibleCount(PAGE_SIZE);
  }, [searchParams]);

  const fetchProducts = async () => {
    setLoading(true);
    setError("");
    try {
      const response = await fetch(API_URL("products?limit=200"));
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || data.message || "Could not load the catalogue.");
      }
      if (!Array.isArray(data)) throw new Error("The product service returned an invalid response.");
      setProducts(data);
    } catch (err) {
      setProducts([]);
      setError(err.message || "Could not connect to the product database.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const updateParams = (updates) => {
    const next = new URLSearchParams(searchParams);
    Object.entries(updates).forEach(([key, value]) => {
      if (!value || value === "All") next.delete(key);
      else next.set(key, value);
    });
    setSearchParams(next, { replace: true });
  };

  const setFilter = (key, value) => {
    setFilters((previous) => ({ ...previous, [key]: value }));
    setVisibleCount(PAGE_SIZE);
    if (["category", "gender", "collection"].includes(key)) {
      updateParams({ [key]: value });
    }
  };

  const handleSearchChange = (value) => {
    setSearch(value);
    setVisibleCount(PAGE_SIZE);
    updateParams({ search: value.trim() });
  };

  const handleSort = (value) => {
    setSortBy(value);
    setVisibleCount(PAGE_SIZE);
    updateParams({ sort: value });
  };

  const clearFilters = () => {
    setSearch("");
    setFilters({
      category: "All",
      gender: "All",
      collection: "All",
      colour: "All",
      size: "All",
      fabric: "All",
      availability: "All",
    });
    setSortBy("featured");
    setVisibleCount(PAGE_SIZE);
    setSearchParams({}, { replace: true });
  };

  const optionLists = useMemo(() => {
    const categories = new Set();
    const genders = new Set();
    const collections = new Set();
    const colours = new Set();
    const sizes = new Set();
    const fabrics = new Set();
    const availability = new Set();

    for (const item of products) {
      if (item.category) categories.add(item.category);
      // Unisex is not offered as a filter option any more.
      if (item.gender && item.gender !== "Unisex") genders.add(item.gender);
      if (item.collection) collections.add(item.collection);
      uniqueCommaSeparatedValues(item.colors || item.available_colors).forEach((c) => colours.add(c));
      uniqueCommaSeparatedValues(item.sizes || item.available_sizes).forEach((s) => sizes.add(s));
      if (item.fabric) fabrics.add(item.fabric);
      if (item.availability) availability.add(item.availability);
    }

    const alphabetical = (set) => ["All", ...Array.from(set).sort((a, b) => a.localeCompare(b))];
    return {
      categories: alphabetical(categories),
      genders: ["All", ...Array.from(genders)],
      collections: ["All", ...Array.from(collections).sort()],
      colours: alphabetical(colours),
      sizes: ["All", ...Array.from(sizes).sort()],
      fabrics: alphabetical(fabrics),
      availability: alphabetical(availability),
    };
  }, [products]);

  const filteredProducts = useMemo(() => {
    const text = search.trim().toLowerCase();
    const list = products.filter((item) => {
      // Out-of-stock pieces are never shown to customers.
      if (Number(item.stock ?? 0) <= 0) return false;
      const colours = uniqueCommaSeparatedValues(item.colors || item.available_colors);
      const sizes = uniqueCommaSeparatedValues(item.sizes || item.available_sizes);
      const haystack = [
        item.name,
        item.sku,
        item.category,
        item.collection,
        item.fabric,
        item.description,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      if (text && !haystack.includes(text) && !colours.join(" ").toLowerCase().includes(text)) {
        return false;
      }
      if (filters.category !== "All" && item.category !== filters.category) return false;
      if (filters.gender !== "All" && (item.gender || "").toLowerCase() !== filters.gender.toLowerCase()) {
        return false;
      }
      if (filters.collection !== "All" && item.collection !== filters.collection) return false;
      if (filters.colour !== "All" && !colours.includes(filters.colour)) return false;
      if (filters.size !== "All" && !sizes.includes(filters.size)) return false;
      if (filters.fabric !== "All" && item.fabric !== filters.fabric) return false;
      return true;
    });

    const byName = (a, b) => (a.name || "").localeCompare(b.name || "");
    switch (sortBy) {
      case "newest":
        return list.sort(
          (a, b) => Number(b.is_new_arrival || 0) - Number(a.is_new_arrival || 0) || Number(b.id) - Number(a.id)
        );
      case "bestselling":
        return list.sort(
          (a, b) => Number(b.is_best_seller || 0) - Number(a.is_best_seller || 0) || byName(a, b)
        );
      case "popular":
        return list.sort(
          (a, b) =>
            Number(b.is_featured || 0) - Number(a.is_featured || 0) ||
            Number(b.is_best_seller || 0) - Number(a.is_best_seller || 0)
        );
      case "price-asc":
        return list.sort(
          (a, b) => (Number(a.price) || Number.MAX_SAFE_INTEGER) - (Number(b.price) || Number.MAX_SAFE_INTEGER)
        );
      case "price-desc":
        return list.sort((a, b) => (Number(b.price) || 0) - (Number(a.price) || 0));
      case "alpha-asc":
        return list.sort(byName);
      case "alpha-desc":
        return list.sort((a, b) => byName(b, a));
      case "featured":
      default:
        return list.sort(
          (a, b) => Number(b.is_featured || 0) - Number(a.is_featured || 0) || Number(a.id) - Number(b.id)
        );
    }
  }, [products, search, filters, sortBy]);

  const visibleProducts = filteredProducts.slice(0, visibleCount);
  const activeFilterCount = Object.entries(filters).filter(([, value]) => value !== "All").length + (search ? 1 : 0);

  const heading =
    filters.category !== "All"
      ? filters.category
      : filters.collection !== "All"
      ? filters.collection
      : filters.gender !== "All"
      ? `${filters.gender}'s Tailoring`
      : "All Tailored Garments";

  const description =
    CATEGORY_COPY[filters.category] ||
    (filters.gender === "Women"
      ? "Our women's couture line is offered by private appointment at the Vadodara atelier. Enquire to begin a bespoke commission."
      : "Every garment is made to measure in our Vadodara atelier. Use the filters to narrow by category, colour, fabric and occasion.");

  return (
    <section id="products" className="product-section">
      <div className="tantu-page-banner">
        <div className="container fade-in-section">
          <p className="section-subtitle">Signature Collection</p>
          <h1 className="section-title">Shop the TANTU Wardrobe</h1>
          <div className="gold-divider mx-auto"></div>
          <p className="tantu-page-banner-text">
            {products.length > 0
              ? `${products.length} made-to-measure pieces loaded live from the atelier catalogue.`
              : "Browse our made-to-measure creations loaded directly from our live product database."}
          </p>
        </div>
      </div>

      <div className="container py-4 py-lg-5">
        <div className="listing-toolbar mb-4">
          <div className="product-search-wrap flex-grow-1">
            <svg className="product-search-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <circle cx="11" cy="11" r="8" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
            <input
              type="search"
              className="form-control product-search"
              placeholder="Search by name, SKU, fabric, colour…"
              value={search}
              onChange={(event) => handleSearchChange(event.target.value)}
              aria-label="Search products"
            />
            {search && (
              <button type="button" className="product-search-clear" onClick={() => handleSearchChange("")} aria-label="Clear search">
                ×
              </button>
            )}
          </div>

          <button
            type="button"
            className="btn btn-tantu-outline mobile-filter-toggle"
            onClick={() => setMobileFiltersOpen(true)}
          >
            Filters {activeFilterCount > 0 && <span className="filter-count">{activeFilterCount}</span>}
          </button>

          <div className="listing-controls">
            <span className="product-count-text">{filteredProducts.length} products</span>
            <label className="visually-hidden" htmlFor="sort-products">Sort products</label>
            <select
              id="sort-products"
              className="form-select product-sort-select"
              value={sortBy}
              onChange={(event) => handleSort(event.target.value)}
            >
              <option value="featured">Featured</option>
              <option value="newest">Newest</option>
              <option value="popular">Popularity</option>
              <option value="bestselling">Best Selling</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="alpha-asc">A → Z</option>
              <option value="alpha-desc">Z → A</option>
            </select>
          </div>
        </div>

        <div className="row g-4">
          <aside className={"col-lg-3 listing-sidebar" + (mobileFiltersOpen ? " drawer-open" : "")}>
            <div className="filter-panel">
              <div className="filter-panel-head">
                <h2>Filters</h2>
                <div className="d-flex align-items-center gap-2">
                  <button type="button" className="btn btn-sm btn-link filter-clear" onClick={clearFilters}>
                    Clear All
                  </button>
                  <button
                    type="button"
                    className="btn btn-sm btn-outline-secondary d-lg-none"
                    onClick={() => setMobileFiltersOpen(false)}
                    aria-label="Close filters"
                  >
                    ×
                  </button>
                </div>
              </div>

              <FilterGroup title="Category" options={optionLists.categories} value={filters.category} onChange={(value) => setFilter("category", value)} />
              <FilterGroup title="Gender" options={optionLists.genders} value={filters.gender} onChange={(value) => setFilter("gender", value)} />
              <FilterGroup title="Collection" options={optionLists.collections} value={filters.collection} onChange={(value) => setFilter("collection", value)} />
              <FilterGroup title="Colour" options={optionLists.colours} value={filters.colour} onChange={(value) => setFilter("colour", value)} swatches />
              <FilterGroup title="Size" options={optionLists.sizes} value={filters.size} onChange={(value) => setFilter("size", value)} />
              <FilterGroup title="Fabric" options={optionLists.fabrics} value={filters.fabric} onChange={(value) => setFilter("fabric", value)} />

              <Link to="/contact" className="btn btn-tantu-gold w-100 mt-3">
                Need help choosing?
              </Link>
            </div>
          </aside>

          {mobileFiltersOpen && (
            <div className="filter-backdrop d-lg-none" onClick={() => setMobileFiltersOpen(false)} role="presentation" />
          )}

          <div className="col-lg-9">
            <div className="listing-head">
              <div>
                <h2 className="listing-title">{heading}</h2>
                <p className="listing-sub">{description}</p>
              </div>
              {activeFilterCount > 0 && (
                <button type="button" className="btn btn-sm btn-outline-success" onClick={clearFilters}>
                  Clear {activeFilterCount} filter{activeFilterCount === 1 ? "" : "s"}
                </button>
              )}
            </div>

            {loading && (
              <div className="product-skeleton-grid" aria-label="Loading products">
                {Array.from({ length: 6 }).map((_, index) => (
                  <div className="product-skeleton" key={index}>
                    <div className="skeleton-image" />
                    <div className="skeleton-line wide" />
                    <div className="skeleton-line" />
                  </div>
                ))}
              </div>
            )}

            {!loading && error && (
              <div className="alert alert-warning text-center product-alert">
                <p className="mb-2">{error}</p>
                <button type="button" className="btn btn-tantu-primary btn-sm" onClick={fetchProducts}>
                  Retry Loading
                </button>
              </div>
            )}

            {!loading && !error && filteredProducts.length === 0 && (
              <div className="empty-state">
                <div className="empty-state-icon" aria-hidden="true">✂</div>
                <h3>No garments match this edit</h3>
                <p>
                  {filters.gender === "Women"
                    ? "Our women's line is offered by private appointment. Send an enquiry and the atelier will guide you."
                    : "Try removing a filter or searching for a different fabric, colour or occasion."}
                </p>
                <div className="d-flex gap-2 justify-content-center flex-wrap">
                  <button type="button" className="btn btn-tantu-primary" onClick={clearFilters}>
                    Clear Filters
                  </button>
                  <Link to="/contact" className="btn btn-tantu-outline">
                    Enquire with the Atelier
                  </Link>
                </div>
              </div>
            )}

            {!loading && !error && filteredProducts.length > 0 && (
              <>
                <div className="row g-4">
                  {visibleProducts.map((product) => (
                    <div key={product.id} className="col-6 col-md-6 col-xl-4">
                      <ProductCard product={product} onQuickView={setQuickView} />
                    </div>
                  ))}
                </div>

                {visibleCount < filteredProducts.length && (
                  <div className="text-center mt-5">
                    <button
                      type="button"
                      className="btn btn-tantu-outline btn-lg"
                      onClick={() => setVisibleCount((count) => count + PAGE_SIZE)}
                    >
                      Load More ({filteredProducts.length - visibleCount} remaining)
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>

      {quickView && <QuickView product={quickView} onClose={() => setQuickView(null)} />}
    </section>
  );
}

export default Product;
