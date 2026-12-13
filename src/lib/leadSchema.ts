import { z } from 'zod'

export const leadSchema = z.object({
  name: z.string().trim().min(2).max(80).refine(
    (value) => !/(https?:\/\/|www\.)/i.test(value),
    'Please enter your name.',
  ),
  whatsapp: z.string().trim().min(10).max(20).refine(
    (value) => {
      const normalized = value.replace(/[\s()-]/g, '')
      return /^\+?[0-9]{10,15}$/.test(normalized)
    },
    'Enter a valid phone number.',
  ),
  businessType: z.enum([
    'E-commerce and D2C startups',
    'Factories and manufacturers',
    'Real estate',
    'Schools and institutions',
    'Hospitals and clinics',
    'Gyms',
    'Other',
  ]),
  challenge: z.string().trim().max(1000).optional().default(''),
  website: z.string().max(0).optional(),
})

export type Lead = z.infer<typeof leadSchema>
