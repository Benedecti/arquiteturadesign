# Guia de Deploy, Cutover DNS e Migração do Wix — `arquiteturadesign.arq.br`

Este guia reúne o passo a passo completo para publicar o novo site One Page de **Ilka Celeghin — Arquitetura & Design** no **Cloudflare Pages** (plano gratuito), realizar a virada de DNS saindo do Wix (preservando integralmente os e-mails `@arquiteturadesign.arq.br`) e concluir os ajustes pós-migração.

> **Observação sobre o subdomínio gratuito do Wix:** o endereço antigo `https://benedecti.wixsite.com/arquiteta-ilka` pertence à plataforma `wixsite.com`, portanto não aceita redirecionamento 301 no servidor nem controle de DNS. As regras de [`public/_redirects`](public/_redirects) protegem **todas** as rotas antigas acessadas no domínio próprio **`arquiteturadesign.arq.br`** (com e sem prefixo `/arquiteta-ilka/`, incluindo `/home` e `/popup-o8yxz`). Após o lançamento, recomenda-se despublicar/arquivar o rascunho Wix gratuito se não for mais usado, para evitar conteúdo duplicado no Google.

---

## 1. Deploy gratuito no Cloudflare Pages

O site é 100% estático (Astro 5), sem servidor Node em execução, com CSS inline e imagens pré-otimizadas em `dist/`.

### Opção A — Deploy automático via GitHub (Recomendado)

1. Faça push do conteúdo de `site-ilka/` para um repositório no GitHub (privado ou público).
2. Acesse o **Cloudflare Dashboard** → **Workers & Pages** → **Create** → **Pages** → **Connect to Git**.
3. Selecione o repositório e preencha exatamente:
   - **Production branch:** `main`
   - **Framework preset:** `Astro` (ou `None`)
   - **Build command:** `npm run build`
   - **Build output directory:** `dist`
   - **Root directory:** `/` (ou `site-ilka`, caso o repositório contenha pastas irmãs)
4. Em **Environment variables** (seção *Build*), defina:
   - `NODE_VERSION` = `22`
5. Clique em **Save and Deploy**.
6. Ao final, a Cloudflare exibirá a URL de preview (`https://<projeto>.pages.dev`) e processará automaticamente o arquivo `dist/_redirects`.

> Sempre que você editar `src/data/site.ts` ou qualquer conteúdo e fizer `git push` em `main`, o Cloudflare Pages recompila e publica automaticamente.

### Opção B — Deploy direto via CLI (Wrangler)

Útil para publicar uma build local sem esperar integração Git:

```bash
cd site-ilka
npm ci
npm run build
npx wrangler pages deploy dist --project-name=site-ilka --branch=main
```

Na primeira execução, o Wrangler pedirá login na sua conta Cloudflare (`npx wrangler login`) ou o uso da variável `CLOUDFLARE_API_TOKEN` + `CLOUDFLARE_ACCOUNT_ID`.

---

## 2. Cutover DNS saindo do Wix (Sem Derrubar E-mails!)

Domínios `.arq.br` são registrados no **Registro.br** e podem estar usando os **nameservers do Wix** (`ns*.wixdns.net`), os **nameservers do Registro.br** ou outro provedor de DNS.

### Passo 1 — Inventariar TODOS os registros DNS atuais (antes de mexer em nada)

Antes de alterar qualquer nameserver ou apontamento, exporte ou fotografe **100% da zona DNS atual** (no painel do Wix → *Domínios → Gerenciar Registros DNS*, ou no Registro.br / provedor de DNS atual).

Use este checklist para garantir que nenhum registro de e-mail seja esquecido:

