import os
import glob

# ── Fix 1: HTML files - corrigir SweetAlert quebrado ─────────────
for f in glob.glob('produtos/*/index.html'):
    with open(f, 'r', encoding='utf-8') as fh:
        c = fh.read()
    orig = c

    # Substituir referência HTTrack local do npm pelo CDN
    c = c.replace(
        '<script src="../../npm/sweetalert2%4011"></script>',
        '<script src="https://cdn.jsdelivr.net/npm/sweetalert2@11"></script>'
    )
    # Remover duplicado local sweetalert.min.js
    c = c.replace(
        '\n\t<script src="js/sweetalert.min.js" crossorigin="anonymous" referrerpolicy="no-referrer"></script>',
        ''
    )

    if c != orig:
        with open(f, 'w', encoding='utf-8') as fh:
            fh.write(c)
        print(f'SweetAlert fixado: {f}')

# ── Fix 2: deliveryProduto.js - BRL -> EUR ─────────────────────────
for f in glob.glob('produtos/*/js/deliveryProduto.js'):
    with open(f, 'r', encoding='utf-8') as fh:
        c = fh.read()
    orig = c

    c = c.replace("currency: 'BRL'", "currency: 'EUR'")
    c = c.replace('currency: "BRL"', "currency: 'EUR'")
    c = c.replace("toLocaleString('pt-br',", "toLocaleString('pt-PT',")
    c = c.replace('toLocaleString("pt-br",', "toLocaleString('pt-PT',")
    c = c.replace("'- R$ 0,00'", "'- \u20ac 0,00'")
    c = c.replace('"- R$ 0,00"', '"- \u20ac 0,00"')
    c = c.replace('"R$ 0,00"', '"\u20ac 0,00"')
    c = c.replace("'R$ 0,00'", "'\u20ac 0,00'")

    if c != orig:
        with open(f, 'w', encoding='utf-8') as fh:
            fh.write(c)
        print(f'EUR fixado: {f}')

print('\nConcluido!')
