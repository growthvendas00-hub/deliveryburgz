import re

with open('index.html', 'r', encoding='utf-8') as f:
    content = f.read()

# ── 1. Remover conteúdo duplicado após o </html> real ─────────────
# O ficheiro tem </html> na linha 1773 colado com conteúdo antigo.
# Cortamos logo após o primeiro </html> que fecha o documento real.
# O bom bloco termina em: escolherLocalizacao();\n  </script>\n\n</body>\n\n</html>
# Depois disso começa o lixo duplicado.
# Estratégia: encontrar o primeiro </body>\n\n</html> e cortar aí.
cut_marker = '</body>\n\n</html>'
idx = content.find(cut_marker)
if idx != -1:
    content = content[:idx + len(cut_marker)] + '\n'
    print('Duplicado removido')
else:
    # Tentar com CRLF
    cut_marker_crlf = '</body>\r\n\r\n</html>'
    idx = content.find(cut_marker_crlf)
    if idx != -1:
        content = content[:idx + len(cut_marker_crlf)] + '\r\n'
        print('Duplicado removido (CRLF)')
    else:
        # Tentar encontrar o primeiro </html> e cortar
        first_html_close = content.find('</html>')
        if first_html_close != -1:
            content = content[:first_html_close + len('</html>')] + '\n'
            print('Cortado no primeiro </html>')

# ── 2. Tornar o display de cidade clicável ("Mudar localização") ───
# Substituir o div da cidade (linhas 441-447) por uma versão clicável
old_city_block = '''        <div class="text-[13px] flex items-center gap-[3px] py-0.5">
          <img alt="Icon" class="h-[13px]" src="https://c.animaapp.com/mn82whciHgPeYs/assets/icon-3.svg" />
          <span id="localCidade">Cidade</span>
          -
          <span id="localEstado">UF</span>
          • 1,6km de tu
        </div>'''

new_city_block = '''        <div class="text-[13px] flex items-center gap-[3px] py-0.5">
          <img alt="Icon" class="h-[13px]" src="https://c.animaapp.com/mn82whciHgPeYs/assets/icon-3.svg" />
          <span id="localCidade">Cidade</span>
          -
          <span id="localEstado">UF</span>
          • 1,6km de ti
          <button
            id="btn-mudar-localizacao"
            onclick="reiniciarLocalizacao()"
            title="Mudar localização"
            style="margin-left:6px;background:none;border:1px solid #d1fae5;color:#16a34a;border-radius:99px;padding:1px 8px;font-size:11px;cursor:pointer;font-weight:600;transition:background 0.2s;"
            onmouseover="this.style.background='#d1fae5'" onmouseout="this.style.background='none'">
            📍 Mudar
          </button>
        </div>'''

if old_city_block in content:
    content = content.replace(old_city_block, new_city_block)
    print('Botão Mudar localização adicionado')
else:
    print('AVISO: bloco da cidade não encontrado - verificar indentação')

# ── 3. Adicionar função reiniciarLocalizacao() antes de escolherLocalizacao() ──
old_escolher = '    async function escolherLocalizacao() {'
new_escolher = '''    // ── Reiniciar localização (botão "Mudar") ────────────────────
    window.reiniciarLocalizacao = async function() {
      // Limpar todos os dados de localização guardados
      document.cookie = "localCidade=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;";
      document.cookie = "localEstado=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;";
      localStorage.removeItem("localMoradaCompleta");
      // Repor os textos do header
      document.querySelectorAll("#localCidade").forEach(el => el.textContent = "Cidade");
      document.querySelectorAll("#localEstado").forEach(el => el.textContent = "UF");
      const banner = document.getElementById("localCidadeBanner");
      if (banner) banner.textContent = "tua região";
      // Re-iniciar o fluxo desde o início
      await escolherLocalizacao();
    };

    async function escolherLocalizacao() {'''

if old_escolher in content:
    content = content.replace(old_escolher, new_escolher, 1)
    print('Função reiniciarLocalizacao() adicionada')
else:
    print('AVISO: função escolherLocalizacao não encontrada')

# ── 4. Na função isDenied do step 4, também limpar localStorage ────
old_denied = '''      if (resultFinal.isDenied) {
        // Limpa cookies e refaz o fluxo desde a cidade
        document.cookie = "localCidade=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;";
        document.cookie = "localEstado=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;";
        return fluxoLocalizacao("", cidadeTemp);
      }'''

new_denied = '''      if (resultFinal.isDenied) {
        // Limpa cookies + morada e refaz o fluxo desde o início
        document.cookie = "localCidade=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;";
        document.cookie = "localEstado=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;";
        localStorage.removeItem("localMoradaCompleta");
        return fluxoLocalizacao("", cidadeTemp);
      }'''

if old_denied in content:
    content = content.replace(old_denied, new_denied, 1)
    print('localStorage.removeItem adicionado no isDenied')
else:
    print('AVISO: bloco isDenied não encontrado')

with open('index.html', 'w', encoding='utf-8') as f:
    f.write(content)

print('\nindex.html atualizado com sucesso!')
