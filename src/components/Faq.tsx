import { motion, useReducedMotion } from 'motion/react'
import { useState } from 'react'

export const faqs = [
  {
    question: 'What does 36 Project build?',
    answer:
      '36 Project builds six core types of software for growing businesses in India: AI workflow automations, custom AI tools, responsive websites, Android and iOS mobile apps, custom CRMs and ERPs, and WhatsApp or web chatbots. Every tool is shaped around your existing operations rather than a generic template.',
    link: '/#solutions',
    linkLabel: 'Explore our AI solutions',
  },
  {
    question: 'How quickly can we see something working?',
    answer:
      'You can see a working prototype in days, not months. During days 1 and 2, 36 Project learns your processes and operational bottlenecks. By week 1, we shape an interactive prototype you can test and respond to, then build and refine the full tool across weeks 2 to 4.',
    link: '/#how-we-work',
    linkLabel: 'See how we work',
  },
  {
    question: 'Who owns the software?',
    answer:
      'Your business gets 100% ownership of the custom software 36 Project builds for you. Instead of locking your team into recurring per-seat SaaS subscriptions, we build tools tailored to your workflows and stay close as an engineering partner while your operations grow.',
    link: '/#how-we-work',
    linkLabel: 'Learn about the process',
  },
  {
    question: 'Do you work only in Raipur?',
    answer:
      'No, 36 Project works with growing businesses across India. While our studio is incubated at IIIT Naya Raipur with offices in Atal Nagar-Nava Raipur and Utai in Chhattisgarh, we partner remotely with founders, teams, and operators across the country.',
    link: '/#about',
    linkLabel: 'About 36 Project',
  },
  {
    question: 'Which businesses do you work with?',
    answer:
      '36 Project works with six main sectors across India: e-commerce and D2C startups, factories and manufacturers, real estate teams, schools and educational institutions, hospitals and clinics, and gyms. Any growing business dealing with manual workflows or scattered customer follow-ups can start with a free demo.',
    link: '/#who-we-help',
    linkLabel: 'See who we help',
  },
  {
    question: 'How do we start?',
    answer:
      'You start with a free demo conversation where we look at how your business operates today and identify what is slowing your team down. You can send a demo request through the form on this page or message 36 Project directly on WhatsApp to schedule a session.',
    link: '/#contact',
    linkLabel: 'Send a demo request',
  },
] 

export function Faq() {
  const reduceMotion = useReducedMotion()
  const [openIndex, setOpenIndex] = useState<number | null>(null)

  return (
    <section className="section section-faq" id="faq">
      <div className="section-wrap">
        <div className="section-heading reveal">
          <span className="eyebrow">FAQ</span>
          <h2>Questions, answered.</h2>
        </div>
        <div className="faq-list">
          {faqs.map((faq, index) => {
            const open = openIndex === index
            return (
              <details
                className="faq-item"
                key={faq.question}
                open={open}
                onToggle={(event) => setOpenIndex(event.currentTarget.open ? index : null)}
              >
                <summary>
                  <span className="faq-prefix">Q.</span>
                  <h3 className="faq-question">{faq.question}</h3>
                  <span className="faq-toggle" aria-hidden="true">{open ? '-' : '+'}</span>
                </summary>
                <motion.div
                  className="faq-answer"
                  initial={false}
                  animate={{ opacity: open ? 1 : 0, y: open && !reduceMotion ? 0 : open ? 0 : 6 }}
                  transition={{ duration: reduceMotion ? 0 : 0.18 }}
                >
                  <span className="faq-prefix">A.</span>
                  <p>{faq.answer} <a href={faq.link}>{faq.linkLabel}</a></p>
                </motion.div>
              </details>
            )
          })}
        </div>
      </div>
    </section>
  )
}
