/**
 * netlify/functions/callback-mbway.js
 * ─────────────────────────────────────────────────────────────────
 * Endpoint de webhook para receber notificações da WayMB.
 * A WayMB exige que o callbackUrl retorne HTTP 200 para confirmar
 * que a notificação foi recebida com sucesso.
 *
 * Documentação WayMB:
 *   "Deve-se retornar sempre status 200 para confirmar que a
 *    notificação chegou ao destino corretamente."
 * ─────────────────────────────────────────────────────────────────
 */

exports.handler = async function (event) {
  // Preflight CORS
  if (event.httpMethod === 'OPTIONS') {
    return {
      statusCode: 200,
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'POST, GET, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type',
      },
      body: '',
    };
  }

  // Log do payload recebido (visível em Netlify → Functions → Logs)
  try {
    const payload = JSON.parse(event.body || '{}');
    console.log('[BURGZ callback-mbway]', JSON.stringify({
      transactionId: payload.transactionId || payload.id,
      status:        payload.status,
      amount:        payload.amount,
      payer:         payload.payer,
      updatedAt:     payload.updatedAt,
    }));
  } catch (e) {
    console.log('[BURGZ callback-mbway] payload inválido:', event.body);
  }

  // Resposta obrigatória: status 200
  return {
    statusCode: 200,
    headers: {
      'Content-Type': 'application/json',
      'Access-Control-Allow-Origin': '*',
    },
    body: JSON.stringify({ received: true }),
  };
};
