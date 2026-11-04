import 'server-only'

import type { Payload } from 'payload'

import { checkActiveUser, checkEmailExists, salesforceConfigured, type AccountStatus } from './salesforce'

/**
 * Whether the email already has a T sign account, so sign-up should send the visitor to sign in.
 * If Salesforce isn't configured or can't answer, sign-up carries on (logged), rather than turning
 * every new customer away while it's down.
 */
export async function emailHasAccount(payload: Payload, email: string): Promise<boolean> {
  if (!salesforceConfigured()) return false
  try {
    return await checkEmailExists(email)
  } catch (error) {
    payload.logger.error(
      { err: error },
      'Salesforce duplicate email check failed; allowing sign-up',
    )
    return false
  }
}

/**
 * The email's T sign account for /billing: its status and the person's name. `unknown` when
 * Salesforce can't answer (logged), null when Salesforce isn't set up at all (the page then leaves
 * the section out).
 */
export async function accountStatus(
  payload: Payload,
  email: string,
): Promise<{ status: AccountStatus | 'unknown'; name: string | null } | null> {
  if (!salesforceConfigured()) return null
  try {
    return await checkActiveUser(email)
  } catch (error) {
    payload.logger.error({ err: error }, 'Salesforce active user check failed')
    return { status: 'unknown', name: null }
  }
}
