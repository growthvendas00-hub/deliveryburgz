import re

with open('index.html', 'r', encoding='utf-8') as f:
    content = f.read()

# New PASSO 4 block to replace lines 1583-1762
OLD = '''      // ── PASSO 4: Sucesso com Formulário de Morada ───────────────
      let nomeDistrito = estados_input[estadoEscolhido] || estadoEscolhido;'''

assert OLD in content, "Marcador não encontrado!"

# Find the end of the block (after atualizarLocalizacao(); and before the closing })
import re
# Find everything from PASSO 4 comment to "atualizarLocalizacao();\n    }"
pattern = r'(      // ── PASSO 4: Sucesso com Formulário de Morada.*?atualizarLocalizacao\(\);(\r?\n)    \})'
match = re.search(pattern, content, re.DOTALL)
if match:
    old_block = match.group(0)
    
    new_block = r'''      // ── PASSO 4: Morada + Identificação (2 etapas) ─────────────
      let nomeDistrito = estados_input[estadoEscolhido] || estadoEscolhido;
      let _step = 1;
      let _savedAddress = null;

      function _stepIndicator(active) {
        return `
          <div style="display:flex;align-items:center;margin-bottom:4px;">
            <div style="width:26px;height:26px;border-radius:50%;background:${active===1?'#16a34a':'#d1fae5'};color:${active===1?'#fff':'#16a34a'};display:flex;align-items:center;justify-content:center;font-size:12px;font-weight:700;flex-shrink:0;">${active===1?'1':'✓'}</div>
            <div style="flex:1;height:2px;background:${active===2?'#16a34a':'#e5e7eb'};"></div>
            <div style="width:26px;height:26px;border-radius:50%;background:${active===2?'#16a34a':'#f3f4f6'};color:${active===2?'#fff':'#9ca3af'};display:flex;align-items:center;justify-content:center;font-size:12px;font-weight:700;flex-shrink:0;">2</div>
          </div>
          <div style="display:flex;justify-content:space-between;font-size:10px;margin-bottom:14px;padding:0 2px;">
            <span style="color:${active===1?'#16a34a':'#9ca3af'};">📍 Morada</span>
            <span style="color:${active===2?'#16a34a':'#9ca3af'};">👤 Identificação</span>
          </div>`;
      }

      const _htmlStep1 = `
        <div class="text-left mt-2 text-sm text-gray-700 space-y-3">
          ${_stepIndicator(1)}
          <p class="text-center mb-3 text-base">A loja mais próxima fica a <b>1,6km</b> de si! A sua encomenda chegará entre 30 a 50 minutos.</p>
          <hr class="mb-3 border-gray-200" />
          <h3 class="font-bold text-gray-900 mb-2">Morada de Entrega</h3>
          <div>
            <label class="block font-semibold mb-1">Código Postal <span class="text-red-500">*</span></label>
            <input id="swal-cp" type="text" class="w-full border border-gray-300 rounded px-3 py-2 outline-none focus:border-green-600 focus:ring-1 focus:ring-green-600" placeholder="0000-000" maxlength="8">
            <span id="swal-cp-status" style="font-size:12px;margin-top:4px;display:block;min-height:18px;"></span>
          </div>
          <div>
            <label class="block font-semibold mb-1">Morada (Rua / Avenida) <span class="text-red-500">*</span></label>
            <input id="swal-rua" type="text" class="w-full border border-gray-300 rounded px-3 py-2 outline-none focus:border-green-600 focus:ring-1 focus:ring-green-600" placeholder="Sua rua...">
          </div>
          <div class="flex gap-3">
            <div class="w-1/3">
              <label class="block font-semibold mb-1">Número <span class="text-red-500">*</span></label>
              <input id="swal-num" type="text" class="w-full border border-gray-300 rounded px-3 py-2 outline-none focus:border-green-600 focus:ring-1 focus:ring-green-600" placeholder="Nº">
            </div>
            <div class="w-2/3">
              <label class="block font-semibold mb-1">Andar / Bloco <span class="text-gray-400 text-xs font-normal">(Opcional)</span></label>
              <input id="swal-comp" type="text" class="w-full border border-gray-300 rounded px-3 py-2 outline-none focus:border-green-600 focus:ring-1 focus:ring-green-600" placeholder="Apto, andar...">
            </div>
          </div>
          <div>
            <label class="block font-semibold mb-1">Localidade <span class="text-red-500">*</span></label>
            <input id="swal-localidade" type="text" class="w-full border border-gray-300 rounded px-3 py-2 outline-none focus:border-green-600 focus:ring-1 focus:ring-green-600" placeholder="Preenchido automaticamente pelo CP...">
          </div>
          <div class="flex gap-3 pt-2">
            <div class="w-1/2">
              <label class="block font-semibold mb-1 text-gray-500">Concelho</label>
              <input type="text" class="w-full border border-gray-200 bg-gray-50 text-gray-500 rounded px-3 py-2 cursor-not-allowed" value="${cidadeEscolhida}" disabled>
            </div>
            <div class="w-1/2">
              <label class="block font-semibold mb-1 text-gray-500">Distrito</label>
              <input type="text" class="w-full border border-gray-200 bg-gray-50 text-gray-500 rounded px-3 py-2 cursor-not-allowed" value="${nomeDistrito}" disabled>
            </div>
          </div>
        </div>`;

      function _getHtmlStep2() {
        return `
          <div class="text-left mt-2 text-sm text-gray-700 space-y-3">
            ${_stepIndicator(2)}
            <p class="text-center font-semibold text-gray-800 mb-1">Como podemos identificar a sua encomenda?</p>
            <p class="text-center text-xs text-gray-500 mb-3">Informe os seus dados para personalizar a entrega</p>
            <hr class="mb-3 border-gray-200" />
            <div>
              <label class="block font-semibold mb-1">Nome completo <span class="text-red-500">*</span></label>
              <input id="swal-nome" type="text" class="w-full border border-gray-300 rounded px-3 py-2 outline-none focus:border-green-600 focus:ring-1 focus:ring-green-600" placeholder="O seu nome completo" autocomplete="name">
              <span id="swal-nome-err" style="display:none;color:#dc2626;font-size:12px;margin-top:3px;display:none;">Por favor, introduza o seu nome.</span>
            </div>
            <div>
              <label class="block font-semibold mb-1">Telemóvel <span class="text-gray-400 text-xs font-normal">(Opcional)</span></label>
              <div style="display:flex;border:1.5px solid #d1d5db;border-radius:6px;overflow:hidden;">
                <select id="swal-ddi" style="border:none;border-right:1px solid #e5e7eb;background:#f9fafb;padding:8px 4px;font-size:13px;outline:none;cursor:pointer;">
                  <option value="+351">🇵🇹 +351</option>
                  <option value="+55">🇧🇷 +55</option>
                  <option value="+44">🇬🇧 +44</option>
                  <option value="+34">🇪🇸 +34</option>
                  <option value="+33">🇫🇷 +33</option>
                  <option value="+1">🇺🇸 +1</option>
                  <option value="+49">🇩🇪 +49</option>
                  <option value="+39">🇮🇹 +39</option>
                  <option value="+31">🇳🇱 +31</option>
                  <option value="+32">🇧🇪 +32</option>
                </select>
                <input id="swal-tel" type="tel" inputmode="numeric" style="flex:1;border:none;padding:8px 12px;font-size:14px;outline:none;" placeholder="Número de telemóvel">
              </div>
            </div>
            <button onclick="window._swalVoltarStep1()" style="width:100%;margin-top:4px;padding:9px;background:none;border:1.5px solid #e5e7eb;border-radius:8px;color:#6b7280;font-size:13px;cursor:pointer;transition:background 0.15s;" onmouseover="this.style.background='#f9fafb'" onmouseout="this.style.background='none'">← Voltar e corrigir morada</button>
          </div>`;
      }

      function _setupAddressListeners() {
        const cpInput = document.getElementById('swal-cp');
        const statusEl = document.getElementById('swal-cp-status');
        const localidadeEl = document.getElementById('swal-localidade');
        const ruaInput = document.getElementById('swal-rua');
        if (!cpInput) return;
        let lookupTimer = null;
        cpInput.addEventListener('input', (e) => {
          let digits = e.target.value.replace(/\D/g, '').substring(0, 7);
          if (digits.length > 4) digits = digits.substring(0, 4) + '-' + digits.substring(4);
          e.target.value = digits;
          if (/^\d{4}-\d{3}$/.test(e.target.value)) {
            clearTimeout(lookupTimer);
            lookupTimer = setTimeout(() => _buscarCP(e.target.value), 400);
          } else { statusEl.textContent = ''; statusEl.style.color = ''; }
        });
        async function _buscarCP(cp) {
          statusEl.style.color = '#6b7280';
          statusEl.textContent = '🔍 A pesquisar código postal...';
          cpInput.style.borderColor = '#d1d5db';
          try {
            const resp = await fetch('https://api.zippopotam.us/pt/' + cp);
            if (!resp.ok) throw new Error();
            const data = await resp.json();
            const places = data.places || [];
            if (!places.length) throw new Error();
            const lugar = places[0];
            const nomeLugar = lugar['place name'] || '';
            const estado = lugar['state'] || '';
            if (nomeLugar && !localidadeEl.value) {
              localidadeEl.value = nomeLugar;
              localidadeEl.style.borderColor = '#16a34a';
              localidadeEl.style.background = '#f0fdf4';
            }
            statusEl.style.color = '#16a34a';
            statusEl.textContent = '✅ ' + nomeLugar + (estado ? ' — ' + estado : '') + ' encontrado!';
            cpInput.style.borderColor = '#16a34a';
            if (!ruaInput.value) _buscarRua(cp);
          } catch (_) {
            statusEl.style.color = '#dc2626';
            statusEl.textContent = '⚠️ Código postal não encontrado. Por favor verifique.';
            cpInput.style.borderColor = '#dc2626';
          }
        }
        async function _buscarRua(cp) {
          try {
            const url = 'https://nominatim.openstreetmap.org/search?postalcode=' + cp + '&country=Portugal&format=json&addressdetails=1&limit=1';
            const resp = await fetch(url, { headers: { 'Accept-Language': 'pt-PT' } });
            const data = await resp.json();
            if (!data || !data.length) return;
            const addr = data[0].address || {};
            const rua = addr.road || addr.pedestrian || addr.footway || addr.street || '';
            const loc = addr.city || addr.town || addr.village || addr.suburb || '';
            if (rua && !ruaInput.value) { ruaInput.value = rua; ruaInput.style.borderColor = '#16a34a'; ruaInput.style.background = '#f0fdf4'; }
            if (loc && !localidadeEl.value) { localidadeEl.value = loc; localidadeEl.style.borderColor = '#16a34a'; localidadeEl.style.background = '#f0fdf4'; }
          } catch (_) {}
        }
      }

      window._swalVoltarStep1 = function() {
        _step = 1;
        _savedAddress = null;
        localStorage.removeItem('localMoradaCompleta');
        const container = document.querySelector('.swal2-html-container');
        if (container) container.innerHTML = _htmlStep1;
        const confirmBtn = Swal.getConfirmButton();
        if (confirmBtn) confirmBtn.textContent = 'Avançar →';
        const denyBtn = Swal.getDenyButton();
        if (denyBtn) denyBtn.style.display = '';
        Swal.resetValidationMessage();
        _setupAddressListeners();
      };

      let resultFinal = await Swal.fire({
        html: _htmlStep1,
        confirmButtonText: 'Avançar →',
        confirmButtonColor: '#16a34a',
        showDenyButton: true,
        denyButtonText: 'Concelho errado? Corrigir',
        denyButtonColor: '#9ca3af',
        allowOutsideClick: false,
        didOpen: () => { _setupAddressListeners(); },
        preConfirm: () => {
          if (_step === 1) {
            const cp = document.getElementById('swal-cp').value.trim();
            const rua = document.getElementById('swal-rua').value.trim();
            const num = document.getElementById('swal-num').value.trim();
            const comp = document.getElementById('swal-comp').value.trim();
            const localidade = document.getElementById('swal-localidade').value.trim();
            if (!cp || !rua || !num || !localidade) {
              Swal.showValidationMessage('Por favor, preencha todos os campos obrigatórios (*).');
              return false;
            }
            if (!/^\d{4}-\d{3}$/.test(cp)) {
              Swal.showValidationMessage('O Código Postal deve estar no formato 0000-000.');
              return false;
            }
            _savedAddress = { cp, rua, num, comp, localidade, concelho: cidadeEscolhida, distrito: nomeDistrito };
            localStorage.setItem('localMoradaCompleta', JSON.stringify(_savedAddress));
            setCookie('localMoradaCompleta', encodeURIComponent(JSON.stringify(_savedAddress)), 365);
            _step = 2;
            const container = document.querySelector('.swal2-html-container');
            if (container) container.innerHTML = _getHtmlStep2();
            const confirmBtn = Swal.getConfirmButton();
            if (confirmBtn) confirmBtn.textContent = 'Ver cardápio de ofertas! 🍔';
            const denyBtn = Swal.getDenyButton();
            if (denyBtn) denyBtn.style.display = 'none';
            Swal.resetValidationMessage();
            setTimeout(() => { const n = document.getElementById('swal-nome'); if (n) n.focus(); }, 100);
            return false;
          }
          if (_step === 2) {
            const nome = (document.getElementById('swal-nome')?.value || '').trim();
            if (!nome) {
              const errEl = document.getElementById('swal-nome-err');
              if (errEl) { errEl.style.display = 'block'; }
              document.getElementById('swal-nome').style.borderColor = '#dc2626';
              Swal.showValidationMessage('Por favor, introduza o seu nome completo.');
              return false;
            }
            const ddi = document.getElementById('swal-ddi')?.value || '+351';
            const tel = (document.getElementById('swal-tel')?.value || '').trim();
            const clienteInfo = { nome, ddi, tel };
            localStorage.setItem('localClienteInfo', JSON.stringify(clienteInfo));
            return { address: _savedAddress, cliente: clienteInfo };
          }
        }
      });

      if (resultFinal.isDenied) {
        document.cookie = 'localCidade=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;';
        document.cookie = 'localEstado=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;';
        localStorage.removeItem('localMoradaCompleta');
        localStorage.removeItem('localClienteInfo');
        return fluxoLocalizacao('', cidadeTemp);
      }

      atualizarLocalizacao();
    }'''

    content = content.replace(old_block, new_block)
    print(f"Bloco substituido com sucesso! Tamanho: {len(new_block)} chars")
else:
    print("ERRO: padrao nao encontrado")
    import sys; sys.exit(1)

# Also update reiniciarLocalizacao to clear localClienteInfo
content = content.replace(
    "      localStorage.removeItem(\"localMoradaCompleta\");\n      // Repor os textos do header",
    "      localStorage.removeItem(\"localMoradaCompleta\");\n      localStorage.removeItem(\"localClienteInfo\");\n      // Repor os textos do header"
)

with open('index.html', 'w', encoding='utf-8') as f:
    f.write(content)

print("index.html gravado com sucesso!")

# Verify
with open('index.html', 'r', encoding='utf-8') as f:
    lines = f.readlines()
print(f"Total linhas: {len(lines)}")
print(f"Ultima linha: {repr(lines[-1].strip())}")
