import { leadSchema } from '../src/lib/leadSchema'

const hits = new Map<string, number[]>()
const maxBodyBytes = 20_000
const rateLimit = 5
const rateWindowMs = 60 * 60 * 1000

function respondError(request: Request, status: number, message: string) {
  if (request.headers.get('accept')?.includes('application/json')) {
    return Response.json({ error: message }, { status })
  }
  return new Response(message, { status })
}

async function readFormWithinLimit(request: Request) {
  if (!request.body) throw new Error('Missing request body')
  const reader = request.body.getReader()
  const chunks: Uint8Array[] = []
  let totalBytes = 0

  while (true) {
    const { done, value } = await reader.read()
    if (done) break
    totalBytes += value.byteLength
    if (totalBytes > maxBodyBytes) {
      await reader.cancel()
      throw new RangeError('Request body too large')
    }
    chunks.push(value)
  }

  const body = new ArrayBuffer(totalBytes)
  const bodyView = new Uint8Array(body)
  let offset = 0
  for (const chunk of chunks) {
    bodyView.set(chunk, offset)
    offset += chunk.byteLength
  }

  const headers = new Headers()
  const contentType = request.headers.get('content-type')
  if (contentType) headers.set('content-type', contentType)
  const bufferedRequest = new Request(request.url, {
    method: 'POST',
    headers,
    body: new Blob([body]),
  })
  return bufferedRequest.formData()
}

function checkRateLimit(ip: string, now: number) {
  const recent = (hits.get(ip) || []).filter((time) => now - time < rateWindowMs)
  if (recent.length >= rateLimit) return false
  recent.push(now)
  hits.set(ip, recent)
  return true
}

export default async function handler(request: Request) {
  if (request.method !== 'POST') {
    return respondError(request, 405, 'Method not allowed')
  }

  const ip =
    request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    request.headers.get('cf-connecting-ip') ||
    'unknown'
  const now = Date.now()
  if (!checkRateLimit(ip, now)) {
    return respondError(request, 429, 'Too many requests. Please try again later.')
  }

  let form: FormData
  try {
    form = await readFormWithinLimit(request)
  } catch (error) {
    if (error instanceof RangeError) {
      return respondError(request, 413, 'Request body too large')
    }
    return respondError(request, 400, 'Invalid form request')
  }

  const raw = Object.fromEntries(form.entries())
  const mountedAtValue = raw._mountedAt
  const turnstileToken = raw['cf-turnstile-response']
  const website = raw.website
  delete raw._mountedAt
  delete raw['cf-turnstile-response']
  delete raw.website

  const result = leadSchema.strict().safeParse({ ...raw, website })
  if (!result.success) {
    return respondError(request, 400, 'Please check the form details and try again.')
  }

  const validationTime = Date.now()
  const mountedAt = typeof mountedAtValue === 'string' ? Number(mountedAtValue) : NaN
  if (
    !Number.isSafeInteger(mountedAt) ||
    mountedAt > validationTime - 3000 ||
    mountedAt < validationTime - 30 * 60 * 1000
  ) {
    return respondError(request, 429, 'Please wait before submitting.')
  }

  const turnstileSecret = process.env.TURNSTILE_SECRET_KEY
  if (turnstileSecret) {
    if (typeof turnstileToken !== 'string' || !turnstileToken) {
      return respondError(request, 400, 'Captcha verification is required.')
    }
    const verification = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({ secret: turnstileSecret, response: turnstileToken }),
    })
    const verificationData = await verification.json() as { success?: boolean }
    if (!verificationData.success) {
      return respondError(request, 400, 'Captcha verification failed.')
    }
  }

  const resendKey = process.env.RESEND_API_KEY
  const leadTo = process.env.LEAD_TO_EMAIL
  const leadFrom = process.env.LEAD_FROM_EMAIL
  if (resendKey && leadTo && leadFrom) {
    const lead = result.data
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${resendKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: leadFrom,
        to: [leadTo],
        subject: 'New 36 Project demo request',
        text: `Name: ${lead.name}\nWhatsApp: ${lead.whatsapp}\nBusiness type: ${lead.businessType}\nChallenge: ${lead.challenge}`,
      }),
    })
    if (!response.ok) return respondError(request, 502, 'Your request could not be delivered.')
  } else {
    const web3FormsKey = process.env.WEB3FORMS_ACCESS_KEY
    const formspreeUrl = process.env.FORMSPREE_ENDPOINT
    if (web3FormsKey) {
      const response = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          access_key: web3FormsKey,
          subject: 'New 36 Project demo request',
          name: result.data.name,
          whatsapp: result.data.whatsapp,
          businessType: result.data.businessType,
          challenge: result.data.challenge,
        }),
      })
      if (!response.ok) return respondError(request, 502, 'Your request could not be delivered.')
    } else if (formspreeUrl) {
      const response = await fetch(formspreeUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(result.data),
      })
      if (!response.ok) return respondError(request, 502, 'Your request could not be delivered.')
    } else {
      return respondError(request, 503, 'Demo request delivery is not configured.')
    }
  }

  if (request.headers.get('accept')?.includes('application/json')) {
    return Response.json({ redirect: '/thank-you?lead=1' })
  }

  return new Response(null, {
    status: 303,
    headers: { Location: '/thank-you?lead=1' },
  })
}
