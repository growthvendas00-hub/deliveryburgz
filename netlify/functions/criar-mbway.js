/**
 * netlify/functions/criar-mbway.js
 * ─────────────────────────────────────────────────────────────────
 * Proxy serverless para criar uma transação MB WAY via WayMB API.
 * As credenciais ficam APENAS aqui, em variáveis de ambiente Netlify
 * e NUNCA são expostas no browser.
 *
 * Variáveis de ambiente necessárias (Netlify → Site settings → Environment variables):
 *   WAYMB_CLIENT_ID
 *   WAYMB_CLIENT_SECRET
 *   WAYMB_ACCOUNT_EMAIL
 * ─────────────────────────────────────────────────────────────────
 */

const WAYMB_API_BASE = 'https://api.waymb.com';

exports.handler = async function (event) {
  // Preflight CORS
  if (event.httpMethod === 'OPTIONS') {
    return {
      statusCode: 204,
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'POST, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type',
      },
      body: '',
    };
  }

  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, body: JSON.stringify({ error: 'Method Not Allowed' }) };
  }

  let body;
  try {
    body = JSON.parse(event.body || '{}');
  } catch {
    return { statusCode: 400, body: JSON.stringify({ error: 'JSON inválido' }) };
  }

  const { amount, telefone, morada, idPedido, nomeCliente } = body;

  if (!amount || !telefone || !idPedido) {
    return {
      statusCode: 400,
      body: JSON.stringify({ error: 'Parâmetros em falta: amount, telefone, idPedido' }),
    };
  }

  // Validar formato do telemóvel
  if (!/^9\d{8}$/.test(telefone)) {
    return {
      statusCode: 400,
      body: JSON.stringify({ error: 'Número de telemóvel inválido (9 dígitos, começa por 9)' }),
    };
  }

  const payload = {
    client_id:          process.env.WAYMB_CLIENT_ID,
    client_secret:      process.env.WAYMB_CLIENT_SECRET,
    account_email:      process.env.WAYMB_ACCOUNT_EMAIL,
    amount:             parseFloat(amount),
    method:             'mbway',
    currency:           'EUR',
    paymentDescription: ('BURGZ Delivery ' + idPedido).substring(0, 50),
    payer: {
      phone:    '351#' + telefone,
      name:     (nomeCliente || 'Cliente').substring(0, 50),
      email:    'cliente@burgzdelivery.pt',
      document: '',
    },
    callbackUrl: process.env.URL + '/callback-mbway',
    success_url: process.env.URL + '/obrigado',
    failed_url:  process.env.URL + '/',
  };

  try {
    const response = await fetch(`${WAYMB_API_BASE}/transactions/create`, {
      method:  'POST',
      headers: { 'Content-Type': 'application/json' },
      body:    JSON.stringify(payload),
    });

    const result = await response.json();

    if (!response.ok || !result.transactionID) {
      return {
        statusCode: response.status || 502,
        headers: { 'Access-Control-Allow-Origin': '*' },
        body: JSON.stringify({ error: result.message || 'Resposta inválida da API WayMB' }),
      };
    }

    return {
      statusCode: 200,
      headers: { 'Access-Control-Allow-Origin': '*', 'Content-Type': 'application/json' },
      body: JSON.stringify({ transactionID: result.transactionID }),
    };
  } catch (err) {
    return {
      statusCode: 502,
      headers: { 'Access-Control-Allow-Origin': '*' },
      body: JSON.stringify({ error: 'Erro ao contactar API WayMB: ' + err.message }),
    };
  }
};
