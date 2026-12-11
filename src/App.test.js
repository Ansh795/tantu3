import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import App from "./App";

const mockProducts = [
  {
    id: 1,
    name: "Royal Heritage Bandhgala Suit",
    description: "Hand-tailored heritage green Jodhpuri bandhgala.",
    price: 18500,
    image: "/images/product-bandhgala.svg",
    category: "Ethnic Suits",
  },
  {
    id: 2,
    name: "Chambray Egyptian Cotton Shirt",
    description: "Made-to-measure formal shirt.",
    price: 3499,
    image: "/images/product-shirt.jpg",
    category: "Shirts",
  },
];

beforeEach(() => {
  window.scrollTo = jest.fn();
  global.fetch = jest.fn((url) => {
    if (url.includes("products.php")) {
      return Promise.resolve({
        ok: true,
        json: () => Promise.resolve(mockProducts),
      });
    }
    if (url.includes("contact.php")) {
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

test("renders the storefront and loads database products", async () => {
  const { container } = render(<App />);

  expect(container.querySelector("header")).toBeInTheDocument();
  expect(container.querySelector("#home")).toBeInTheDocument();
  expect(container.querySelector("footer")).toBeInTheDocument();

  fireEvent.click(screen.getAllByRole("link", { name: "Products" })[0]);
  expect(await screen.findByText("Royal Heritage Bandhgala Suit")).toBeInTheDocument();
});

test("home More Info opens the About page with mission and vision", () => {
  render(<App />);

  fireEvent.click(screen.getAllByRole("link", { name: "Home" })[0]);
  fireEvent.click(screen.getByRole("link", { name: "More Info" }));

  expect(screen.getByRole("heading", { name: "The story behind TANTU" })).toBeInTheDocument();
  expect(screen.getByRole("heading", { name: "Our mission & vision" })).toBeInTheDocument();
  expect(screen.getByText("The goals behind every stitch")).toBeInTheDocument();
});

test("shows testimonials on Home without a standalone navigation page", () => {
  render(<App />);
  fireEvent.click(screen.getAllByRole("link", { name: "Home" })[0]);

  expect(screen.getByRole("heading", { name: "Words From Our Patrons" })).toBeInTheDocument();
  expect(screen.getByText(/My wedding Sherwani fit flawlessly/)).toBeInTheDocument();
  expect(screen.queryByRole("link", { name: "Testimonials" })).not.toBeInTheDocument();
});

test("shows photo-led services with matching product navigation", () => {
  render(<App />);
  fireEvent.click(screen.getAllByRole("link", { name: "Services" })[0]);

  expect(screen.getByRole("heading", { name: "Our Tailoring Services" })).toBeInTheDocument();
  expect(screen.getByRole("img", { name: "A tailor carefully working on a garment" })).toBeInTheDocument();
  expect(screen.getAllByRole("link", { name: "Book a Consultation" }).length).toBeGreaterThan(0);
  expect(screen.queryByText("Enquire", { exact: true })).not.toBeInTheDocument();
});

test("service card opens the matching products", async () => {
  render(<App />);
  fireEvent.click(screen.getAllByRole("link", { name: "Services" })[0]);
  fireEvent.click(
    screen.getByRole("link", {
      name: "View products for Bespoke Suits & Bandhgalas",
    })
  );

  expect(
    await screen.findByText("Bespoke Suits & Bandhgalas", { exact: true })
  ).toBeInTheDocument();
  expect(await screen.findByText("Royal Heritage Bandhgala Suit")).toBeInTheDocument();
  expect(screen.queryByText("Chambray Egyptian Cotton Shirt")).not.toBeInTheDocument();
});

test("opens a product photo in the gallery lightbox", async () => {
  render(<App />);
  fireEvent.click(screen.getAllByRole("link", { name: "Gallery" })[0]);

  expect(screen.getByRole("heading", { name: "Gallery" })).toBeInTheDocument();
  const photo = await screen.findByRole("button", {
    name: "View Royal Heritage Bandhgala Suit",
  });
  fireEvent.click(photo);
  expect(screen.getByRole("dialog", { name: "Royal Heritage Bandhgala Suit" })).toBeInTheDocument();
});

test("filters gallery photos by collection", async () => {
  render(<App />);
  fireEvent.click(screen.getAllByRole("link", { name: "Gallery" })[0]);

  await screen.findByRole("button", {
    name: "View Royal Heritage Bandhgala Suit",
  });
  fireEvent.click(screen.getByRole("button", { name: "Shirts" }));

  expect(
    screen.getByRole("button", { name: "View Chambray Egyptian Cotton Shirt" })
  ).toBeInTheDocument();
  expect(
    screen.queryByRole("button", { name: "View Royal Heritage Bandhgala Suit" })
  ).not.toBeInTheDocument();
});

test("validates contact form and submits enquiry", async () => {
  render(<App />);
  fireEvent.click(screen.getAllByRole("link", { name: "Products" })[0]);
  await screen.findByText("Royal Heritage Bandhgala Suit");
  fireEvent.click(screen.getByRole("link", { name: "Contact" }));

  const submitBtn = screen.getByRole("button", { name: /Submit Enquiry/i });

  fireEvent.click(submitBtn);
  expect(screen.getByText(/Please enter your full name\./i)).toBeInTheDocument();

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

test("does not show demo products when the product database is unavailable", async () => {
  global.fetch = jest.fn(() =>
    Promise.resolve({
      ok: false,
      status: 500,
      json: () => Promise.resolve({ error: "Database unavailable. Start MySQL in XAMPP." }),
    })
  );

  render(<App />);
  fireEvent.click(screen.getAllByRole("link", { name: "Products" })[0]);

  expect(
    await screen.findByText("Database unavailable. Start MySQL in XAMPP.")
  ).toBeInTheDocument();
  expect(screen.queryByText("Royal Heritage Bandhgala Suit")).not.toBeInTheDocument();
});
