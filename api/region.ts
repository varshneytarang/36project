export const config = { runtime: 'edge' }

export default function handler(request: Request) {
  const headers = request.headers
  const country =
    headers.get('x-vercel-ip-country') ||
    headers.get('cf-ipcountry') ||
    headers.get('x-country') ||
    ''
  return new Response(JSON.stringify({ country: country.toUpperCase() }), {
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
  })
}
