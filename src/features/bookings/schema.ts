import { z } from "zod";

import { en } from "@/i18n/messages/en";

export const bookingRequestSchema = z
  .object({
    tool_id: z.string().min(1, en.booking.toolRequired),
    start_at: z.string().min(1, en.booking.startRequired),
    end_at: z.string().min(1, en.booking.endRequired),
  })
  .refine(
    ({ end_at, start_at }) =>
      Boolean(Date.parse(start_at)) &&
      Boolean(Date.parse(end_at)) &&
      Date.parse(end_at) > Date.parse(start_at),
    { message: en.booking.invalidWindow, path: ["end_at"] },
  );

export type BookingRequestInput = z.infer<typeof bookingRequestSchema>;
