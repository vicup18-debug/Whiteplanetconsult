// Receives the consultation form and emails it to the business inbox.
// Every other request is served from the static site files.

const FIELDS = [
  ['name', 'Name', 120],
  ['email', 'Email', 254],
  ['phone', 'Phone / WhatsApp', 40],
  ['service', 'Service', 100],
  ['destination', 'Destination', 100],
  ['date', 'Preferred consultation date', 20],
  ['message', 'Plans', 5000],
];
const EMAIL_PATTERN = /^[^\s@<>,;"]+@[^\s@<>,;"]+\.[^\s@<>,;"]+$/;

export default {
  async fetch(request, env) {
    if (new URL(request.url).pathname === '/api/enquiry') return handleEnquiry(request, env);
    return env.ASSETS.fetch(request);
  },
};

async function handleEnquiry(request, env) {
  if (request.method !== 'POST') {
    return new Response('Method not allowed', { status: 405, headers: { Allow: 'POST' } });
  }
  const origin = request.headers.get('Origin');
  if (origin && origin !== new URL(request.url).origin) {
    return reply(request, 403, 'This form can only be sent from our website.');
  }

  let form;
  try {
    form = await request.formData();
  } catch {
    return reply(request, 400, 'We could not read your enquiry. Please try again.');
  }

  // Hidden field that people never see. Bots that fill it in get a normal
  // answer, but nothing is sent.
  if (form.get('_honey')) return reply(request, 200);

  const data = {};
  for (const [key, label, max] of FIELDS) {
    const value = form.get(key);
    data[key] = typeof value === 'string' ? value.trim() : '';
    if (data[key].length > max) return reply(request, 400, `Please shorten this field: ${label}.`);
    // Only the message may span several lines.
    if (key !== 'message') data[key] = data[key].replace(/[\u0000-\u001f\u007f]+/g, ' ');
  }
  if (!data.name || !data.service || !EMAIL_PATTERN.test(data.email)) {
    return reply(request, 400, 'Please enter your name, a valid email address and a service.');
  }
  if (form.get('consent') !== 'Yes') {
    return reply(request, 400, 'Please tick the box to agree to share your details with us.');
  }

  const visitor = request.headers.get('CF-Connecting-IP') || 'unknown';
  const { success } = await env.ENQUIRY_LIMIT.limit({ key: visitor });
  if (!success) return reply(request, 429, 'Too many enquiries were sent. Please wait a minute and try again.');

  const text = [
    ...FIELDS.map(([key, label]) => (key === 'message' ? `\n${label}:\n` : `${label}: `) + (data[key] || 'Not given')),
    '',
    'Reply to this email to answer the person directly.',
  ].join('\n');

  try {
    await env.ENQUIRY_EMAIL.send({
      to: env.ENQUIRY_TO,
      from: { email: env.ENQUIRY_FROM, name: 'White Planet Consult website' },
      replyTo: data.email,
      subject: `New White Planet Consult enquiry: ${data.service}`,
      text,
    });
  } catch (error) {
    // Log the cause only, never the visitor's details.
    console.error('Enquiry email failed', error.code || error.name);
    return reply(request, 502, 'Your enquiry could not be sent just now.');
  }
  return reply(request, 200);
}

// The page's script asks for JSON. Without JavaScript the browser posts the form
// itself, so it gets a small page instead.
function reply(request, status, error) {
  const headers = { 'Cache-Control': 'no-store' };
  if ((request.headers.get('Accept') || '').includes('application/json')) {
    return Response.json(error ? { ok: false, error } : { ok: true }, { status, headers });
  }
  const text = error || 'Thank you. Your enquiry has been sent and our team will be in touch.';
  return new Response(
    `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>White Planet Consult</title><body style="font-family:Arial,sans-serif;max-width:560px;margin:15vh auto;padding:0 20px"><p>${text}</p><p><a href="/contact#enquiry">Back to the website</a></p></body></html>`,
    { status, headers: { ...headers, 'Content-Type': 'text/html; charset=utf-8' } },
  );
}
