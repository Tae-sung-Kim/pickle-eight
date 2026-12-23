import { MENU_GROUP_NAME_ENUM } from '@pickle-eight/core/menu/menu.constant';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import type { ReactElement } from 'react';
import { ContentWrapperComponent } from '@/components/common/content-wrapper.component';
import { JsonLdComponent } from '@/components/seo/json-ld.component';
import { LottoDrawCardComponent } from '@/features/lotto/draw/components/card.component';
import { lottoRepository } from '@/features/lotto/services/lotto.repository';
import type { LottoDrawType } from '@/features/lotto/types/lotto.type';
import {
  canonicalUrl,
  generateOgImageUrl,
  jsonLdBreadcrumb,
  jsonLdWebSite,
} from '@/lib/seo';

type Params = { draw: string };

/** 정규 숫자 표기만 허용. "1e3"·"0x10"·"007"이 별도 URL로 색인되지 않게 한다 */
function isValidDraw(draw: string): boolean {
  return /^[1-9]\d{0,4}$/.test(draw);
}

export async function generateMetadata({
  params,
}: {
  params: Promise<Params>;
}): Promise<Metadata> {
  const { draw } = await params;
  const valid = isValidDraw(draw);
  const url = canonicalUrl(`/${MENU_GROUP_NAME_ENUM.LOTTO}/${draw}`);
  const baseTitle = valid
    ? `로또 ${draw}회차 - 당첨번호 상세`
    : '로또 회차 - 잘못된 회차';
  const title = baseTitle;
  const description = valid
    ? `${draw}회차 당첨 번호, 보너스 번호, 추첨일 및 간단 통계를 확인하세요.`
    : '요청하신 회차 값이 올바르지 않습니다.';
  const ogImage = generateOgImageUrl(`/lotto/${draw}`, title);
  return {
    title,
    description,
    alternates: { canonical: url },
    robots: valid
      ? { index: true, follow: true }
      : { index: false, follow: false },
    openGraph: {
      type: 'website',
      url,
      title,
      description,
      images: [ogImage],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [ogImage.url],
    },
    keywords: valid
      ? [
          `로또 ${draw}회차`,
          '로또 당첨 번호',
          '로또 결과',
          '보너스 번호',
          '로또 통계',
        ]
      : ['로또 회차 오류', '잘못된 회차'],
  };
}

export default async function LottoDrawPage({
  params,
}: {
  params: Promise<Params>;
}): Promise<ReactElement> {
  const { draw } = await params;
  if (!isValidDraw(draw)) notFound();
  let data: LottoDrawType | null = null;
  let failed = false;
  try {
    // 서버 렌더링이므로 자기 API를 HTTP로 거치지 않고 DB에서 바로 읽는다
    data = await lottoRepository.getDrawByNumber(Number(draw));
  } catch (e) {
    // DB 장애는 404가 아니라 안내 화면(아래)으로 보여 준다
    console.error(e);
    failed = true;
  }
  // 오류 없이 비었으면 아직 없는 회차다. 빈 페이지가 색인되지 않게 404
  if (data === null && !failed) notFound();

  const pageUrl = canonicalUrl(`/${MENU_GROUP_NAME_ENUM.LOTTO}/${draw}`);

  const crumbs = jsonLdBreadcrumb([
    { name: 'Home', item: canonicalUrl('/') },
    { name: `${draw}회차`, item: pageUrl },
  ]);

  const webPage = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: `로또 ${draw}회차 - 당첨번호 상세`,
    url: pageUrl,
    description: `${draw}회차 당첨 번호, 보너스 번호, 추첨일 및 간단 통계를 확인하세요.`,
  } as const;

  return (
    <ContentWrapperComponent type={MENU_GROUP_NAME_ENUM.LOTTO}>
      <JsonLdComponent data={[jsonLdWebSite(), crumbs, webPage]} />

      {!data && (
        <>
          <h1 className="text-2xl font-bold tracking-tight">{draw}회차 상세</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            데이터를 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.
          </p>
        </>
      )}
      {data && (
        <div className="mx-auto max-w-5xl p-8">
          <LottoDrawCardComponent
            drawNumber={data.drawNumber}
            drawDate={data.drawDate}
            numbers={data.numbers}
            bonusNumber={data.bonusNumber}
            firstWinCount={data.firstWinCount}
            firstPrizeAmount={data.firstPrizeAmount}
            totalSalesAmount={data.totalSalesAmount}
          />
        </div>
      )}
    </ContentWrapperComponent>
  );
}
