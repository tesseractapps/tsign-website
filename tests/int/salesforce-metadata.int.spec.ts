// @vitest-environment node
import type Stripe from 'stripe'
import { describe, expect, it } from 'vitest'

import {
  isStatusChange,
  planAndSubscriptionMetadata,
  withPlanAndSubscription,
} from '@/lib/salesforce-metadata'

const subscription = (overrides: Partial<Stripe.Subscription> = {}) =>
  ({
    id: 'sub_1',
    customer: 'cus_1',
    currency: 'inr',
    status: 'trialing',
    start_date: 1792555000,
    trial_start: 1792555000,
    trial_end: 1793159800,
    cancel_at_period_end: false,
    items: {
      data: [
        {
          quantity: 3,
          current_period_start: 1792555000,
          current_period_end: 1793159800,
          price: {
            id: 'price_1',
            currency: 'aud',
            unit_amount: 14388,
            tax_behavior: 'inclusive',
            recurring: { interval: 'year' },
            currency_options: {
              aud: { unit_amount: 14388, tax_behavior: 'inclusive' },
              inr: { unit_amount: 598800, tax_behavior: 'inclusive' },
              jpy: { unit_amount: 12000, tax_behavior: 'exclusive' },
            },
          },
        },
      ],
    },
    latest_invoice: {
      id: 'in_1',
      number: 'ABC-0001',
      status: 'paid',
      amount_paid: 0,
      hosted_invoice_url: 'https://invoice.stripe.com/i/x',
    },
    ...overrides,
  }) as unknown as Stripe.Subscription

const plan = { name: 'Business', trialDays: 7, perUser: true }

describe('Salesforce plan and subscription metadata', () => {
  it('uses the amount in the checkout currency, in normal units', () => {
    const meta = planAndSubscriptionMetadata(subscription(), plan)
    expect(meta).toMatchObject({
      planName: 'Business',
      planTrialDays: '7',
      planPerUser: 'true',
      billingInterval: 'year',
      stripePriceId: 'price_1',
      currency: 'INR',
      unitPrice: '5988',
      quantity: '3',
      totalPrice: '17964',
      taxBehavior: 'inclusive',
      stripeCustomerId: 'cus_1',
      subscriptionId: 'sub_1',
      subscriptionStatus: 'trialing',
      trialEnd: new Date(1793159800 * 1000).toISOString(),
      cancelAtPeriodEnd: 'false',
      invoiceId: 'in_1',
      invoiceNumber: 'ABC-0001',
      invoiceAmountPaid: '0',
    })
    expect(Object.values(meta).every((value) => typeof value === 'string')).toBe(true)
  })

  it('handles zero-decimal currencies, the base currency and a missing plan', () => {
    expect(planAndSubscriptionMetadata(subscription({ currency: 'jpy' }), plan)).toMatchObject({
      unitPrice: '12000',
      totalPrice: '36000',
      taxBehavior: 'exclusive',
    })
    expect(planAndSubscriptionMetadata(subscription({ currency: 'aud' }), plan)).toMatchObject({
      unitPrice: '143.88',
    })
    const meta = planAndSubscriptionMetadata(
      subscription({ latest_invoice: 'in_2', trial_start: null, trial_end: null }),
      null,
    )
    expect(meta).toMatchObject({ planName: '', invoiceId: 'in_2', invoiceNumber: '', trialEnd: '' })
  })

  it('adds the details after the form details without overwriting them', () => {
    const body = JSON.stringify({
      id: 'evt_1',
      data: { object: { id: 'cs_1', metadata: { email: 'a@example.com', currency: 'kept' } } },
    })
    const event = JSON.parse(
      withPlanAndSubscription(body, { planName: 'Business', currency: 'INR' }),
    )
    expect(event.id).toBe('evt_1')
    expect(event.data.object.metadata).toEqual({
      email: 'a@example.com',
      currency: 'kept',
      planName: 'Business',
    })
  })
})

describe('Salesforce subscription changes', () => {
  it('adds the cancellation details', () => {
    const meta = planAndSubscriptionMetadata(
      subscription({
        status: 'active',
        cancel_at_period_end: true,
        cancel_at: 1793159800,
        canceled_at: 1792900000,
        cancellation_details: {
          reason: 'cancellation_requested',
          feedback: 'too_expensive',
          feedback_option: null,
          comment: null,
        },
      }),
      plan,
    )
    expect(meta).toMatchObject({
      cancelAtPeriodEnd: 'true',
      cancelAt: new Date(1793159800 * 1000).toISOString(),
      canceledAt: new Date(1792900000 * 1000).toISOString(),
      endedAt: '',
      cancellationReason: 'cancellation_requested',
      cancellationFeedback: 'too_expensive',
      cancellationComment: '',
    })
  })

  it('sends status, cancellation, trial, plan and renewal changes, not metadata or card changes', () => {
    const updated = (previous: object) => ({
      type: 'customer.subscription.updated',
      data: { previous_attributes: previous },
    })
    expect(isStatusChange(updated({ status: 'trialing' }))).toBe(true)
    expect(isStatusChange(updated({ cancel_at_period_end: false, cancel_at: null }))).toBe(true)
    expect(isStatusChange(updated({ items: {} }))).toBe(true)
    expect(isStatusChange(updated({ metadata: {} }))).toBe(false)
    expect(isStatusChange(updated({ default_payment_method: 'pm_1' }))).toBe(false)
    expect(isStatusChange({ type: 'customer.subscription.deleted', data: {} })).toBe(true)
    expect(isStatusChange({ type: 'customer.subscription.created', data: {} })).toBe(false)
  })
})
