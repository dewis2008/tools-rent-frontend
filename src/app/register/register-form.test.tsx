import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { registerAction } from "@/app/register/actions";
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

  it("submits successfully and renders the customer success screen", async () => {
    vi.mocked(registerAction).mockResolvedValueOnce({
      message: "Check your email to verify your account.",
      ok: true,
    });

    const user = userEvent.setup();
    render(<RegisterForm />);

    await user.type(screen.getByLabelText(/Full name/i), "Jane Doe");
    await user.type(screen.getByLabelText(/^Email/i), "jane@example.com");
    await user.type(screen.getByLabelText(/^Password/i), "password123");
    await user.type(screen.getByLabelText(/Confirm password/i), "password123");

    await user.click(screen.getByRole("button", { name: /Create account/i }));

    expect(
      await screen.findByRole("status"),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/Your account is nearly ready/i),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: /Sign in/i }),
    ).toBeInTheDocument();
  });

  it("displays server error message when registration fails", async () => {
    vi.mocked(registerAction).mockResolvedValueOnce({
      message: "The email address has already been taken.",
      ok: false,
    });

    const user = userEvent.setup();
    render(<RegisterForm />);

    await user.type(screen.getByLabelText(/Full name/i), "Jane Doe");
    await user.type(screen.getByLabelText(/^Email/i), "taken@example.com");
    await user.type(screen.getByLabelText(/^Password/i), "password123");
    await user.type(screen.getByLabelText(/Confirm password/i), "password123");

    await user.click(screen.getByRole("button", { name: /Create account/i }));

    expect(
      await screen.findByText("The email address has already been taken."),
    ).toBeInTheDocument();
  });
});
