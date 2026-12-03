'use strict';

const { createHash, timingSafeEqual } = require('node:crypto');

module.exports = (request, response) => {
  response.setHeader('Cache-Control', 'no-store');
  if (request.method !== 'POST') {
    response.setHeader('Allow', 'POST');
    return response.status(405).end();
  }

  const passwordHash = process.env.VARION_PRESENTATION_PASSWORD_SHA256;
  const embed = process.env.VARION_PRESENTATION_EMBED_URL;
  if (!passwordHash || !/^[a-f0-9]{64}$/.test(passwordHash) || !embed) {
    return response.status(503).json({ message: 'A apresentação está indisponível no momento.' });
  }

  const { username, password } = request.body ?? {};
  if (typeof password !== 'string' || password.length > 128) {
    return response.status(401).json({ message: 'Usuário ou senha incorretos.' });
  }
  const submittedHash = createHash('sha256').update(password).digest();
  if (!timingSafeEqual(submittedHash, Buffer.from(passwordHash, 'hex')) || username !== 'apresentação') {
    return response.status(401).json({ message: 'Usuário ou senha incorretos.' });
  }

  return response.status(200).json({ embed });
};