| Tipo | Nome / Host | Exemplo típico | Para que serve | Proxy Cloudflare |
|---|---|---|---|---|
| `MX` | `@` (raiz) | `aspmx.l.google.com`, `mx.zoho.com`, `mail.arquiteturadesign.arq.br` (com **prioridade**) | Entrega de e-mails `@arquiteturadesign.arq.br` | Não possui proxy (sempre DNS direto) |
| `TXT` | `@` | `v=spf1 include:... ~all` | **SPF** — evita que seus e-mails caiam em spam | **DNS Only (nuvem cinza)** |
| `TXT` ou `CNAME` | `google._domainkey`, `selector1._domainkey`, `s1._domainkey`, `mail._domainkey`, etc. | Chave pública DKIM do provedor (Google Workspace, Microsoft 365, Zoho, Locaweb, UOL, Titan) | **DKIM** — assinatura criptográfica dos envios | **DNS Only (nuvem cinza)** |
| `TXT` | `_dmarc` | `v=DMARC1; p=none; rua=mailto:...` | **DMARC** — política anti-spoofing | **DNS Only (nuvem cinza)** |
| `CNAME` | `autodiscover` | `autodiscover.outlook.com` (ou equivalente do provedor) | Configuração automática de Outlook/clientes | **DNS Only (nuvem cinza)** |
| `CNAME` / `A` | `mail`, `webmail`, `smtp`, `imap`, `pop`, `email` | Host do servidor de e-mail atual | Acesso a webmail / IMAP / SMTP | **DNS Only (nuvem cinza)** |
| `SRV` | `_autodiscover._tcp`, `_imaps._tcp`, `_submission._tcp` | Prioridade / peso / porta / alvo | Descoberta automática de portas de e-mail | **DNS Only (nuvem cinza)** |
| `TXT` | `@` | `google-site-verification=...`, `MS=...` | Verificação Search Console / Microsoft 365 | **DNS Only (nuvem cinza)** |

> **Regra de ouro:** registros `A`/`AAAA`/`CNAME` ligados a **e-mail, DKIM, `autodiscover`, `mail`, `webmail`, `smtp`, `imap`, `pop`** devem ficar **SEMPRE em `DNS Only` (nuvem cinza)** na Cloudflare. Ativar a nuvem laranja (`Proxied`) nesses hosts quebra o recebimento/envio de e-mails, renovação de SSL do provedor e validação DKIM.

### Passo 2 — Migrar DNS para a Cloudflare (Recomendado)

1. No **Cloudflare Dashboard**, clique em **Add a domain** → informe `arquiteturadesign.arq.br` → selecione o plano **Free**.
2. A Cloudflare fará uma varredura automática, **mas ela frequentemente perde seletores `DKIM`, `DMARC`, `autodiscover` ou subdomínios de verificação**. Compare linha por linha com o inventário do Passo 1 e **crie manualmente qualquer registro faltante**, preservando prioridades `MX` e TTLs.
3. Confirme que **todos** os registros `MX`, `TXT` (`SPF`, `DKIM`, `DMARC`), `CNAME` de `DKIM`/`autodiscover`/`webmail` e `SRV` estão em **`DNS Only` (nuvem cinza)**.
4. **Remova os registros antigos do Wix** apenas para o site (`@` e `www` apontando para IPs/CNAMEs `wixdns.net`) — **não toque** em nenhum registro de e-mail.
5. Anote os dois nameservers atribuídos pela Cloudflare (ex.: `ana.ns.cloudflare.com` e `ben.ns.cloudflare.com`).
6. No painel do **Registro.br** (conta responsável por `arquiteturadesign.arq.br`):
   - Abra o domínio → **DNS** → **Alterar Servidores DNS**.
   - Substitua os servidores atuais pelos dois nameservers da Cloudflare.
   - Salve (a propagação em `.arq.br` costuma levar de 15 minutos a algumas horas; pode chegar a 24 h).
7. Enquanto propaga, **no Cloudflare Pages** → seu projeto (`site-ilka`) → **Custom domains** → **Set up a custom domain**:
   - Adicione **`arquiteturadesign.arq.br`** (a Cloudflare cria o registro `CNAME` com *flattening* no apex, com nuvem laranja).
   - Opcionalmente adicione **`www.arquiteturadesign.arq.br`** e crie uma **Redirect Rule** (`Rules → Redirect Rules`) redirecionando `https://www.arquiteturadesign.arq.br/*` → `https://arquiteturadesign.arq.br/${1}` com status **301** (preservando a URL canônica sem `www`).
8. Em **SSL/TLS** da zona `arquiteturadesign.arq.br`:
   - Modo: **Full (strict)**.
   - Em **Edge Certificates**: ative **Always Use HTTPS**.

