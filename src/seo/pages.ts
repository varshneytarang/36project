export type PageSeo = {
  path: string
  title: string
  description: string
  noindex?: boolean
  ogImage?: string
}

export const pages = {
  home: {
    path: '/',
    title: 'AI & Automation for Growing Businesses in India | 36 Project',
    description:
      '36 Project builds AI automations, custom AI, websites, mobile apps, CRMs, ERPs and chatbots for growing businesses across India.',
  },
  privacy: {
    path: '/privacy',
    title: 'Privacy Policy | 36 Project',
    description:
      'Read how 36 Project handles website analytics, contact requests, consent choices and privacy enquiries.',
  },
  thankYou: {
    path: '/thank-you',
    title: 'Thank you | 36 Project',
    description:
      'Your 36 Project demo request has been received. Continue by WhatsApp or return to the homepage.',
    noindex: true,
  },
  notFound: {
    path: '/404.html',
    title: 'Page not found | 36 Project',
    description:
      'The page you requested could not be found. Explore 36 Project services or return to the homepage.',
    noindex: true,
  },
} satisfies Record<string, PageSeo>
