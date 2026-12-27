export const textFields = ["name", "email", "company", "country", "eventType", "date", "attendees", "budget", "details"] as const;
export type Field = (typeof textFields)[number];

export type EnquiryState = {
  status: "idle" | "invalid" | "failed" | "sent";
  values: Partial<Record<Field, string>>;
  services: string[];
  errors: Partial<Record<Field | "services", string>>;
};
