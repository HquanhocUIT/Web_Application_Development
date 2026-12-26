# HW4 signed evidence feed: backend increment

Independent strict-TypeScript package adapting HW1 authentication and direct-upload lifecycle, plus Lab5 named Firebase middleware. HW1 S3 signing is incompatible with the exact HW4 Cloudinary contract. EvidencePostCard is planned, not implemented in this increment. See TASK_DECOMPOSITION.md.

Use Node24.12+ and npm11.7+, run npm ci, npm run typecheck, npm run lint, npm test, npm run build. Copy .env.example to ignored .env, configure Cloudinary server credentials and Firebase Admin Application Default Credentials, then npm start. Never commit the service-account file. No browser Firebase configuration or login UI is supplied yet.

## Exact signing contract

Mount path is POST /sign-cloudinary (no implicit /api prefix). Send Authorization: Bearer <Firebase ID token> with an empty JSON object or no body. The route uses verifyFirebaseToken and Cloudinary v2 api_sign_request over only server timestamp (Unix seconds) and folder=evidence-feed. JSON returns exactly signature,timestamp,folder,apiKey,cloudName,ttl:3600. The public key/cloud name are not API secrets. Overrides receive400, missing/invalid/expired/revoked tokens401, auth outages503. Responses are no-store; authenticated signing is limited to20 requests/minute/IP; JSON is bounded to1KiB. Startup validates credentials and logs only a generic configuration error. The server binds127.0.0.1; an operator HTTPS reverse proxy is needed for external use, and deployment is outside this increment.

## Direct browser upload integration

Import uploadEvidence from src/upload/direct.ts in the future bundled frontend. Pass the selected native File, an AbortController signal, the current Firebase user's ID-token callback and an onProgress callback. No API secret or Cloudinary SDK belongs in that frontend.

```ts
const controller = new AbortController()
const mediaUrl = await uploadEvidence(file, {
  getToken: () => firebaseUser.getIdToken(),
  signal: controller.signal,
  onProgress: ({ loaded, total, percent }) => {
    // Update your UI from actual XHR byte events; null percent means unknown total.
    updateProgress({ loaded, total, percent })
  },
})
// controller.abort() cancels. On failure display the error and let the user retry
// uploadEvidence again; each invocation obtains a fresh signing response.
```

The library first checks a nonempty JPEG/PNG/WebP up to10MiB, signs through the same-origin endpoint, validates the response/clock and POSTs native FormData timestamp/folder/signature/api_key/file to the fixed HTTPS Cloudinary image/upload URL. The browser sets multipart boundaries; neither Authorization nor cookies is sent to storage. Completion requires a2xx storage result and a validated HTTPS media URL in the expected cloud path. Progress100 means bytes transferred, not provider acceptance. Cancel/network/timeout/error paths clean up listeners. This increment supplies the upload adapter and HTTP integration, not a rendered upload page or completed PostCard.

## Expiry and security limits

[Cloudinary's authentication contract](https://cloudinary.com/documentation/authentication_signatures) specifies one-hour validity from timestamp. ttl:3600 describes that rule; it does not independently revoke a signature. Local deterministic tests accept t+3599999ms and refuse t+3600000ms, plus future timestamps; retry fetches fresh signing instructions. These are local client checks, not an observation of Cloudinary rejecting an aged signature. The user confirmed no authorized Cloudinary/Firebase configuration is available: live upload, real ID-token verification and provider-enforced expiry remain Blocked in WBS3.2. No remote requests/uploads were made with synthetic credentials.

Signing timestamp+folder does not bind bytes, filename, MIME/size or guarantee one-time use. Browser checks can be bypassed by another client. Configure Cloudinary account-side format/size/moderation restrictions and avoid treating this minimal assignment contract as server-verified evidence ingestion. Default Cloudinary upload assets may be publicly delivered. The future Evidence Verified toggle is only a local UI mark, not a forensic authenticity claim. No persistence/finalization, moderation, overwrite protection or content verification is provided in this increment.

## Actual verification

Node24.12.0/npm11.7.0 explicitly selected through temporary Windows shims; fresh npm ci --ignore-scripts passed. npm run typecheck, npm run lint, npm test and npm run build pass. Final suite:31 tests across3 files,0 failed/pending. verification/tests.json is the actual Vitest output. Express integration invokes the real Cloudinary SDK with synthetic credentials and an injected Firebase verifier. Upload tests use injected EventTarget/XHR events, inspect native FormData and integrate the real local HTTP signing route; they are not a real browser network-progress or Cloudinary acceptance test. npm audit reports0 known vulnerabilities at execution (verification/npm-audit.json). Source fingerprints are in verification/source-hashes.json. These checks do not certify all security/accessibility requirements.

WCAG UI, zero-browser-console checks, EvidencePostCard, stable rendered list keys and mobile/desktop Lighthouse remain planned for the frontend/full-homework tasks. No UI accessibility scores or browser evidence are fabricated. See AI_Failure_Audit.md and TASK_DECOMPOSITION.md for actual failures and remaining scope. HW1/HW2/HW3 and existing workflows are unchanged.
