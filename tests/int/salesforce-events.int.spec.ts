// @vitest-environment node
import type { Payload } from 'payload'
import type Stripe from 'stripe'
import { beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('server-only', () => ({}))

const sent: { kind: string; body: unknown }[] = []
let failNext = false
vi.mock('@/lib/salesforce', () => {
  class SalesforceError extends Error {
    reply?: { status: number; body: string }
  }
  const send = (kind: string) => async (body: unknown) => {
    if (failNext) {
      failNext = false
      const error = new SalesforceError('Salesforce Apex call failed (500): down')
      error.reply = { status: 500, body: 'down' }
      throw error
    }
    sent.push({ kind, body })
    return { status: 200, body: '{"status":"success"}' }
  }
  return {
    SalesforceError,
    salesforcePaths: () => ({ signup: '/stripe/v2/', status: '/user/updateCancelSubscription/' }),
    sendToSalesforce: send('signup'),
    sendSubscriptionPayment: send('payment'),
    sendSubscriptionUpdate: send('subscription'),
  }
})

const { sendFirstBuy, sendPayment, sendSubscriptionChange } =
  await import('@/lib/salesforce-events')

type Row = Record<string, unknown> & { id: number; key: string; updatedAt: string }

/** The Salesforce log in memory, with the unique key and the queries the module makes. */
function fakePayload() {
  const rows: Row[] = []
  let clock = 0
  const stamp = () => new Date(Date.UTC(2026, 0, 1) + ++clock * 1000).toISOString()
  const matches = (row: Row, where: Record<string, Record<string, unknown>>) =>
    Object.entries(where).every(([field, test]) =>
      'equals' in test ? row[field] === test.equals : (test.in as unknown[]).includes(row[field]),
    )
  const payload = {
    find: async ({
      where,
      sort,
    }: {
      where: Record<string, Record<string, unknown>>
      sort?: string
    }) => {
      const docs = rows.filter((row) => matches(row, where))
      if (sort === '-updatedAt') docs.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
      return { docs }
    },
    create: async ({ data }: { data: Record<string, unknown> }) => {
      if (rows.some((row) => row.key === data.key)) throw new Error('Value must be unique')
      const row = { ...data, id: rows.length + 1, updatedAt: stamp() } as Row
      rows.push(row)
      return row
    },
    update: async ({ id, data }: { id: number; data: Record<string, unknown> }) => {
      const row = rows.find((r) => r.id === id)!
      Object.assign(row, data, { updatedAt: stamp() })
      return row
    },
  }
  return { payload: payload as unknown as Payload, rows }
}

const subscription = (overrides: Partial<Stripe.Subscription> = {}) =>
  ({
    id: 'sub_1',
    customer: 'cus_1',
    currency: 'aud',
    status: 'trialing',
    start_date: 1792555000,
    trial_start: 1792555000,
    trial_end: 1793159800,
    cancel_at_period_end: false,
    cancel_at: null,
    canceled_at: null,
    ended_at: null,
    pause_collection: null,
    items: {
      data: [
        {
          quantity: 1,
          current_period_start: 1792555000,
          current_period_end: 1793159800,
          price: { id: 'price_1', recurring: { interval: 'month' } },
        },
      ],
    },
    ...overrides,
  }) as unknown as Stripe.Subscription

const invoice = (overrides: Partial<Stripe.Invoice> = {}) =>
  ({
    id: 'in_2',
    number: 'A-2',
    hosted_invoice_url: 'https://invoice.stripe.com/i/2',
    amount_paid: 2400,
    currency: 'aud',
    billing_reason: 'subscription_cycle',
    lines: {
      data: [{ parent: { type: 'subscription_item_details' }, period: { start: 1, end: 2 } }],
    },
    ...overrides,
  }) as unknown as Stripe.Invoice

const change = (id: string, previous: object = {}) => ({
  id,
  type: 'customer.subscription.updated',
  created: 1795000000,
  data: { previous_attributes: previous },
})

beforeEach(() => {
  sent.length = 0
  failNext = false
})

describe('Salesforce events', () => {
  it('sends the first buy once, however often Stripe delivers it', async () => {
    const { payload, rows } = fakePayload()
    expect(
      await sendFirstBuy(
        payload,
        subscription(),
        'a@b.co',
        'evt_1',
        '{"type":"x","data":{"object":{}}}',
      ),
    ).toBe('sent')
    expect(
      await sendFirstBuy(
        payload,
        subscription(),
        'a@b.co',
        'evt_1',
        '{"type":"x","data":{"object":{}}}',
      ),
    ).toBe('already sent')
    expect(sent.map((s) => s.kind)).toEqual(['signup'])
    expect(rows[0]).toMatchObject({ key: 'signup:sub_1', status: 'sent', attempts: 1 })
  })

  it('retries a failed send on the next delivery, and records why it failed', async () => {
    const { payload, rows } = fakePayload()
    failNext = true
    await expect(
      sendPayment(payload, invoice(), subscription(), 'a@b.co', 'evt_2'),
    ).rejects.toThrow('down')
    expect(rows[0]).toMatchObject({ status: 'failed', responseStatus: 500, response: 'down' })
    expect(await sendPayment(payload, invoice(), subscription(), 'a@b.co', 'evt_2')).toBe('sent')
    expect(rows[0]).toMatchObject({ status: 'sent', attempts: 2, error: null })
    expect(await sendPayment(payload, invoice(), subscription(), 'a@b.co', 'evt_2')).toBe(
      'already sent',
    )
    expect(sent).toHaveLength(1)
  })

  it('sends only renewal payments, and waits until the first buy has reached Salesforce', async () => {
    const { payload } = fakePayload()
    const first = invoice({ id: 'in_1', billing_reason: 'subscription_create' })
    expect(await sendPayment(payload, first, subscription(), 'a@b.co', 'evt_3')).toBe(
      'not a renewal',
    )
    const topUp = invoice({ id: 'in_3', billing_reason: 'subscription_update' })
    expect(await sendPayment(payload, topUp, subscription(), 'a@b.co', 'evt_4')).toBe(
      'not a renewal',
    )

    failNext = true
    await expect(
      sendFirstBuy(payload, subscription(), 'a@b.co', 'evt_1', '{"type":"x","data":{"object":{}}}'),
    ).rejects.toThrow()
    await expect(
      sendPayment(payload, invoice(), subscription(), 'a@b.co', 'evt_5'),
    ).rejects.toThrow('hasn’t reached Salesforce yet'.replace('’', "'"))
    expect(sent).toHaveLength(0)
  })

  it('sends a change once, skips repeats and renewals, and compares with what Salesforce last got', async () => {
    const { payload } = fakePayload()
    await sendFirstBuy(
      payload,
      subscription({ status: 'active', trial_end: null }),
      'a@b.co',
      'evt_1',
      '{"type":"x","data":{"object":{}}}',
    )
    const cancelled = subscription({ status: 'active', trial_end: null, cancel_at: 1799999999 })
    expect(
      await sendSubscriptionChange(
        payload,
        cancelled,
        'a@b.co',
        change('evt_6', { cancel_at: null }),
      ),
    ).toBe('sent')
    // The same delivery again, and a later event with nothing new.
    expect(
      await sendSubscriptionChange(
        payload,
        cancelled,
        'a@b.co',
        change('evt_6', { cancel_at: null }),
      ),
    ).toBe('no change')
    expect(
      await sendSubscriptionChange(
        payload,
        cancelled,
        'a@b.co',
        change('evt_7', { latest_invoice: 'in_0' }),
      ),
    ).toBe('no change')
    // Undoing the cancellation is a new state, so it's sent too.
    const resumed = subscription({ status: 'active', trial_end: null })
    expect(
      await sendSubscriptionChange(
        payload,
        resumed,
        'a@b.co',
        change('evt_8', { cancel_at: 1799999999 }),
      ),
    ).toBe('sent')
    expect(
      sent
        .filter((s) => s.kind === 'subscription')
        .map((s) => (s.body as { cancel_at_period_end: boolean }).cancel_at_period_end),
    ).toEqual([true, false])
  })

  it('leaves a trial that became paid to the payment, then compares later changes with the paid state', async () => {
    const { payload, rows } = fakePayload()
    await sendFirstBuy(
      payload,
      subscription(),
      'a@b.co',
      'evt_1',
      '{"type":"x","data":{"object":{}}}',
    )
    const paid = subscription({ status: 'active' })
    expect(
      await sendSubscriptionChange(
        payload,
        paid,
        'a@b.co',
        change('evt_9', { status: 'trialing' }),
      ),
    ).toBe('covered by the payment')
    expect(rows.at(-1)).toMatchObject({ status: 'covered' })
    const pastDue = subscription({ status: 'past_due' })
    expect(
      await sendSubscriptionChange(
        payload,
        pastDue,
        'a@b.co',
        change('evt_10', { status: 'active' }),
      ),
    ).toBe('sent')
    expect(sent.at(-1)!.body).toMatchObject({ status: 'past_due', previous_status: 'active' })
    expect(sent.filter((s) => s.kind === 'subscription')).toHaveLength(1)
  })
})
