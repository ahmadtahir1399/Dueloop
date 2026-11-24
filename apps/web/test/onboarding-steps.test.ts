// Onboarding is one form shown as two steps. A refusal must point at the step that holds the field, so a person on
// step 1 (Business) is never shown a currency error they cannot act on (bug seen live, 2026-11-24).
import { describe, expect, it } from 'vitest';
import { checkOnboarding, ONBOARDING_STEP_FIELDS, stepOfField } from '../lib/onboarding-steps.ts';
import { onboardingSchema } from '../forms/schemas.ts';

const valid = { name: 'KJA Traders', timezone: 'Asia/Karachi', currency: 'PKR', quietStart: '20', quietEnd: '9' };

describe('onboarding steps', () => {
  it('every form field belongs to exactly one step', () => {
    const fields = ONBOARDING_STEP_FIELDS.flat();
    expect(new Set(fields).size).toBe(fields.length);
    expect([...fields].sort()).toEqual(Object.keys(onboardingSchema.shape).sort());
  });

  it('maps fields to their step', () => {
    expect(stepOfField('name')).toBe(0);
    expect(stepOfField('currency')).toBe(1);
    expect(stepOfField('quietEnd')).toBe(1);
    expect(stepOfField('nope')).toBeNull();
  });

  it('a missing currency (form sent from step 1 with Enter) names the field and its step', () => {
    const r = checkOnboarding({ ...valid, currency: '' });
    expect(r).toEqual({ ok: false, field: 'currency', step: 1, error: 'Choose your main currency from the list.' });
  });

  it('a missing name is reported before anything on step 2', () => {
    const r = checkOnboarding({ ...valid, name: ' ', currency: '' });
    expect(r).toMatchObject({ ok: false, field: 'name', step: 0 });
  });

  it('accepts a valid form and upper-cases the currency for the database check', () => {
    const r = checkOnboarding({ ...valid, currency: 'pkr' });
    expect(r).toEqual({ ok: true, value: { name: 'KJA Traders', timezone: 'Asia/Karachi', currency: 'PKR', quietStart: 20, quietEnd: 9 } });
  });
});
