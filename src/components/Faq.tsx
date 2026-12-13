import { motion, useReducedMotion } from 'motion/react'
import { useState } from 'react'

const faqs = [
  {
    question: 'What does 36 Project build?',
    answer: 'We build AI automations, custom AI, websites, mobile apps, CRMs, ERPs and chatbots.',
    link: '/#solutions',
    linkLabel: 'Explore our AI solutions',
  },
  {
    question: 'How quickly can we see something working?',
    answer: 'The approach moves toward a working prototype in days, not months.',
    link: '/#how-we-work',
    linkLabel: 'See how we work',
  },
  {
    question: 'Who owns the software?',
    answer: 'The approach includes 100% ownership.',
    link: '/#how-we-work',
    linkLabel: 'Learn about the process',
  },
  {
    question: 'Do you work only in Raipur?',
    answer: '36 Project is locally rooted and works with growing businesses across India.',
    link: '/#about',
    linkLabel: 'About 36 Project',
  },
  {
    question: 'Which businesses do you work with?',
    answer: 'We work with e-commerce and D2C startups, factories and manufacturers, real estate, schools and institutions, hospitals and clinics, and gyms.',
    link: '/#who-we-help',
    linkLabel: 'See who we help',
  },
  {
    question: 'How do we start?',
    answer: 'Start with a free demo conversation, by WhatsApp or by sending a demo request.',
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
                  <span>{faq.question}</span>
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
