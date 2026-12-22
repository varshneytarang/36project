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
  aiAutomation: {
    path: '/solutions/ai-automation-india',
    title: 'AI Automation for Indian Businesses | 36 Project',
    description:
      'Custom AI workflow automations and internal assistants built around your operations, with a working prototype in week 1 and 100% ownership.',
  },
  customCrmErp: {
    path: '/solutions/custom-crm-erp-india',
    title: 'Custom CRM & ERP Development India | 36 Project',
    description:
      'Tailored CRM and ERP software for growing Indian businesses, built around your exact approvals and workflows with zero per-seat SaaS lock-in.',
  },
  whatsappChatbotGuide: {
    path: '/guides/whatsapp-ai-chatbot-crm-india',
    title: 'WhatsApp AI Chatbots & CRM Guide | 36 Project',
    description:
      'Learn how WhatsApp AI chatbots integrated with your CRM answer enquiries 24/7, qualify leads naturally, and stop enquiries from slipping away.',
  },
  crmVsSaasGuide: {
    path: '/guides/custom-crm-vs-saas-indian-smbs',
    title: 'Custom CRM vs SaaS for Indian SMEs | 36 Project',
    description:
      'Compare off-the-shelf SaaS CRMs against custom-built software for growing Indian businesses when seat costs rise or workflows outgrow templates.',
  },
  about: {
    path: '/about',
    title: 'About Our AI Studio | 36 Project',
    description:
      '36 Project (36project) is an AI-first tech and automation studio incubated at IIIT Naya Raipur, building practical tools for Indian businesses.',
  },
  book: {
    path: '/book',
    title: 'Book a Free Discovery Call | 36 Project',
    description:
      'Book a free 30-minute discovery call with 36 Project. We explore your operations, find the bottleneck and show what an AI or software prototype could look like.',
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
