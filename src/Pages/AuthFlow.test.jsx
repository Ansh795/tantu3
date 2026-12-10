import React from "react";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { AuthProvider } from "../context/AuthContext";
import { CartProvider } from "../context/CartContext";
import Cart from "./Cart";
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

test("guest product selection continues through login to the cart", async () => {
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
            <Route path="/cart" element={<Cart />} />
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
    expect(screen.getByRole("heading", { name: "Shopping Cart" })).toBeInTheDocument();
  });
  expect(screen.getByText("Navy Tailored Jacket")).toBeInTheDocument();
  expect(screen.getByText(/Size: S.*Colour: Navy/)).toBeInTheDocument();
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

test("signed-in customer can add a selected product to the cart", async () => {
  localStorage.clear();
  localStorage.setItem(
    "tantu_user",
    JSON.stringify({
      id: 8,
      name: "Meera Shah",
      email: "meera@example.com",
      role: "customer",
    })
  );
  global.fetch = jest.fn(() =>
    Promise.resolve({
      ok: true,
      json: () => Promise.resolve(product),
    })
  );

  render(
    <AuthProvider>
      <CartProvider>
        <MemoryRouter initialEntries={["/product/12"]}>
          <Routes>
            <Route path="/product/:id" element={<ProductDetails />} />
            <Route path="/cart" element={<Cart />} />
          </Routes>
        </MemoryRouter>
      </CartProvider>
    </AuthProvider>
  );

  await screen.findByAltText("Navy Tailored Jacket");
  fireEvent.click(screen.getByRole("button", { name: "S" }));
  fireEvent.click(screen.getByRole("button", { name: "Select Navy colour" }));
  expect(screen.queryByRole("button", { name: "Buy Now" })).not.toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: "Add to Cart" }));

  expect(await screen.findByText("Added to cart successfully.")).toBeInTheDocument();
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

test("new account registration continues to the cart with the selected product", async () => {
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
  render(
    <AuthProvider>
      <CartProvider>
        <MemoryRouter
          initialEntries={[
            {
              pathname: "/register",
              state: { returnTo: "/cart", pendingItem },
            },
          ]}
        >
          <Routes>
            <Route path="/register" element={<Register />} />
            <Route path="/cart" element={<Cart />} />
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
    expect(screen.getByRole("heading", { name: "Shopping Cart" })).toBeInTheDocument();
  });
  expect(screen.getByText("Navy Tailored Jacket")).toBeInTheDocument();
  expect(screen.getByText(/Size: M.*Colour: Beige/)).toBeInTheDocument();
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
