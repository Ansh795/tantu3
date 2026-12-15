import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Link, Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { API_URL, productImageUrl } from "../services/api";
import { uniqueCommaSeparatedValues } from "../utils/productOptions";
import {
  COLLECTIONS,
  GENDERS,
  ORDER_STATUSES,
  formatDate,
  formatShortDate,
} from "../utils/catalog";
import "./AdminPanel.css";

const TABS = [
  { id: "overview", label: "Overview" },
  { id: "products", label: "Products" },
  { id: "inventory", label: "Inventory" },
  { id: "categories", label: "Categories" },
  { id: "orders", label: "Orders" },
  { id: "customers", label: "Customers" },
  { id: "enquiries", label: "Enquiries" },
  { id: "reviews", label: "Reviews" },
  { id: "payments", label: "Payments" },
  { id: "content", label: "Content" },
];

const VIEW_OPTIONS = [
  { id: "front", label: "Front" },
  { id: "back", label: "Back" },
  { id: "left_shoulder", label: "Left shoulder" },
  { id: "right_shoulder", label: "Right shoulder" },
];

const ACCEPTED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

const createDefaultSpecifications = () => ({
  materialDetails: "",
  colourwayDetails: {},
  buttonsHardware: "",
  necklineClosure: "",
  liningConstruction: "",
  fitDimensions: "",
  craftsmanship: "",
  careInstructions: "",
  isSuggested: true,
});

const createEmptyProduct = () => ({
  id: "",
  name: "",
  description: "",
  category_id: "",
  price: "",
  fabric: "",
  sizes: "",
  colors: "",
  sku: "",
  gender: "",
  collection: "",
  stock: "0",
  availability: "In Stock",
  is_featured: false,
  is_new_arrival: false,
  is_best_seller: false,
  is_active: true,
  specifications: createDefaultSpecifications(),
  images: [],
});

const EMPTY_FAQ = { id: "", question: "", answer: "", sort_order: "0" };
const EMPTY_TESTIMONIAL = { id: "", name: "", occasion: "", quote: "", rating: "5" };

function statusClass(status) {
  const slug = String(status || "unknown")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  return `admin-badge admin-badge-${slug}`;
}

function rupees(value) {
  return `₹${Number(value || 0).toLocaleString("en-IN", {
    maximumFractionDigits: 2,
  })}`;
}

