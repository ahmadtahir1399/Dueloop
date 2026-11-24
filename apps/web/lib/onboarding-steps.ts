// Onboarding (S04) is ONE form shown as two steps. This module says which field lives on which step and runs the
// server-side check in step order, so a refusal can send the person to the step that holds the field instead of
// showing, on step 1, an error about a field that only exists on step 2.
import { isIanaZone } from "@dueloop/core";
import { z } from "zod";

/** Step 0 = Business, step 1 = Time and money. The order of fields inside a step is the order they are checked. */
export const ONBOARDING_STEP_FIELDS = [["name"], ["timezone", "currency", "quietStart", "quietEnd"]] as const;

export type OnboardingField = (typeof ONBOARDING_STEP_FIELDS)[number][number];

export function stepOfField(field: string | undefined): number | null {
  if (!field) return null;
  const i = ONBOARDING_STEP_FIELDS.findIndex((fields) => (fields as readonly string[]).includes(field));
  return i === -1 ? null : i;
}

const hour = z.coerce.number().int().min(0).max(23);
const schema = z.object({
  name: z.string().trim().min(1, { error: "Give the business a name." }),
  timezone: z.string().refine(isIanaZone, { error: "Choose a time zone from the list." }),
  currency: z
    .string()
    .trim()
    .regex(/^[A-Za-z]{3}$/, { error: "Choose your main currency from the list." })
    .transform((c) => c.toUpperCase()),
  quietStart: hour,
  quietEnd: hour,
});

export type OnboardingInput = z.output<typeof schema>;
export type OnboardingCheck =
  | { ok: true; value: OnboardingInput }
  | { ok: false; field: OnboardingField | null; step: number | null; error: string };

/** Validates the posted form. The first problem, in step order, is the one reported. */
export function checkOnboarding(input: Record<string, unknown>): OnboardingCheck {
  const r = schema.safeParse(input);
  if (r.success) return { ok: true, value: r.data };
  const order = ONBOARDING_STEP_FIELDS.flat() as readonly string[];
  const issues = [...r.error.issues].sort((a, b) => rank(order, a.path[0]) - rank(order, b.path[0]));
  const first = issues[0];
  const field = typeof first?.path[0] === "string" && order.includes(first.path[0]) ? (first.path[0] as OnboardingField) : null;
  return { ok: false, field, step: stepOfField(field ?? undefined), error: first?.message ?? "Check the form and try again." };
}

function rank(order: readonly string[], key: PropertyKey | undefined): number {
  const i = typeof key === "string" ? order.indexOf(key) : -1;
  return i === -1 ? order.length : i;
}
