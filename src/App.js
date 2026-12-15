import React from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import "./App.css";

// Shared layout (Header + Footer appear on every page)
import Layout from "./Components/Layout";

// Context providers (shared state)
import { CartProvider } from "./context/CartContext";
import { AuthProvider } from "./context/AuthContext";
import { WishlistProvider } from "./context/WishlistContext";

// Page modules (each module is its own page / route)
import Home from "./Pages/Home";
import About from "./Pages/About";
import Services from "./Pages/Services";
import Gallery from "./Pages/Gallery";
import Product from "./Pages/Product";
import ProductDetails from "./Pages/ProductDetails";
import Cart from "./Pages/Cart";
import Payment from "./Pages/Payment";
import Contact from "./Pages/Contact";
import FAQs from "./Pages/FAQs";
import CTA from "./Pages/CTA";
import Login from "./Pages/Login";
import Register from "./Pages/Register";
import AdminPanel from "./Pages/AdminPanel";
import Wishlist from "./Pages/Wishlist";
import MyAccount from "./Pages/MyAccount";
import OrderDetails from "./Pages/OrderDetails";
import ForgotPassword from "./Pages/ForgotPassword";
import ResetPassword from "./Pages/ResetPassword";
import NotFound from "./Pages/NotFound";

// Main App: React Router DOM gives every module its own page URL.
function App() {
  return (
    <AuthProvider>
      <WishlistProvider>
        <CartProvider>
          <BrowserRouter
            future={{ v7_startTransition: true, v7_relativeSplatPath: true }}
          >
            <Routes>
              <Route element={<Layout />}>
                <Route path="/" element={<Home />} />
                <Route path="/about" element={<About />} />
                <Route path="/services" element={<Services />} />
                <Route path="/gallery" element={<Gallery />} />
                <Route path="/products" element={<Product />} />
                <Route path="/product/:id" element={<ProductDetails />} />
                <Route path="/cart" element={<Cart />} />
                <Route path="/payment" element={<Payment />} />
                <Route path="/checkout" element={<Payment />} />
                <Route path="/contact" element={<><Contact /><CTA /></>} />
                <Route path="/faqs" element={<FAQs />} />
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
                <Route path="/forgot-password" element={<ForgotPassword />} />
                <Route path="/reset-password" element={<ResetPassword />} />
                <Route path="/wishlist" element={<Wishlist />} />
                <Route path="/account" element={<MyAccount />} />
                <Route path="/account/profile" element={<MyAccount />} />
                <Route path="/account/addresses" element={<MyAccount />} />
                <Route path="/account/orders" element={<MyAccount />} />
                <Route path="/account/orders/:id" element={<OrderDetails />} />
                <Route path="/admin" element={<AdminPanel />} />
                <Route path="*" element={<NotFound />} />
              </Route>
            </Routes>
          </BrowserRouter>
        </CartProvider>
      </WishlistProvider>
    </AuthProvider>
  );
}

export default App;
