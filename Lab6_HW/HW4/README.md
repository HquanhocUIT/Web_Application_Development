# HW4 signed evidence feed: backend increment

Independent strict-TypeScript package adapting HW1 authentication and direct-upload lifecycle, plus Lab5 named Firebase middleware. HW1 S3 signing is incompatible with the exact HW4 Cloudinary contract. EvidencePostCard is planned, not implemented in this increment. See TASK_DECOMPOSITION.md.

Use Node24.12+ and npm11.7+, run npm ci, npm run typecheck, npm run lint, npm test, npm run build. Copy .env.example to ignored .env, configure Cloudinary server credentials and Firebase Admin Application Default Credentials, then npm start. Never commit the service-account file. No browser Firebase configuration or login UI is supplied yet.
