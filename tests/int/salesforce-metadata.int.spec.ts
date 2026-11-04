// @vitest-environment node
import type Stripe from 'stripe'
import { describe, expect, it } from 'vitest'

import {
  isStatusChange,
  isTrialConversionOnly,
  paymentDetails,
  planAndSubscriptionMetadata,
  sameState,
  subscriptionUpdateDetails,
  trackedState,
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

  it('sends status, cancellation, trial, plan and team-size changes, not renewals, metadata or cards', () => {
    const updated = (previous: object) => ({
      type: 'customer.subscription.updated',
      data: { previous_attributes: previous },
    })
    expect(isStatusChange(updated({ status: 'trialing' }))).toBe(true)
    expect(isStatusChange(updated({ cancel_at_period_end: false, cancel_at: null }))).toBe(true)
    expect(isStatusChange(updated({ items: { data: [{ quantity: 2 }] } }))).toBe(true)
    expect(isStatusChange(updated({ items: { data: [{ price: { id: 'price_0' } }] } }))).toBe(true)
    // A renewal only moves the item's billing period: that's event 2, not 3.
    expect(
      isStatusChange(
        updated({ items: { data: [{ current_period_end: 1 }] }, latest_invoice: 'in_0' }),
      ),
    ).toBe(false)
    expect(isStatusChange(updated({ metadata: {} }))).toBe(false)
    expect(isStatusChange(updated({ default_payment_method: 'pm_1' }))).toBe(false)
    expect(isStatusChange({ type: 'customer.subscription.deleted', data: {} })).toBe(true)
    expect(isStatusChange({ type: 'customer.subscription.created', data: {} })).toBe(false)
  })
})

describe('Salesforce events 2 and 3', () => {
  const event = { id: 'evt_9', type: 'customer.subscription.updated', created: 1795000000 }

  it('compares what Salesforce tracks, ignoring the billing period', () => {
    const before = trackedState(subscription())
    const renewed = subscription({
      items: {
        data: [{ ...subscription().items.data[0]!, current_period_end: 1799999999 }],
      } as Stripe.Subscription['items'],
    })
    expect(sameState(before, trackedState(renewed))).toBe(true)
    expect(sameState(before, trackedState(subscription({ cancel_at: 1793159800 })))).toBe(false)
  })

  it('leaves a trial that just became paid to the payment (option b), but not one with other changes', () => {
    const trial = trackedState(subscription())
    const paid = trackedState(subscription({ status: 'active' }))
    const noEvent = { type: event.type, data: {} }
    expect(isTrialConversionOnly(paid, trial, noEvent)).toBe(true)
    const paidAndCancelled = trackedState(subscription({ status: 'active', cancel_at: 1 }))
    expect(isTrialConversionOnly(paidAndCancelled, trial, noEvent)).toBe(false)
    const pastDue = trackedState(subscription({ status: 'past_due' }))
    expect(isTrialConversionOnly(pastDue, trial, noEvent)).toBe(false)
    // No logged state: read from the event.
    const fromEvent = { type: event.type, data: { previous_attributes: { status: 'trialing' } } }
    expect(isTrialConversionOnly(paid, null, fromEvent)).toBe(true)
  })

  it('builds the payment POST with the keys Apex reads, the amount as text and the line period', () => {
    const invoice = {
      id: 'in_2',
      number: 'ABC-0002',
      hosted_invoice_url: 'https://invoice.stripe.com/i/y',
      amount_paid: 598800,
      currency: 'inr',
      billing_reason: 'subscription_cycle',
      lines: {
        data: [
          {
            parent: { type: 'subscription_item_details' },
            period: { start: 1793159800, end: 1824695800 },
          },
        ],
      },
    } as unknown as Stripe.Invoice
    expect(paymentDetails(invoice, subscription({ status: 'active' }), 'ann@example.com')).toEqual({
      email: 'ann@example.com',
      invoiceUrl: 'https://invoice.stripe.com/i/y',
      invoiceId: 'in_2',
      invoiceNumber: 'ABC-0002',
      stripePriceId: 'price_1',
      subscriptionId: 'sub_1',
      invoiceAmountPaid: '5988.00',
      currency: 'INR',
      currentPeriodStart: '2026-10-28T03:56:40.000Z',
      currentPeriodEnd: '2027-10-28T03:56:40.000Z',
    })
    const yen = { ...invoice, amount_paid: 12000, currency: 'jpy' } as Stripe.Invoice
    expect(paymentDetails(yen, subscription(), 'a@b.co').invoiceAmountPaid).toBe('12000')
  })

  it('builds the change PATCH: a scheduled cancel counts as cancel_at_period_end, dates in seconds', () => {
    const scheduled = subscriptionUpdateDetails(
      subscription({ status: 'active', cancel_at: 1824695800, cancel_at_period_end: false }),
      'ann@example.com',
      'active',
      event,
    )
    expect(scheduled).toMatchObject({
      email: 'ann@example.com',
      user_email: 'ann@example.com',
      subscriptionId: 'sub_1',
      customer: 'cus_1',
      status: 'active',
      cancel_at_period_end: true,
      cancel_at: 1824695800,
      canceled_at: null,
      current_period_end: 1793159800,
      renewed_at: null,
      event_id: 'evt_9',
    })
    const ended = subscriptionUpdateDetails(
      subscription({ status: 'canceled', canceled_at: 1795000000, cancel_at: 1795000000 }),
      'ann@example.com',
      'trialing',
      event,
    )
    expect(ended).toMatchObject({
      status: 'canceled',
      cancel_at_period_end: false,
      canceled_at: 1795000000,
    })
    const back = subscriptionUpdateDetails(
      subscription({ status: 'active' }),
      'a@b.co',
      'past_due',
      event,
    )
    expect(back.renewed_at).toBe(1795000000)
  })
})
