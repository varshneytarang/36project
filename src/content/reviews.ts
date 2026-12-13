export type Review = {
  quote: string
  name: string
  role: string
  business: string
  date: string
  permissionToPublish: true
  sourceUrl?: string
}

export const reviews: Review[] = []