function AdminPanel() {
  const { user, token } = useAuth();

  const [tab, setTab] = useState("overview");
  const [busy, setBusy] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  // Loaded collections
  const [stats, setStats] = useState(null);
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [orders, setOrders] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [enquiries, setEnquiries] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [payments, setPayments] = useState([]);
  const [faqs, setFaqs] = useState([]);
  const [testimonials, setTestimonials] = useState([]);
  const [subscribers, setSubscribers] = useState([]);

  // Product form
  const [product, setProduct] = useState(createEmptyProduct);
  const [newImages, setNewImages] = useState([]);
  const [imageViews, setImageViews] = useState({});
  const [imageColors, setImageColors] = useState({});
  const [primaryImage, setPrimaryImage] = useState("");
  const [formError, setFormError] = useState("");

  // Product list filters
  const [productQuery, setProductQuery] = useState("");
  const [productCategoryFilter, setProductCategoryFilter] = useState("");

  // Inventory drafts
  const [inventoryDrafts, setInventoryDrafts] = useState({});

  // Orders
  const [orderFilter, setOrderFilter] = useState("All");
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [statusDraft, setStatusDraft] = useState("Pending");
  const [statusNote, setStatusNote] = useState("");

  // Categories
  const [categoryName, setCategoryName] = useState("");
  const [categoryEdits, setCategoryEdits] = useState({});

  // Enquiries + reviews filters
  const [enquiryFilter, setEnquiryFilter] = useState("all");
  const [reviewFilter, setReviewFilter] = useState("all");

  // Content drafts
  const [faqDraft, setFaqDraft] = useState(EMPTY_FAQ);
  const [testimonialDraft, setTestimonialDraft] = useState(EMPTY_TESTIMONIAL);

  const refresh = () => setReloadKey((value) => value + 1);

  const apiFetch = useCallback(
    async (path, options = {}) => {
      const headers = { Authorization: `Bearer ${token}` };
      if (options.body && typeof options.body === "string") {
        headers["Content-Type"] = "application/json";
      }
      const response = await fetch(API_URL(path), {
        ...options,
        headers: { ...headers, ...(options.headers || {}) },
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(data.message || data.error || "The request could not be completed.");
      }
      return data;
    },
    [token]
  );

  useEffect(() => {
    if (!user || user.role !== "admin" || !token) return undefined;
    let active = true;

    const load = async () => {
      setBusy(true);
      setError("");
      try {
        if (tab === "overview") {
          const [statsData, ordersData, productsData] = await Promise.all([
            apiFetch("admin/stats"),
            apiFetch("admin/orders"),
            apiFetch("admin/products"),
          ]);
          if (!active) return;
          setStats(statsData);
          setOrders(ordersData.orders || []);
          setProducts(productsData.products || []);
        } else if (tab === "products") {
          const [productsData, categoriesData] = await Promise.all([
            apiFetch("admin/products"),
            apiFetch("admin/categories"),
          ]);
          if (!active) return;
          setProducts(productsData.products || []);
          setCategories(categoriesData.categories || []);
        } else if (tab === "inventory") {
          const productsData = await apiFetch("admin/products");
          if (!active) return;
          const list = productsData.products || [];
          setProducts(list);
          setInventoryDrafts(
            Object.fromEntries(
              list.map((item) => [
                item.id,
                { stock: String(item.stock ?? 0), availability: item.availability || "In Stock" },
              ])
            )
          );
        } else if (tab === "categories") {
          const categoriesData = await apiFetch("admin/categories");
          if (!active) return;
          const list = categoriesData.categories || [];
          setCategories(list);
          setCategoryEdits(Object.fromEntries(list.map((item) => [item.id, item.name])));
        } else if (tab === "orders") {
          const ordersData = await apiFetch("admin/orders");
          if (!active) return;
          setOrders(ordersData.orders || []);
        } else if (tab === "customers") {
          const data = await apiFetch("admin/customers");
          if (!active) return;
          setCustomers(data.customers || []);
        } else if (tab === "enquiries") {
          const data = await apiFetch("admin/enquiries");
          if (!active) return;
          setEnquiries(data.enquiries || []);
        } else if (tab === "reviews") {
          const data = await apiFetch("admin/reviews");
          if (!active) return;
          setReviews(data.reviews || []);
        } else if (tab === "payments") {
          const data = await apiFetch("admin/payments");
          if (!active) return;
          setPayments(data.payments || []);
        } else if (tab === "content") {
          const [faqData, testimonialData, subscriberData, categoriesData] = await Promise.all([
            apiFetch("admin/faqs"),
            apiFetch("admin/testimonials"),
            apiFetch("admin/newsletter"),
            apiFetch("admin/categories"),
          ]);
          if (!active) return;
          setFaqs(faqData.faqs || []);
          setTestimonials(testimonialData.testimonials || []);
          setSubscribers(subscriberData.subscribers || []);
          setCategories(categoriesData.categories || []);
        }
      } catch (loadError) {
        if (active) setError(loadError.message || "Could not load admin data.");
      } finally {
        if (active) setBusy(false);
      }
    };

    load();
    return () => {
      active = false;
    };
  }, [tab, token, user, reloadKey, apiFetch]);

  const showNotice = (message) => {
    setNotice(message);
    setError("");
  };

  const colorOptions = useMemo(
    () => uniqueCommaSeparatedValues(product.colors),
    [product.colors]
  );

  const filteredProducts = useMemo(() => {
    const query = productQuery.trim().toLowerCase();
    return products.filter((item) => {
      if (productCategoryFilter && String(item.category_id) !== productCategoryFilter) {
        return false;
      }
      if (!query) return true;
      return (
        String(item.name || "").toLowerCase().includes(query) ||
        String(item.sku || "").toLowerCase().includes(query)
      );
    });
  }, [products, productQuery, productCategoryFilter]);

  // ---------------------------------------------------------------
  // Product form helpers
  // ---------------------------------------------------------------
  const resetProductForm = () => {
    newImages.forEach((image) => URL.revokeObjectURL(image.url));
    setProduct(createEmptyProduct());
    setNewImages([]);
    setImageViews({});
    setImageColors({});
    setPrimaryImage("");
    setFormError("");
  };

  const editProduct = (item) => {
    newImages.forEach((image) => URL.revokeObjectURL(image.url));
    const specifications = {
      ...createDefaultSpecifications(),
      ...(item.specifications && typeof item.specifications === "object"
        ? item.specifications
        : {}),
      colourwayDetails: {
        ...((item.specifications && item.specifications.colourwayDetails) || {}),
      },
    };
    setProduct({
      id: item.id,
      name: item.name || "",
      description: item.description || "",
      category_id: String(item.category_id || ""),
      price: String(item.price ?? ""),
      fabric: item.fabric || "",
      sizes: item.sizes || "",
      colors: item.colors || "",
      sku: item.sku || "",
      gender: item.gender || "",
      collection: item.collection || "",
      stock: String(item.stock ?? 0),
      availability: item.availability || "In Stock",
      is_featured: Number(item.is_featured || 0) === 1,
      is_new_arrival: Number(item.is_new_arrival || 0) === 1,
      is_best_seller: Number(item.is_best_seller || 0) === 1,
      is_active: Number(item.is_active ?? 1) === 1,
      specifications,
      images: Array.isArray(item.images) ? [...item.images] : [],
    });
    setNewImages([]);
    setImageViews(item.image_views && typeof item.image_views === "object" ? { ...item.image_views } : {});
    setImageColors(item.image_colors && typeof item.image_colors === "object" ? { ...item.image_colors } : {});
    setPrimaryImage(item.image || (Array.isArray(item.images) ? item.images[0] : "") || "");
    setFormError("");
    setNotice("");
    setError("");
    document.getElementById("admin-product-form")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const setImageView = (key, view) => {
    setImageViews((previous) => {
      const next = { ...previous };
      if (view) {
        Object.keys(next).forEach((other) => {
          if (other !== key && next[other] === view) delete next[other];
        });
        next[key] = view;
      } else {
        delete next[key];
      }
      return next;
    });
  };

  const setImageColor = (key, color) => {
    setImageColors((previous) => {
      const next = { ...previous };
      if (color) next[key] = color;
      else delete next[key];
      return next;
    });
  };

  const removeExistingImage = (image) => {
    setProduct((current) => ({
      ...current,
      images: current.images.filter((path) => path !== image),
    }));
    setImageViews((previous) => {
      const next = { ...previous };
      delete next[image];
      return next;
    });
    setImageColors((previous) => {
      const next = { ...previous };
      delete next[image];
      return next;
    });
    setPrimaryImage((current) =>
      current === image
        ? product.images.find((path) => path !== image) || (newImages.length ? "new:0" : "")
        : current
    );
  };

  const removeNewImage = (index) => {
    const target = newImages[index];
    if (target) URL.revokeObjectURL(target.url);
    setNewImages((current) => current.filter((_, currentIndex) => currentIndex !== index));

    const reindex = (source) => {
      if (source === `new:${index}`) return null;
      if (source.startsWith("new:")) {
        const currentIndex = Number(source.slice(4));
        return `new:${currentIndex > index ? currentIndex - 1 : currentIndex}`;
      }
      return source;
    };

    setImageViews((previous) => {
      const next = {};
      Object.entries(previous).forEach(([key, value]) => {
        const mapped = reindex(key);
        if (mapped) next[mapped] = value;
      });
      return next;
    });
    setImageColors((previous) => {
      const next = {};
      Object.entries(previous).forEach(([key, value]) => {
        const mapped = reindex(key);
        if (mapped) next[mapped] = value;
      });
      return next;
    });
    setPrimaryImage((current) => {
      if (current === `new:${index}`) {
        return product.images[0] || (newImages.length > 1 ? "new:0" : "");
      }
      if (current.startsWith("new:")) {
        const currentIndex = Number(current.slice(4));
        return currentIndex > index ? `new:${currentIndex - 1}` : current;
      }
      return current;
    });
  };

  const assignNewImage = (file, view) => {
    if (!ACCEPTED_IMAGE_TYPES.includes(file.type)) {
      setFormError("Only JPG, PNG, and WebP product photos are supported.");
      return;
    }
    if (file.size > MAX_IMAGE_BYTES) {
      setFormError("Each product photo must be 5 MB or smaller.");
      return;
    }
    if (newImages.length + product.images.length >= 5) {
      setFormError("A product can have up to five photos in total.");
      return;
    }

    setFormError("");
    const index = newImages.length;
    setImageViews((previous) => {
      const next = { ...previous };
      Object.keys(next).forEach((key) => {
        if (next[key] === view) delete next[key];
      });
      next[`new:${index}`] = view;
      return next;
    });
    setNewImages((current) => [
      ...current,
      { file, url: URL.createObjectURL(file), view },
    ]);
  };

  const handleViewUpload = (event, view) => {
    const file = event.target.files && event.target.files[0];
    event.target.value = "";
    if (file) assignNewImage(file, view);
  };

  const updateProductColors = (value) => {
    const declared = uniqueCommaSeparatedValues(value);
    setProduct((current) => ({
      ...current,
      colors: value,
      specifications: {
        ...current.specifications,
        colourwayDetails: Object.fromEntries(
          declared.map((color) => [color, current.specifications.colourwayDetails?.[color] || ""])
        ),
      },
    }));
    setImageColors((current) => {
      const next = {};
      Object.entries(current).forEach(([key, color]) => {
        if (declared.includes(color)) next[key] = color;
      });
      return next;
    });
  };

  const updateSpecification = (field, value) => {
    setProduct((current) => ({
      ...current,
      specifications: { ...current.specifications, [field]: value },
    }));
  };

  const updateColourwayDetail = (color, value) => {
    setProduct((current) => ({
      ...current,
      specifications: {
        ...current.specifications,
        colourwayDetails: {
          ...current.specifications.colourwayDetails,
          [color]: value,
        },
      },
    }));
  };

  const saveProduct = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError("");
    setNotice("");
    setFormError("");

    try {
      if (!product.name.trim()) throw new Error("Enter a product name.");
      if (!product.description.trim()) throw new Error("Enter a product description.");
      if (!product.category_id) throw new Error("Choose a product category.");
      if (product.price === "" || Number.isNaN(Number(product.price)) || Number(product.price) < 0) {
        throw new Error("Enter a valid internal price for checkout verification.");
      }
      if (product.images.length + newImages.length === 0) {
        throw new Error("Add at least one product photo.");
      }

      const formData = new FormData();
      const fields = {
        id: product.id || "",
        name: product.name.trim(),
        description: product.description.trim(),
        category_id: product.category_id,
        price: String(product.price),
        fabric: product.fabric,
        sizes: product.sizes,
        colors: product.colors,
        sku: product.sku.trim(),
        gender: product.gender,
        collection: product.collection,
        stock: String(product.stock),
        availability: product.availability,
        is_featured: product.is_featured ? "1" : "0",
        is_new_arrival: product.is_new_arrival ? "1" : "0",
        is_best_seller: product.is_best_seller ? "1" : "0",
        is_active: product.is_active ? "1" : "0",
        specifications: JSON.stringify(product.specifications),
        existing_images: JSON.stringify(product.images),
        image_colors: JSON.stringify(imageColors),
        image_views: JSON.stringify(imageViews),
        primary_image: primaryImage,
      };
      Object.entries(fields).forEach(([key, value]) => formData.append(key, value));
      newImages.forEach((image) => formData.append("images[]", image.file));

      const data = await apiFetch("admin/products", { method: "POST", body: formData });
      showNotice(data.message || "Product saved.");
      resetProductForm();
      refresh();
    } catch (saveError) {
      setError(saveError.message || "Could not save the product.");
    } finally {
      setSaving(false);
    }
  };

  const deleteProduct = async (item) => {
    if (!window.confirm(`Delete "${item.name}" from the catalogue? This cannot be undone.`)) {
      return;
    }
    setSaving(true);
    setError("");
    setNotice("");
    try {
      const data = await apiFetch("admin/products", {
        method: "DELETE",
        body: JSON.stringify({ id: item.id }),
      });
      showNotice(data.message || "Product deleted.");
      if (String(product.id) === String(item.id)) resetProductForm();
      refresh();
    } catch (deleteError) {
      setError(deleteError.message || "Could not delete the product.");
    } finally {
      setSaving(false);
    }
  };

  const deleteAllProducts = async () => {
    if (!window.confirm("Delete every product from the catalogue? This cannot be undone.")) {
      return;
    }
    setSaving(true);
    setError("");
    setNotice("");
    try {
      const data = await apiFetch("admin/products", { method: "DELETE", body: JSON.stringify({}) });
      showNotice(data.message || "All products deleted.");
      resetProductForm();
      refresh();
    } catch (deleteError) {
      setError(deleteError.message || "Could not delete all products.");
    } finally {
      setSaving(false);
    }
  };

  // ---------------------------------------------------------------
  // Inventory, categories, orders and content actions
  // ---------------------------------------------------------------
  const saveInventory = async (item) => {
    const draft = inventoryDrafts[item.id];
    if (!draft) return;
    setSaving(true);
    setError("");
    setNotice("");
    try {
      const data = await apiFetch(`admin/products/${item.id}/inventory`, {
        method: "PUT",
        body: JSON.stringify({
          stock: Number(draft.stock),
          availability: draft.availability,
        }),
      });
      showNotice(`${item.name}: ${data.message}`);
      refresh();
    } catch (inventoryError) {
      setError(inventoryError.message || "Could not update inventory.");
    } finally {
      setSaving(false);
    }
  };

  const addCategory = async (event) => {
    event.preventDefault();
    if (!categoryName.trim()) return;
    setSaving(true);
    setError("");
    setNotice("");
    try {
      const data = await apiFetch("admin/categories", {
        method: "POST",
        body: JSON.stringify({ name: categoryName.trim() }),
      });
      showNotice(data.message || "Category created.");
      setCategoryName("");
      refresh();
    } catch (categoryError) {
      setError(categoryError.message || "Could not create the category.");
    } finally {
      setSaving(false);
    }
  };

  const saveCategory = async (item) => {
    const name = (categoryEdits[item.id] || "").trim();
    if (!name || name === item.name) return;
    setSaving(true);
    setError("");
    setNotice("");
    try {
      const data = await apiFetch(`admin/categories/${item.id}`, {
        method: "PUT",
        body: JSON.stringify({ name }),
      });
      showNotice(data.message || "Category updated.");
      refresh();
    } catch (categoryError) {
      setError(categoryError.message || "Could not update the category.");
    } finally {
      setSaving(false);
    }
  };

  const deleteCategory = async (item) => {
    if (!window.confirm(`Delete the "${item.name}" category? Products must be moved first.`)) {
      return;
    }
    setSaving(true);
    setError("");
    setNotice("");
    try {
      const data = await apiFetch(`admin/categories/${item.id}`, { method: "DELETE" });
      showNotice(data.message || "Category deleted.");
      refresh();
    } catch (categoryError) {
      setError(categoryError.message || "Could not delete the category.");
    } finally {
      setSaving(false);
    }
  };

  const openOrder = async (item) => {
    setError("");
    setNotice("");
    setSelectedOrder({ order: item, items: [], events: [], loading: true });
    setStatusDraft(item.order_status || item.status || "Pending");
    setStatusNote("");
    try {
      const data = await apiFetch(`admin/orders/${item.id}`);
      setSelectedOrder({ ...data, loading: false });
      setStatusDraft(data.order?.order_status || data.order?.status || "Pending");
    } catch (orderError) {
      setError(orderError.message || "Could not load the order.");
      setSelectedOrder(null);
    }
  };

  const updateOrderStatus = async () => {
    if (!selectedOrder?.order) return;
    setSaving(true);
    setError("");
    setNotice("");
    try {
      const data = await apiFetch(`admin/orders/${selectedOrder.order.id}/status`, {
        method: "PUT",
        body: JSON.stringify({ status: statusDraft, note: statusNote }),
      });
      showNotice(data.message || "Order updated.");
      setSelectedOrder(null);
      refresh();
    } catch (orderError) {
      setError(orderError.message || "Could not update the order.");
    } finally {
      setSaving(false);
    }
  };

  const toggleEnquiry = async (item) => {
    setSaving(true);
    setError("");
    setNotice("");
    try {
      await apiFetch(`admin/enquiries/${item.id}`, {
        method: "PUT",
        body: JSON.stringify({ is_read: Number(item.is_read) === 1 ? 0 : 1 }),
      });
      setEnquiries((current) =>
        current.map((enquiry) =>
          enquiry.id === item.id
            ? { ...enquiry, is_read: Number(item.is_read) === 1 ? 0 : 1 }
            : enquiry
        )
      );
      showNotice("Enquiry updated.");
    } catch (enquiryError) {
      setError(enquiryError.message || "Could not update the enquiry.");
    } finally {
      setSaving(false);
    }
  };

  const moderateReview = async (item, status) => {
    setSaving(true);
    setError("");
    setNotice("");
    try {
      const data = await apiFetch(`admin/reviews/${item.id}`, {
        method: "PUT",
        body: JSON.stringify({ status }),
      });
      showNotice(data.message || "Review updated.");
      refresh();
    } catch (reviewError) {
      setError(reviewError.message || "Could not update the review.");
    } finally {
      setSaving(false);
    }
  };

  const deleteReview = async (item) => {
    if (!window.confirm(`Delete the review by ${item.name}? This cannot be undone.`)) return;
    setSaving(true);
    setError("");
    setNotice("");
    try {
      const data = await apiFetch(`admin/reviews/${item.id}`, { method: "DELETE" });
      showNotice(data.message || "Review deleted.");
      refresh();
    } catch (reviewError) {
      setError(reviewError.message || "Could not delete the review.");
    } finally {
      setSaving(false);
    }
  };

  const saveFaq = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError("");
    setNotice("");
    try {
      const data = await apiFetch(
        faqDraft.id ? `admin/faqs/${faqDraft.id}` : "admin/faqs",
        {
          method: faqDraft.id ? "PUT" : "POST",
          body: JSON.stringify({
            question: faqDraft.question,
            answer: faqDraft.answer,
            sort_order: faqDraft.sort_order,
          }),
        }
      );
      showNotice(data.message || "FAQ saved.");
      setFaqDraft(EMPTY_FAQ);
      refresh();
    } catch (faqError) {
      setError(faqError.message || "Could not save the FAQ.");
    } finally {
      setSaving(false);
    }
  };

  const deleteFaq = async (item) => {
    if (!window.confirm("Remove this FAQ from the storefront?")) return;
    setSaving(true);
    setError("");
    setNotice("");
    try {
      const data = await apiFetch(`admin/faqs/${item.id}`, { method: "DELETE" });
      showNotice(data.message || "FAQ removed.");
      if (String(faqDraft.id) === String(item.id)) setFaqDraft(EMPTY_FAQ);
      refresh();
    } catch (faqError) {
      setError(faqError.message || "Could not remove the FAQ.");
    } finally {
      setSaving(false);
    }
  };

  const saveTestimonial = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError("");
    setNotice("");
    try {
      const data = await apiFetch(
        testimonialDraft.id
          ? `admin/testimonials/${testimonialDraft.id}`
          : "admin/testimonials",
        {
          method: testimonialDraft.id ? "PUT" : "POST",
          body: JSON.stringify({
            name: testimonialDraft.name,
            occasion: testimonialDraft.occasion,
            quote: testimonialDraft.quote,
            rating: testimonialDraft.rating,
          }),
        }
      );
      showNotice(data.message || "Testimonial saved.");
      setTestimonialDraft(EMPTY_TESTIMONIAL);
      refresh();
    } catch (testimonialError) {
      setError(testimonialError.message || "Could not save the testimonial.");
    } finally {
      setSaving(false);
    }
  };

  const deleteTestimonial = async (item) => {
    if (!window.confirm(`Remove the testimonial from ${item.name}?`)) return;
    setSaving(true);
    setError("");
    setNotice("");
    try {
      const data = await apiFetch(`admin/testimonials/${item.id}`, { method: "DELETE" });
      showNotice(data.message || "Testimonial removed.");
      if (String(testimonialDraft.id) === String(item.id)) {
        setTestimonialDraft(EMPTY_TESTIMONIAL);
      }
      refresh();
    } catch (testimonialError) {
      setError(testimonialError.message || "Could not remove the testimonial.");
    } finally {
      setSaving(false);
    }
  };

  // ---------------------------------------------------------------
  // Derived lists for the visible tabs
  // ---------------------------------------------------------------
  const visibleOrders = useMemo(() => {
    const list = orders.filter(
      (item) => orderFilter === "All" || (item.order_status || item.status) === orderFilter
    );
    return list.slice(0, 200);
  }, [orders, orderFilter]);

  const visibleEnquiries = useMemo(() => {
    if (enquiryFilter === "unread") {
      return enquiries.filter((item) => Number(item.is_read || 0) === 0);
    }
    if (enquiryFilter === "read") {
      return enquiries.filter((item) => Number(item.is_read || 0) === 1);
    }
    return enquiries;
  }, [enquiries, enquiryFilter]);

  const visibleReviews = useMemo(() => {
    if (reviewFilter === "all") return reviews;
    return reviews.filter((item) => item.status === reviewFilter);
  }, [reviews, reviewFilter]);

  if (!user) return <Navigate to="/login" replace />;
  if (user.role !== "admin") return <Navigate to="/" replace />;

  const missingViews = VIEW_OPTIONS.filter(
    (view) => !Object.values(imageViews).includes(view.id)
  );

  const renderOverview = () => {
    const statsProducts = stats?.products || {};
    const statsOrders = stats?.orders || {};
    const cards = [
      { label: "Products", value: Number(statsProducts.total || 0), hint: `${Number(statsProducts.active || 0)} active` },
      { label: "Orders", value: Number(statsOrders.total || 0), hint: `${Number(statsOrders.pending || 0)} pending` },
      { label: "Customers", value: Number(stats?.customers?.total || 0), hint: "Registered accounts" },
      { label: "Paid orders", value: Number(statsOrders.paid || 0), hint: "Server-verified payments" },
      { label: "Paid value", value: rupees(stats?.paid_value), hint: "Internal reconciliation only" },
      { label: "Unread enquiries", value: Number(stats?.enquiries?.unread || 0), hint: `${Number(stats?.enquiries?.total || 0)} total` },
      { label: "Pending reviews", value: Number(stats?.reviews?.pending || 0), hint: `${Number(stats?.reviews?.total || 0)} total` },
      { label: "Newsletter", value: Number(stats?.newsletter?.total || 0), hint: "Subscribed emails" },
    ];

    const lowStock = products
      .filter((item) => Number(item.stock) <= 2)
      .slice(0, 8);

    return (
      <>
        <div className="admin-stat-grid">
          {cards.map((card) => (
            <div className="admin-stat-card" key={card.label}>
              <span className="admin-stat-label">{card.label}</span>
              <strong className="admin-stat-value">{card.value}</strong>
              <span className="admin-stat-hint">{card.hint}</span>
            </div>
          ))}
        </div>

        <div className="row g-4 mt-1">
          <div className="col-lg-7">
            <div className="admin-card">
              <div className="admin-card-heading">
                <div>
                  <h2>Recent orders</h2>
                  <p>Newest first, straight from MySQL.</p>
                </div>
                <button type="button" className="btn btn-sm btn-outline-success" onClick={() => setTab("orders")}>
                  All orders
                </button>
              </div>
              {orders.length === 0 ? (
                <div className="admin-empty">No orders have been placed yet.</div>
              ) : (
                <div className="table-responsive">
                  <table className="table admin-table align-middle">
                    <thead>
                      <tr>
                        <th>Order</th>
                        <th>Customer</th>
                        <th>Placed</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {orders.slice(0, 6).map((item) => (
                        <tr key={item.id}>
                          <td>#{item.id}</td>
                          <td>{item.name}</td>
                          <td>{formatShortDate(item.created_at)}</td>
                          <td>
                            <span className={statusClass(item.order_status || item.status)}>
                              {item.order_status || item.status || "Pending"}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>

          <div className="col-lg-5">
            <div className="admin-card">
              <div className="admin-card-heading">
                <div>
                  <h2>Low stock</h2>
                  <p>Pieces with 2 or fewer in stock.</p>
                </div>
                <button type="button" className="btn btn-sm btn-outline-success" onClick={() => setTab("inventory")}>
                  Inventory
                </button>
              </div>
              {lowStock.length === 0 ? (
                <div className="admin-empty">Every product has healthy stock.</div>
              ) : (
                <ul className="admin-plain-list">
                  {lowStock.map((item) => (
                    <li key={item.id}>
                      <span>
                        <strong>{item.name}</strong>
                        <small>{item.sku || "No SKU"}</small>
                      </span>
                      <span className={Number(item.stock) === 0 ? "admin-badge admin-badge-out-of-stock" : "admin-badge admin-badge-pending"}>
                        {Number(item.stock) === 0 ? "Out of stock" : `${item.stock} left`}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      </>
    );
  };

  const renderProducts = () => (
    <div className="row g-4 align-items-start">
      <div className="col-xl-7">
        <div className="admin-card">
          <div className="admin-card-heading">
            <div>
              <h2>Products</h2>
              <p>{products.length} pieces in the live catalogue</p>
            </div>
            <div className="d-flex gap-2">
              {products.length > 0 && (
                <button
                  type="button"
                  className="btn btn-outline-danger btn-sm"
                  onClick={deleteAllProducts}
                  disabled={saving}
                >
                  Delete all
                </button>
              )}
              <button type="button" className="btn btn-tantu-primary btn-sm" onClick={resetProductForm}>
                Add product
              </button>
            </div>
          </div>

          <div className="admin-filters">
            <input
              type="search"
              className="form-control"
              placeholder="Search by name or SKU"
              value={productQuery}
              onChange={(event) => setProductQuery(event.target.value)}
              aria-label="Search products"
            />
            <select
              className="form-select"
              value={productCategoryFilter}
              onChange={(event) => setProductCategoryFilter(event.target.value)}
              aria-label="Filter by category"
            >
              <option value="">All categories</option>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>{category.name}</option>
              ))}
            </select>
          </div>

          {filteredProducts.length === 0 ? (
            <div className="admin-empty">No products match this search.</div>
          ) : (
            <div className="table-responsive">
              <table className="table admin-table align-middle">
                <thead>
                  <tr>
                    <th>Product</th>
                    <th>SKU</th>
                    <th>Stock</th>
                    <th>Internal price</th>
                    <th aria-label="Actions" />
                  </tr>
                </thead>
                <tbody>
                  {filteredProducts.map((item) => (
                    <tr key={item.id} className={Number(item.is_active ?? 1) === 0 ? "admin-row-inactive" : ""}>
                      <td>
                        <div className="admin-product-cell">
                          {item.image ? (
                            <img src={productImageUrl(item.image)} alt="" />
                          ) : (
                            <span className="admin-thumb-placeholder" aria-hidden="true">✂</span>
                          )}
                          <span>
                            <strong>{item.name}</strong>
                            <small>
                              {item.category}
                              {item.collection ? ` · ${item.collection}` : ""}
                              {Number(item.is_active ?? 1) === 0 ? " · Hidden" : ""}
                            </small>
                          </span>
                        </div>
                      </td>
                      <td className="text-nowrap">{item.sku || "—"}</td>
                      <td>
                        <span className={Number(item.stock) === 0 ? "admin-badge admin-badge-out-of-stock" : ""}>
                          {item.stock ?? 0}
                        </span>
                      </td>
                      <td className="text-nowrap">{rupees(item.price)}</td>
                      <td>
                        <div className="admin-row-actions">
                          <button type="button" className="btn btn-sm btn-outline-success" onClick={() => editProduct(item)}>
                            Edit
                          </button>
                          <button
                            type="button"
                            className="btn btn-sm btn-outline-danger"
                            onClick={() => deleteProduct(item)}
                            disabled={saving}
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      <div className="col-xl-5" id="admin-product-form">
        <div className="admin-card">
          <div className="admin-card-heading">
            <div>
              <h2>{product.id ? "Edit product" : "Add a product"}</h2>
              <p>Details, stock, flags, and the four garment views.</p>
            </div>
          </div>

          {formError && <div className="alert alert-danger py-2 px-3 small">{formError}</div>}

          <form className="admin-form" onSubmit={saveProduct}>
            <label>
              Product name
              <input
                className="form-control"
                required
                value={product.name}
                onChange={(event) => setProduct({ ...product, name: event.target.value })}
              />
            </label>

            <label>
              Description
              <span className="admin-hint">Fabric, finish, and occasion.</span>
              <textarea
                className="form-control"
                rows="4"
                required
                value={product.description}
                onChange={(event) => setProduct({ ...product, description: event.target.value })}
              />
            </label>

            <div className="row g-3">
              <div className="col-sm-7">
                <label>
                  Category
                  <select
                    className="form-select"
                    required
                    value={product.category_id}
                    onChange={(event) => setProduct({ ...product, category_id: event.target.value })}
                  >
                    <option value="">Choose category</option>
                    {categories.map((category) => (
                      <option key={category.id} value={category.id}>{category.name}</option>
                    ))}
                  </select>
                </label>
              </div>
              <div className="col-sm-5">
                <label>
                  Price (INR)
                  <span className="admin-hint">
                    Internal only. Used by the server to quote checkout. Never shown to customers.
                  </span>
                  <input
                    className="form-control"
                    type="number"
                    min="0"
                    step="0.01"
                    required
                    value={product.price}
                    onChange={(event) => setProduct({ ...product, price: event.target.value })}
                  />
                </label>
              </div>
            </div>

            <div className="row g-3">
              <div className="col-sm-6">
                <label>
                  SKU
                  <input
                    className="form-control"
                    placeholder="TNT-012"
                    value={product.sku}
                    onChange={(event) => setProduct({ ...product, sku: event.target.value })}
                  />
                </label>
              </div>
              <div className="col-sm-6">
                <label>
                  Stock quantity
                  <input
                    className="form-control"
                    type="number"
                    min="0"
                    step="1"
                    value={product.stock}
                    onChange={(event) => setProduct({ ...product, stock: event.target.value })}
                  />
                </label>
              </div>
            </div>

            <div className="row g-3">
              <div className="col-sm-6">
                <label>
                  Gender
                  <select
                    className="form-select"
                    value={product.gender}
                    onChange={(event) => setProduct({ ...product, gender: event.target.value })}
                  >
                    <option value="">Not set</option>
                    {GENDERS.map((gender) => (
                      <option key={gender} value={gender}>{gender}</option>
                    ))}
                  </select>
                </label>
              </div>
              <div className="col-sm-6">
                <label>
                  Collection
                  <select
                    className="form-select"
                    value={product.collection}
                    onChange={(event) => setProduct({ ...product, collection: event.target.value })}
                  >
                    <option value="">Not set</option>
                    {COLLECTIONS.map((collection) => (
                      <option key={collection} value={collection}>{collection}</option>
                    ))}
                  </select>
                </label>
              </div>
            </div>

            <label>
              Fabric
              <input
                className="form-control"
                value={product.fabric}
                onChange={(event) => setProduct({ ...product, fabric: event.target.value })}
              />
            </label>

            <div className="row g-3">
              <div className="col-sm-6">
                <label>
                  Sizes <span className="admin-hint">(comma separated)</span>
                  <input
                    className="form-control"
                    placeholder="S, M, L, XL"
                    value={product.sizes}
                    onChange={(event) => setProduct({ ...product, sizes: event.target.value })}
                  />
                </label>
              </div>
              <div className="col-sm-6">
                <label>
                  Colours <span className="admin-hint">(comma separated)</span>
                  <input
                    className="form-control"
                    placeholder="Navy, Ivory"
                    value={product.colors}
                    onChange={(event) => updateProductColors(event.target.value)}
                  />
                </label>
              </div>
            </div>

            <div className="row g-3">
              <div className="col-sm-6">
                <label>
                  Availability
                  <select
                    className="form-select"
                    value={product.availability}
                    onChange={(event) => setProduct({ ...product, availability: event.target.value })}
                  >
                    <option>In Stock</option>
                    <option>Made to Order</option>
                    <option>Out of Stock</option>
                  </select>
                </label>
              </div>
              <div className="col-sm-6">
                <div className="admin-flag-grid">
                  {[
                    ["is_active", "Visible in store"],
                    ["is_featured", "Featured"],
                    ["is_new_arrival", "New arrival"],
                    ["is_best_seller", "Best seller"],
                  ].map(([field, label]) => (
                    <label className="admin-check" key={field}>
                      <input
                        type="checkbox"
                        checked={Boolean(product[field])}
                        onChange={(event) => setProduct({ ...product, [field]: event.target.checked })}
                      />
                      {label}
                    </label>
                  ))}
                </div>
              </div>
            </div>

            <fieldset className="admin-image-fieldset">
              <legend>Four garment views</legend>
              <p className="admin-hint">
                Upload the front, back, left shoulder, and right shoulder of the same
                product and colour. JPG, PNG, or WebP up to 5 MB each.
              </p>
              <div className="admin-view-uploads">
                {VIEW_OPTIONS.map((view) => (
                  <label key={view.id} className="admin-view-upload">
                    <span>{view.label}</span>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={(event) => handleViewUpload(event, view.id)}
                    />
                    <small
                      className={
                        Object.values(imageViews).includes(view.id)
                          ? "admin-view-status assigned"
                          : "admin-view-status"
                      }
                    >
                      {Object.values(imageViews).includes(view.id) ? "Assigned" : "Missing"}
                    </small>
                  </label>
                ))}
              </div>
              {missingViews.length > 0 && (
                <p className="admin-hint admin-warning" role="status">
                  The product page will label these views as placeholders:{" "}
                  {missingViews.map((view) => view.label).join(", ")}.
                </p>
              )}
            </fieldset>

            {(product.images.length > 0 || newImages.length > 0) && (
              <div className="admin-gallery">
                {product.images.map((path) => (
                  <div className="admin-gallery-item" key={path}>
                    <img src={productImageUrl(path)} alt="" />
                    <label className="admin-primary-choice">
                      <input
                        type="radio"
                        name="primary-image"
                        checked={primaryImage === path}
                        onChange={() => setPrimaryImage(path)}
                      />
                      Main photo
                    </label>
                    <label className="admin-image-color">
                      View
                      <select
                        className="form-select form-select-sm"
                        value={imageViews[path] || ""}
                        onChange={(event) => setImageView(path, event.target.value)}
                      >
                        <option value="">Gallery only</option>
                        {VIEW_OPTIONS.map((view) => (
                          <option key={view.id} value={view.id}>{view.label}</option>
                        ))}
                      </select>
                    </label>
                    <label className="admin-image-color">
                      Photo for
                      <select
                        className="form-select form-select-sm"
                        value={imageColors[path] || ""}
                        onChange={(event) => setImageColor(path, event.target.value)}
                      >
                        <option value="">Any colour</option>
                        {colorOptions.map((color) => (
                          <option key={color} value={color}>{color}</option>
                        ))}
                      </select>
                    </label>
                    <button
                      type="button"
                      className="admin-remove-image"
                      onClick={() => removeExistingImage(path)}
                      aria-label="Remove this photo"
                    >
                      ×
                    </button>
                  </div>
                ))}

                {newImages.map((image, index) => {
                  const key = `new:${index}`;
                  return (
                    <div className="admin-gallery-item" key={key}>
                      <img src={image.url} alt="" />
                      <label className="admin-primary-choice">
                        <input
                          type="radio"
                          name="primary-image"
                          checked={primaryImage === key}
                          onChange={() => setPrimaryImage(key)}
                        />
                        Main photo
                      </label>
                      <label className="admin-image-color">
                        View
                        <select
                          className="form-select form-select-sm"
                          value={imageViews[key] || ""}
                          onChange={(event) => setImageView(key, event.target.value)}
                        >
                          <option value="">Gallery only</option>
                          {VIEW_OPTIONS.map((view) => (
                            <option key={view.id} value={view.id}>{view.label}</option>
                          ))}
                        </select>
                      </label>
                      <label className="admin-image-color">
                        Photo for
                        <select
                          className="form-select form-select-sm"
                          value={imageColors[key] || ""}
                          onChange={(event) => setImageColor(key, event.target.value)}
                        >
                          <option value="">Any colour</option>
                          {colorOptions.map((color) => (
                            <option key={color} value={color}>{color}</option>
                          ))}
                        </select>
                      </label>
                      <button
                        type="button"
                        className="admin-remove-image"
                        onClick={() => removeNewImage(index)}
                        aria-label="Remove this uploaded photo"
                      >
                        ×
                      </button>
                    </div>
                  );
                })}
              </div>
            )}

            <details className="admin-spec-editor">
              <summary>Detailed product specifications</summary>
              <p className="admin-hint">
                Starter details are suggestions. Confirm materials, finishes, and
                measurements with the atelier before treating them as verified.
              </p>
              <label>
                Material &amp; composition
                <textarea
                  className="form-control"
                  rows="2"
                  maxLength="3000"
                  value={product.specifications.materialDetails}
                  onChange={(event) => updateSpecification("materialDetails", event.target.value)}
                />
              </label>
              {colorOptions.map((color) => (
                <label key={color}>
                  {color} colourway details
                  <textarea
                    className="form-control"
                    rows="2"
                    maxLength="1000"
                    value={product.specifications.colourwayDetails[color] || ""}
                    onChange={(event) => updateColourwayDetail(color, event.target.value)}
                  />
                </label>
              ))}
              {[
                ["buttonsHardware", "Buttons / hardware"],
                ["necklineClosure", "Collar / neckline & closure"],
                ["liningConstruction", "Lining & construction"],
                ["fitDimensions", "Fit & dimensions"],
                ["craftsmanship", "Craftsmanship & finish"],
                ["careInstructions", "Care instructions"],
              ].map(([field, label]) => (
                <label key={field}>
                  {label}
                  <textarea
                    className="form-control"
                    rows="2"
                    maxLength="3000"
                    value={product.specifications[field]}
                    onChange={(event) => updateSpecification(field, event.target.value)}
                  />
                </label>
              ))}
              <label className="admin-spec-confirm">
                <input
                  type="checkbox"
                  checked={Boolean(product.specifications.isSuggested)}
                  onChange={(event) => updateSpecification("isSuggested", event.target.checked)}
                />
                These details still need atelier confirmation
              </label>
            </details>

            <div className="d-flex gap-2 pt-2">
              <button className="btn btn-tantu-primary flex-grow-1" type="submit" disabled={saving}>
                {saving ? "Saving…" : product.id ? "Save changes" : "Create product"}
              </button>
              {product.id > 0 && (
                <button className="btn btn-outline-secondary" type="button" onClick={resetProductForm}>
                  Cancel
                </button>
              )}
            </div>
          </form>
        </div>
      </div>
    </div>
  );

  const renderInventory = () => (
    <div className="admin-card">
      <div className="admin-card-heading">
        <div>
          <h2>Inventory</h2>
          <p>Update stock and availability. Zero stock marks a piece out of stock.</p>
        </div>
      </div>
      {products.length === 0 ? (
        <div className="admin-empty">No products yet.</div>
      ) : (
        <div className="table-responsive">
          <table className="table admin-table align-middle">
            <thead>
              <tr>
                <th>Product</th>
                <th>SKU</th>
                <th>Stock</th>
                <th>Availability</th>
                <th aria-label="Save" />
              </tr>
            </thead>
            <tbody>
              {products.map((item) => {
                const draft = inventoryDrafts[item.id] || {
                  stock: String(item.stock ?? 0),
                  availability: item.availability || "In Stock",
                };
                return (
                  <tr key={item.id}>
                    <td>
                      <div className="admin-product-cell">
                        {item.image ? <img src={productImageUrl(item.image)} alt="" /> : null}
                        <span>
                          <strong>{item.name}</strong>
                          <small>{item.category}</small>
                        </span>
                      </div>
                    </td>
                    <td className="text-nowrap">{item.sku || "—"}</td>
                    <td style={{ maxWidth: 110 }}>
                      <input
                        type="number"
                        min="0"
                        className="form-control form-control-sm"
                        value={draft.stock}
                        onChange={(event) =>
                          setInventoryDrafts((current) => ({
                            ...current,
                            [item.id]: { ...draft, stock: event.target.value },
                          }))
                        }
                        aria-label={`Stock for ${item.name}`}
                      />
                    </td>
                    <td style={{ maxWidth: 170 }}>
                      <select
                        className="form-select form-select-sm"
                        value={draft.availability}
                        onChange={(event) =>
                          setInventoryDrafts((current) => ({
                            ...current,
                            [item.id]: { ...draft, availability: event.target.value },
                          }))
                        }
                        aria-label={`Availability for ${item.name}`}
                      >
                        <option>In Stock</option>
                        <option>Made to Order</option>
                        <option>Out of Stock</option>
                      </select>
                    </td>
                    <td>
                      <button
                        type="button"
                        className="btn btn-sm btn-outline-success"
                        onClick={() => saveInventory(item)}
                        disabled={saving}
                      >
                        Save
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );

  const renderCategories = () => (
    <div className="row g-4">
      <div className="col-lg-8">
        <div className="admin-card">
          <div className="admin-card-heading">
            <div>
              <h2>Categories</h2>
              <p>{categories.length} categories drive the storefront navigation.</p>
            </div>
          </div>
          {categories.length === 0 ? (
            <div className="admin-empty">No categories yet.</div>
          ) : (
            <div className="table-responsive">
              <table className="table admin-table align-middle">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Slug</th>
                    <th>Products</th>
                    <th aria-label="Actions" />
                  </tr>
                </thead>
                <tbody>
                  {categories.map((item) => (
                    <tr key={item.id}>
                      <td style={{ minWidth: 180 }}>
                        <input
                          className="form-control form-control-sm"
                          value={categoryEdits[item.id] ?? item.name}
                          onChange={(event) =>
                            setCategoryEdits((current) => ({ ...current, [item.id]: event.target.value }))
                          }
                          aria-label={`Name for ${item.name}`}
                        />
                      </td>
                      <td className="text-nowrap">{item.slug}</td>
                      <td>{item.product_count ?? "—"}</td>
                      <td>
                        <div className="admin-row-actions">
                          <button
                            type="button"
                            className="btn btn-sm btn-outline-success"
                            onClick={() => saveCategory(item)}
                            disabled={saving || (categoryEdits[item.id] || "").trim() === item.name}
                          >
                            Save
                          </button>
                          <button
                            type="button"
                            className="btn btn-sm btn-outline-danger"
                            onClick={() => deleteCategory(item)}
                            disabled={saving}
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      <div className="col-lg-4">
        <div className="admin-card">
          <div className="admin-card-heading">
            <div>
              <h2>Add category</h2>
              <p>New categories appear in navigation filters.</p>
            </div>
          </div>
          <form className="admin-form" onSubmit={addCategory}>
            <label>
              Category name
              <input
                className="form-control"
                value={categoryName}
                onChange={(event) => setCategoryName(event.target.value)}
                required
              />
            </label>
            <button type="submit" className="btn btn-tantu-primary" disabled={saving}>
              {saving ? "Saving…" : "Create category"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );

  const renderOrders = () => (
    <div className="row g-4 align-items-start">
      <div className={selectedOrder ? "col-xl-7" : "col-12"}>
        <div className="admin-card">
          <div className="admin-card-heading">
            <div>
              <h2>Orders</h2>
              <p>{orders.length} orders recorded. {orders.filter((item) => (item.payment_status || "") === "Paid" || item.payment_status === "Paid (Test)").length} paid.</p>
            </div>
            <select
              className="form-select admin-inline-select"
              value={orderFilter}
              onChange={(event) => setOrderFilter(event.target.value)}
              aria-label="Filter orders by status"
            >
              <option value="All">All statuses</option>
              {ORDER_STATUSES.map((status) => (
                <option key={status} value={status}>{status}</option>
              ))}
            </select>
          </div>

          {visibleOrders.length === 0 ? (
            <div className="admin-empty">No orders match this filter.</div>
          ) : (
            <div className="table-responsive">
              <table className="table admin-table align-middle">
                <thead>
                  <tr>
                    <th>Order</th>
                    <th>Customer</th>
                    <th>Placed</th>
                    <th>Items</th>
                    <th>Payment</th>
                    <th>Status</th>
                    <th aria-label="View" />
                  </tr>
                </thead>
                <tbody>
                  {visibleOrders.map((item) => (
                    <tr key={item.id}>
                      <td className="text-nowrap">#{item.id}</td>
                      <td>
                        <strong>{item.name}</strong>
                        <br />
                        <small className="text-muted">{item.email}</small>
                      </td>
                      <td className="text-nowrap">{formatShortDate(item.created_at)}</td>
                      <td>{item.item_count ?? "—"}</td>
                      <td>
                        <span className={statusClass(item.payment_status || "Pending")}>
                          {item.payment_status || "Pending"}
                        </span>
                      </td>
                      <td>
                        <span className={statusClass(item.order_status || item.status)}>
                          {item.order_status || item.status || "Pending"}
                        </span>
                      </td>
                      <td>
                        <button type="button" className="btn btn-sm btn-outline-success" onClick={() => openOrder(item)}>
                          View
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {selectedOrder && (
        <div className="col-xl-5">
          <div className="admin-card">
            <div className="admin-card-heading">
              <div>
                <h2>Order #{selectedOrder.order?.id}</h2>
                <p>{formatDate(selectedOrder.order?.created_at)}</p>
              </div>
              <button type="button" className="btn btn-sm btn-outline-secondary" onClick={() => setSelectedOrder(null)}>
                Close
              </button>
            </div>

            {selectedOrder.loading ? (
              <div className="text-center py-4">
                <div className="spinner-border text-success" role="status" />
              </div>
            ) : (
              <>
                <dl className="admin-detail-list">
                  <div>
                    <dt>Customer</dt>
                    <dd>{selectedOrder.order?.name} · {selectedOrder.order?.phone}</dd>
                  </div>
                  <div>
                    <dt>Email</dt>
                    <dd>{selectedOrder.order?.email}</dd>
                  </div>
                  <div>
                    <dt>Delivery address</dt>
                    <dd>
                      {[
                        selectedOrder.order?.address,
                        selectedOrder.order?.city,
                        selectedOrder.order?.state,
                        selectedOrder.order?.pincode,
                      ]
                        .filter(Boolean)
                        .join(", ")}
                    </dd>
                  </div>
                  <div>
                    <dt>Delivery method</dt>
                    <dd>{selectedOrder.order?.delivery_method || "—"}</dd>
                  </div>
                  <div>
                    <dt>Payment</dt>
                    <dd>
                      <span className={statusClass(selectedOrder.order?.payment_status || "Pending")}>
                        {selectedOrder.order?.payment_status || "Pending"}
                      </span>{" "}
                      · {rupees(selectedOrder.order?.total)} (internal)
                    </dd>
                  </div>
                  <div>
                    <dt>Razorpay</dt>
                    <dd className="admin-break">
                      {selectedOrder.order?.razorpay_payment_id || "Not captured"}
                    </dd>
                  </div>
                  {selectedOrder.order?.notes && (
                    <div>
                      <dt>Patron notes</dt>
                      <dd>{selectedOrder.order.notes}</dd>
                    </div>
                  )}
                </dl>

                <h3 className="admin-subheading">Items</h3>
                <ul className="admin-plain-list">
                  {(selectedOrder.items || []).map((item, index) => (
                    <li key={`${item.product_id}-${index}`}>
                      <span>
                        <strong>{item.product_name || `Product #${item.product_id}`}</strong>
                        <small>
                          Size {item.size} · {item.color} · Qty {item.quantity}
                        </small>
                      </span>
                      <span>{rupees(item.price)}</span>
                    </li>
                  ))}
                </ul>

                <h3 className="admin-subheading">Update status</h3>
                <div className="admin-form">
                  <label>
                    New status
                    <select
                      className="form-select"
                      value={statusDraft}
                      onChange={(event) => setStatusDraft(event.target.value)}
                    >
                      {ORDER_STATUSES.map((status) => (
                        <option key={status} value={status}>{status}</option>
                      ))}
                    </select>
                  </label>
                  <label>
                    Note <span className="admin-hint">(optional, shown in the tracking timeline)</span>
                    <input
                      className="form-control"
                      value={statusNote}
                      onChange={(event) => setStatusNote(event.target.value)}
                      maxLength="255"
                      placeholder="e.g. Handed to courier"
                    />
                  </label>
                  <button
                    type="button"
                    className="btn btn-tantu-primary"
                    onClick={updateOrderStatus}
                    disabled={saving}
                  >
                    {saving ? "Updating…" : "Update order"}
                  </button>
                </div>

                <h3 className="admin-subheading">Timeline</h3>
                {(selectedOrder.events || []).length === 0 ? (
                  <p className="admin-hint mb-0">No events recorded yet.</p>
                ) : (
                  <ol className="admin-timeline">
                    {selectedOrder.events.map((event, index) => (
                      <li key={`${event.status}-${index}`}>
                        <strong>{event.status}</strong>
                        <small>{formatDate(event.created_at)}</small>
                        {event.note && <span>{event.note}</span>}
                      </li>
                    ))}
                  </ol>
                )}
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );

  const renderCustomers = () => (
    <div className="admin-card">
      <div className="admin-card-heading">
        <div>
          <h2>Customers</h2>
          <p>{customers.length} accounts, including administrators.</p>
        </div>
      </div>
      {customers.length === 0 ? (
        <div className="admin-empty">No accounts yet.</div>
      ) : (
        <div className="table-responsive">
          <table className="table admin-table align-middle">
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Phone</th>
                <th>Role</th>
                <th>Orders</th>
                <th>Paid value</th>
                <th>Joined</th>
              </tr>
            </thead>
            <tbody>
              {customers.map((item) => (
                <tr key={item.id}>
                  <td>{item.name}</td>
                  <td className="admin-break">{item.email}</td>
                  <td className="text-nowrap">{item.phone || "—"}</td>
                  <td>
                    <span className={statusClass(item.role === "admin" ? "Confirmed" : "Active")}>
                      {item.role}
                    </span>
                  </td>
                  <td>{item.order_count ?? 0}</td>
                  <td className="text-nowrap">{rupees(item.paid_value)}</td>
                  <td className="text-nowrap">{formatShortDate(item.created_at)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );

  const renderEnquiries = () => (
    <div className="admin-card">
      <div className="admin-card-heading">
        <div>
          <h2>Enquiries</h2>
          <p>{enquiries.length} messages from the contact form.</p>
        </div>
        <select
          className="form-select admin-inline-select"
          value={enquiryFilter}
          onChange={(event) => setEnquiryFilter(event.target.value)}
          aria-label="Filter enquiries"
        >
          <option value="all">All</option>
          <option value="unread">Unread</option>
          <option value="read">Read</option>
        </select>
      </div>

      {visibleEnquiries.length === 0 ? (
        <div className="admin-empty">No enquiries in this view.</div>
      ) : (
        <div className="admin-enquiry-list">
          {visibleEnquiries.map((item) => (
            <article
              key={item.id}
              className={"admin-enquiry" + (Number(item.is_read || 0) === 1 ? "" : " unread")}
            >
              <div className="admin-enquiry-head">
                <div>
                  <strong>{item.name}</strong>
                  <small>
                    {item.email} · {item.phone}
                  </small>
                </div>
                <div className="admin-enquiry-actions">
                  <span className={statusClass(Number(item.is_read || 0) === 1 ? "Read" : "Pending")}>
                    {Number(item.is_read || 0) === 1 ? "Read" : "Unread"}
                  </span>
                  <button
                    type="button"
                    className="btn btn-sm btn-outline-success"
                    onClick={() => toggleEnquiry(item)}
                    disabled={saving}
                  >
                    Mark {Number(item.is_read || 0) === 1 ? "unread" : "read"}
                  </button>
                </div>
              </div>
              <p className="admin-enquiry-service">{item.service}</p>
              <p className="admin-enquiry-message">{item.message}</p>
              <small className="text-muted">{formatDate(item.created_at)}</small>
            </article>
          ))}
        </div>
      )}
    </div>
  );

  const renderReviews = () => (
    <div className="admin-card">
      <div className="admin-card-heading">
        <div>
          <h2>Reviews</h2>
          <p>Approve, reject, or remove patron reviews. The verified label comes from paid orders only.</p>
        </div>
        <select
          className="form-select admin-inline-select"
          value={reviewFilter}
          onChange={(event) => setReviewFilter(event.target.value)}
          aria-label="Filter reviews"
        >
          <option value="all">All</option>
          <option value="pending">Pending</option>
          <option value="approved">Approved</option>
          <option value="rejected">Rejected</option>
        </select>
      </div>

      {visibleReviews.length === 0 ? (
        <div className="admin-empty">No reviews in this view.</div>
      ) : (
        <div className="table-responsive">
          <table className="table admin-table align-middle">
            <thead>
              <tr>
                <th>Product</th>
                <th>Patron</th>
                <th>Rating</th>
                <th>Review</th>
                <th>Status</th>
                <th>Submitted</th>
                <th aria-label="Actions" />
              </tr>
            </thead>
            <tbody>
              {visibleReviews.map((item) => (
                <tr key={item.id}>
                  <td>{item.product_name || `#${item.product_id}`}</td>
                  <td>
                    {item.name}
                    {Number(item.verified_purchase) === 1 && (
                      <span className="admin-verified">Verified</span>
                    )}
                  </td>
                  <td className="text-nowrap">{item.rating} / 5</td>
                  <td style={{ minWidth: 220 }}>
                    {item.title && <strong>{item.title}</strong>}
                    <p className="mb-0 admin-review-body">{item.comment}</p>
                  </td>
                  <td>
                    <span
                      className={statusClass(
                        item.status === "approved"
                          ? "Delivered"
                          : item.status === "rejected"
                          ? "Cancelled"
                          : "Pending"
                      )}
                    >
                      {item.status}
                    </span>
                  </td>
                  <td className="text-nowrap">{formatShortDate(item.created_at)}</td>
                  <td>
                    <div className="admin-row-actions">
                      <button
                        type="button"
                        className="btn btn-sm btn-outline-success"
                        onClick={() => moderateReview(item, "approved")}
                        disabled={saving || item.status === "approved"}
                      >
                        Approve
                      </button>
                      <button
                        type="button"
                        className="btn btn-sm btn-outline-secondary"
                        onClick={() => moderateReview(item, "rejected")}
                        disabled={saving || item.status === "rejected"}
                      >
                        Reject
                      </button>
                      <button
                        type="button"
                        className="btn btn-sm btn-outline-danger"
                        onClick={() => deleteReview(item)}
                        disabled={saving}
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );

  const renderPayments = () => (
    <div className="admin-card">
      <div className="admin-card-heading">
        <div>
          <h2>Payments</h2>
          <p>Every server-verified payment. Amounts are internal reconciliation data.</p>
        </div>
      </div>
      {payments.length === 0 ? (
        <div className="admin-empty">No payments recorded yet.</div>
      ) : (
        <div className="table-responsive">
          <table className="table admin-table align-middle">
            <thead>
              <tr>
                <th>Order</th>
                <th>Customer</th>
                <th>Razorpay payment</th>
                <th>Amount</th>
                <th>Mode</th>
                <th>Status</th>
                <th>Date</th>
              </tr>
            </thead>
            <tbody>
              {payments.map((item) => (
                <tr key={item.id}>
                  <td className="text-nowrap">#{item.order_id}</td>
                  <td>
                    {item.customer_name || "—"}
                    <br />
                    <small className="text-muted">{item.customer_email}</small>
                  </td>
                  <td className="admin-break">{item.razorpay_payment_id}</td>
                  <td className="text-nowrap">{rupees(item.amount)}</td>
                  <td>{item.mode}</td>
                  <td>
                    <span className={statusClass(item.payment_status)}>{item.payment_status}</span>
                  </td>
                  <td className="text-nowrap">{formatDate(item.created_at)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );

  const renderContent = () => (
    <div className="row g-4">
      <div className="col-xl-7">
        <div className="admin-card">
          <div className="admin-card-heading">
            <div>
              <h2>FAQs</h2>
              <p>Shown in the storefront FAQ accordion.</p>
            </div>
          </div>

          <form className="admin-form admin-inline-form" onSubmit={saveFaq}>
            <label>
              Question
              <input
                className="form-control"
                value={faqDraft.question}
                onChange={(event) => setFaqDraft({ ...faqDraft, question: event.target.value })}
                maxLength="255"
                required
              />
            </label>
            <label>
              Answer
              <textarea
                className="form-control"
                rows="2"
                value={faqDraft.answer}
                onChange={(event) => setFaqDraft({ ...faqDraft, answer: event.target.value })}
                required
              />
            </label>
            <label>
              Sort order
              <input
                className="form-control"
                type="number"
                value={faqDraft.sort_order}
                onChange={(event) => setFaqDraft({ ...faqDraft, sort_order: event.target.value })}
              />
            </label>
            <div className="d-flex gap-2">
              <button type="submit" className="btn btn-tantu-primary" disabled={saving}>
                {saving ? "Saving…" : faqDraft.id ? "Update FAQ" : "Add FAQ"}
              </button>
              {faqDraft.id && (
                <button type="button" className="btn btn-outline-secondary" onClick={() => setFaqDraft(EMPTY_FAQ)}>
                  Cancel
                </button>
              )}
            </div>
          </form>

          <div className="admin-content-list">
            {faqs.length === 0 ? (
              <div className="admin-empty">No FAQs stored.</div>
            ) : (
              faqs.map((item) => (
                <div className="admin-content-row" key={item.id || item.question}>
                  <div>
                    <strong>{item.question}</strong>
                    <p className="mb-0">{item.answer}</p>
                    <small className="text-muted">Sort {item.sort_order ?? 0}</small>
                  </div>
                  {item.id && (
                    <div className="admin-row-actions">
                      <button
                        type="button"
                        className="btn btn-sm btn-outline-success"
                        onClick={() =>
                          setFaqDraft({
                            id: item.id,
                            question: item.question,
                            answer: item.answer,
                            sort_order: String(item.sort_order ?? 0),
                          })
                        }
                      >
                        Edit
                      </button>
                      <button type="button" className="btn btn-sm btn-outline-danger" onClick={() => deleteFaq(item)}>
                        Remove
                      </button>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </div>

        <div className="admin-card mt-4">
          <div className="admin-card-heading">
            <div>
              <h2>Testimonials</h2>
              <p>Only published quotes with real consent should be kept here.</p>
            </div>
          </div>

          <form className="admin-form admin-inline-form" onSubmit={saveTestimonial}>
            <div className="row g-3">
              <div className="col-sm-6">
                <label>
                  Patron name
                  <input
                    className="form-control"
                    value={testimonialDraft.name}
                    onChange={(event) => setTestimonialDraft({ ...testimonialDraft, name: event.target.value })}
                    maxLength="100"
                    required
                  />
                </label>
              </div>
              <div className="col-sm-6">
                <label>
                  Occasion
                  <input
                    className="form-control"
                    value={testimonialDraft.occasion}
                    onChange={(event) => setTestimonialDraft({ ...testimonialDraft, occasion: event.target.value })}
                    maxLength="160"
                  />
                </label>
              </div>
            </div>
            <label>
              Quote
              <textarea
                className="form-control"
                rows="2"
                value={testimonialDraft.quote}
                onChange={(event) => setTestimonialDraft({ ...testimonialDraft, quote: event.target.value })}
                required
              />
            </label>
            <label>
              Rating
              <select
                className="form-select"
                value={testimonialDraft.rating}
                onChange={(event) => setTestimonialDraft({ ...testimonialDraft, rating: event.target.value })}
              >
                {[5, 4, 3, 2, 1].map((rating) => (
                  <option key={rating} value={rating}>{rating} / 5</option>
                ))}
              </select>
            </label>
            <div className="d-flex gap-2">
              <button type="submit" className="btn btn-tantu-primary" disabled={saving}>
                {saving ? "Saving…" : testimonialDraft.id ? "Update testimonial" : "Add testimonial"}
              </button>
              {testimonialDraft.id && (
                <button
                  type="button"
                  className="btn btn-outline-secondary"
                  onClick={() => setTestimonialDraft(EMPTY_TESTIMONIAL)}
                >
                  Cancel
                </button>
              )}
            </div>
          </form>

          <div className="admin-content-list">
            {testimonials.length === 0 ? (
              <div className="admin-empty">No testimonials stored.</div>
            ) : (
              testimonials.map((item) => (
                <div className="admin-content-row" key={item.id || item.name}>
                  <div>
                    <strong>{item.name}</strong>
                    <p className="mb-0">“{item.quote}”</p>
                    <small className="text-muted">
                      {item.occasion || "No occasion"} · {item.rating} / 5
                    </small>
                  </div>
                  {item.id && (
                    <div className="admin-row-actions">
                      <button
                        type="button"
                        className="btn btn-sm btn-outline-success"
                        onClick={() =>
                          setTestimonialDraft({
                            id: item.id,
                            name: item.name,
                            occasion: item.occasion || "",
                            quote: item.quote,
                            rating: String(item.rating || 5),
                          })
                        }
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        className="btn btn-sm btn-outline-danger"
                        onClick={() => deleteTestimonial(item)}
                      >
                        Remove
                      </button>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      <div className="col-xl-5">
        <div className="admin-card">
          <div className="admin-card-heading">
            <div>
              <h2>Newsletter</h2>
              <p>{subscribers.length} subscribed email addresses.</p>
            </div>
          </div>
          {subscribers.length === 0 ? (
            <div className="admin-empty">No subscribers yet.</div>
          ) : (
            <ul className="admin-plain-list admin-scroll-list">
              {subscribers.map((item) => (
                <li key={item.id || item.email}>
                  <span>
                    <strong>{item.email}</strong>
                    <small>{formatShortDate(item.created_at)}</small>
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="admin-card mt-4">
          <div className="admin-card-heading">
            <div>
              <h2>Category count</h2>
              <p>Catalogue taxonomy at a glance.</p>
            </div>
          </div>
          <ul className="admin-plain-list">
            {categories.map((category) => (
              <li key={category.id}>
                <span>
                  <strong>{category.name}</strong>
                  <small>{category.slug}</small>
                </span>
                <span>{category.product_count ?? 0} products</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );

  return (
    <section className="admin-section section-padding">
      <div className="container">
        <div className="admin-heading">
          <div>
            <p className="section-subtitle">TANTU Store Management</p>
            <h1 className="section-title">Admin Dashboard</h1>
            <p className="admin-description">
              Signed in as {user.name}. Every change is saved directly to the MySQL catalogue.
            </p>
          </div>
          <Link className="btn btn-outline-success" to="/products">
            View Store
          </Link>
        </div>

        <nav className="admin-tabs" aria-label="Admin sections">
          {TABS.map((item) => (
            <button
              key={item.id}
              type="button"
              className={"admin-tab" + (tab === item.id ? " active" : "")}
              onClick={() => {
                setTab(item.id);
                setNotice("");
                setError("");
              }}
              aria-current={tab === item.id ? "page" : undefined}
            >
              {item.label}
            </button>
          ))}
        </nav>

        {error && (
          <div className="alert alert-danger" role="alert">
            {error}
          </div>
        )}
        {notice && (
          <div className="alert alert-success" role="status">
            {notice}
          </div>
        )}

        {busy ? (
          <div className="text-center py-5">
            <div className="spinner-border text-success" role="status" />
            <p className="mt-3 text-muted">Loading {tab}…</p>
          </div>
        ) : (
          <>
            {tab === "overview" && renderOverview()}
            {tab === "products" && renderProducts()}
            {tab === "inventory" && renderInventory()}
            {tab === "categories" && renderCategories()}
            {tab === "orders" && renderOrders()}
            {tab === "customers" && renderCustomers()}
            {tab === "enquiries" && renderEnquiries()}
            {tab === "reviews" && renderReviews()}
            {tab === "payments" && renderPayments()}
            {tab === "content" && renderContent()}
          </>
        )}
      </div>
    </section>
  );
}

export default AdminPanel;
