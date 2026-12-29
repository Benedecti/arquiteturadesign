/**
 * SEO Técnico & GEO (Generative Engine Optimization)
 * Site: Ilka Celeghin — Arquitetura & Design (https://arquiteturadesign.arq.br)
 *
 * Módulo TypeScript autocontido (sem dependências externas nem acesso ao filesystem),
 * pronto para importação direta em Astro 5 (`src/layouts/BaseLayout.astro`).
 *
 * Fidelidade factual: todos os dados refletem exclusivamente o acervo confirmado
 * em `/home/antigravity/extraction/wix-data.json` e `editorial-copy.json`.
 * Campos ausentes no Wix original (WhatsApp, e-mail público, CEP, CAU, m²,
 * anos das obras e redes sociais além do Pinterest) são omitidos intencionalmente.
 *
 * Nota técnica sobre Schema.org (V30.1):
 * - `schema.org/Architect` NÃO existe no vocabulário oficial Schema.org e
 *   `ProfessionalService` foi depreciado. O estúdio é modelado como `LocalBusiness`
 *   (subtipo válido de `Organization` e `Place`, elegível ao Rich Results Test),
 *   enriquecido com `knowsAbout`, `hasOfferCatalog` (`Service`) e vínculo direto
 *   à entidade `Person` de Ilka Celeghin (`jobTitle: "Arquiteta e Designer"`).
 */

export const SITE_URL = 'https://arquiteturadesign.arq.br' as const;
export const CANONICAL_URL = `${SITE_URL}/` as const;
export const LEGACY_WIX_URL = 'https://benedecti.wixsite.com/arquiteta-ilka' as const;
export const OG_IMAGE_PATH = '/og-cover.jpg' as const;
export const OG_IMAGE_URL = `${SITE_URL}${OG_IMAGE_PATH}` as const;
export const LLMS_TXT_URL = `${SITE_URL}/llms.txt` as const;
export const PINTEREST_URL = 'https://br.pinterest.com/ilkabrigitterau/' as const;

export const ENTITY_IDS = {
  website: `${SITE_URL}/#website`,
  webpage: `${SITE_URL}/#webpage`,
  primaryImage: `${SITE_URL}/#primaryimage`,
  studio: `${SITE_URL}/#studio`,
  person: `${SITE_URL}/#ilka-celeghin`,
  portfolio: `${SITE_URL}/#portfolio`,
  faq: `${SITE_URL}/#faq`,
} as const;

export interface SeoMetaConfig {
  readonly siteUrl: string;
  readonly siteName: string;
  readonly title: string;
  readonly description: string;
  readonly canonical: string;
  readonly robots: string;
  readonly lang: string;
  readonly locale: string;
  readonly themeColor: string;
  readonly author: string;
  readonly keywords: readonly string[];
  readonly geo: {
    readonly region: string;
    readonly placename: string;
  };
  readonly openGraph: {
    readonly type: 'website';
    readonly locale: string;
    readonly siteName: string;
    readonly title: string;
    readonly description: string;
    readonly url: string;
    readonly image: {
      readonly url: string;
      readonly path: string;
      readonly width: 1200;
      readonly height: 630;
      readonly type: 'image/jpeg';
      readonly alt: string;
    };
  };
  readonly twitter: {
    readonly card: 'summary_large_image';
    readonly title: string;
    readonly description: string;
    readonly image: string;
    readonly imageAlt: string;
  };
  readonly alternates: {
    readonly canonical: string;
    readonly llmsTxt: string;
  };
}