### Alternativa — Manter o DNS no Registro.br (ou Wix DNS)

Caso não queira trocar os nameservers do Registro.br para a Cloudflare agora:

- Para o subdomínio `www`: crie um `CNAME` apontando `www` → `<projeto>.pages.dev` (e configure o domínio customizado no Cloudflare Pages).
- Para o domínio raiz (`@` / `arquiteturadesign.arq.br`): o Registro.br **não aceita `CNAME` na raiz** (`apex`). Por isso, para servir o domínio raiz diretamente no Cloudflare Pages com SSL automático e zero custo, **usar os nameservers da Cloudflare (Passo 2 acima) é fortemente recomendado**.
- Se o DNS atual estiver no **Wix DNS**, observe que o painel do Wix só permite gerenciar DNS de um domínio conectado a um plano Premium; migrar os nameservers diretamente no **Registro.br** para a Cloudflare resolve o vínculo e já elimina a dependência do Wix.

### Passo 3 — Testar e-mails imediatamente após a propagação

```bash
# Confirme que MX, SPF e DMARC continuam idênticos após a virada:
dig MX arquiteturadesign.arq.br +short
dig TXT arquiteturadesign.arq.br +short
dig TXT _dmarc.arquiteturadesign.arq.br +short
dig CNAME autodiscover.arquiteturadesign.arq.br +short
```

Envie e receba um e-mail real entre `@arquiteturadesign.arq.br` e uma conta externa (Gmail/Outlook) para validar entrega e assinatura SPF/DKIM.

### Plano de Rollback (se necessário)

Caso precise reverter rapidamente durante a janela de transição, basta restaurar os nameservers antigos no Registro.br usando o inventário salvo no Passo 1. O site anterior não é apagado pelo simples fato de trocar o DNS.

---

## 3. Checklist Pós-Migração

### 3.1. Ativar WhatsApp, Formulário por E-mail e E-mail Público (`src/data/site.ts`)

Todas as integrações externas ficam centralizadas em **um único arquivo**: [`src/data/site.ts`](src/data/site.ts), dentro de `CLIENT_CONFIG`:

```ts
export const CLIENT_CONFIG = {
  whatsappNumber: '5513999999999', // DDI + DDD + número (apenas dígitos)
  formRecipientEmail: 'arquiteturadesign.ilka@gmail.com', // Ativo via FormSubmit AJAX
  web3formsAccessKey: null, // Opcional: sobrescreve o FormSubmit se preenchida
  publicEmail: 'contato@arquiteturadesign.arq.br', // E-mail visível no rodapé/contato
};
```

- **WhatsApp (`whatsappNumber`):** enquanto estiver `null`, nenhum link `wa.me` falso é exibido (o botão usa o telefone fixo `(13) 3271-8264`). Assim que o número real for preenchido, o botão concierge em `#contato`, o botão flutuante e o botão contextual dentro do modal de cada projeto são ativados automaticamente.
- **Formulário gratuito (`formRecipientEmail` — ativo via FormSubmit AJAX):**
  1. Já está configurado para enviar direto para **`arquiteturadesign.ilka@gmail.com`** via `https://formsubmit.co/ajax/arquiteturadesign.ilka@gmail.com` (sem chave e sem backend).
  2. No **primeiro envio** feito a partir de cada domínio (ex.: `benedecti.github.io` e depois `arquiteturadesign.arq.br`), o FormSubmit envia um e-mail único com o botão **"Activate Form"** para a caixa de entrada (ou spam) de destino — basta clicar uma única vez para liberar todos os envios seguintes.
  3. O formulário já possui honeypots anti-spam (`botcheck` e `_honey`), validação client-side acessível e feedback de envio/ativação/fallback.
  4. *Alternativa opcional (`web3formsAccessKey` / Formspree):* se preferir **Web3Forms**, basta colar a `access_key` gratuita em `web3formsAccessKey` (ela tem prioridade automática sobre o FormSubmit).
- **E-mail público (`publicEmail`):** enquanto permanecer `null`, nenhum e-mail inventado aparece na página. Ao preencher, o `mailto:` é renderizado automaticamente no `#contato`.

