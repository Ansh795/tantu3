import React from "react";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { AuthProvider } from "../context/AuthContext";
import { CartProvider } from "../context/CartContext";
import Contact from "./Contact";
import Login from "./Login";
import ProductDetails from "./ProductDetails";
import Register from "./Register";

const product = {
  id: 12,
  name: "Navy Tailored Jacket",
  category: "Jackets",
  price: 12000,
  description: "A tailored jacket.",
  sizes: "S,M",
  colors: "Navy,Beige",
  image: "/images/navy.jpg",
  images: ["/images/navy.jpg", "/images/beige.jpg"],
  color_images: { Navy: "/images/navy.jpg", Beige: "/images/beige.jpg" },
  availability: "In Stock",
};

test("guest purchase continues through login to contact with the selected item", async () => {
  localStorage.clear();
  global.fetch = jest.fn((url) => {
    if (url.includes("products.php?id=")) {
      return Promise.resolve({
        ok: true,
        json: () => Promise.resolve(product),
      });
    }
    if (url.includes("login.php")) {
      return Promise.resolve({
        ok: true,
        json: () =>
          Promise.resolve({
            token: "test-token",
            user: {
              id: 8,
              name: "Meera Shah",
              email: "meera@example.com",
              phone: "9876543210",
              role: "customer",
            },
          }),
      });
    }
    return Promise.reject(new Error(`Unexpected request: ${url}`));
  });

  render(
    <AuthProvider>
      <CartProvider>
        <MemoryRouter initialEntries={["/product/12"]}>
          <Routes>
            <Route path="/product/:id" element={<ProductDetails />} />
            <Route path="/login" element={<Login />} />
            <Route path="/contact" element={<Contact />} />
          </Routes>
        </MemoryRouter>
      </CartProvider>
    </AuthProvider>
  );

  await screen.findByAltText("Navy Tailored Jacket");
  fireEvent.click(screen.getByRole("button", { name: "S" }));
  fireEvent.click(screen.getByRole("button", { name: "Select Navy colour" }));
  fireEvent.click(screen.getByRole("button", { name: "Add to Cart" }));

  expect(await screen.findByRole("heading", { name: "Login to TANTU" })).toBeInTheDocument();
  fireEvent.change(screen.getByLabelText("Email Address *"), {
    target: { value: "meera@example.com" },
  });
  fireEvent.change(screen.getByLabelText("Password *"), {
    target: { value: "valid-password" },
  });
  fireEvent.click(screen.getByRole("button", { name: "Login" }));

  await waitFor(() => {
    expect(screen.getByRole("heading", { name: "Book Your Fitting & Contact Us" })).toBeInTheDocument();
  });
  expect(screen.getByLabelText("Customer Name *")).toHaveValue("Meera Shah");
  expect(screen.getByLabelText("Email Address *")).toHaveValue("meera@example.com");
  expect(screen.getByLabelText("Phone Number *")).toHaveValue("9876543210");
  expect(screen.getByLabelText("Message / Preferred Date *")).toHaveValue(
    "Navy Tailored Jacket — Size: S, Colour: Navy, Quantity: 1"
  );
  await waitFor(() => {
    expect(JSON.parse(localStorage.getItem("tantu_cart"))).toEqual([
      expect.objectContaining({
        id: 12,
        name: "Navy Tailored Jacket",
        size: "S",
        colour: "Navy",
        qty: 1,
      }),
    ]);
  });
});

test("new account registration continues to contact with the selected product", async () => {
  localStorage.clear();
  global.fetch = jest.fn(() =>
    Promise.resolve({
      ok: true,
      json: () =>
        Promise.resolve({
          token: "new-test-token",
          user: {
            id: 9,
            name: "Asha Rao",
            email: "asha@example.com",
            phone: "9988776655",
            role: "customer",
          },
        }),
    })
  );
  const pendingItem = {
    product,
    size: "M",
    colour: "Beige",
    quantity: 2,
  };
  const purchaseItems = [
    { name: product.name, size: "M", colour: "Beige", qty: 2 },
  ];

  render(
    <AuthProvider>
      <CartProvider>
        <MemoryRouter
          initialEntries={[
            {
              pathname: "/register",
              state: { returnTo: "/contact", pendingItem, purchaseItems },
            },
          ]}
        >
          <Routes>
            <Route path="/register" element={<Register />} />
            <Route path="/contact" element={<Contact />} />
          </Routes>
        </MemoryRouter>
      </CartProvider>
    </AuthProvider>
  );

  fireEvent.change(screen.getByLabelText("Full Name *"), {
    target: { value: "Asha Rao" },
  });
  fireEvent.change(screen.getByLabelText("Email Address *"), {
    target: { value: "asha@example.com" },
  });
  fireEvent.change(screen.getByLabelText("Phone Number *"), {
    target: { value: "9988776655" },
  });
  fireEvent.change(screen.getByLabelText("Password *"), {
    target: { value: "valid-password" },
  });
  fireEvent.change(screen.getByLabelText("Confirm Password *"), {
    target: { value: "valid-password" },
  });
  fireEvent.click(screen.getByRole("button", { name: "Register" }));

  await waitFor(() => {
    expect(screen.getByRole("heading", { name: "Book Your Fitting & Contact Us" })).toBeInTheDocument();
  });
  expect(screen.getByLabelText("Customer Name *")).toHaveValue("Asha Rao");
  expect(screen.getByLabelText("Email Address *")).toHaveValue("asha@example.com");
  expect(screen.getByLabelText("Phone Number *")).toHaveValue("9988776655");
  expect(screen.getByLabelText("Message / Preferred Date *")).toHaveValue(
    "Navy Tailored Jacket — Size: M, Colour: Beige, Quantity: 2"
  );
  await waitFor(() => {
    expect(JSON.parse(localStorage.getItem("tantu_cart"))).toEqual([
      expect.objectContaining({
        id: 12,
        size: "M",
        colour: "Beige",
        qty: 2,
      }),
    ]);
  });
});
