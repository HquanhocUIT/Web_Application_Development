import { z } from 'zod'

// Zod's optional JIT capability probe uses Function(), which strict CSP reports
// even when its exception is caught. Keep runtime validation without eval.
z.config({ jitless: true })
