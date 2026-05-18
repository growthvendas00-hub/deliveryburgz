/**
 * mbway-checkout.js
 * ─────────────────────────────────────────────────────────────────
 * Integração MB WAY via Netlify Functions (proxy seguro).
 *
 * As credenciais WayMB ficam APENAS no servidor (Netlify Functions).
 * Este ficheiro não contém nenhum segredo.
 * ─────────────────────────────────────────────────────────────────
 */

// ── Endpoints das Netlify Functions ──────────────────────────────
// Em produção ficam em /.netlify/functions/...
// Em desenvolvimento local (netlify dev) o mesmo caminho funciona.
const CRIAR_MBWAY_URL  = '/.netlify/functions/criar-mbway';
const STATUS_MBWAY_URL = '/.netlify/functions/status-mbway';

// ── Injetar estilos do painel deslizante ─────────────────────────
(function injectMBWayStyles() {
  if (document.getElementById('mbway-panel-styles')) return;
  const style = document.createElement('style');
  style.id = 'mbway-panel-styles';
  style.textContent = `
    /* ── Overlay backdrop ── */
    #mbway-backdrop {
      position: fixed;
      inset: 0;
      background: rgba(0, 0, 0, 0.55);
      backdrop-filter: blur(4px);
      -webkit-backdrop-filter: blur(4px);
      z-index: 9990;
      opacity: 0;
      transition: opacity 0.35s ease;
      pointer-events: none;
    }
    #mbway-backdrop.visible {
      opacity: 1;
      pointer-events: auto;
    }

    /* ── Painel deslizante ── */
    #mbway-panel {
      position: fixed;
      top: 0;
      left: 50%;
      transform: translateX(-50%) translateY(-110%);
      width: min(520px, 94vw);
      max-height: 90vh;
      overflow-y: auto;
      background: #fff;
      border-radius: 0 0 24px 24px;
      box-shadow:
        0 20px 60px rgba(0,0,0,0.22),
        0 4px 16px rgba(0,0,0,0.10);
      z-index: 9995;
      transition: transform 0.48s cubic-bezier(0.34, 1.3, 0.64, 1);
      font-family: 'Poppins', 'Segoe UI', sans-serif;
      scrollbar-width: thin;
      scrollbar-color: #d1d5db transparent;
    }
    #mbway-panel::-webkit-scrollbar { width: 5px; }
    #mbway-panel::-webkit-scrollbar-track { background: transparent; }
    #mbway-panel::-webkit-scrollbar-thumb { background: #d1d5db; border-radius: 99px; }
    #mbway-panel.visible {
      transform: translateX(-50%) translateY(0);
    }

    /* ── Header do painel ── */
    #mbway-panel .mbp-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 20px 24px 16px;
      border-bottom: 1.5px solid #f0f0f0;
      position: sticky;
      top: 0;
      background: #fff;
      z-index: 2;
    }
    #mbway-panel .mbp-header-left {
      display: flex;
      align-items: center;
      gap: 12px;
    }
    #mbway-panel .mbp-icon-circle {
      width: 46px;
      height: 46px;
      background: linear-gradient(135deg, #16a34a, #22c55e);
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 22px;
      flex-shrink: 0;
      box-shadow: 0 4px 12px rgba(22,163,74,0.3);
    }
    #mbway-panel .mbp-title {
      font-size: 17px;
      font-weight: 700;
      color: #111827;
      margin: 0;
      line-height: 1.2;
    }
    #mbway-panel .mbp-subtitle {
      font-size: 12px;
      color: #6b7280;
      margin: 2px 0 0;
    }
    #mbway-panel .mbp-close-btn {
      width: 34px;
      height: 34px;
      border-radius: 50%;
      background: #f3f4f6;
      border: none;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 16px;
      color: #6b7280;
      transition: background 0.18s, color 0.18s;
      flex-shrink: 0;
    }
    #mbway-panel .mbp-close-btn:hover {
      background: #fee2e2;
      color: #dc2626;
    }

    /* ── Corpo do painel ── */
    #mbway-panel .mbp-body {
      padding: 20px 24px 24px;
    }

    /* ── Resumo do pedido ── */
    #mbway-panel .mbp-summary {
      background: #f9fafb;
      border: 1.5px solid #e5e7eb;
      border-radius: 14px;
      padding: 16px 18px;
      margin-bottom: 20px;
    }
    #mbway-panel .mbp-summary-label {
      font-size: 11px;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.06em;
      color: #9ca3af;
      margin-bottom: 10px;
    }
    #mbway-panel .mbp-total-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 8px;
    }
    #mbway-panel .mbp-total-txt {
      font-size: 13px;
      color: #6b7280;
    }
    #mbway-panel .mbp-total-value {
      font-size: 22px;
      font-weight: 800;
      color: #16a34a;
    }
    #mbway-panel .mbp-address-block {
      border-top: 1px dashed #e5e7eb;
      padding-top: 10px;
      margin-top: 4px;
    }
    #mbway-panel .mbp-address-label {
      font-size: 11px;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.06em;
      color: #9ca3af;
      margin-bottom: 5px;
    }
    #mbway-panel .mbp-address-text {
      font-size: 13px;
      color: #374151;
      line-height: 1.55;
    }

    /* ── Campo de telemóvel ── */
    #mbway-panel .mbp-field-label {
      display: block;
      font-size: 13px;
      font-weight: 600;
      color: #374151;
      margin-bottom: 8px;
    }
    #mbway-panel .mbp-field-label span.req {
      color: #ef4444;
      margin-left: 2px;
    }
    #mbway-panel .mbp-phone-wrapper {
      position: relative;
    }
    #mbway-panel .mbp-phone-prefix {
      position: absolute;
      left: 14px;
      top: 50%;
      transform: translateY(-50%);
      font-size: 15px;
      color: #6b7280;
      pointer-events: none;
      display: flex;
      align-items: center;
      gap: 4px;
    }
    #mbway-panel .mbp-phone-prefix-divider {
      width: 1px;
      height: 20px;
      background: #d1d5db;
      margin: 0 8px;
    }
    #mbway-panel #mbway-phone-input {
      width: 100%;
      border: 2px solid #d1d5db;
      border-radius: 12px;
      padding: 13px 16px 13px 80px;
      font-size: 17px;
      font-family: inherit;
      font-weight: 600;
      color: #111827;
      outline: none;
      box-sizing: border-box;
      transition: border-color 0.2s, box-shadow 0.2s;
      letter-spacing: 0.08em;
    }
    #mbway-panel #mbway-phone-input:focus {
      border-color: #16a34a;
      box-shadow: 0 0 0 4px rgba(22,163,74,0.12);
    }
    #mbway-panel #mbway-phone-input.error {
      border-color: #ef4444;
      box-shadow: 0 0 0 4px rgba(239,68,68,0.10);
    }
    #mbway-panel .mbp-hint {
      display: flex;
      align-items: flex-start;
      gap: 6px;
      margin-top: 8px;
      font-size: 12px;
      color: #6b7280;
      line-height: 1.5;
    }
    #mbway-panel .mbp-hint-icon { flex-shrink: 0; margin-top: 1px; }
    #mbway-panel .mbp-error-msg {
      font-size: 12px;
      color: #dc2626;
      margin-top: 6px;
      min-height: 16px;
      display: none;
    }
    #mbway-panel .mbp-error-msg.visible { display: block; }

    /* ── Botões de ação ── */
    #mbway-panel .mbp-actions {
      display: flex;
      flex-direction: column;
      gap: 10px;
      margin-top: 22px;
    }
    #mbway-panel .mbp-btn-pay {
      width: 100%;
      padding: 15px 20px;
      background: linear-gradient(135deg, #16a34a, #15803d);
      color: #fff;
      font-size: 15px;
      font-weight: 700;
      font-family: inherit;
      border: none;
      border-radius: 14px;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      transition: transform 0.15s, box-shadow 0.2s, background 0.2s;
      box-shadow: 0 4px 18px rgba(22,163,74,0.35);
      letter-spacing: 0.01em;
    }
    #mbway-panel .mbp-btn-pay:hover {
      transform: translateY(-1px);
      box-shadow: 0 6px 24px rgba(22,163,74,0.45);
    }
    #mbway-panel .mbp-btn-pay:active {
      transform: translateY(0);
      box-shadow: 0 2px 10px rgba(22,163,74,0.3);
    }
    #mbway-panel .mbp-btn-cancel {
      width: 100%;
      padding: 13px 20px;
      background: #f3f4f6;
      color: #6b7280;
      font-size: 14px;
      font-weight: 600;
      font-family: inherit;
      border: none;
      border-radius: 14px;
      cursor: pointer;
      transition: background 0.18s, color 0.18s;
    }
    #mbway-panel .mbp-btn-cancel:hover {
      background: #e5e7eb;
      color: #374151;
    }

    /* ── Barra de segurança ── */
    #mbway-panel .mbp-security {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 5px;
      margin-top: 14px;
      font-size: 11px;
      color: #9ca3af;
    }

    /* ── Responsivo mobile ── */
    @media (max-width: 540px) {
      #mbway-panel {
        width: 100vw;
        border-radius: 0 0 20px 20px;
      }
      #mbway-panel .mbp-header { padding: 16px 18px 14px; }
      #mbway-panel .mbp-body   { padding: 16px 18px 22px; }
    }
  `;
  document.head.appendChild(style);
})();

