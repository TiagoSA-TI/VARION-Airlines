import { createHash, timingSafeEqual } from 'node:crypto';

export default {
  async fetch(request) {
    const respond = (body, status) => Response.json(body, {
      status,
      headers: { 'Cache-Control': 'no-store' }
    });

    if (request.method !== 'POST') {
      return new Response(null, { status: 405, headers: { Allow: 'POST' } });
    }

    const passwordHash = process.env.VARION_PRESENTER_PASSWORD_SHA256;
    const embed = process.env.VARION_PRESENTATION_EMBED_URL;
    if (!passwordHash || !/^[a-f0-9]{64}$/.test(passwordHash) || !embed) {
      return respond({ message: 'A apresentação está indisponível no momento.' }, 503);
    }

    const credentials = await request.json().catch(() => null);
    const { username, password } = credentials ?? {};
    if (typeof password !== 'string' || password.length > 128) {
      return respond({ message: 'Usuário ou senha incorretos.' }, 401);
    }
    const submittedHash = createHash('sha256').update(password).digest();
    if (!timingSafeEqual(submittedHash, Buffer.from(passwordHash, 'hex')) || username !== 'apresentador') {
      return respond({ message: 'Usuário ou senha incorretos.' }, 401);
    }

    return respond({ embed }, 200);
  }
};
