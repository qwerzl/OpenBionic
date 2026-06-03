import { toTypedSchema } from '@vee-validate/zod'
import { z } from 'zod'

export const DEFAULT_CONFIG: Config = {
  fixation: [3],
  opacityDefault: [100],
  opacityHighlighted: [100],
}

export const configSchema = toTypedSchema(z.object({
  fixation: z.array(z.number()).length(1).default(DEFAULT_CONFIG.fixation),
  opacityDefault: z.array(z.number()).length(1).default(DEFAULT_CONFIG.opacityDefault),
  opacityHighlighted: z.array(z.number()).length(1).default(DEFAULT_CONFIG.opacityHighlighted),
}))
