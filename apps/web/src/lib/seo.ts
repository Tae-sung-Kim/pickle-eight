/**
 * SEO utilities for building Next.js metadata and JSON-LD payloads.
 * Code style: English, explicit types, no any.
 */

import type { Metadata } from 'next';
import {
  OG_IMAGE_DEFAULT_GROUP,
  OG_IMAGE_DIR,
  OG_IMAGE_GROUPS,
  OG_IMAGE_HEIGHT,
  OG_IMAGE_WIDTH,
  type OgImageGroupType,
} from '@/constants/og-image.constant';

/** Site base URL derived from env with trailing slash removed */
export const SITE_URL: string = (
  process.env.NEXT_PUBLIC_SITE_URL ?? 'https://pickle-eight.vercel.app'
).replace(/\/+$/, '');

/** Default site name used in titles and OpenGraph */
export const SITE_NAME: string =
  process.env.NEXT_PUBLIC_SITE_NAME ?? '운빨연구소';

/**
 * Build a canonical URL from a pathname.
 * @param pathname - Path starting with '/'
 * @returns absolute canonical URL
 */
export function canonicalUrl(pathname: string): string {
  return `${SITE_URL}${pathname}`;
}

/**
 * Build common metadata for App Router pages.
 * Keeps functions short and single-purpose.
 */
export function buildMetadata(input: {
  title: string;
  description: string;
  pathname: string;
  locale?: string;
  keywords?: string[];
  /** OG 이미지 대체 텍스트. 생략하면 title. 이미지는 경로 그룹 PNG */
  ogImage?: { alt: string };
}): Metadata {
  const {
    title,
    description,
    pathname,
    locale = 'ko-KR',
    keywords,
    ogImage,
  } = input;
  const url: string = canonicalUrl(pathname);
  const images = [generateOgImageUrl(pathname, ogImage?.alt ?? title)];
  return {
    metadataBase: new URL(SITE_URL),
    // 사이트명은 루트 레이아웃의 title.template이 붙인다
    title,
    description,
    ...(keywords && { keywords }),
    alternates: {
      canonical: url,
      languages: {
        [locale]: url,
      },
    },
    openGraph: {
      type: 'website',
      url,
      title,
      description,
      siteName: SITE_NAME,
      locale,
      images,
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images,
    },
    robots: {
      index: true,
      follow: true,
    },
  } as const;
}

// ---------- JSON-LD builders ----------

/** "WebSite" JSON-LD for Sitelinks SearchBox eligibility */
export function jsonLdWebSite(): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: SITE_NAME,
    url: SITE_URL,
    potentialAction: {
      '@type': 'SearchAction',
      target: `https://www.google.com/search?q=site:${SITE_URL}+{search_term_string}`,
      'query-input': 'required name=search_term_string',
    },
  } as const;
}

/** Organization JSON-LD for brand/entity signals */
export function jsonLdOrganization(): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: SITE_NAME,
    url: SITE_URL,
    logo: `${SITE_URL}/og-image.svg`,
    sameAs: ['https://github.com/Tae-sung-Kim'],
  } as const;
}

/** BreadcrumbList JSON-LD */
export function jsonLdBreadcrumb(
  pathItems: ReadonlyArray<{ name: string; item: string }>
): Record<string, unknown> {
  const itemListElement = pathItems.map((p, idx) => ({
    '@type': 'ListItem',
    position: idx + 1,
    name: p.name,
    item: p.item,
  }));
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement,
  } as const;
}

/** FAQPage JSON-LD */
export function jsonLdFaq(
  faqs: ReadonlyArray<{ question: string; answer: string }>
): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((f) => ({
      '@type': 'Question',
      name: f.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: f.answer,
      },
    })),
  } as const;
}

/**
 * 경로 접두사로 OG 이미지 그룹을 찾는다. 표 순서대로 첫 일치, 없으면 null.
 * 접두사와 같거나 "접두사/"로 시작하면 일치다.
 */
export function getOgImageGroup(pathname: string): OgImageGroupType | null {
  const path = pathname.split(/[?#]/)[0];
  return (
    OG_IMAGE_GROUPS.find((g) =>
      g.prefixes.some((p) => path === p || path.startsWith(`${p}/`))
    ) ?? null
  );
}

/** 경로의 그룹 PNG 주소. 미등록 경로는 default PNG */
export function generateOgImageUrl(
  pathname: string,
  alt: string
): { url: string; width: number; height: number; alt: string } {
  const group = getOgImageGroup(pathname) ?? OG_IMAGE_DEFAULT_GROUP;
  return {
    url: `${SITE_URL}${OG_IMAGE_DIR}/${group.key}.png`,
    width: OG_IMAGE_WIDTH,
    height: OG_IMAGE_HEIGHT,
    alt,
  };
}
