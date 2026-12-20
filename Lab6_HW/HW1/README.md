# HW1: #JusticeForHimassTanVuu

Work in progress. The current authorized scope is project setup and backend implementation. Interactive Stories, upload UI, optimistic rendering, and browser Pusher synchronization remain pending.

See [TASK_DECOMPOSITION.md](TASK_DECOMPOSITION.md) for statuses and actual verification, and [CONTRACTS.md](CONTRACTS.md) for the local API design and missing Part 2 Slide 30 reference. No live service or UI quality result is implied by this setup.

Reusable source is adapted locally from Lab6 Ex0 (`createRoot`), Lab6 Ex1 (injected Express/auth, S3 presigned POST and owned-upload verification), and Lab5 HW3 (Pusher channel authorization). Strict TypeScript, Zod, transactional sequence ordering, and HW1 DTOs replace incompatible legacy behavior. Previous labs are not modified.

Development prerequisites: Node.js 22.12+, npm, and a MongoDB Replica Set/Atlas for transactional writes. Service credentials belong in ignored local environment files or runtime configuration. Setup commands will be documented with the implementing task.
