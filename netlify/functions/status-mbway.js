/**
 * netlify/functions/status-mbway.js
 * ─────────────────────────────────────────────────────────────────
 * Proxy serverless para verificar o status de uma transação MB WAY.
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

  const { transactionID } = body;

  if (!transactionID) {
    return { statusCode: 400, body: JSON.stringify({ error: 'transactionID em falta' }) };
  }

  try {
    const response = await fetch(`${WAYMB_API_BASE}/transactions/info`, {
      method:  'POST',
      headers: { 'Content-Type': 'application/json' },
      body:    JSON.stringify({ id: transactionID }),
    });

    const data = await response.json();

    return {
      statusCode: 200,
      headers: { 'Access-Control-Allow-Origin': '*', 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: data.status || 'UNKNOWN', raw: data }),
    };
  } catch (err) {
    return {
      statusCode: 502,
      headers: { 'Access-Control-Allow-Origin': '*' },
      body: JSON.stringify({ error: 'Erro ao verificar status: ' + err.message }),
    };
  }
};
