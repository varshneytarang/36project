export const site = {
  name: '36 Project',
  url: 'https://www.36project.in',
  title: '36 Project | AI & Automation for Growing Businesses Across India',
  description:
    '36 Project builds AI automations, custom AI, websites, mobile apps, CRMs, ERPs and chatbots for growing businesses across India.',
  config: {
    phone: '+91 9329005277',
    email: 'Kishor@36project.in',
    gaMeasurementId: import.meta.env.VITE_GA_MEASUREMENT_ID || 'G-CEBS45179H',
    consentScope: 'regulated' as 'regulated' | 'everyone',
    forms: {
      enabled: true,
      turnstileSiteKey: (import.meta.env.VITE_TURNSTILE_SITE_KEY || '') as string,
    },
    bookingUrl: '/book',
    calendlyUrl: 'https://calendly.com/36project-in/30min',
    whatsappNumber: '919211808368',
    locations: [
      {
        name: 'Main office',
        address:
          'Plot No. 7, near Purkhoti Muktangan, Sector 24, Atal Nagar-Nava Raipur, Uparwara, Chhattisgarh 493661',
        streetAddress:
          'Plot No. 7, near Purkhoti Muktangan, Sector 24, Atal Nagar-Nava Raipur',
        addressLocality: 'Uparwara',
        addressRegion: 'Chhattisgarh',
        postalCode: '493661',
      },
      {
        name: 'Additional place of business',
        address:
          '1st Floor above Ayushman Medicals, Beside Jio Mart, Bazar Chowk, Utai, Chhattisgarh 491107',
        streetAddress:
          '1st Floor above Ayushman Medicals, Beside Jio Mart, Bazar Chowk',
        addressLocality: 'Utai',
        addressRegion: 'Chhattisgarh',
        postalCode: '491107',
      },
    ],
    demoFormEndpoint: '',
    showTestimonial: false,
    testimonial: {
      quote: '',
      attribution: '',
    },
    showLetterOpener: true,
  },
  announcement: {
    message: 'AI-FIRST TECH & AUTOMATION STUDIO · INCUBATED AT IIIT NAYA RAIPUR',
    link: 'Book a demo',
  },
  navigation: [
    { label: 'AI Solutions', href: '/#solutions' },
    { label: 'Services', href: '/#how-we-work' },
    { label: 'About Us', href: '/#about' },
    { label: 'Our Work', href: '/#why-us' },
  ],
  ui: {
    whoWeHelp: 'Who We Help',
    whatsappUs: 'WhatsApp Us',
    whatsappShort: 'WhatsApp',
    openMenu: 'Open menu',
    closeMenu: 'Close menu',
    homeLinkLabel: '36 Project home',
    skipToContent: 'Skip to content',
    mainNavigation: 'Main navigation',
    mobileNavigation: 'Mobile navigation',
    atAGlance: 'At a glance',
    scrollToExplore: 'Scroll to explore',
    bestFor: 'Best for:',
    locationLabel: '36 PROJECT · INDIA',
    locationIntro: 'Building with businesses in',
    bookingConfigNote:
      'Add your direct booking and WhatsApp destinations in the site configuration.',
    backToTop: 'Back to top',
    typewriterNote: 'tap, tap',
    keysSoundOn: 'Key sounds: on',
    keysSoundOff: 'Key sounds: off',
    keyboardToggle: 'Toggle typewriter key sounds',
  },
  demoDialog: {
    title: 'Tell us about your business.',
    description:
      'Share a little about your business and the operational bottleneck you want to explore.',
    closeButton: 'Close demo request',
    fields: {
      name: 'Your name',
      whatsapp: 'WhatsApp number',
      businessType: 'Business type',
      challenge: 'What is your biggest business headache?',
    },
    continueToWhatsApp: 'Continue to WhatsApp',
    continueToBooking: 'Continue to booking',
    submitting: 'Sending your request…',
    submitted: 'Thanks. Your demo request has been sent.',
    submitError: 'Your request could not be sent. Please try WhatsApp instead.',
    whatsappFallback: 'Continue on WhatsApp',
  },
  whoWeHelp: [
    'E-commerce and D2C startups',
    'Factories and manufacturers',
    'Real estate',
    'Schools and institutions',
    'Hospitals and clinics',
    'Gyms',
  ],
  marquee: [
    'MNC Experience + IIIT NR Talent',
    'Demo-Driven Clarity',
    'Engineered for Speed',
    'Days, Not Months',
    'Outcomes Over Jargon',
  ],
  hero: {
    eyebrow: 'INCUBATED AT IIIT NAYA RAIPUR',
    titleBefore: 'AI-First Tech &',
    highlightedWord: 'Automation',
    titleAfter: 'for Growing Businesses',
    description:
      'We build AI automations, custom AI, websites, mobile apps, CRMs, ERPs and chatbots for growing businesses across India.',
    handwrittenNote: 'Working Prototypes in Days, Not Months',
    primaryCta: 'Book a Free Demo',
    secondaryCta: 'WhatsApp Us',
  },
  trust: [
    { title: 'Incubated at', detail: 'IIIT Naya Raipur' },
    { title: 'Built for', detail: 'Growing businesses' },
    { title: 'Working with', detail: 'Founders & Businesses' },
    { title: 'Serving', detail: 'Businesses across India' },
  ],
  solutions: {
    eyebrow: 'WHAT WE BUILD',
    title: 'Real Operational Bottlenecks,',
    titleEnd: 'practical tools to solve them.',
    description:
      'Useful technology for the work your business does every day. Built around your needs, not a one-size-fits-all playbook.',
    cards: [
      {
        number: '01',
        title: 'AI automations',
        description:
          'Automate repetitive tasks and business processes with practical AI-powered workflows.',
        bestFor: 'Repetitive workflows',
      },
      {
        number: '02',
        title: 'Custom AI for your business',
        description:
          'AI tools tailored to your business goals, processes and day-to-day operations.',
        bestFor: 'Business-specific needs',
      },
      {
        number: '03',
        title: 'Websites',
        description:
          'Clear, responsive websites that give your business a useful home on the web.',
        bestFor: 'Your online presence',
      },
      {
        number: '04',
        title: 'Android and iOS applications',
        description:
          'Mobile apps for customers and teams, designed around the way your business works.',
        bestFor: 'Mobile experiences',
      },
      {
        number: '05',
        title: 'Custom CRMs and ERPs',
        description:
          'Customer and business management systems shaped around your workflows.',
        bestFor: 'Customer and operations management',
      },
      {
        number: '06',
        title: 'WhatsApp and web chatbots',
        description:
          'Chatbots that answer questions and support customer conversations on WhatsApp and your website.',
        bestFor: 'Customer conversations',
      },
    ],
  },
  approach: {
    eyebrow: 'OUR APPROACH',
    title: 'Your Business. Modernized. Together.',
    paragraphs: [
      'Good technology starts with understanding how your business works today.',
      'We work with you to identify what gets in the way, then build tools around the way your team actually operates.',
    ],
    noteTitle: 'What Modern Operations Look Like With 36 Project',
    checklist: [
      'Technology shaped around your business',
      'Tools made for the work your team does',
      'A clear path from idea to working prototype',
      '100% Ownership',
    ],
    closing: 'That’s Where We Come In.',
  },
  whyUs: {
    eyebrow: 'WHY 36 PROJECT',
    title: 'Useful technology. Built together.',
    subtitle:
      'An AI-first tech and automation studio building for growing businesses across India.',
    pillars: [
      {
        number: 'I',
        title: 'Built around your business',
        description: 'Start with your real processes and operational bottlenecks.',
      },
      {
        number: 'II',
        title: 'Working prototypes',
        description: 'Working Prototypes in Days, Not Months.',
      },
      {
        number: 'III',
        title: '100% Ownership',
        description: 'Work closely with the people building your technology.',
      },
    ],
    cards: [
      'Real Operational Bottlenecks',
      'AI-first thinking',
      'A close working relationship',
      'Built for growing businesses',
    ],
  },
  process: {
    eyebrow: 'HOW WE WORK',
    title: 'A clear path from idea to working software.',
    steps: [
      {
        number: '01',
        title: 'Understand the work',
        timing: 'Day 1–2',
        description:
          'We learn about your business, your processes and the problem you want to solve.',
      },
      {
        number: '02',
        title: 'Shape the prototype',
        timing: 'Week 1',
        description:
          'We turn the idea into a working prototype you can see and respond to.',
      },
      {
        number: '03',
        title: 'Build what fits',
        timing: 'Weeks 2–4',
        description:
          'We build and refine the tool around your requirements and feedback.',
      },
      {
        number: '04',
        title: 'Keep improving',
        timing: 'Ongoing',
        description:
          'We stay close as your needs evolve and your operations grow.',
      },
    ],
  },
  about: {
    eyebrow: 'INCUBATED AT IIIT NAYA RAIPUR',
    title: 'Local roots. A wider reach.',
    description:
      '36 Project is an AI-first tech and automation studio incubated at IIIT Naya Raipur. We build practical technology for growing businesses across India.',
    industries: [
      'E-commerce and D2C startups',
      'Factories and manufacturers',
      'Real estate',
      'Schools and institutions',
      'Hospitals and clinics',
      'Gyms',
    ],
  },
  finalCta: {
    eyebrow: 'A NOTE TO THE BUILDER',
    greeting: 'Dear founder,',
    title: 'Let’s make your next step a little clearer.',
    description:
      'Tell us what is getting in the way. We’ll explore whether the right tool, assistant or automation can help.',
    listTitle: 'What You Get',
    items: [
      'A conversation about your business',
      'A closer look at your operational bottlenecks',
      'Ideas for a practical first step',
      'A free demo',
    ],
    primaryCta: 'Schedule a Free Demo',
    secondaryCta: 'Chat on WhatsApp',
    signoff: '36 Project',
  },
  social: [
    { id: 'whatsapp',   label: 'WhatsApp',  href: 'https://wa.me/message/SUMAEHTWDCQZL1' },
    { id: 'facebook',   label: 'Facebook',  href: 'https://www.facebook.com/profile.php?id=61597328473407' },
    { id: 'instagram',  label: 'Instagram', href: 'https://www.instagram.com/36project_in/' },
    { id: 'threads',    label: 'Threads',   href: 'https://www.threads.com/@36project_in' },
    { id: 'reddit',     label: 'Reddit',    href: 'https://www.reddit.com/user/36project/' },
    { id: 'linkedin',   label: 'LinkedIn',  href: 'https://www.linkedin.com/company/143091067/' },
    { id: 'x',          label: 'X',         href: 'https://x.com/36project_in' },
  ],
  footer: {
    description:
      'AI-first technology and automation built for growing businesses.',
    headings: {
      explore: 'Explore',
      build: 'What we build',
      reach: 'Contact us',
    },
    exploreLinks: [
      { label: 'AI Solutions', href: '/#solutions' },
      { label: 'How We Work', href: '/#how-we-work' },
      { label: 'About Us', href: '/#about' },
    ],
    contactLabel: 'Get in touch',
    copyright: '© 36 Project. All rights reserved.',
  },
  whatsappMessage: 'Hi 36 Project, I’d like a free demo for my business.',
} as const

export function getWhatsAppUrl(message: string = site.whatsappMessage) {
  const number = site.config.whatsappNumber.replace(/\D/g, '')
  const encodedMessage = encodeURIComponent(message)
  return number
    ? `https://wa.me/${number}?text=${encodedMessage}`
    : `https://wa.me/?text=${encodedMessage}`
}

export function getBookingUrl() {
  return site.config.bookingUrl || getWhatsAppUrl()
}
