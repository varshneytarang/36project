export type ContentSection = {
  heading: string
  paragraphs: string[]
  bullets?: string[]
  table?: {
    headers: string[]
    rows: string[][]
  }
}

export type ContentPageData = {
  slug: string
  eyebrow: string
  title: string
  bluf: string
  updated: string
  sections: ContentSection[]
  relatedLinks: Array<{ label: string; href: string }>
}

export const contentPages: Record<string, ContentPageData> = {
  '/solutions/ai-automation-india': {
    slug: '/solutions/ai-automation-india',
    eyebrow: 'PILLAR GUIDE · AI AUTOMATION',
    title: 'AI Automation for Growing Businesses in India',
    bluf:
      '36 Project builds custom AI automations, internal assistants, and workflow pipelines for growing businesses across India. Instead of forcing your team into rigid software templates, we study your daily bottlenecks on days 1 and 2, ship a working prototype in week 1, and hand over 100% ownership.',
    updated: '2026-12-23',
    sections: [
      {
        heading: 'Where manual workflows slow Indian SMBs down',
        paragraphs: [
          'Most growing businesses do not lack software. They suffer from disconnected spreadsheets, WhatsApp threads that never reach a tracker, and repetitive data entry between billing, inventory, and sales.',
          'AI workflow automation connects the tools your team already uses and removes the copy-paste work in between. When an enquiry arrives on your website or WhatsApp, the system logs it, answers routine questions, and routes qualified leads to the right person.',
        ],
        bullets: [
          'Lead capture and qualification across WhatsApp, website forms, and email',
          'Automated order updates, invoice reminders, and follow-up sequences',
          'Custom AI assistants trained on your product catalogs, SOPs, and FAQs',
          'Internal reporting dashboards that pull daily numbers without manual exports',
        ],
      },
      {
        heading: 'How 36 Project builds a working prototype in days',
        paragraphs: [
          'Long discovery phases waste time when your team needs relief now. We follow a four-step sprint designed around real operational bottlenecks:',
        ],
        bullets: [
          'Days 1–2 (Understand the work): We map your current workflow and pinpoint the bottleneck.',
          'Week 1 (Shape the prototype): You test an interactive working prototype on real scenarios.',
          'Weeks 2–4 (Build what fits): We refine integrations, edge cases, and team permissions.',
          'Ongoing (Keep improving): We stay close as your volume and processes grow.',
        ],
      },
      {
        heading: 'Which industries benefit first',
        paragraphs: [
          'We work across India with e-commerce and D2C startups, factories and manufacturers, real estate teams, schools and institutions, hospitals and clinics, and gyms.',
          'Every sector has its own friction—from appointment reminders at clinics to dealer follow-ups in manufacturing. Explore our custom CRM and ERP builds or WhatsApp AI chatbot integration guides for deeper breakdowns.',
        ],
      },
    ],
    relatedLinks: [
      { label: 'WhatsApp AI Chatbot & CRM Integration Guide', href: '/guides/whatsapp-ai-chatbot-crm-india' },
      { label: 'Custom CRM & ERP Development in India', href: '/solutions/custom-crm-erp-india' },
      { label: 'About 36 Project (IIIT Naya Raipur)', href: '/about' },
    ],
  },

  '/solutions/custom-crm-erp-india': {
    slug: '/solutions/custom-crm-erp-india',
    eyebrow: 'PILLAR GUIDE · CUSTOM CRM & ERP',
    title: 'Custom CRM and ERP Development for Growing Businesses',
    bluf:
      '36 Project builds custom CRMs and ERPs for growing Indian businesses that have outgrown spreadsheets and rigid per-seat SaaS tools. You get software shaped around your exact sales, inventory, and operations workflows—with 100% ownership and no recurring per-user license fees.',
    updated: '2026-12-23',
    sections: [
      {
        heading: 'Why off-the-shelf CRMs and ERPs break down as you scale',
        paragraphs: [
          'Generic SaaS tools work well for standard teams, until your operations require multi-step approvals, regional dealer tracking, or custom WhatsApp follow-ups.',
          'Teams end up paying for dozens of unused features while still running critical processes in Excel. Worse, per-user pricing penalizes you every time you hire or add field staff.',
        ],
      },
      {
        heading: 'What a custom-built system gives your team',
        paragraphs: [
          'A custom CRM or ERP mirrors the exact way your business operates today, without forcing staff to learn bloated menus.',
        ],
        table: {
          headers: ['Factor', 'Generic SaaS CRM/ERP', 'Custom Build by 36 Project'],
          rows: [
            ['Workflow fit', 'Fixed screens and rigid stages', 'Built around your exact approvals and roles'],
            ['Software ownership', 'Rented subscription', '100% ownership for your business'],
            ['WhatsApp & AI', 'Paid add-ons or limited webhooks', 'Native AI automation and WhatsApp routing'],
            ['Delivery speed', 'Weeks of manual setup', 'Working prototype in Week 1, build in Weeks 2–4'],
          ],
        },
      },
      {
        heading: 'Built for factories, clinics, real estate, and D2C teams',
        paragraphs: [
          'Whether you manage factory job-work and inventory, clinic patient follow-ups, real estate site visits, or D2C customer support, a focused custom system keeps every record in one place.',
        ],
      },
    ],
    relatedLinks: [
      { label: 'Custom CRM vs SaaS for Indian SMEs', href: '/guides/custom-crm-vs-saas-indian-smbs' },
      { label: 'AI Automation for Growing Businesses in India', href: '/solutions/ai-automation-india' },
      { label: 'About 36 Project', href: '/about' },
    ],
  },

  '/guides/whatsapp-ai-chatbot-crm-india': {
    slug: '/guides/whatsapp-ai-chatbot-crm-india',
    eyebrow: 'GUIDE · WHATSAPP & AI CHATBOTS',
    title: 'WhatsApp AI Chatbots and CRM Integration for Indian Businesses',
    bluf:
      'A WhatsApp AI chatbot connected to your CRM answers customer questions 24/7, qualifies leads in natural language, and logs every enquiry automatically. For Indian businesses where buyers message on WhatsApp first, this removes manual reply delays and stops leads from slipping through.',
    updated: '2026-12-23',
    sections: [
      {
        heading: 'Why basic button-only bots frustrate customers',
        paragraphs: [
          'Old rule-based chatbots force visitors through rigid menus like "Press 1 for Sales, Press 2 for Support." When a buyer asks a real question about delivery, clinic slots, or product specs, the bot stalls.',
          'An AI chatbot grounded in your business documents understands plain questions, replies accurately, and collects key details—name, requirement, and location—before handing off to your team.',
        ],
      },
      {
        heading: 'How WhatsApp-to-CRM automation works step by step',
        paragraphs: [
          'Connecting WhatsApp directly to your CRM or operations sheet turns chat into a structured pipeline:',
        ],
        bullets: [
          '1. Instant greeting: The assistant responds within seconds when a prospect messages.',
          '2. Context-aware answers: It shares accurate answers from your approved business details.',
          '3. Lead qualification: It asks 2–3 relevant questions to understand the customer’s need.',
          '4. CRM sync: Contact details and chat summaries land directly in your CRM or dashboard.',
        ],
      },
      {
        heading: 'Where Indian businesses see immediate relief',
        paragraphs: [
          'Clinics use WhatsApp bots for appointment booking and reminders. Real estate teams qualify site-visit enquiries after hours. D2C brands and gyms answer membership, pricing, and order-status questions without tying up staff.',
        ],
      },
    ],
    relatedLinks: [
      { label: 'AI Automation for Growing Businesses in India', href: '/solutions/ai-automation-india' },
      { label: 'Custom CRM & ERP Development in India', href: '/solutions/custom-crm-erp-india' },
    ],
  },

  '/guides/custom-crm-vs-saas-indian-smbs': {
    slug: '/guides/custom-crm-vs-saas-indian-smbs',
    eyebrow: 'GUIDE · BUILD VS BUY',
    title: 'Custom CRM vs SaaS for Growing Indian Businesses',
    bluf:
      'Choose a SaaS CRM if your sales process is standard and your team is small. Choose a custom CRM when per-seat subscription costs climb, staff still rely on Excel workarounds, or you need tight integration with WhatsApp, local billing, and internal operations.',
    updated: '2026-12-23',
    sections: [
      {
        heading: 'Three signs you have outgrown off-the-shelf SaaS',
        paragraphs: [
          'SaaS tools are easy to start with, but growing operations often hit three clear walls:',
        ],
        bullets: [
          'Shadow spreadsheets: Your team pays for a CRM yet still tracks real work in Excel or WhatsApp.',
          'Seat-tax friction: Adding field reps, clinic staff, or factory supervisors triggers steep monthly bill jumps.',
          'Disconnected workflows: Your CRM cannot talk cleanly to your inventory, ERP, or custom booking rules.',
        ],
      },
      {
        heading: 'How to decide between SaaS and custom software',
        paragraphs: [
          'A custom build does not mean waiting six months. With 36 Project, you start by mapping the exact screens your team needs, review a working prototype in Week 1, and launch a focused V1 in Weeks 2 to 4.',
          'Because you own 100% of the software, you never lose control over your customer data or workflow rules as your business expands.',
        ],
      },
    ],
    relatedLinks: [
      { label: 'Custom CRM & ERP Development in India', href: '/solutions/custom-crm-erp-india' },
      { label: 'WhatsApp AI Chatbots & CRM Integration', href: '/guides/whatsapp-ai-chatbot-crm-india' },
    ],
  },

  '/about': {
    slug: '/about',
    eyebrow: 'ABOUT 36 PROJECT · INCUBATED AT IIIT NAYA RAIPUR',
    title: 'About 36 Project',
    bluf:
      '36 Project (legal entity: 36project) is an AI-first technology and automation studio incubated at IIIT Naya Raipur, Chhattisgarh. We build practical AI automations, custom AI tools, websites, mobile apps, CRMs, ERPs, and chatbots for growing businesses across India.',
    updated: '2026-12-23',
    sections: [
      {
        heading: 'Our focus: practical tools over jargon',
        paragraphs: [
          'Good technology starts with understanding how a business actually operates today. Before writing code, we sit with founders and operations teams to find what slows them down.',
          'We move from idea to a working prototype in days, not months, and deliver 100% ownership of the software we build.',
        ],
      },
      {
        heading: 'Where we operate',
        paragraphs: [
          'While we serve growing businesses across India, our studio is rooted in Chhattisgarh with two physical locations:',
        ],
        bullets: [
          'Main office: Plot No. 7, near Purkhoti Muktangan, Sector 24, Atal Nagar-Nava Raipur, Uparwara, Chhattisgarh 493661',
          'Additional place of business: 1st Floor above Ayushman Medicals, Beside Jio Mart, Bazar Chowk, Utai, Chhattisgarh 491107',
          'Email: Kishor@36project.in · Phone: +91 9329005277',
        ],
      },
    ],
    relatedLinks: [
      { label: 'AI Automation for Growing Businesses in India', href: '/solutions/ai-automation-india' },
      { label: 'Custom CRM & ERP Development in India', href: '/solutions/custom-crm-erp-india' },
      { label: 'Privacy Policy', href: '/privacy' },
    ],
  },
}
