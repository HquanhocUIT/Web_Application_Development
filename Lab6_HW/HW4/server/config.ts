import { z } from 'zod'
export const cloudinaryConfigSchema = z.object({
  cloudName: z.string().regex(/^[a-zA-Z0-9_-]{1,100}$/),
  apiKey: z.string().regex(/^\d{1,100}$/),
  apiSecret: z.string().min(1).max(256),
})
export type CloudinaryConfig = z.infer<typeof cloudinaryConfigSchema>
export function readCloudinaryConfig(env: NodeJS.ProcessEnv): CloudinaryConfig {
  return cloudinaryConfigSchema.parse({ cloudName: env.CLOUDINARY_CLOUD_NAME, apiKey: env.CLOUDINARY_API_KEY, apiSecret: env.CLOUDINARY_API_SECRET })
}
