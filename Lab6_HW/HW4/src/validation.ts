import { z } from 'zod'
// HW3 strict-CSP reuse: avoid Zod's optional Function capability probe.
z.config({ jitless: true })
