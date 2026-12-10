import React, { useEffect, useMemo, useState } from "react";
import { Link, Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { API_URL, productImageUrl } from "../services/api";
import { uniqueCommaSeparatedValues } from "../utils/productOptions";
import "./AdminPanel.css";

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

const emptyProduct = {
  id: "",
  name: "",
  description: "",
  category_id: "",
  price: "",
  fabric: "",
  sizes: "",
  colors: "",
  specifications: createDefaultSpecifications(),
  availability: "In Stock",
  images: [],
};

function AdminPanel() {
  const { user, token } = useAuth();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [product, setProduct] = useState(emptyProduct);
  const [newImages, setNewImages] = useState([]);
  const [newImagePreviews, setNewImagePreviews] = useState([]);
  const [primaryImage, setPrimaryImage] = useState("");
  const [imageColors, setImageColors] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const existingImageOptions = useMemo(
    () => product.images.map((image) => ({ source: image, url: productImageUrl(image) })),
    [product.images]
  );
  const imageOptions = [
    ...existingImageOptions,
    ...newImagePreviews.map((url, index) => ({ source: `new:${index}`, url })),
  ];
  const colorOptions = uniqueCommaSeparatedValues(product.colors);
  const missingColorOptions = colorOptions.filter(
    (color) => !Object.values(imageColors).includes(color)
  );

  useEffect(() => {
    const urls = newImages.map((file) => URL.createObjectURL(file));
    setNewImagePreviews(urls);
    return () => urls.forEach((url) => URL.revokeObjectURL(url));
  }, [newImages]);

  useEffect(() => {
    if (newImages.length && !primaryImage) {
      setPrimaryImage(`new:0`);
    }
  }, [newImages, primaryImage]);

  const loadAdminData = async () => {
    setLoading(true);
    setError("");
    try {
      const headers = { Authorization: `Bearer ${token}` };
      const [productsResponse, categoriesResponse] = await Promise.all([
        fetch(API_URL("admin/products.php"), { headers }),
        fetch(API_URL("categories.php")),
      ]);
      const productsData = await productsResponse.json();
      const categoriesData = await categoriesResponse.json();
      if (!productsResponse.ok) {
        throw new Error(productsData.message || "Could not load products.");
      }
      if (!Array.isArray(productsData.products)) {
        throw new Error("The product service returned an invalid response.");
      }
      if (!categoriesResponse.ok || !Array.isArray(categoriesData)) {
        throw new Error("Could not load product categories.");
      }
      setProducts(productsData.products);
      setCategories(categoriesData);
    } catch (loadError) {
      setError(loadError.message || "Could not connect to the admin service.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user && user.role === "admin") loadAdminData();
    // Load once per logged-in admin session.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token, user]);

  if (!user) return <Navigate to="/login" replace />;
  if (user.role !== "admin") return <Navigate to="/" replace />;

  const resetForm = () => {
    setProduct(emptyProduct);
    setNewImages([]);
    setPrimaryImage("");
    setImageColors({});
  };

  const editProduct = (item) => {
    const savedSpecifications =
      item.specifications && typeof item.specifications === "object" && !Array.isArray(item.specifications)
        ? item.specifications
        : {};
    setProduct({
      ...item,
      category_id: String(item.category_id),
      price: String(item.price),
      sizes: item.sizes || "",
      colors: item.colors || "",
      specifications: {
        ...createDefaultSpecifications(),
        ...savedSpecifications,
        colourwayDetails:
          savedSpecifications.colourwayDetails &&
          typeof savedSpecifications.colourwayDetails === "object" &&
          !Array.isArray(savedSpecifications.colourwayDetails)
            ? savedSpecifications.colourwayDetails
            : {},
        isSuggested: savedSpecifications.isSuggested !== false,
      },
      images: item.images || [],
    });
    setNewImages([]);
    setPrimaryImage(item.images && item.images.length ? item.images[0] : "");
    setImageColors(item.image_colors || {});
    setNotice("");
    setError("");
    document.getElementById("admin-product-form")?.scrollIntoView({ behavior: "smooth" });
  };

  const removeExistingImage = (image) => {
    const remaining = product.images.filter((current) => current !== image);
    setProduct((current) => ({ ...current, images: remaining }));
    setImageColors((current) => {
      const updated = { ...current };
      delete updated[image];
      return updated;
    });
    if (primaryImage === image) {
      setPrimaryImage(remaining[0] || (newImages.length ? "new:0" : ""));
    }
  };

  const handleImageSelection = (event) => {
    const selected = Array.from(event.target.files || []);
    setNewImages((current) => {
      const combined = [...current, ...selected];
      if (combined.length + product.images.length > 5) {
        setError("A product can have up to five images.");
        return current;
      }
      setError("");
      return combined;
    });
    event.target.value = "";
  };

  const removeNewImage = (index) => {
    setNewImages((current) => current.filter((_, currentIndex) => currentIndex !== index));
    setImageColors((current) => {
      const updated = {};
      Object.entries(current).forEach(([source, color]) => {
        if (source === `new:${index}`) return;
        if (source.startsWith("new:")) {
          const currentIndex = Number(source.slice(4));
          updated[`new:${currentIndex > index ? currentIndex - 1 : currentIndex}`] = color;
        } else {
          updated[source] = color;
        }
      });
      return updated;
    });
    if (primaryImage === `new:${index}`) {
      setPrimaryImage(product.images[0] || (newImages.length > 1 ? "new:0" : ""));
    } else if (primaryImage.startsWith("new:")) {
      const selectedIndex = Number(primaryImage.slice(4));
      if (selectedIndex > index) setPrimaryImage(`new:${selectedIndex - 1}`);
    }
  };

  const updateImageColor = (source, color) => {
    setImageColors((current) => {
      if (!color) {
        const updated = { ...current };
        delete updated[source];
        return updated;
      }
      return { ...current, [source]: color };
    });
  };

  const updateProductColors = (value) => {
    const declaredColors = uniqueCommaSeparatedValues(value);
    setProduct((current) => {
      const currentDetails = current.specifications.colourwayDetails || {};
      return {
        ...current,
        colors: value,
        specifications: {
          ...current.specifications,
          colourwayDetails: Object.fromEntries(
            declaredColors.map((color) => [color, currentDetails[color] || ""])
          ),
        },
      };
    });
    setImageColors((current) => {
      const updated = {};
      Object.entries(current).forEach(([source, color]) => {
        if (declaredColors.includes(color)) updated[source] = color;
      });
      return updated;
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
    try {
      const formData = new FormData();
      Object.entries(product).forEach(([key, value]) => {
        if (key === "images") return;
        formData.append(key, key === "specifications" ? JSON.stringify(value) : value);
      });
      formData.append("existing_images", JSON.stringify(product.images));
      formData.append("image_colors", JSON.stringify(imageColors));
      formData.append("primary_image", primaryImage);
      newImages.forEach((image) => formData.append("images[]", image));

      const response = await fetch(API_URL("admin/products.php"), {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Could not save product.");

      setNotice(data.message);
      resetForm();
      await loadAdminData();
    } catch (saveError) {
      setError(saveError.message || "Could not save product.");
    } finally {
      setSaving(false);
    }
  };

  const deleteProduct = async (item) => {
    if (!window.confirm(`Delete "${item.name}" from the catalogue?`)) return;
    setError("");
    setNotice("");
    try {
      const response = await fetch(API_URL("admin/products.php"), {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ id: item.id }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Could not delete product.");
      setNotice(data.message);
      if (String(product.id) === String(item.id)) resetForm();
      await loadAdminData();
    } catch (deleteError) {
      setError(deleteError.message || "Could not delete product.");
    }
  };

  return (
    <section className="admin-section section-padding">
      <div className="container">
        <div className="admin-heading">
          <div>
            <p className="section-subtitle">TANTU Store Management</p>
            <h1 className="section-title">Admin Panel</h1>
            <p className="admin-description">
              Signed in as {user.name}. Changes are saved directly to the MySQL catalogue.
            </p>
          </div>
          <Link className="btn btn-outline-success" to="/products">
            View Store
          </Link>
        </div>

        {error && <div className="alert alert-danger" role="alert">{error}</div>}
        {notice && <div className="alert alert-success" role="status">{notice}</div>}

        {loading ? (
          <div className="text-center py-5">
            <div className="spinner-border text-success" role="status" />
            <p className="mt-3 text-muted">Loading store data...</p>
          </div>
        ) : (
          <div className="row g-4 align-items-start">
            <div className="col-lg-7">
              <div className="admin-card">
                <div className="admin-card-heading">
                  <div>
                    <h2>Products</h2>
                    <p>{products.length} items in the live catalogue</p>
                  </div>
                  <button type="button" className="btn btn-tantu-primary btn-sm" onClick={resetForm}>
                    Add product
                  </button>
                </div>
                {products.length === 0 ? (
                  <div className="admin-empty">No products in the database yet.</div>
                ) : (
                  <div className="table-responsive">
                    <table className="table admin-table align-middle">
                      <thead>
                        <tr>
                          <th>Product</th>
                          <th>Price</th>
                          <th>Availability</th>
                          <th aria-label="Actions" />
                        </tr>
                      </thead>
                      <tbody>
                        {products.map((item) => (
                          <tr key={item.id}>
                            <td>
                              <div className="admin-product-cell">
                                {item.image && (
                                  <img src={productImageUrl(item.image)} alt="" />
                                )}
                                <span>
                                  <strong>{item.name}</strong>
                                  <small>{item.category}</small>
                                </span>
                              </div>
                            </td>
                            <td>&#8377;{Number(item.price).toLocaleString("en-IN")}</td>
                            <td>{item.availability}</td>
                            <td>
                              <div className="admin-row-actions">
                                <button type="button" className="btn btn-sm btn-outline-success" onClick={() => editProduct(item)}>
                                  Edit
                                </button>
                                <button type="button" className="btn btn-sm btn-outline-danger" onClick={() => deleteProduct(item)}>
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

            <div className="col-lg-5" id="admin-product-form">
              <div className="admin-card">
                <div className="admin-card-heading">
                  <div>
                    <h2>{product.id ? "Edit product" : "Add a product"}</h2>
                    <p>Product details, options, price, and gallery</p>
                  </div>
                </div>
                <form className="admin-form" onSubmit={saveProduct}>
                  <label>
                    Product name
                    <input className="form-control" required value={product.name} onChange={(event) => setProduct({ ...product, name: event.target.value })} />
                  </label>
                  <label>
                    Description
                    <span className="admin-hint">Describe the fabric, finish, and occasion.</span>
                    <textarea className="form-control" rows="5" required value={product.description} onChange={(event) => setProduct({ ...product, description: event.target.value })} />
                  </label>
                  <div className="row g-3">
                    <div className="col-sm-7">
                      <label>
                        Category
                        <select className="form-select" required value={product.category_id} onChange={(event) => setProduct({ ...product, category_id: event.target.value })}>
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
                        <input className="form-control" type="number" min="0" step="0.01" required value={product.price} onChange={(event) => setProduct({ ...product, price: event.target.value })} />
                      </label>
                    </div>
                  </div>
                  <label>
                    Fabric
                    <input className="form-control" value={product.fabric} onChange={(event) => setProduct({ ...product, fabric: event.target.value })} />
                  </label>
                  <label>
                    Sizes <span className="admin-hint">(comma separated)</span>
                    <input className="form-control" placeholder="S, M, L, XL" value={product.sizes} onChange={(event) => setProduct({ ...product, sizes: event.target.value })} />
                  </label>
                  <label>
                    Colours <span className="admin-hint">(comma separated; add 3+ choices)</span>
                    <input className="form-control" placeholder="Navy, Ivory" value={product.colors} onChange={(event) => updateProductColors(event.target.value)} />
                  </label>
                  <details className="admin-spec-editor" open>
                    <summary>Detailed product specifications</summary>
                    <p className="admin-hint">
                      These starter details are suggestions. Confirm exact materials, finishes, and measurements with the atelier before treating them as verified.
                    </p>
                    <label>
                      Material &amp; composition
                      <textarea
                        className="form-control"
                        rows="3"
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
                    <label>
                      Buttons / hardware
                      <textarea className="form-control" rows="2" maxLength="3000" value={product.specifications.buttonsHardware} onChange={(event) => updateSpecification("buttonsHardware", event.target.value)} />
                    </label>
                    <label>
                      Collar / neckline &amp; closure
                      <textarea className="form-control" rows="2" maxLength="3000" value={product.specifications.necklineClosure} onChange={(event) => updateSpecification("necklineClosure", event.target.value)} />
                    </label>
                    <label>
                      Lining &amp; construction
                      <textarea className="form-control" rows="2" maxLength="3000" value={product.specifications.liningConstruction} onChange={(event) => updateSpecification("liningConstruction", event.target.value)} />
                    </label>
                    <label>
                      Fit &amp; dimensions
                      <textarea className="form-control" rows="2" maxLength="3000" value={product.specifications.fitDimensions} onChange={(event) => updateSpecification("fitDimensions", event.target.value)} />
                    </label>
                    <label>
                      Craftsmanship &amp; finish
                      <textarea className="form-control" rows="2" maxLength="3000" value={product.specifications.craftsmanship} onChange={(event) => updateSpecification("craftsmanship", event.target.value)} />
                    </label>
                    <label>
                      Care instructions
                      <textarea className="form-control" rows="2" maxLength="3000" value={product.specifications.careInstructions} onChange={(event) => updateSpecification("careInstructions", event.target.value)} />
                    </label>
                    <label className="admin-spec-confirm">
                      <input
                        type="checkbox"
                        checked={product.specifications.isSuggested}
                        onChange={(event) => updateSpecification("isSuggested", event.target.checked)}
                      />
                      These details are suggestions and still need atelier confirmation
                    </label>
                  </details>
                  <label>
                    Availability
                    <select className="form-select" value={product.availability} onChange={(event) => setProduct({ ...product, availability: event.target.value })}>
                      <option>In Stock</option>
                      <option>Made to Order</option>
                      <option>Out of Stock</option>
                    </select>
                  </label>
                  <label>
                    Product photos <span className="admin-hint">(up to 5; JPG, PNG, WebP; max 5 MB each)</span>
                    <input className="form-control" type="file" accept="image/jpeg,image/png,image/webp" multiple onChange={handleImageSelection} />
                  </label>
                  {imageOptions.length > 0 && (
                    <div className="admin-gallery">
                      {imageOptions.map((image, index) => (
                        <div className="admin-gallery-item" key={`${image.source}-${index}`}>
                          <img src={image.url} alt={`Product view ${index + 1}`} />
                          <label className="admin-primary-choice">
                            <input type="radio" name="primary-image" checked={primaryImage === image.source} onChange={() => setPrimaryImage(image.source)} />
                            Main photo
                          </label>
                          <label className="admin-image-color">
                            Photo for
                            <select
                              className="form-select form-select-sm"
                              value={imageColors[image.source] || ""}
                              onChange={(event) => updateImageColor(image.source, event.target.value)}
                            >
                              <option value="">Gallery only</option>
                              {colorOptions.map((color) => (
                                <option
                                  key={color}
                                  value={color}
                                  disabled={Object.entries(imageColors).some(
                                    ([source, assignedColor]) =>
                                      source !== image.source && assignedColor === color
                                  )}
                                >
                                  {color}
                                </option>
                              ))}
                            </select>
                          </label>
                          {image.source.startsWith("new:") ? (
                            <button type="button" className="admin-remove-image" onClick={() => removeNewImage(Number(image.source.slice(4)))} aria-label="Remove uploaded image">×</button>
                          ) : (
                            <button type="button" className="admin-remove-image" onClick={() => removeExistingImage(image.source)} aria-label="Remove existing image">×</button>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                  {missingColorOptions.length > 0 && (
                    <p className="admin-hint" role="status">
                      No photo preview assigned for: {missingColorOptions.join(", ")}.
                    </p>
                  )}
                  <div className="d-flex gap-2 pt-2">
                    <button className="btn btn-tantu-primary flex-grow-1" type="submit" disabled={saving}>
                      {saving ? "Saving..." : product.id ? "Save changes" : "Create product"}
                    </button>
                    {product.id && <button className="btn btn-outline-secondary" type="button" onClick={resetForm}>Cancel</button>}
                  </div>
                </form>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

export default AdminPanel;
