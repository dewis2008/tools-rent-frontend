import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { RegisterForm } from "@/app/register/register-form";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ refresh: vi.fn(), replace: vi.fn() }),
}));

vi.mock("@/app/register/actions", () => ({
  registerAction: vi.fn(),
}));

describe("RegisterForm", () => {
  it("renders role selection with customer and vendor options", () => {
    render(<RegisterForm />);

    expect(screen.getByLabelText(/I want to rent tools/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/I want to list tools/i)).toBeInTheDocument();
  });

  it("defaults to the customer role", () => {
    render(<RegisterForm />);

    const customerRadio = screen.getByLabelText(
      /I want to rent tools/i,
    ) as HTMLInputElement;

    expect(customerRadio.checked).toBe(true);
  });

  it("validates required fields before submitting", async () => {
    const user = userEvent.setup();
    render(<RegisterForm />);

    await user.click(screen.getByRole("button", { name: /Create account/i }));

    expect(
      await screen.findByText("Enter your full name."),
    ).toBeInTheDocument();
    expect(
      screen.getByText("Enter a valid email address."),
    ).toBeInTheDocument();
  });
});
