import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { CustomerLockCodeReveal } from "@/app/(workspace)/account/bookings/[id]/customer-lock-code-reveal";
import { revealCustomerLockCodeAction } from "@/app/(workspace)/account/bookings/[id]/reveal-lock-code-action";
import { en } from "@/i18n/messages/en";

vi.mock(
  "@/app/(workspace)/account/bookings/[id]/reveal-lock-code-action",
  () => ({ revealCustomerLockCodeAction: vi.fn() }),
);

const reveal = vi.mocked(revealCustomerLockCodeAction);

beforeEach(() => {
  reveal.mockReset();
});

describe("CustomerLockCodeReveal", () => {
  it("keeps the code out of the initial render and only in component memory", async () => {
    reveal.mockResolvedValue({ code: "7842", ok: true });
    const user = userEvent.setup();
    const view = render(<CustomerLockCodeReveal bookingId="42" />);

    expect(screen.queryByText("7842")).not.toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: en.lockCode.reveal }));
    expect(await screen.findByText("7842")).toBeVisible();

    view.unmount();
    render(<CustomerLockCodeReveal bookingId="42" />);
    expect(screen.queryByText("7842")).not.toBeInTheDocument();
  });

  it("copies the revealed code and announces confirmation accessibly", async () => {
    reveal.mockResolvedValue({ code: "7842", ok: true });
    const user = userEvent.setup();
    const writeText = vi
      .spyOn(navigator.clipboard, "writeText")
      .mockResolvedValue(undefined);
    render(<CustomerLockCodeReveal bookingId="42" />);

    await user.click(screen.getByRole("button", { name: en.lockCode.reveal }));
    await user.click(
      await screen.findByRole("button", { name: en.lockCode.copy }),
    );

    expect(writeText).toHaveBeenCalledWith("7842");
    expect(screen.getByRole("status")).toHaveTextContent(en.lockCode.copied);
  });

  it("shows only the generic unavailable message after a denied reveal", async () => {
    reveal.mockResolvedValue({
      message: en.lockCode.revealUnavailable,
      ok: false,
    });
    const user = userEvent.setup();
    render(<CustomerLockCodeReveal bookingId="42" />);

    await user.click(screen.getByRole("button", { name: en.lockCode.reveal }));

    expect(await screen.findByRole("alert")).toHaveTextContent(
      en.lockCode.revealUnavailable,
    );
    expect(screen.queryByText("7842")).not.toBeInTheDocument();
  });
});