Após editar `src/data/site.ts`, rode `npm run build` (ou faça `git push` em `main` se conectado ao GitHub).

### 3.2. Pendências Factuais para Confirmar com a Arquiteta

- **Nome comercial (`NAME_DISCREPANCY`):** o brief original mencionou **Ilka Benedecti**, mas o site Wix publicado usa consistentemente **Ilka Celeghin** (título, Hero, legendas das fotos e Pinterest `@ilkabrigitterau`), enquanto `Benedecti` aparece no subdomínio `benedecti.wixsite.com` e no rodapé `© 2017 por Allan Benedecti`. Confirme com a cliente qual nome comercial deve permanecer no título, `<h1>`, rodapé e dados estruturados (`JSON-LD`).
- **Retrato da arquiteta (`LOW_RES_PORTRAIT`):** a foto original (`ilka-celeghin-retrato.jpg`) tem `280×280 px`. Ela está exibida sem upscaling exagerado no layout; se a cliente fornecer uma foto nova em alta resolução (ex.: `1200×1200 px`), basta substituir em `src/assets/`.
- **CAU e fichas técnicas:** número do CAU, metragens (`m²`), anos e bairros específicos foram omitidos por não constarem no Wix original. Caso a cliente queira incluí-los, podem ser adicionados em `src/data/editorial-copy.json` e `src/data/projects.json`.
- **Pixel legado do Google Ads:** o Wix antigo carregava um pixel de conversão do Google AdWords (`google_conversion_id = 853846473`, labels de visita e contato). Ele não foi incluído no novo site para preservar privacidade e performance; caso ainda existam campanhas ativas, reinstale uma tag atual do GA4 / Google Ads via Cloudflare Zaraz ou script assíncrono.

### 3.3. Validação de Redirecionamentos 301 e Arquivos Estáticos

Após o deploy em produção, confirme com `curl`:

```bash
# Arquivos obrigatórios (devem retornar HTTP 200, nunca redirect):
for path in "/" "/llms.txt" "/robots.txt" "/sitemap.xml" "/sitemap-index.xml" "/favicon.svg" "/og-cover.jpg"; do
  echo "$path -> $(curl -sS -o /dev/null -w '%{http_code}' "https://arquiteturadesign.arq.br${path}")"
done

# Redirecionamentos 301 legados (devem retornar HTTP 301 + Location esperado):
for path in "/home" "/arquiteta-ilka/" "/arquiteta-ilka/home" "/popup-o8yxz" "/arquiteta-ilka/popup-o8yxz" "/contato" "/sobre" "/arquiteta" "/projetos" "/galeria" "/portfolio" "/especialidades" "/servicos"; do
  curl -sI "https://arquiteturadesign.arq.br${path}" | grep -iE '^(HTTP/|location:)' | tr '\r\n' ' '
  echo "  [$path]"
done
```

### 3.4. Google Search Console, Sitemap e `/llms.txt`

1. Acesse o **Google Search Console** e verifique a propriedade de domínio **`arquiteturadesign.arq.br`** via registro `TXT` (`DNS Only` na Cloudflare).
2. Em **Sitemaps**, envie:
   - `https://arquiteturadesign.arq.br/sitemap-index.xml`
   - `https://arquiteturadesign.arq.br/sitemap.xml`
3. Use **Inspeção de URL** em `https://arquiteturadesign.arq.br/` e clique em **Solicitar indexação**.
4. Confirme que `https://arquiteturadesign.arq.br/robots.txt` está acessível (HTTP 200) e permite crawlers tradicionais e de IA (`GPTBot`, `OAI-SearchBot`, `PerplexityBot`, `ClaudeBot`, `Google-Extended`, `Applebot-Extended`).
5. Confirme que `https://arquiteturadesign.arq.br/llms.txt` abre em texto UTF-8 (HTTP 200) com resumo factual e links canônicos da arquiteta para mecanismos de busca generativa (GEO).
6. Após 7–14 dias, revise o relatório **Páginas** no Search Console para garantir que nenhuma URL antiga retorne `404` sem redirecionamento.
