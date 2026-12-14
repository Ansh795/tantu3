import React, { useCallback, useEffect, useState } from "react";
import { Link, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useWishlist } from "../context/WishlistContext";
import { API_URL } from "../services/api";
import { INDIAN_STATES, formatShortDate } from "../utils/catalog";
import "./Account.css";

const EMPTY_ADDRESS = {
  label: "Home",
  full_name: "",
  phone: "",
  line1: "",
  line2: "",
  city: "",
  state: "",
  pincode: "",
  is_default: false,
};

const TABS = [
  { id: "profile", label: "Profile" },
  { id: "addresses", label: "Addresses" },
  { id: "orders", label: "Orders" },
];

const ORDER_STEPS = ["Pending", "Confirmed", "Processing", "Shipped", "Out for Delivery", "Delivered"];

function statusClass(status) {
  if (status === "Delivered") return "status-delivered";
  if (status === "Cancelled") return "status-cancelled";
  if (status === "Shipped" || status === "Out for Delivery") return "status-transit";
  return "status-pending";
}

function MyAccount() {
  const { user, token, logout, updateUser } = useAuth();
  const { count: wishlistCount } = useWishlist();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();
  const queryTab = searchParams.get("tab");
  const pathTab = location.pathname.startsWith("/account/")
    ? location.pathname.split("/")[2]
    : "";
  const tab = TABS.some((t) => t.id === queryTab)
    ? queryTab
    : TABS.some((t) => t.id === pathTab)
    ? pathTab
    : "profile";

  const [profile, setProfile] = useState({ name: "", phone: "" });
  const [profileMsg, setProfileMsg] = useState({ type: "", text: "" });
  const [profileBusy, setProfileBusy] = useState(false);

  const [addresses, setAddresses] = useState([]);
  const [addressForm, setAddressForm] = useState(EMPTY_ADDRESS);
  const [editingId, setEditingId] = useState(null);
  const [addressMsg, setAddressMsg] = useState({ type: "", text: "" });
  const [addressBusy, setAddressBusy] = useState(false);

  const [orders, setOrders] = useState([]);
  const [ordersLoading, setOrdersLoading] = useState(true);
  const [ordersError, setOrdersError] = useState("");

  const authHeaders = useCallback(
    () => ({ Authorization: `Bearer ${token}`, "Content-Type": "application/json" }),
    [token]
  );

  useEffect(() => {
    if (!user) {
      navigate("/login", { state: { returnTo: "/account" }, replace: true });
    }
  }, [user, navigate]);

  useEffect(() => {
    if (user) setProfile({ name: user.name || "", phone: user.phone || "" });
  }, [user]);

  const loadAddresses = useCallback(async () => {
    if (!token) return;
    try {
      const response = await fetch(API_URL("account/addresses"), {
        headers: authHeaders(),
      });
      const data = await response.json();
      if (response.ok) setAddresses(data.addresses || []);
    } catch {
      setAddressMsg({ type: "danger", text: "Could not load saved addresses." });
    }
  }, [token, authHeaders]);

  useEffect(() => {
    if (tab === "addresses") loadAddresses();
  }, [tab, loadAddresses]);

  useEffect(() => {
    if (tab !== "orders" || !token) return;
    let active = true;
    setOrdersLoading(true);
    setOrdersError("");
    fetch(API_URL("account/orders"), { headers: authHeaders() })
      .then(async (response) => {
        const data = await response.json();
        if (!response.ok) throw new Error(data.message || "Could not load orders.");
        if (active) setOrders(data.orders || []);
      })
      .catch((error) => {
        if (active) setOrdersError(error.message);
      })
      .finally(() => {
        if (active) setOrdersLoading(false);
      });
    return () => {
      active = false;
    };
  }, [tab, token, authHeaders]);

  if (!user) return null;

  const saveProfile = async (event) => {
    event.preventDefault();
    setProfileBusy(true);
    setProfileMsg({ type: "", text: "" });
    try {
      const response = await fetch(API_URL("account/profile"), {
        method: "PUT",
        headers: authHeaders(),
        body: JSON.stringify(profile),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Could not update the profile.");
      updateUser({ name: profile.name, phone: profile.phone });
      setProfileMsg({ type: "success", text: data.message });
    } catch (error) {
      setProfileMsg({ type: "danger", text: error.message });
    } finally {
      setProfileBusy(false);
    }
  };

  const submitAddress = async (event) => {
    event.preventDefault();
    setAddressBusy(true);
    setAddressMsg({ type: "", text: "" });
    try {
      const response = await fetch(
        API_URL(editingId ? `account/addresses/${editingId}` : "account/addresses"),
        {
          method: editingId ? "PUT" : "POST",
          headers: authHeaders(),
          body: JSON.stringify(addressForm),
        }
      );
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Could not save the address.");
      setAddressMsg({ type: "success", text: data.message });
      setAddressForm(EMPTY_ADDRESS);
      setEditingId(null);
      loadAddresses();
    } catch (error) {
      setAddressMsg({ type: "danger", text: error.message });
    } finally {
      setAddressBusy(false);
    }
  };

  const editAddress = (address) => {
    setEditingId(address.id);
    setAddressForm({
      label: address.label || "Home",
      full_name: address.full_name || "",
      phone: address.phone || "",
      line1: address.line1 || "",
      line2: address.line2 || "",
      city: address.city || "",
      state: address.state || "",
      pincode: address.pincode || "",
      is_default: !!address.is_default,
    });
    setAddressMsg({ type: "", text: "" });
  };

  const deleteAddress = async (id) => {
    if (!window.confirm("Remove this saved address?")) return;
    try {
      const response = await fetch(API_URL(`account/addresses/${id}`), {
        method: "DELETE",
        headers: authHeaders(),
      });
      if (!response.ok) throw new Error("Could not remove the address.");
      loadAddresses();
    } catch (error) {
      setAddressMsg({ type: "danger", text: error.message });
    }
  };

  return (
    <section className="account-section section-padding">
      <div className="container">
        <div className="account-head">
          <div>
            <p className="section-subtitle">My Account</p>
            <h1 className="section-title">Hello, {user.name}</h1>
            <p className="account-email mb-0">{user.email}</p>
          </div>
          <div className="account-head-actions">
            <Link to="/wishlist" className="btn btn-tantu-outline">
              Wishlist ({wishlistCount})
            </Link>
            <button type="button" className="btn btn-outline-secondary" onClick={() => { logout(); navigate("/"); }}>
              Log Out
            </button>
          </div>
        </div>

        <div className="account-tabs" role="tablist" aria-label="Account sections">
          {TABS.map((item) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={tab === item.id}
              className={"account-tab" + (tab === item.id ? " active" : "")}
              onClick={() => setSearchParams({ tab: item.id })}
            >
              {item.label}
            </button>
          ))}
        </div>

        {tab === "profile" && (
          <div className="account-panel">
            <h2 className="account-panel-title">Profile Details</h2>
            {profileMsg.text && (
              <div className={`alert alert-${profileMsg.type}`} role="status">
                {profileMsg.text}
              </div>
            )}
            <form onSubmit={saveProfile} className="row g-3" noValidate>
              <div className="col-md-6">
                <label htmlFor="acct-name" className="form-label">Full Name</label>
                <input
                  id="acct-name"
                  className="form-control"
                  value={profile.name}
                  onChange={(event) => setProfile({ ...profile, name: event.target.value })}
                  required
                />
              </div>
              <div className="col-md-6">
                <label htmlFor="acct-email" className="form-label">Email (login)</label>
                <input id="acct-email" className="form-control" value={user.email} readOnly />
              </div>
              <div className="col-md-6">
                <label htmlFor="acct-phone" className="form-label">Mobile</label>
                <input
                  id="acct-phone"
                  className="form-control"
                  value={profile.phone}
                  onChange={(event) => setProfile({ ...profile, phone: event.target.value })}
                  inputMode="numeric"
                  placeholder="10-digit mobile number"
                />
              </div>
              <div className="col-12">
                <button type="submit" className="btn btn-tantu-primary" disabled={profileBusy}>
                  {profileBusy ? "Saving…" : "Save Changes"}
                </button>
              </div>
            </form>
            <p className="account-fine mt-3 mb-0">
              Your password is stored as a secure hash. To change it, log out and
              use <Link to="/forgot-password">Forgot Password</Link>.
            </p>
          </div>
        )}

        {tab === "addresses" && (
          <div className="account-panel">
            <h2 className="account-panel-title">Saved Addresses</h2>
            {addressMsg.text && (
              <div className={`alert alert-${addressMsg.type}`} role="status">
                {addressMsg.text}
              </div>
            )}

            {addresses.length === 0 ? (
              <p className="text-muted">No addresses saved yet. Add one below to speed up checkout.</p>
            ) : (
              <div className="row g-3 mb-4">
                {addresses.map((address) => (
                  <div className="col-md-6" key={address.id}>
                    <div className={"address-card" + (address.is_default ? " default" : "")}>
                      <div className="address-card-head">
                        <strong>{address.label}</strong>
                        {address.is_default ? <span className="badge bg-success">Default</span> : null}
                      </div>
                      <p className="mb-1">{address.full_name}</p>
                      <p className="mb-1 text-muted">
                        {address.line1}
                        {address.line2 ? `, ${address.line2}` : ""}
                      </p>
                      <p className="mb-1 text-muted">
                        {address.city}, {address.state} — {address.pincode}
                      </p>
                      <p className="mb-2 text-muted">Phone: {address.phone}</p>
                      <div className="d-flex gap-2">
                        <button type="button" className="btn btn-sm btn-tantu-outline" onClick={() => editAddress(address)}>
                          Edit
                        </button>
                        <button type="button" className="btn btn-sm btn-outline-danger" onClick={() => deleteAddress(address.id)}>
                          Delete
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            <h3 className="account-subtitle">{editingId ? "Edit Address" : "Add a New Address"}</h3>
            <form onSubmit={submitAddress} className="row g-3" noValidate>
              <div className="col-md-4">
                <label className="form-label" htmlFor="addr-label">Label</label>
                <select
                  id="addr-label"
                  className="form-select"
                  value={addressForm.label}
                  onChange={(event) => setAddressForm({ ...addressForm, label: event.target.value })}
                >
                  <option>Home</option>
                  <option>Work</option>
                  <option>Other</option>
                </select>
              </div>
              <div className="col-md-4">
                <label className="form-label" htmlFor="addr-name">Full Name</label>
                <input
                  id="addr-name"
                  className="form-control"
                  value={addressForm.full_name}
                  onChange={(event) => setAddressForm({ ...addressForm, full_name: event.target.value })}
                  required
                />
              </div>
              <div className="col-md-4">
                <label className="form-label" htmlFor="addr-phone">Mobile</label>
                <input
                  id="addr-phone"
                  className="form-control"
                  value={addressForm.phone}
                  onChange={(event) => setAddressForm({ ...addressForm, phone: event.target.value })}
                  inputMode="numeric"
                  required
                />
              </div>
              <div className="col-12">
                <label className="form-label" htmlFor="addr-line1">House / Street</label>
                <input
                  id="addr-line1"
                  className="form-control"
                  value={addressForm.line1}
                  onChange={(event) => setAddressForm({ ...addressForm, line1: event.target.value })}
                  required
                />
              </div>
              <div className="col-12">
                <label className="form-label" htmlFor="addr-line2">Area / Landmark (optional)</label>
                <input
                  id="addr-line2"
                  className="form-control"
                  value={addressForm.line2}
                  onChange={(event) => setAddressForm({ ...addressForm, line2: event.target.value })}
                />
              </div>
              <div className="col-md-4">
                <label className="form-label" htmlFor="addr-city">City</label>
                <input
                  id="addr-city"
                  className="form-control"
                  value={addressForm.city}
                  onChange={(event) => setAddressForm({ ...addressForm, city: event.target.value })}
                  required
                />
              </div>
              <div className="col-md-4">
                <label className="form-label" htmlFor="addr-state">State</label>
                <select
                  id="addr-state"
                  className="form-select"
                  value={addressForm.state}
                  onChange={(event) => setAddressForm({ ...addressForm, state: event.target.value })}
                  required
                >
                  <option value="">Choose a state…</option>
                  {INDIAN_STATES.map((state) => (
                    <option key={state} value={state}>{state}</option>
                  ))}
                </select>
              </div>
              <div className="col-md-4">
                <label className="form-label" htmlFor="addr-pin">PIN Code</label>
                <input
                  id="addr-pin"
                  className="form-control"
                  value={addressForm.pincode}
                  onChange={(event) => setAddressForm({ ...addressForm, pincode: event.target.value })}
                  inputMode="numeric"
                  maxLength={6}
                  required
                />
              </div>
              <div className="col-12">
                <div className="form-check">
                  <input
                    id="addr-default"
                    className="form-check-input"
                    type="checkbox"
                    checked={addressForm.is_default}
                    onChange={(event) => setAddressForm({ ...addressForm, is_default: event.target.checked })}
                  />
                  <label className="form-check-label" htmlFor="addr-default">
                    Use as my default delivery address
                  </label>
                </div>
              </div>
              <div className="col-12 d-flex gap-2">
                <button type="submit" className="btn btn-tantu-primary" disabled={addressBusy}>
                  {addressBusy ? "Saving…" : editingId ? "Update Address" : "Save Address"}
                </button>
                {editingId && (
                  <button
                    type="button"
                    className="btn btn-outline-secondary"
                    onClick={() => { setEditingId(null); setAddressForm(EMPTY_ADDRESS); }}
                  >
                    Cancel
                  </button>
                )}
              </div>
            </form>
          </div>
        )}

        {tab === "orders" && (
          <div className="account-panel">
            <h2 className="account-panel-title">Order History</h2>
            {ordersLoading && <p className="text-muted">Loading your orders…</p>}
            {ordersError && <div className="alert alert-warning">{ordersError}</div>}
            {!ordersLoading && !ordersError && orders.length === 0 && (
              <div className="empty-state">
                <div className="empty-state-icon" aria-hidden="true">✂</div>
                <h3>No orders yet</h3>
                <p>Your completed and in-progress commissions will appear here.</p>
                <Link to="/products" className="btn btn-tantu-primary">Browse the Collection</Link>
              </div>
            )}

            {orders.map((order) => (
              <div className="order-row" key={order.id}>
                <div className="order-row-main">
                  <div>
                    <span className="order-number">Order #{order.id}</span>
                    <span className={`order-status ${statusClass(order.order_status)}`}>
                      {order.order_status}
                    </span>
                  </div>
                  <p className="order-meta mb-0">
                    Placed {formatShortDate(order.created_at)} · {order.item_count} item
                    {Number(order.item_count) === 1 ? "" : "s"} · Payment:{" "}
                    {order.payment_status}
                  </p>
                </div>
                <div className="order-row-actions">
                  <Link to={`/account/orders/${order.id}`} className="btn btn-sm btn-tantu-primary">
                    View Details
                  </Link>
                </div>
              </div>
            ))}

            {orders.length > 0 && (
              <p className="account-fine mt-3 mb-0">
                Tracking updates are added by the atelier. Stages: {ORDER_STEPS.join(" → ")}.
              </p>
            )}
          </div>
        )}
      </div>
    </section>
  );
}

export default MyAccount;
