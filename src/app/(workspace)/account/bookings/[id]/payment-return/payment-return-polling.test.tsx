import { render } from "@testing-library/react";
import { act } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { PaymentReturnPolling } from "@/app/(workspace)/account/bookings/[id]/payment-return/payment-return-polling";

const refresh = vi.fn();

vi.mock("next/navigation", () => ({
  useRouter: () => ({ refresh }),
}));

describe("PaymentReturnPolling", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    Object.defineProperty(document, "visibilityState", {
      configurable: true,
      value: "visible",
    });
  });

  afterEach(() => {
    vi.useRealTimers();
    refresh.mockReset();
  });

  it("polls while processing, pauses when hidden, and stops for final states", () => {
    const view = render(<PaymentReturnPolling state="processing" />);

    act(() => vi.advanceTimersByTime(3_000));
    expect(refresh).toHaveBeenCalledTimes(1);

    Object.defineProperty(document, "visibilityState", { value: "hidden" });
    document.dispatchEvent(new Event("visibilitychange"));
    act(() => vi.advanceTimersByTime(6_000));
    expect(refresh).toHaveBeenCalledTimes(1);

    Object.defineProperty(document, "visibilityState", { value: "visible" });
    document.dispatchEvent(new Event("visibilitychange"));
    act(() => vi.runOnlyPendingTimers());
    expect(refresh).toHaveBeenCalledTimes(2);

    view.rerender(<PaymentReturnPolling state="paid" />);
    act(() => vi.advanceTimersByTime(60_000));
    expect(refresh).toHaveBeenCalledTimes(2);
  });
});
