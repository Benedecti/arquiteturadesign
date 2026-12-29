import editorialCopy from './editorial-copy.json';

/**
 * Configuracao central de integracoes externas do cliente.
 * Mantenha `null` enquanto o cliente nao fornecer os dados reais —
 * o site nunca exibe links `wa.me` falsos nem endpoints quebrados.
 */
export const CLIENT_CONFIG = {
  /**
   * WhatsApp real com DDI + DDD (somente digitos), ex.: '5513999999999'.
   * Quando preenchido, ativa automaticamente:
   * - CTA concierge no #contato
   * - Botao flutuante apontando para https://wa.me/...
   * - Botao contextual no modal de cada projeto
   */
  whatsappNumber: null as string | null,

  /**
   * Chave publica gratuita do Web3Forms (https://web3forms.com).
   * Basta colar a access_key abaixo para ativar o envio real do formulario #contato.
   */
  web3formsAccessKey: null as string | null,

  /**
   * E-mail de destino do formulario #contato via FormSubmit AJAX
   * (https://formsubmit.co/ajax/<email>) — gratuito e sem necessidade de chave/backend.
   * Nota: no primeiro envio em cada dominio (ex.: GitHub Pages e depois arquiteturadesign.arq.br),
   * o FormSubmit envia um e-mail unico com o botao "Activate Form" para confirmar a caixa postal.
   */
  formRecipientEmail: 'arquiteturadesign.ilka@gmail.com' as string | null,

  /**
   * E-mail publico do escritorio, ex.: 'contato@arquiteturadesign.arq.br'.
   * Omitido da interface enquanto permanecer `null`.
   */
  publicEmail: null as string | null,
};

export function buildWhatsappUrl(message?: string): string | null {
  if (!CLIENT_CONFIG.whatsappNumber) return null;
  const digits = CLIENT_CONFIG.whatsappNumber.replace(/\D/g, '');
  if (!digits) return null;
  const text = message ? `?text=${encodeURIComponent(message)}` : '';
  return `https://wa.me/${digits}${text}`;
}

export const SITE_DATA = {
  brand: editorialCopy.brand,
  seo: editorialCopy.seo,
  navigation: editorialCopy.navigation,
  hero: editorialCopy.hero,
  manifesto: editorialCopy.manifesto,
  services: editorialCopy.services,
  about: {
    ...editorialCopy.about,
    // Exibir apenas credenciais factuais preenchidas (ex.: CAU omitido quando null)
    credentials: editorialCopy.about.credentials.filter(
      (item): item is { label: string; value: string } => typeof item.value === 'string' && item.value.trim().length > 0
    ),
  },
  faq: editorialCopy.faq,
  contact: {
    ...editorialCopy.contact,
    whatsappUrl: buildWhatsappUrl(
      'Olá, Ilka! Gostaria de conversar sobre um projeto de arquitetura e design.'
    ),
    publicEmail: CLIENT_CONFIG.publicEmail,
    formRecipientEmail: CLIENT_CONFIG.formRecipientEmail,
    web3formsAccessKey: CLIENT_CONFIG.web3formsAccessKey,
  },
  portfolioMeta: {
    eyebrow: editorialCopy.portfolio.eyebrow,
    title: editorialCopy.portfolio.title,
    intro: editorialCopy.portfolio.intro,
    categories: editorialCopy.portfolio.categories,
  },
};