// ── Helpers ───────────────────────────────────────────────────────
function getMorada() {
  try {
    const raw = localStorage.getItem('localMoradaCompleta');
    return raw ? JSON.parse(raw) : null;
  } catch { return null; }
}

function gerarIdPedido() {
  return 'BRG-' + Date.now() + '-' + Math.random().toString(36).substr(2, 5).toUpperCase();
}

// ── Fechar painel ─────────────────────────────────────────────────
function fecharPainelMBWay() {
  const panel    = document.getElementById('mbway-panel');
  const backdrop = document.getElementById('mbway-backdrop');
  if (panel)    panel.classList.remove('visible');
  if (backdrop) backdrop.classList.remove('visible');
  setTimeout(() => {
    if (panel)    panel.remove();
    if (backdrop) backdrop.remove();
  }, 450);
}

// ── Criar e abrir painel deslizante ──────────────────────────────
function abrirPainelMBWay(valorFormatado, morada) {
  document.getElementById('mbway-panel')?.remove();
  document.getElementById('mbway-backdrop')?.remove();

  const backdrop = document.createElement('div');
  backdrop.id = 'mbway-backdrop';
  document.body.appendChild(backdrop);

  let enderecoHtml = '';
  if (morada) {
    enderecoHtml = `
      <div class="mbp-address-block">
        <div class="mbp-address-label">📍 Entrega em</div>
        <div class="mbp-address-text">
          ${morada.rua}, ${morada.num}${morada.comp ? ' — ' + morada.comp : ''}<br>
          ${morada.cp} ${morada.localidade}<br>
          ${morada.concelho}, ${morada.distrito}
        </div>
      </div>
    `;
  }

  const panel = document.createElement('div');
  panel.id = 'mbway-panel';
  panel.setAttribute('role', 'dialog');
  panel.setAttribute('aria-modal', 'true');
  panel.setAttribute('aria-labelledby', 'mbway-panel-title');
  panel.innerHTML = `
    <div class="mbp-header">
      <div class="mbp-header-left">
        <div class="mbp-icon-circle">📱</div>
        <div>
          <p class="mbp-title" id="mbway-panel-title">Pagamento MB WAY</p>
          <p class="mbp-subtitle">Pagamento seguro e instantâneo</p>
        </div>
      </div>
      <button class="mbp-close-btn" id="mbway-close-btn" aria-label="Fechar painel">✕</button>
    </div>
    <div class="mbp-body">
      <div class="mbp-summary">
        <div class="mbp-summary-label">Resumo do pedido</div>
        <div class="mbp-total-row">
          <span class="mbp-total-txt">Total a pagar</span>
          <span class="mbp-total-value">€ ${valorFormatado}</span>
        </div>
        ${enderecoHtml}
      </div>
      <label class="mbp-field-label" for="mbway-phone-input">
        Número de Telemóvel MB WAY<span class="req">*</span>
      </label>
      <div class="mbp-phone-wrapper">
        <span class="mbp-phone-prefix">
          🇵🇹&nbsp;+351
          <span class="mbp-phone-prefix-divider"></span>
        </span>
        <input
          id="mbway-phone-input"
          type="tel"
          maxlength="9"
          inputmode="numeric"
          placeholder="9XXXXXXXX"
          autocomplete="tel-national"
        >
      </div>
      <p class="mbp-error-msg" id="mbway-error-msg"></p>
      <div class="mbp-hint">
        <span class="mbp-hint-icon">📌</span>
        <span>Introduza o número associado à aplicação MB WAY (9 dígitos, começando por 9)</span>
      </div>
      <div class="mbp-actions">
        <button class="mbp-btn-pay" id="mbway-pay-btn">
          <span>💳</span> Pagar com MB WAY
        </button>
        <button class="mbp-btn-cancel" id="mbway-cancel-btn">
          ← Cancelar
        </button>
      </div>
      <div class="mbp-security">
        🔒&nbsp;Pagamento seguro e encriptado via WayMB
      </div>
    </div>
  `;
  document.body.appendChild(panel);

  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      backdrop.classList.add('visible');
      panel.classList.add('visible');
    });
  });

  setTimeout(() => {
    document.getElementById('mbway-phone-input')?.focus();
  }, 380);

  const phoneInput = document.getElementById('mbway-phone-input');
  phoneInput.addEventListener('input', () => {
    phoneInput.value = phoneInput.value.replace(/\D/g, '');
    const errEl = document.getElementById('mbway-error-msg');
    if (errEl) { errEl.textContent = ''; errEl.classList.remove('visible'); }
    phoneInput.classList.remove('error');
  });

  return new Promise((resolve) => {
    function onPay() {
      const tel = document.getElementById('mbway-phone-input')?.value.trim() || '';
      const errEl = document.getElementById('mbway-error-msg');
      if (!/^9\d{8}$/.test(tel)) {
        if (errEl) {
          errEl.textContent = 'O número deve ter 9 dígitos e começar por 9 (ex: 912345678).';
          errEl.classList.add('visible');
        }
        document.getElementById('mbway-phone-input')?.classList.add('error');
        return;
      }
      fecharPainelMBWay();
      resolve(tel);
    }

    function onCancel() {
      fecharPainelMBWay();
      resolve(null);
    }

    document.getElementById('mbway-pay-btn')?.addEventListener('click', onPay);
    document.getElementById('mbway-cancel-btn')?.addEventListener('click', onCancel);
    document.getElementById('mbway-close-btn')?.addEventListener('click', onCancel);
    phoneInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') onPay(); });
    backdrop.addEventListener('click', onCancel);
  });
}

