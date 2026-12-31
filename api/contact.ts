export default async function handler(req: Request): Promise<Response> {
  if (req.method !== 'POST') {
    return new Response(JSON.stringify({ error: 'Method not allowed' }), {
      status: 405,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  try {
    const body = await req.json();
    const { name, phone, email, preferredCountry, message } = body ?? {};

    if (!name || !phone || !message) {
      return new Response(
        JSON.stringify({ error: 'Name, phone, and message are required.' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }

    // Production hook: forward to email/CRM webhook if configured via env vars
    console.log('New Milky Moon enquiry:', {
      name,
      phone,
      email,
      preferredCountry,
      message,
    });

    return new Response(JSON.stringify({ ok: true }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch {
    return new Response(JSON.stringify({ error: 'Invalid request body' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    });
  }
}