export const SEO_META: SeoMetaConfig = {
  siteUrl: SITE_URL,
  siteName: 'Ilka Celeghin — Arquitetura & Design',
  title: 'Ilka Celeghin — Arquitetura & Design | Santos, SP',
  description:
    'Arquitetura e design de interiores em Santos, SP. Ilka Celeghin (FAU Santos, 1985) assina projetos residenciais, escritórios e clínicas sob medida.',
  canonical: CANONICAL_URL,
  robots: 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1',
  lang: 'pt-BR',
  locale: 'pt_BR',
  themeColor: '#171614',
  author: 'Ilka Celeghin',
  keywords: [
    'arquiteta em Santos',
    'escritório de arquitetura em Santos',
    'design de interiores Santos',
    'Ilka Celeghin',
    'arquitetura residencial Santos',
    'arquitetura corporativa Santos',
    'projeto de consultório Santos',
    'FAU Santos',
  ],
  geo: {
    region: 'BR-SP',
    placename: 'Santos',
  },
  openGraph: {
    type: 'website',
    locale: 'pt_BR',
    siteName: 'Ilka Celeghin — Arquitetura & Design',
    title: 'Ilka Celeghin — Arquitetura & Design | Santos, SP',
    description:
      'Arquitetura e design de interiores em Santos, SP. Ilka Celeghin (FAU Santos, 1985) assina projetos residenciais, escritórios e clínicas sob medida.',
    url: CANONICAL_URL,
    image: {
      url: OG_IMAGE_URL,
      path: OG_IMAGE_PATH,
      width: 1200,
      height: 630,
      type: 'image/jpeg',
      alt: 'Vista monocromática em espiral do Museu Solomon Robert Guggenheim, referência arquitetônica da capa de Ilka Celeghin — Arquitetura & Design',
    },
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Ilka Celeghin — Arquitetura & Design | Santos, SP',
    description:
      'Arquitetura e design de interiores em Santos, SP. Ilka Celeghin (FAU Santos, 1985) assina projetos residenciais, escritórios e clínicas sob medida.',
    image: OG_IMAGE_URL,
    imageAlt:
      'Vista monocromática em espiral do Museu Solomon Robert Guggenheim, referência arquitetônica da capa de Ilka Celeghin — Arquitetura & Design',
  },
  alternates: {
    canonical: CANONICAL_URL,
    llmsTxt: LLMS_TXT_URL,
  },
};

export interface PortfolioSchemaEntry {
  readonly slug: string;
  readonly title: string;
  readonly subtitle: string;
  readonly categoryLabel: string;
  readonly description: string;
  readonly environments: readonly string[];
}

export const PORTFOLIO_SERIES: readonly PortfolioSchemaEntry[] = [
  {
    slug: 'residencia-living-integrado',
    title: 'Living Integrado & Sala de Jantar',
    subtitle: 'Residência · Convivência, Madeira e Luz Natural',
    categoryLabel: 'Residências',
    description:
      'Neste conjunto residencial extraído do portfólio de Ilka Celeghin, a área social privilegia a fluidez entre estar, jantar e terraço. O mobiliário de linhas calmas, os acabamentos em madeira e fibra natural, o forro trabalhado e o plano de luz difusa criam uma atmosfera íntima e contemporânea, equilibrando estética e conforto no cotidiano.',
    environments: ['Sala de Estar', 'Sala Living', 'Sala de Jantar'],
  },
  {
    slug: 'escritorio-corporativo',
    title: 'Escritório Corporativo Completo',
    subtitle: 'Escritórios · Precisão Funcional, Vidro e Grafite',
    categoryLabel: 'Escritórios',
    description:
      'A série corporativa reúne os diferentes núcleos de um escritório planejado de ponta a ponta. A bancada curva da recepção, a transparência do vidro emoldurado em grafite, a marcenaria sob medida e a distinção clara entre espera, trabalho, reunião, copa e relaxamento traduzem a abordagem técnico-econômica e estética da arquiteta.',
    environments: [
      'Recepção',
      'Sala de Espera',
      'Sala Executiva',
      'Ambiente de Trabalho',
      'Sala de Reuniões',
      'Copa',
      'Sala de Relaxamento',
      'Ambiente Privado',
    ],
  },
  {
    slug: 'clinica-recepcao-atendimento',
    title: 'Clínica — Recepção, Espera & Atendimento',
    subtitle: 'Clínicas & Consultórios · Acolhimento e Sobriedade',
    categoryLabel: 'Clínicas e Consultórios',
    description:
      'Espaços de saúde pedem equilíbrio delicado entre rigor funcional e conforto humano. A recepção curva revestida em lâmina de madeira clara e vidro, as salas de espera em paleta quente e a sala de atendimento privativa criam uma atmosfera tranquila, organizada e atemporal.',
    environments: ['Recepção', 'Sala de Espera', 'Escritório / Sala de Consulta'],
  },
  {
    slug: 'residencia-sala-terrosa',
    title: 'Sala de Estar em Tons Terrosos',
    subtitle: 'Residência · Fibras Naturais e Iluminação Cênica',
    categoryLabel: 'Residências',
    description:
      'Composição residencial guiada por materiais táteis: poltrona em fibra natural trançada, recamier estofado em tecido de padrão sutil, painel circular em madeira esculpida e luminária vertical de chão. A iluminação cênica valoriza as camadas terrosas do ambiente.',
    environments: ['Sala de Estar'],
  },
  {
    slug: 'residencia-cozinha-adega',
    title: 'Cozinha, Adega & Apoios Sociais',
    subtitle: 'Residência · Gastronomia, Lavabo e Hall',
    categoryLabel: 'Residências',
    description:
      'Um recorte dedicado aos ambientes de serviço e acolhimento residencial da galeria de Ilka Celeghin. Pedra escura, vidro, inox e madeira se alternam entre cozinha, adega sob medida com prateleiras em vidro, lavabo em tons minerais e hall de entrada com nicho retroiluminado.',
    environments: ['Cozinha', 'Adega', 'Lavabo', 'Hall de Entrada'],
  },
  {
    slug: 'residencia-suite-closet',
    title: 'Suíte Master & Closet do Casal',
    subtitle: 'Residência · Conforto Íntimo e Marcenaria',
    categoryLabel: 'Residências',
    description:
      'Os espaços íntimos revelam duas atmosferas distintas da atuação residencial de Ilka Celeghin: a suíte clara com lustre de cristal, vista aberta e paleta rosada suave, o estar íntimo de tom mineral acolhedor e o closet de casal com ilha central de tampo de vidro e gaveteiros planejados.',
    environments: ['Quarto de Casal', 'Closet de Casal'],
  },
  {
    slug: 'consultorio-odontologico',
    title: 'Consultório Odontológico',
    subtitle: 'Clínicas & Consultórios · Ergonomia e Clareza',
    categoryLabel: 'Clínicas e Consultórios',
    description:
      'Um ambiente clínico pensado para precisão ergonômica e leveza visual. O consultório tira partido das janelas de canto e dos planos brancos contínuos para ampliar a luminosidade, complementado por bancada técnica linear de apoio e esterilização.',
    environments: ['Sala de Atendimento Odontológico', 'Bancada de Apoio / Laboratório'],
  },
  {
    slug: 'residencia-area-externa',
    title: 'Área Externa & Paisagismo',
    subtitle: 'Residência · Deck de Madeira e Jardim',
    categoryLabel: 'Residências',
    description:
      'A intervenção externa articula deck de madeira ripada, toldo leve de proteção solar, vasos claros e maciços verdes junto à fachada, convertendo a circulação externa em recanto de contemplação.',
    environments: ['Deck Externo', 'Jardim / Paisagismo'],
  },
];

