/**
 * Registers an email as a sender with the email relay. The relay then emails that address a
 * confirmation link; it can send once the link is clicked (check with `npm run email:status`).
 * Uses `EMAIL_RELAY_URL` and `EMAIL_RELAY_API_KEY` from .env (or the shell).
 *
 *   npm run email:register -- <email> "<organisation>" "<display name>"
 *
 * Already registered: nothing changes. If it isn't confirmed yet, the confirmation email is sent
 * again (only the email is needed then). The display name is what recipients see as the sender.
 */
import 'dotenv/config'

import {
  addClient,
  checkStatus,
  emailRelayConfigured,
  EmailRelayError,
  resendVerification,
} from '../src/lib/email-relay'

const [email, organisation, displayName] = process.argv.slice(2).map((arg) => arg.trim())
if (!email) {
  console.error('Usage: npm run email:register -- <email> "<organisation>" "<display name>"')
  process.exit(1)
}
if (!emailRelayConfigured()) {
  console.error('Set EMAIL_RELAY_URL and EMAIL_RELAY_API_KEY in .env first.')
  process.exit(1)
}

/** The sender's current registration, or null when the relay doesn't know it. */
async function existing() {
  try {
    return await checkStatus(email!)
  } catch (error) {
    if (error instanceof EmailRelayError && error.status === 404) return null
    throw error
  }
}

try {
  const current = await existing()
  if (current?.isVerified === true) {
    console.log(`${email} is already registered and confirmed (${current.clientName}). Nothing to do.`)
  } else if (current) {
    await resendVerification(email)
    console.log(
      `${email} is registered (${current.clientName}) but not confirmed. Sent the confirmation email again; click its link.`,
    )
  } else {
    if (!organisation || !displayName) {
      console.error(
        `${email} isn't registered yet. Give the organisation and display name too:\n  npm run email:register -- ${email} "<organisation>" "<display name>"`,
      )
      process.exit(1)
    }
    const reply = await addClient(organisation, email, displayName)
    console.log(
      `Registered ${email} (${organisation}, shown as "${displayName}"). The relay has emailed it a confirmation link; click it, then check with: npm run email:status -- ${email}`,
    )
    if (reply.message) console.log(`Relay: ${reply.message}`)
  }
} catch (error) {
  console.error(error instanceof Error ? error.message : error)
  process.exitCode = 1
}
