"use server";

import { redirect } from "next/navigation";
import { standardTemplateRows } from "@/lib/default-templates";
import { checkOnboarding, type OnboardingField } from "@/lib/onboarding-steps";
import { requireUser } from "@/lib/session";

export interface OnboardingState {
  error?: string;
  /** The field the error is about, so the form can open its step and show the message next to it. */
  field?: OnboardingField | null;
}

export async function createBusiness(_prev: OnboardingState, formData: FormData): Promise<OnboardingState> {
  const input = checkOnboarding(Object.fromEntries(formData));
  if (!input.ok) return { error: input.error, field: input.field };
  const { supabase } = await requireUser();
  const { data: tenantId, error } = await supabase.rpc("create_tenant", {
    p_name: input.value.name,
    p_timezone: input.value.timezone,
    p_currency: input.value.currency,
    p_quiet_start_hour: input.value.quietStart,
    p_quiet_end_hour: input.value.quietEnd,
  });
  if (error) return { error: error.message, field: null };
  // The starting policy uses the friendly / nudge / firm email templates, so add them now (RLS: the new owner may
  // insert). If this fails the business still exists; the Templates page offers the same button.
  if (typeof tenantId === "string") {
    await supabase.from("templates").upsert(standardTemplateRows(tenantId), { onConflict: "tenant_id,template_key,channel,locale", ignoreDuplicates: true });
  }
  redirect("/overview");
}
