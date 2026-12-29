import type { ImageMetadata } from 'astro';
import { getImage } from 'astro:assets';
import editorialCopy from './editorial-copy.json';

const projectAssetModules = import.meta.glob<{ default: ImageMetadata }>(
  '../assets/projetos/**/*.{png,jpg,jpeg}',
  { eager: true }
);

function resolveProjectImage(rawOrTrimmedPath: string): ImageMetadata {
  const marker = rawOrTrimmedPath.includes('/trimmed-assets/')
    ? '/trimmed-assets/'
    : '/raw-assets/';
  const rel = rawOrTrimmedPath.split(marker)[1];
  if (!rel) {
    throw new Error(`Invalid asset path: ${rawOrTrimmedPath}`);
  }
  const key = `../assets/${rel}`;
  const jpgKey = key.replace(/\.(png|jpeg)$/i, '.jpg');
  const mod = projectAssetModules[key] ?? projectAssetModules[jpgKey];
  if (!mod?.default) {
    throw new Error(`Asset not found in src/assets: ${key}`);
  }
  return mod.default;
}

export interface PortfolioPhotoEntry {
  id: string;
  image: ImageMetadata;
  alt: string;
  caption: string;
  orientation: 'landscape' | 'portrait' | 'square';
  width: number;
  height: number;
  role: 'cover' | 'gallery';
}

export interface PortfolioProject {
  slug: string;
  category: string;
  categoryLabel: string;
  title: string;
  subtitle: string;
  summary: string;
  description: string;
  layoutHint: string;
  featured: boolean;
  specs: {
    tipologia: string;
    ambientes: string[];
    localizacao: string | null;
    areaM2: string | null;
    ano: string | null;
    cliente: string | null;
  };
  cover: PortfolioPhotoEntry;
  photos: PortfolioPhotoEntry[];
}

export const PORTFOLIO_CATEGORIES = editorialCopy.portfolio.categories;

export const PORTFOLIO_PROJECTS: PortfolioProject[] = editorialCopy.portfolio.projects.map((p) => {
  const coverImage = resolveProjectImage(p.cover.path);
  return {
    slug: p.slug,
    category: p.category,
    categoryLabel: p.category_label,
    title: p.title,
    subtitle: p.subtitle,
    summary: p.summary,
    description: p.description,
    layoutHint: p.layout_hint,
    featured: p.featured,
    specs: {
      tipologia: p.specs.tipologia,
      ambientes: p.specs.ambientes,
      localizacao: p.specs.localizacao,
      areaM2: p.specs.area_m2,
      ano: p.specs.ano,
      cliente: p.specs.cliente,
    },
    cover: {
      id: p.cover.id,
      image: coverImage,
      alt: p.cover.alt,
      caption: p.cover.caption,
      orientation: p.cover.orientation as 'landscape' | 'portrait' | 'square',
      width: coverImage.width,
      height: coverImage.height,
      role: 'cover',
    },
    photos: p.photos.map((photo) => {
      const img = resolveProjectImage(photo.path);
      return {
        id: photo.id,
        image: img,
        alt: photo.alt,
        caption: photo.caption,
        orientation: photo.orientation as 'landscape' | 'portrait' | 'square',
        width: img.width,
        height: img.height,
        role: photo.role === 'cover' ? 'cover' : 'gallery',
      };
    }),
  };
});

export interface LightboxPhotoPayload {
  id: string;
  avifSrc: string;
  webpSrc: string;
  thumbWebpSrc: string;
  width: number;
  height: number;
  alt: string;
  caption: string;
  orientation: 'landscape' | 'portrait' | 'square';
}

export interface LightboxProjectPayload {
  slug: string;
  category: string;
  categoryLabel: string;
  title: string;
  subtitle: string;
  description: string;
  specs: {
    label: string;
    value: string;
  }[];
  photos: LightboxPhotoPayload[];
}

/**
 * Generates build-time optimized AVIF + WebP URLs for every unique gallery photo
 * so the <dialog> can lazily inject <picture> elements ONLY when a project opens.
 */
export async function buildLightboxPayload(): Promise<LightboxProjectPayload[]> {
  return Promise.all(
    PORTFOLIO_PROJECTS.map(async (project) => {
      const optimizedPhotos: LightboxPhotoPayload[] = await Promise.all(
        project.photos.map(async (photo) => {
          const targetWidth = Math.min(photo.width, 1200);
          const thumbWidth = Math.min(photo.width, 160);

          const [avif, webp, thumbWebp] = await Promise.all([
            getImage({ src: photo.image, width: targetWidth, format: 'avif', quality: 56 }),
            getImage({ src: photo.image, width: targetWidth, format: 'webp', quality: 80 }),
            getImage({ src: photo.image, width: thumbWidth, format: 'webp', quality: 68 }),
          ]);

          return {
            id: photo.id,
            avifSrc: avif.src,
            webpSrc: webp.src,
            thumbWebpSrc: thumbWebp.src,
            width: Number(webp.attributes.width ?? photo.width),
            height: Number(webp.attributes.height ?? photo.height),
            alt: photo.alt,
            caption: photo.caption,
            orientation: photo.orientation,
          };
        })
      );

      // Build strictly factual specification sheet (omit null fields!)
      const specs: { label: string; value: string }[] = [
        { label: 'Categoria', value: project.categoryLabel },
        { label: 'Tipologia', value: project.specs.tipologia },
      ];

      if (project.specs.ambientes.length > 0) {
        specs.push({ label: 'Ambientes', value: project.specs.ambientes.join(' · ') });
      }
      if (project.specs.localizacao) {
        specs.push({ label: 'Localização', value: project.specs.localizacao });
      }
      if (project.specs.areaM2) {
        specs.push({ label: 'Área', value: project.specs.areaM2 });
      }
      if (project.specs.ano) {
        specs.push({ label: 'Ano', value: project.specs.ano });
      }
      if (project.specs.cliente) {
        specs.push({ label: 'Cliente', value: project.specs.cliente });
      }
      specs.push({
        label: 'Acervo',
        value: `${project.photos.length} ${project.photos.length === 1 ? 'fotografia' : 'fotografias'}`,
      });

      return {
        slug: project.slug,
        category: project.category,
        categoryLabel: project.categoryLabel,
        title: project.title,
        subtitle: project.subtitle,
        description: project.description,
        specs,
        photos: optimizedPhotos,
      };
    })
  );
}
