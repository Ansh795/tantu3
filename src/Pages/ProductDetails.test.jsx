import React from "react";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { CartProvider } from "../context/CartContext";
import { AuthProvider } from "../context/AuthContext";
import ProductDetails from "./ProductDetails";

test("selecting a colour shows its assigned product photo", async () => {
  const product = {
    id: 1,
    name: "Heritage Bandhgala",
    category: "Ethnic Suits",
    price: 18500,
    description: "A tailored wool-blend bandhgala for formal occasions.",
    fabric: "Wool blend",
    sizes: "S,M",
    colors: "Heritage Green,Charcoal,Ivory, heritage green, CHARCOAL",
    specifications: {
      materialDetails: "Recorded base material: Wool blend. Confirm composition with the atelier.",
      colourwayDetails: {
        "Heritage Green": "Deep green shade; confirm against a physical swatch.",
        Charcoal: "Dark neutral shade; confirm against a physical swatch.",
        Ivory: "Warm off-white shade; confirm against a physical swatch.",
      },
      buttonsHardware: "Suggested antique-metal buttons; confirm finish with the atelier.",
      necklineClosure: "Suggested stand collar and front button closure.",
      liningConstruction: "Suggested tailored lining; confirm fibre and coverage.",
      fitDimensions: "Made-to-measure fit; measurements to be confirmed.",
      craftsmanship: "Draft finish with considered seam detailing.",
      careInstructions: "Follow final garment care label.",
      isSuggested: true,
    },
    images: ["/images/green.jpg", "/images/charcoal.jpg", "/images/ivory.jpg"],
    image: "/images/green.jpg",
    color_images: {
      "Heritage Green": "/images/green.jpg",
      Charcoal: "/images/charcoal.jpg",
      Ivory: "/images/ivory.jpg",
    },
    availability: "In Stock",
  };
  global.fetch = jest.fn(() =>
    Promise.resolve({
      ok: true,
      json: () => Promise.resolve(product),
    })
  );
  localStorage.clear();

  render(
    <MemoryRouter initialEntries={["/product/1"]}>
      <AuthProvider>
        <CartProvider>
          <Routes>
            <Route path="/product/:id" element={<ProductDetails />} />
          </Routes>
        </CartProvider>
      </AuthProvider>
    </MemoryRouter>
  );

  const mainImage = await screen.findByAltText("Heritage Bandhgala");
  expect(mainImage).toHaveAttribute("src", "/images/green.jpg");
  expect(screen.getByRole("heading", { name: "Product details" })).toBeInTheDocument();
  expect(screen.getByText(/Recorded base material: Wool blend/)).toBeInTheDocument();
  expect(screen.getByText("S · M")).toBeInTheDocument();
  expect(screen.getByText("Suggested antique-metal buttons; confirm finish with the atelier.")).toBeInTheDocument();
  expect(screen.getByText(/Suggested specifications/)).toBeInTheDocument();
  expect(screen.getByText("Select a colour to view its details.")).toBeInTheDocument();
  expect(screen.queryByText("Deep green shade; confirm against a physical swatch.")).not.toBeInTheDocument();
  expect(screen.getAllByRole("button", { name: /Select .* colour/ })).toHaveLength(3);

  fireEvent.click(screen.getByRole("button", { name: "Select Ivory colour" }));

  await waitFor(() => {
    expect(mainImage).toHaveAttribute("src", "/images/ivory.jpg");
  });
  expect(screen.getByText("Warm off-white shade; confirm against a physical swatch.")).toBeInTheDocument();
  expect(screen.queryByText("Deep green shade; confirm against a physical swatch.")).not.toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Select Ivory colour" })).toHaveAttribute(
    "aria-pressed",
    "true"
  );
});

test("selecting a colour photo updates the selected colour and details", async () => {
  const product = {
    id: 2,
    name: "Colourway Jacket",
    category: "Jackets",
    price: 12000,
    description: "A tailored jacket.",
    fabric: "Wool",
    sizes: "S,M,L",
    colors: "Navy,Beige",
    specifications: {
      colourwayDetails: {
        Navy: "Navy blue shade; confirm against a physical swatch.",
        Beige: "Warm beige shade; confirm against a physical swatch.",
      },
      isSuggested: true,
    },
    images: ["/images/navy.jpg", "/images/beige.jpg"],
    image: "/images/navy.jpg",
    color_images: {
      Navy: "/images/navy.jpg",
      Beige: "/images/beige.jpg",
    },
    availability: "In Stock",
  };
  global.fetch = jest.fn(() =>
    Promise.resolve({
      ok: true,
      json: () => Promise.resolve(product),
    })
  );
  localStorage.clear();

  render(
    <MemoryRouter initialEntries={["/product/2"]}>
      <AuthProvider>
        <CartProvider>
          <Routes>
            <Route path="/product/:id" element={<ProductDetails />} />
          </Routes>
        </CartProvider>
      </AuthProvider>
    </MemoryRouter>
  );

  await screen.findByAltText("Colourway Jacket");
  fireEvent.click(screen.getByRole("button", { name: "Colourway Jacket view 2" }));

  expect(screen.getByRole("button", { name: "Select Beige colour" })).toHaveAttribute(
    "aria-pressed",
    "true"
  );
  expect(screen.getByText("Warm beige shade; confirm against a physical swatch.")).toBeInTheDocument();
});
