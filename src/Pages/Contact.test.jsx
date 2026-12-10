import React from "react";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { AuthProvider } from "../context/AuthContext";
import Contact from "./Contact";

test("remembers customer details and clears only the appointment message", async () => {
  localStorage.clear();
  global.fetch = jest.fn(() =>
    Promise.resolve({
      ok: true,
      json: () => Promise.resolve({ message: "Enquiry saved!" }),
    })
  );

  render(
    <MemoryRouter>
      <AuthProvider>
        <Contact />
      </AuthProvider>
    </MemoryRouter>
  );

  fireEvent.change(screen.getByLabelText("Customer Name *"), {
    target: { value: "Arjun Sharma" },
  });
  fireEvent.change(screen.getByLabelText("Email Address *"), {
    target: { value: "arjun@example.com" },
  });
  fireEvent.change(screen.getByLabelText("Phone Number *"), {
    target: { value: "9876543210" },
  });
  fireEvent.change(screen.getByLabelText("Select Service *"), {
    target: { value: "Wedding Sherwani" },
  });
  fireEvent.change(screen.getByLabelText("Message / Preferred Date *"), {
    target: { value: "Appointment on Saturday morning" },
  });

  fireEvent.click(screen.getByRole("button", { name: "Submit Enquiry" }));

  await waitFor(() => {
    expect(screen.getByText("Enquiry saved!")).toBeInTheDocument();
  });

  expect(screen.getByLabelText("Customer Name *")).toHaveValue("Arjun Sharma");
  expect(screen.getByLabelText("Email Address *")).toHaveValue("arjun@example.com");
  expect(screen.getByLabelText("Phone Number *")).toHaveValue("9876543210");
  expect(screen.getByLabelText("Select Service *")).toHaveValue("Wedding Sherwani");
  expect(screen.getByLabelText("Message / Preferred Date *")).toHaveValue("");

  expect(JSON.parse(localStorage.getItem("tantu_contact_profile"))).toEqual({
    name: "Arjun Sharma",
    email: "arjun@example.com",
    phone: "9876543210",
    service: "Wedding Sherwani",
  });
});

test("prefills contact fields from the signed-in customer account", () => {
  localStorage.clear();
  localStorage.setItem(
    "tantu_user",
    JSON.stringify({
      id: 8,
      name: "Meera Shah",
      email: "meera@example.com",
      phone: "9876543210",
      role: "customer",
    })
  );

  render(
    <MemoryRouter>
      <AuthProvider>
        <Contact />
      </AuthProvider>
    </MemoryRouter>
  );

  expect(screen.getByLabelText("Customer Name *")).toHaveValue("Meera Shah");
  expect(screen.getByLabelText("Email Address *")).toHaveValue("meera@example.com");
  expect(screen.getByLabelText("Phone Number *")).toHaveValue("9876543210");
});

test("explains when an older account needs a phone number added once", () => {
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

  render(
    <MemoryRouter>
      <AuthProvider>
        <Contact />
      </AuthProvider>
    </MemoryRouter>
  );

  expect(
    screen.getByText(/Your account does not have a phone number yet/)
  ).toBeInTheDocument();
});

