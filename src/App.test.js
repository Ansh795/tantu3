import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import App from "./App";

const mockProducts = [
  {
    _id: "1",
    name: "Royal Heritage Bandhgala Suit",
    description: "Hand-tailored heritage green Jodhpuri bandhgala.",
    price: 18500,
    image: "/images/product-bandhgala.svg",
    category: "Ethnic Suits",
  },
  {
    _id: "2",
    name: "Chambray Egyptian Cotton Shirt",
    description: "Made-to-measure formal shirt.",
    price: 3499,
    image: "/images/product-shirt.jpg",
    category: "Shirts",
  },
];

beforeEach(() => {
  global.fetch = jest.fn((url) => {
    if (url.includes("/api/products")) {
      return Promise.resolve({
        ok: true,
        json: () => Promise.resolve(mockProducts),
      });
    }
    if (url.includes("/api/enquiries")) {
      return Promise.resolve({
        ok: true,
        json: () =>
          Promise.resolve({
            message: "Thank you! Your enquiry has been saved successfully.",
          }),
      });
    }
    return Promise.reject(new Error("Unknown endpoint"));
  });
});

afterEach(() => {
  jest.restoreAllMocks();
});

test("renders all 11 TANTU modules and navigation links", async () => {
  const { container } = render(<App />);

  // Check all 11 module landmarks / sections exist
  expect(container.querySelector("header")).toBeInTheDocument();
  expect(container.querySelector("#home")).toBeInTheDocument();
  expect(container.querySelector("#about")).toBeInTheDocument();
  expect(container.querySelector("#services")).toBeInTheDocument();
  expect(container.querySelector("#products")).toBeInTheDocument();
  expect(container.querySelector("#gallery")).toBeInTheDocument();
  expect(container.querySelector("#testimonials")).toBeInTheDocument();
  expect(container.querySelector("#cta")).toBeInTheDocument();
  expect(container.querySelector("#faqs")).toBeInTheDocument();
  expect(container.querySelector("#contact")).toBeInTheDocument();
  expect(container.querySelector("footer")).toBeInTheDocument();

  // Check header navigation links
  const navHrefs = Array.from(
    container.querySelectorAll("header nav a")
  ).map((link) => link.getAttribute("href"));

  expect(navHrefs).toEqual(
    expect.arrayContaining([
      "#home",
      "#about",
      "#services",
      "#products",
      "#gallery",
      "#testimonials",
      "#faqs",
      "#contact",
      "#cta",
    ])
  );

  // Wait for mocked products to load
  expect(await screen.findByText("Royal Heritage Bandhgala Suit")).toBeInTheDocument();
});

test("validates contact form and submits enquiry", async () => {
  render(<App />);

  // Wait for initial product fetch to settle
  await screen.findByText("Royal Heritage Bandhgala Suit");

  const submitBtn = screen.getByRole("button", { name: /Submit Enquiry/i });

  // 1. Empty form should trigger name validation
  fireEvent.click(submitBtn);
  expect(screen.getByText(/Please enter your full name\./i)).toBeInTheDocument();

  // 2. Invalid email validation
  fireEvent.change(screen.getByLabelText(/Customer Name/i), {
    target: { value: "Aarav Patel" },
  });
  fireEvent.change(screen.getByLabelText(/Email Address/i), {
    target: { value: "invalid-email" },
  });
  fireEvent.click(submitBtn);
  expect(
    screen.getByText(/Please enter a valid email address\./i)
  ).toBeInTheDocument();

  // 3. Invalid phone validation
  fireEvent.change(screen.getByLabelText(/Email Address/i), {
    target: { value: "aarav@example.com" },
  });
  fireEvent.change(screen.getByLabelText(/Phone Number/i), {
    target: { value: "12345" },
  });
  fireEvent.click(submitBtn);
  expect(
    screen.getByText(/Please enter a valid 10-digit phone number\./i)
  ).toBeInTheDocument();

  // 4. Valid submission
  fireEvent.change(screen.getByLabelText(/Phone Number/i), {
    target: { value: "9876543210" },
  });
  fireEvent.change(screen.getByLabelText(/Message/i), {
    target: { value: "Looking to stitch a Bandhgala for next month." },
  });
  fireEvent.click(submitBtn);

  await waitFor(() => {
    expect(
      screen.getByText(/Thank you! Your enquiry has been saved successfully\./i)
    ).toBeInTheDocument();
  });
});