export interface FaqSchemaEntry {
  readonly question: string;
  readonly answer: string;
}

/**
 * Perguntas e respostas espelhadas literalmente de `editorial-copy.json` (`faq.items`)
 * para paridade total entre o DOM visível (`#faq`) e o schema `FAQPage`.
 */
export const FAQ_ITEMS: readonly FaqSchemaEntry[] = [
  {
    question: 'Quais tipos de projeto Ilka Celeghin desenvolve?',
    answer:
      'Atuamos em arquitetura, design de interiores e design para três frentes principais: residências (áreas sociais, íntimas, cozinhas, adegas, lavabos e áreas externas com paisagismo), escritórios corporativos e clínicas ou consultórios.',
  },
  {
    question: 'Onde o escritório está localizado?',
    answer:
      'O escritório fica na Av. dos Bancários, 41, cj 11, em Santos — SP. Para confirmar a possibilidade de atendimento em outras cidades da região ou do estado, entre em contato diretamente pelo formulário ou telefone.',
  },
  {
    question: 'É possível contratar arquitetura e design de interiores de forma integrada?',
    answer:
      'Sim. A integração entre arquitetura, interiores e design é a base do trabalho: o espaço é pensado como unidade — do estudo de layout e iluminação até marcenaria, revestimentos e detalhes finais.',
  },
  {
    question: 'Como o escritório equilibra estética, orçamento e sustentabilidade?',
    answer:
      'Cada demanda é analisada sob quatro critérios simultâneos: estética, funções de uso e conforto, sustentabilidade e viabilidade técnico-econômica. Assim, as escolhas de projeto fazem sentido tanto visualmente quanto na execução.',
  },
  {
    question: 'Qual é a formação da arquiteta?',
    answer:
      'Ilka Celeghin é arquiteta formada pela FAU Santos em 1985, com trajetória dedicada ao aprimoramento contínuo nas áreas de arquitetura, interiores e design.',
  },
  {
    question: 'Como posso solicitar uma conversa inicial ou orçamento?',
    answer:
      'Você pode enviar os detalhes do seu espaço pelo formulário desta página (nome, e-mail, assunto e mensagem) ou ligar para (13) 3271-8264. Também é possível acompanhar referências visuais pelo perfil do escritório no Pinterest.',
  },
];

