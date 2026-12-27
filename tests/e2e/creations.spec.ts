import { expect, test } from '@playwright/test';

test('creations page connects finished work with its creation journal', async ({ page }) => {
  await page.goto('/creations/');

  await expect(page.getByRole('heading', { level: 1, name: 'AI로 만드는 노래' })).toBeVisible();
  await expect(page.getByRole('heading', { name: '열려라 별문' })).toBeVisible();
  await expect(page.getByRole('heading', { name: '전체 발매곡' })).toBeVisible();
  await expect(page.getByText('지금까지 공개한 15곡이에요.')).toBeVisible();
  const tracks = page.locator('.creation-card');
  await expect(tracks).toHaveCount(14);
  await expect(tracks.first().getByRole('heading')).toHaveText('낮은 달 (시네마틱 록)');
  for (const [title, videoId] of [
    ['낮은 달 (시네마틱 록)', '0GBUQkHWYVg'],
    ['낮은 달 (아트 팝)', 'sFNLXfQpl8s'],
    ['한 박자 늦게', 'wkPPKM1e4AI'],
    ['저 하늘 위로', 'xTjQlRHQNJM'],
    ['별의 문을 열어', 'yhTRxErsl1s'],
    ['별까지 뛰어', 'yTJFe4cemIE'],
    ['단 한 사람의 봄 (Un seul printemps)', 'Wb8npxdQ_fI'],
    ['옆으로 한 칸', '3ZkUEn3EEQo'],
  ]) {
    const track = tracks.filter({ has: page.getByRole('heading', { name: title, exact: true }) });
    const href = `https://www.youtube.com/watch?v=${videoId}`;
    await expect(track.getByRole('heading')).toBeVisible();
    await expect(track.getByRole('link', { name: `${title} YouTube에서 듣기` })).toHaveAttribute(
      'href',
      href,
    );
    await expect(
      track.getByRole('link', { name: 'YouTube에서 듣기', exact: true }),
    ).toHaveAttribute('href', href);
  }
  await expect(page.getByRole('heading', { name: '불은 켜 둬' })).toBeVisible();
  const featured = page.locator('#featured-creation');
  const featuredVideo = 'https://www.youtube.com/watch?v=67RQMj0sfaI';
  await expect(
    featured.getByRole('link', { name: '열려라 별문 YouTube에서 듣기' }),
  ).toHaveAttribute('href', featuredVideo);
  await expect(
    featured.getByRole('link', { name: 'YouTube에서 듣기', exact: true }),
  ).toHaveAttribute('href', featuredVideo);
  const journal = featured.getByRole('link', { name: '만든 과정 읽기' });
  await expect(journal).toHaveAttribute('href', '/records/meta/ai-music-with-suno/');
  await journal.click();
  await expect(page.getByRole('link', { name: /열려라 별문/ })).toHaveAttribute(
    'href',
    featuredVideo,
  );
});

test('creations page has no horizontal overflow on mobile', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 900 });
  await page.goto('/creations/');

  const overflow = await page.evaluate(() =>
    Math.max(
      0,
      document.documentElement.scrollWidth - document.documentElement.clientWidth,
      document.body.scrollWidth - document.body.clientWidth,
    ),
  );

  expect(overflow).toBe(0);
});
