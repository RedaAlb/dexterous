declare const process: { env: Record<string, string | undefined> };

interface ContactPayload {
  firstName?: string;
  lastName?: string;
  email?: string;
  phone?: string;
  role?: string;
  message?: string;
  companyWebsite?: string; // honeypot
}

function sanitize(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLen);
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Vercel Node.js Function for /api/contact.
 * Delivers inquiries via Resend (RESEND_API_KEY) or an optional Formspree endpoint (FORMSPREE_ENDPOINT).
 */
export async function POST(request: Request): Promise<Response> {
  let body: ContactPayload;
  try {
    body = (await request.json()) as ContactPayload;
  } catch {
    return Response.json({ error: 'Invalid request body.' }, { status: 400 });
  }

  // Honeypot spam trap: bots fill hidden fields; return 200 silently without sending.
  if (sanitize(body.companyWebsite, 120).length > 0) {
    return Response.json({ ok: true });
  }

  const firstName = sanitize(body.firstName, 80);
  const lastName = sanitize(body.lastName, 80);
  const email = sanitize(body.email, 160);
  const phone = sanitize(body.phone, 50);
  const role = sanitize(body.role, 80) || 'General Question';
  const message = sanitize(body.message, 4000);

  if (!firstName || !lastName || !email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || message.length < 3) {
    return Response.json(
      { error: 'Please complete your name, a valid email address, and your message.' },
      { status: 400 }
    );
  }

  const resendKey = process.env.RESEND_API_KEY;
  const formspreeEndpoint = process.env.FORMSPREE_ENDPOINT;
  const toEmail = process.env.CONTACT_TO_EMAIL || 'info@dex-endo.com';
  const fromEmail =
    process.env.CONTACT_FROM_EMAIL || 'Dexterous Endoscopes <onboarding@resend.dev>';

  if (resendKey) {
    const htmlBody = `
      <div style="font-family:Inter,system-ui,sans-serif;color:#0f1a2e;line-height:1.6;">
        <h2 style="margin:0 0 12px;">New website inquiry — ${escapeHtml(role)}</h2>
        <p style="margin:0 0 6px;"><strong>Name:</strong> ${escapeHtml(firstName)} ${escapeHtml(lastName)}</p>
        <p style="margin:0 0 6px;"><strong>Email:</strong> ${escapeHtml(email)}</p>
        ${phone ? `<p style="margin:0 0 6px;"><strong>Phone:</strong> ${escapeHtml(phone)}</p>` : ''}
        <p style="margin:0 0 14px;"><strong>Category:</strong> ${escapeHtml(role)}</p>
        <div style="padding:14px 16px;background:#f7f6f2;border-left:3px solid #0f1a2e;white-space:pre-wrap;">${escapeHtml(message)}</div>
      </div>
    `;

    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${resendKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: fromEmail,
        to: [toEmail],
        reply_to: email,
        subject: `[Dexterous Website] ${role} — ${firstName} ${lastName}`,
        html: htmlBody,
        text: `Name: ${firstName} ${lastName}\nEmail: ${email}\nPhone: ${phone || '-'}\nCategory: ${role}\n\n${message}`,
      }),
    });

    if (!res.ok) {
      return Response.json(
        { error: 'Unable to send your message right now. Please email info@dex-endo.com directly.' },
        { status: 502 }
      );
    }

    return Response.json({ ok: true });
  }

  if (formspreeEndpoint) {
    const res = await fetch(formspreeEndpoint, {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        name: `${firstName} ${lastName}`,
        email,
        phone,
        category: role,
        message,
      }),
    });

    if (!res.ok) {
      return Response.json(
        { error: 'Unable to send your message right now. Please email info@dex-endo.com directly.' },
        { status: 502 }
      );
    }

    return Response.json({ ok: true });
  }

  return Response.json(
    {
      error:
        'Form delivery is not yet configured on this preview environment. Please email info@dex-endo.com directly.',
    },
    { status: 503 }
  );
}