export interface JsonLdGraph {
  readonly '@context': 'https://schema.org';
  readonly '@graph': readonly Record<string, unknown>[];
}

export interface BuildJsonLdOptions {
  /**
   * URL absoluta opcional para o retrato otimizado da arquiteta (quando resolvido em build).
   * Omitir caso não haja URL pública determinística.
   */
  readonly portraitUrl?: string;
  /**
   * Ativar apenas se o frontend renderizar âncoras `id="projeto-<slug>"` em cada card.
   * Por padrão `false`, usando `https://arquiteturadesign.arq.br/#projetos` (garantido).
   */
  readonly useProjectCardAnchors?: boolean;
}

const STUDIO_DESCRIPTION =
  'Escritório de arquitetura e design de interiores em Santos, SP. Formada pela FAU Santos em 1985, Ilka Celeghin assina projetos residenciais, escritórios e clínicas com estética, conforto e viabilidade.';

const SERVICE_DISCIPLINES = [
  {
    name: 'Residências',
    description:
      'Salas de estar e jantar, cozinhas, adegas, suítes, closets, lavabos e áreas externas com paisagismo — pensados para refletir o ritmo de quem habita a casa.',
  },
  {
    name: 'Escritórios',
    description:
      'Recepções, salas executivas, espaços de espera, ambientes de trabalho, reunião, copas e áreas de pausa desenhados com ergonomia e identidade.',
  },
  {
    name: 'Clínicas e Consultórios',
    description:
      'Consultórios médicos e odontológicos, recepções, salas de espera e bancadas de apoio técnico que conciliam serenidade ao paciente e rigor funcional.',
  },
] as const;

const AREA_SERVED_SANTOS = {
  '@type': 'City',
  name: 'Santos',
  containedInPlace: {
    '@type': 'AdministrativeArea',
    name: 'São Paulo',
    containedInPlace: {
      '@type': 'Country',
      name: 'Brasil',
    },
  },
} as const;

