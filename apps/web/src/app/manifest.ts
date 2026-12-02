import type { MetadataRoute } from 'next';
import { SITE_NAME } from '@/lib/seo';

/** 홈 화면에 추가할 때 쓰는 정보만 둔다. 서비스 워커·오프라인·알림은 쓰지 않는다. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: SITE_NAME,
    short_name: SITE_NAME,
    start_url: '/',
    display: 'standalone',
    background_color: '#ffffff',
    theme_color: '#ffffff',
    icons: [
      { src: '/icon.png', sizes: '192x192', type: 'image/png' },
      { src: '/icon.svg', sizes: 'any', type: 'image/svg+xml' },
    ],
  };
}
