import { useEffect, useRef, useState, type FormEvent } from 'react'
import { leadSchema } from '../lib/leadSchema'

export function DemoForm() {
  const mountedAt = useRef(0)
  const mountedInput = useRef<HTMLInputElement>(null)
  const [errors, setErrors] = useState<Record<string, string>>({})

  useEffect(() => {
    mountedAt.current = Date.now()
    if (mountedInput.current) mountedInput.current.value = String(mountedAt.current)
    const siteKey = import.meta.env.VITE_TURNSTILE_SITE_KEY
    if (!siteKey) return
    if (!document.querySelector('script[data-turnstile]')) {
      const script = document.createElement('script')
      script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js'
      script.async = true
      script.dataset.turnstile = 'true'
      document.head.appendChild(script)
    }
  }, [])

  function submit(event: FormEvent<HTMLFormElement>) {
    const form = event.currentTarget
    const data = Object.fromEntries(new FormData(form).entries())
    const result = leadSchema.safeParse(data)

    if (!result.success) {
      event.preventDefault()
      const nextErrors: Record<string, string> = {}
      result.error.issues.forEach((issue) => {
        const key = String(issue.path[0] ?? '')
        if (key) nextErrors[key] = issue.message
      })
      setErrors(nextErrors)
      return
    }

    if (Date.now() - mountedAt.current < 3000) {
      event.preventDefault()
      setErrors({ form: 'Please wait a moment before sending your request.' })
    }
  }

  return (
    <form className="demo-form" method="post" action="/api/lead" onSubmit={submit}>
      <input
        className="honeypot"
        name="website"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
      />
      <input ref={mountedInput} type="hidden" name="_mountedAt" defaultValue="0" />
      <label>
        <span>Name</span>
        <input name="name" type="text" autoComplete="name" required />
        {errors.name && <small role="alert">{errors.name}</small>}
      </label>
      <label>
        <span>WhatsApp number</span>
        <input name="whatsapp" type="tel" autoComplete="tel" required />
        {errors.whatsapp && <small role="alert">{errors.whatsapp}</small>}
      </label>
      <label>
        <span>Business type</span>
        <select name="businessType" required defaultValue="">
          <option value="" disabled>Choose a business type</option>
          {[
            'E-commerce and D2C startups',
            'Factories and manufacturers',
            'Real estate',
            'Schools and institutions',
            'Hospitals and clinics',
            'Gyms',
            'Other',
          ].map((value) => <option value={value} key={value}>{value}</option>)}
        </select>
        {errors.businessType && <small role="alert">{errors.businessType}</small>}
      </label>
      <label>
        <span>What is getting in the way? <em>(optional)</em></span>
        <textarea name="challenge" rows={3} />
      </label>
      {errors.form && <p className="form-status form-status--error" role="alert">{errors.form}</p>}
      {import.meta.env.VITE_TURNSTILE_SITE_KEY && (
        <div
          className="cf-turnstile"
          data-sitekey={import.meta.env.VITE_TURNSTILE_SITE_KEY}
        />
      )}
      <button className="key-button demo-form-submit" type="submit">
        Send my request
        <svg aria-hidden="true" focusable="false" className="arrow-icon" viewBox="0 0 20 20"><path d="M3 10h13M10 4l6 6-6 6" /></svg>
      </button>
      <p className="demo-form-note">
        We use these details only to reply to you. <a href="/privacy">Privacy Policy</a>
      </p>
    </form>
  )
}