export function buildJsonLd(options: BuildJsonLdOptions = {}): JsonLdGraph {
  const { portraitUrl, useProjectCardAnchors = false } = options;

  const primaryImageNode: Record<string, unknown> = {
    '@type': 'ImageObject',
    '@id': ENTITY_IDS.primaryImage,
    url: OG_IMAGE_URL,
    contentUrl: OG_IMAGE_URL,
    width: 1200,
    height: 630,
    encodingFormat: 'image/jpeg',
    caption:
      'Museu Solomon Robert Guggenheim, New York City, NY — US (referência arquitetônica utilizada na abertura do site oficial).',
  };

  const websiteNode: Record<string, unknown> = {
    '@type': 'WebSite',
    '@id': ENTITY_IDS.website,
    url: CANONICAL_URL,
    name: SEO_META.siteName,
    alternateName: 'Arquitetura & Design — Ilka Celeghin',
    description: STUDIO_DESCRIPTION,
    inLanguage: SEO_META.lang,
    publisher: { '@id': ENTITY_IDS.studio },
  };

  const webpageNode: Record<string, unknown> = {
    '@type': 'WebPage',
    '@id': ENTITY_IDS.webpage,
    url: CANONICAL_URL,
    name: SEO_META.title,
    description: SEO_META.description,
    inLanguage: SEO_META.lang,
    isPartOf: { '@id': ENTITY_IDS.website },
    about: { '@id': ENTITY_IDS.studio },
    author: { '@id': ENTITY_IDS.person },
    mainEntity: { '@id': ENTITY_IDS.portfolio },
    hasPart: [{ '@id': ENTITY_IDS.portfolio }, { '@id': ENTITY_IDS.faq }],
    primaryImageOfPage: { '@id': ENTITY_IDS.primaryImage },
    significantLink: `${SITE_URL}/#projetos`,
  };

  const studioNode: Record<string, unknown> = {
    '@type': 'LocalBusiness',
    '@id': ENTITY_IDS.studio,
    name: SEO_META.siteName,
    alternateName: 'Arquitetura & Design',
    description: STUDIO_DESCRIPTION,
    url: CANONICAL_URL,
    telephone: '+55-13-3271-8264',
    image: { '@id': ENTITY_IDS.primaryImage },
    address: {
      '@type': 'PostalAddress',
      streetAddress: 'Av. dos Bancários, 41, cj 11',
      addressLocality: 'Santos',
      addressRegion: 'SP',
      addressCountry: 'BR',
    },
    areaServed: AREA_SERVED_SANTOS,
    sameAs: [PINTEREST_URL],
    knowsAbout: [
      'Arquitetura',
      'Design de Interiores',
      'Design',
      'Residências',
      'Escritórios',
      'Clínicas e Consultórios',
    ],
    founder: { '@id': ENTITY_IDS.person },
    employee: { '@id': ENTITY_IDS.person },
    slogan: 'Arquitetura, interiores e design guiados por sonho, função e permanência.',
    hasOfferCatalog: {
      '@type': 'OfferCatalog',
      name: 'Especialidades em Arquitetura e Design',
      itemListElement: SERVICE_DISCIPLINES.map((discipline) => ({
        '@type': 'Offer',
        itemOffered: {
          '@type': 'Service',
          name: discipline.name,
          serviceType: discipline.name,
          description: discipline.description,
          provider: { '@id': ENTITY_IDS.studio },
          areaServed: AREA_SERVED_SANTOS,
        },
      })),
    },
  };

  const personNode: Record<string, unknown> = {
    '@type': 'Person',
    '@id': ENTITY_IDS.person,
    name: 'Ilka Celeghin',
    jobTitle: 'Arquiteta e Designer',
    description:
      'Arquiteta por formação e vocação, graduada pela FAU Santos em 1985, com atuação em arquitetura, design de interiores e design em Santos, SP.',
    url: `${SITE_URL}/#sobre`,
    alumniOf: {
      '@type': 'CollegeOrUniversity',
      name: 'FAU Santos',
    },
    worksFor: { '@id': ENTITY_IDS.studio },
    sameAs: [PINTEREST_URL],
    knowsAbout: [
      'Arquitetura',
      'Design de Interiores',
      'Design',
      'Residências',
      'Escritórios',
      'Clínicas e Consultórios',
    ],
    ...(portraitUrl ? { image: portraitUrl } : {}),
  };

  const portfolioNode: Record<string, unknown> = {
    '@type': 'ItemList',
    '@id': ENTITY_IDS.portfolio,
    name: 'Portfólio Selecionado — Ilka Celeghin | Arquitetura & Design',
    description:
      'Uma curadoria de trabalhos residenciais, escritórios corporativos e espaços de saúde que refletem o diálogo contínuo entre arquitetura, interiores e design.',
    url: `${SITE_URL}/#projetos`,
    numberOfItems: PORTFOLIO_SERIES.length,
    itemListOrder: 'https://schema.org/ItemListUnordered',
    itemListElement: PORTFOLIO_SERIES.map((project, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      item: {
        '@type': 'CreativeWork',
        '@id': `${SITE_URL}/#projeto-${project.slug}`,
        identifier: project.slug,
        name: project.title,
        alternateName: project.subtitle,
        genre: project.categoryLabel,
        description: project.description,
        keywords: project.environments.join(', '),
        inLanguage: SEO_META.lang,
        url: useProjectCardAnchors
          ? `${SITE_URL}/#projeto-${project.slug}`
          : `${SITE_URL}/#projetos`,
        creator: { '@id': ENTITY_IDS.person },
        publisher: { '@id': ENTITY_IDS.studio },
      },
    })),
  };

  const faqNode: Record<string, unknown> = {
    '@type': 'FAQPage',
    '@id': ENTITY_IDS.faq,
    inLanguage: SEO_META.lang,
    isPartOf: { '@id': ENTITY_IDS.webpage },
    mainEntity: FAQ_ITEMS.map((item) => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.answer,
      },
    })),
  };

  return {
    '@context': 'https://schema.org',
    '@graph': [
      primaryImageNode,
      websiteNode,
      webpageNode,
      studioNode,
      personNode,
      portfolioNode,
      faqNode,
    ],
  };
}

export const JSON_LD_GRAPH: JsonLdGraph = buildJsonLd();

/**
 * Serializa o grafo JSON-LD escapando `<` para evitar quebra de tag `<script>`.
 */
export function serializeJsonLd(options?: BuildJsonLdOptions): string {
  const graph = options ? buildJsonLd(options) : JSON_LD_GRAPH;
  return JSON.stringify(graph).replace(/</g, '\\u003c');
}
