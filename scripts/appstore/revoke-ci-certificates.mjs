// Revokes the development certificates earlier TestFlight builds left behind.
//
//   node scripts/appstore/revoke-ci-certificates.mjs            # revoke them
//   node scripts/appstore/revoke-ci-certificates.mjs --dry-run  # list them
//
// `xcodebuild -allowProvisioningUpdates` signs an archive with a development
// certificate, and a CI runner starts with none: each build has Apple make one
// ("Created via API"), whose private key leaves with the runner. Apple caps
// their number, and past it every build fails. So the TestFlight workflow
// clears them before it archives. A certificate made by Xcode on a Mac bears
// its owner's name and is left alone, and so are the distribution ones.
//
// The certificates are the account's, not the app's: this also clears those
// of the other apps built the same way, and would pull one from under a build
// of theirs that is signing at that very moment.
//
// Needs APPSTORE_KEY_ID, APPSTORE_ISSUER_ID and APPSTORE_PRIVATE_KEY.
import { sign } from 'node:crypto'

const { APPSTORE_KEY_ID, APPSTORE_ISSUER_ID, APPSTORE_PRIVATE_KEY } = process.env
const API = 'https://api.appstoreconnect.apple.com/v1/certificates'

function token() {
  const now = Math.floor(Date.now() / 1000)
  const encode = (value) => Buffer.from(JSON.stringify(value)).toString('base64url')
  const head = encode({ alg: 'ES256', kid: APPSTORE_KEY_ID, typ: 'JWT' })
  const claims = encode({ iss: APPSTORE_ISSUER_ID, iat: now, exp: now + 600, aud: 'appstoreconnect-v1' })
  const signature = sign('sha256', Buffer.from(`${head}.${claims}`), { key: APPSTORE_PRIVATE_KEY, dsaEncoding: 'ieee-p1363' })
  return `${head}.${claims}.${signature.toString('base64url')}`
}

const headers = { Authorization: `Bearer ${token()}` }

async function call(url, options = {}) {
  const response = await fetch(url, { ...options, headers })
  if (!response.ok) throw new Error(`${options.method ?? 'GET'} ${url}: ${response.status} ${await response.text()}`)
  return response
}

const { data } = await (await call(`${API}?limit=200&fields[certificates]=displayName,certificateType`)).json()
const left = data.filter(({ attributes }) => attributes.certificateType === 'DEVELOPMENT' && attributes.displayName === 'Created via API')

const dryRun = process.argv.includes('--dry-run')
console.log(`${left.length} development certificate(s) left by earlier builds`)
for (const { id } of left) {
  if (!dryRun) await call(`${API}/${id}`, { method: 'DELETE' })
  console.log(`  ${dryRun ? 'would revoke' : 'revoked'} ${id}`)
}