// ── Polling de status via Function ───────────────────────────────
async function aguardarPagamento(transactionID, valorFormatado) {
  const INTERVALO_MS = 4000;
  const TIMEOUT_MS   = 180000;
  const inicio       = Date.now();

  return new Promise((resolve) => {
    const timer = setInterval(async () => {
      try {
        const resp = await fetch(STATUS_MBWAY_URL, {
          method:  'POST',
          headers: { 'Content-Type': 'application/json' },
          body:    JSON.stringify({ transactionID }),
        });
        const data = await resp.json();

        if (data.status === 'COMPLETED') {
          clearInterval(timer);
          resolve({ success: true, data });
        } else if (data.status === 'DECLINED') {
          clearInterval(timer);
          resolve({ success: false, reason: 'declined', data });
        } else if (Date.now() - inicio > TIMEOUT_MS) {
          clearInterval(timer);
          resolve({ success: false, reason: 'timeout', data });
        }
      } catch (e) {
        clearInterval(timer);
        resolve({ success: false, reason: 'error', error: e });
      }
    }, INTERVALO_MS);
  });
}

// ── Função principal exportada ────────────────────────────────────
window.iniciarPagamentoMBWay = async function () {
  const precoBruto = document.querySelector('.precoProduto')?.textContent?.trim();
  if (!precoBruto) {
    Swal.fire({ icon: 'error', title: 'Erro', text: 'Não foi possível obter o valor do pedido.', confirmButtonColor: '#16a34a' });
    return;
  }
  const valorFloat     = parseFloat(precoBruto.replace(',', '.'));
  const valorFormatado = valorFloat.toFixed(2).replace('.', ',');
  const morada         = getMorada();

  // Pixel: InitiateCheckout
  if (typeof fbq === 'function') {
    fbq('track', 'InitiateCheckout', { value: valorFloat, currency: 'EUR' });
  }

  // 1. Painel deslizante → recolher telemóvel
  const telefone = await abrirPainelMBWay(valorFormatado, morada);
  if (!telefone) return;

  // 2. Loading
  Swal.fire({
    title: 'A processar...',
    html: `
      <div style="text-align:center;padding:10px 0;">
        <div style="font-size:40px;margin-bottom:12px;">📲</div>
        <p style="color:#374151;font-size:15px;margin:0;">
          A enviar pedido de pagamento para o seu telemóvel.<br>
          <b>Verifique a notificação MB WAY e confirme o pagamento.</b>
        </p>
      </div>
    `,
    allowOutsideClick: false,
    allowEscapeKey: false,
    showConfirmButton: false,
    didOpen: () => Swal.showLoading(),
  });

  // 3. Criar transação via Netlify Function
  let transactionID;
  try {
    const idPedido = gerarIdPedido();
    // Ler nome do cliente guardado na etapa 2 do modal
    let nomeCliente = 'Cliente';
    try {
      const clienteInfo = JSON.parse(localStorage.getItem('localClienteInfo') || '{}');
      if (clienteInfo.nome) nomeCliente = clienteInfo.nome;
    } catch (_) {}

    const resp = await fetch(CRIAR_MBWAY_URL, {
      method:  'POST',
      headers: { 'Content-Type': 'application/json' },
      body:    JSON.stringify({
        amount:      valorFloat,
        telefone:    telefone,
        morada:      morada,
        idPedido:    idPedido,
        nomeCliente: nomeCliente,
      }),
    });

    const result = await resp.json();
    if (!resp.ok || !result.transactionID) {
      throw new Error(result.error || 'Resposta inválida do servidor.');
    }
    transactionID = result.transactionID;

  } catch (err) {
    Swal.fire({
      icon: 'error',
      title: 'Erro ao iniciar pagamento',
      html: `<p>Não foi possível criar o pedido de pagamento.<br><small style="color:#6b7280">${err.message}</small></p>`,
      confirmButtonText: 'Tentar novamente',
      confirmButtonColor: '#16a34a',
    });
    return;
  }

  // 4. Polling — aguardar confirmação
  Swal.update({
    title: 'A aguardar confirmação MB WAY...',
    html: `
      <div style="text-align:center;padding:10px 0;">
        <div style="font-size:40px;margin-bottom:12px;">⏳</div>
        <p style="color:#374151;font-size:15px;margin:0;">
          Verifique a sua aplicação <b>MB WAY</b> e confirme o pagamento de <b style="color:#16a34a;">€ ${valorFormatado}</b>.<br><br>
          <small style="color:#6b7280;">Este ecrã fecha automaticamente após a confirmação.<br>Tem até 3 minutos.</small>
        </p>
      </div>
    `,
  });

  const resultado = await aguardarPagamento(transactionID, valorFormatado);

  // 5. Resultado final
  if (resultado.success) {
    // Pixel: Purchase
    if (typeof fbq === 'function') {
      fbq('track', 'Purchase', { value: valorFloat, currency: 'EUR' });
    }
    await Swal.fire({
      icon: 'success',
      title: '✅ Pagamento confirmado!',
      html: `<p>O seu pagamento de <b style="color:#16a34a;">€ ${valorFormatado}</b> foi recebido com sucesso!<br><br>A sua encomenda está a ser preparada e chegará em <b>30 a 50 minutos</b>. 🍔</p>`,
      confirmButtonText: 'Ver estado do pedido',
      confirmButtonColor: '#16a34a',
      allowOutsideClick: false,
    });
    window.location.href = '../../index.html';

  } else if (resultado.reason === 'declined') {
    Swal.fire({
      icon: 'error',
      title: 'Pagamento recusado',
      html: '<p>O pagamento foi recusado pela aplicação MB WAY.<br>Por favor, verifique o seu saldo e tente novamente.</p>',
      confirmButtonText: 'Tentar novamente',
      confirmButtonColor: '#16a34a',
    });
  } else if (resultado.reason === 'timeout') {
    Swal.fire({
      icon: 'warning',
      title: 'Tempo esgotado',
      html: '<p>Não recebemos a confirmação do pagamento em 3 minutos.<br>O pedido foi cancelado. Por favor, tente novamente.</p>',
      confirmButtonText: 'Tentar novamente',
      confirmButtonColor: '#16a34a',
    });
  } else {
    Swal.fire({
      icon: 'error',
      title: 'Erro inesperado',
      html: '<p>Ocorreu um erro ao verificar o pagamento. Por favor, tente novamente ou contacte o suporte.</p>',
      confirmButtonText: 'Ok',
      confirmButtonColor: '#16a34a',
    });
  }
};
