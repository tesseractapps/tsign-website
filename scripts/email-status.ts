/**
 * Whether an email is registered as a sender with the email relay, and confirmed. Read-only.
 * Uses `EMAIL_RELAY_URL` and `EMAIL_RELAY_API_KEY` from .env (or the shell).
 *
 *   npm run email:status -- <email>
 *
 * Exits 0 when the sender can send, 1 otherwise.
 */
import 'dotenv/config'

import { checkStatus, emailRelayConfigured, EmailRelayError } from '../src/lib/email-relay'

const email = process.argv[2]?.trim()
if (!email) {
  console.error('Usage: npm run email:status -- <email>')
  process.exit(1)
}
if (!emailRelayConfigured()) {
  console.error('Set EMAIL_RELAY_URL and EMAIL_RELAY_API_KEY in .env first.')
  process.exit(1)
}

try {
  const reply = await checkStatus(email)
  if (reply.isVerified === true) {
    console.log(`${email} is registered and confirmed (${reply.clientName}). It can send email.`)
  } else {
    console.log(
      `${email} is registered (${reply.clientName}) but not confirmed yet. Click the link the relay emailed it, or send a new one with: npm run email:register -- ${email}`,
    )
    process.exitCode = 1
  }
} catch (error) {
  if (error instanceof EmailRelayError && error.status === 404) {
    console.log(
      `${email} isn't registered. Register it with: npm run email:register -- ${email} "<organisation>" "<display name>"`,
    )
  } else {
    console.error(error instanceof Error ? error.message : error)
  }
  process.exitCode = 1
}
