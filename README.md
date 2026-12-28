# Ilka Celeghin — Arquitetura & Design (`arquiteturadesign.arq.br`)

Site institucional **One Page Editorial** estático e ultrarrápido, reconstruído a partir do site legado no Wix (`benedecti.wixsite.com/arquiteta-ilka`) com foco em estética editorial contemporânea, SEO técnico, GEO (`/llms.txt` + Schema.org `@graph`) e performance **100/100/100/100** no Lighthouse (Desktop e Mobile).

## Stack

- **Framework:** [Astro 5](https://astro.build/) (`output: 'static'`, `inlineStylesheets: 'always'`)
- **Estilos:** [Tailwind CSS v4](https://tailwindcss.com/) (`@tailwindcss/vite`) + design tokens customizados
- **Mídia:** `sharp` via `astro:assets` (conversão automática para AVIF/WebP responsivos e galeria de modal carregada sob demanda)
- **Tipografia local:** `@fontsource/cormorant-garamond` + `@fontsource/plus-jakarta-sans` (zero latência externa)
- **Smooth scroll:** `lenis` (desktop-only, com suporte integral a `prefers-reduced-motion`)
- **SEO & GEO:** `@astrojs/sitemap`, `/sitemap.xml`, `/robots.txt`, `/llms.txt` e JSON-LD Schema.org `@graph`

## Desenvolvimento Local

```bash
npm install
npm run dev      # servidor local de desenvolvimento
npm run build    # build estático de produção em dist/ (raiz / para Cloudflare Pages)
npm run preview  # pré-visualização local do build
```

## Build para GitHub Pages (subcaminho)

O `astro.config.mjs` mantém por padrão a raiz `/` (`https://arquiteturadesign.arq.br`) para o **Cloudflare Pages**. Para gerar um build em subcaminho (ex.: preview no GitHub Pages):

```bash
ASTRO_SITE=https://benedecti.github.io ASTRO_BASE=/arquiteturadesign npm run build
```

## Configurações Rápidas (`src/data/site.ts`)

Edite apenas o arquivo `src/data/site.ts` para ativar recursos opcionais sem alterar componentes:

- `whatsappNumber`: preencha no formato internacional sem símbolos (ex.: `'5513999999999'`) para ativar os botões de WhatsApp e links contextuais nos projetos.
- `web3formsAccessKey`: cole sua chave gratuita do [Web3Forms](https://web3forms.com/) para receber os envios do formulário `#contato` por e-mail.
- `publicEmail`: endereço de e-mail exibido publicamente no rodapé e na seção de contato.

## Migração do Wix e Deploy em Produção

Consulte o passo a passo completo em [`MIGRACAO-WIX.md`](./MIGRACAO-WIX.md) para:
1. Conectar este repositório gratuitamente ao **Cloudflare Pages** (branch `main`, comando `npm run build`, saída `dist`).
2. Apontar o domínio **`arquiteturadesign.arq.br`** preservando registros de e-mail (`MX`, `SPF`, `DKIM`, `DMARC` em `DNS Only`).
3. Conferir os redirecionamentos `301` pré-configurados em `public/_redirects`.
