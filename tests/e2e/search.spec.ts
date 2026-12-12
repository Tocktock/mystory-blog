import { test, expect } from '@playwright/test';

test('site search returns results for known keywords', async ({ page }) => {
  await page.goto('/search');

  await page.waitForSelector('#search input', { timeout: 10000 });
  const searchBox = page.getByLabel('검색어');
  await expect(searchBox).toBeVisible();

  await searchBox.fill('kubernetes');
  await expect.poll(async () => new URL(page.url()).searchParams.get('q')).toBe('kubernetes');
  const results = page.getByRole('list', { name: '검색 결과' }).getByRole('listitem');
  await expect(results.first()).toBeVisible({ timeout: 15000 });
  await expect(results.first()).toContainText(/kubernetes/i);
  await expect(results.first().getByRole('link')).toHaveAttribute(
    'href',
    '/records/kubernetes-on-mac/k3s-with-multipass/',
  );
  await expect(results.first().locator('mark').first()).toContainText(/kubernetes/i);
  await expect(page.getByRole('status')).toContainText(/검색 결과 \d+건/);

  await searchBox.press('Escape');
  await expect(searchBox).toHaveValue('');
  await expect(searchBox).toBeFocused();
  await expect(results).toHaveCount(0);
  expect(new URL(page.url()).searchParams.has('q')).toBe(false);
});

test('site search hydrates results from the q query parameter', async ({ page }) => {
  await page.goto('/search/?q=kubernetes');

  await page.waitForSelector('#search input', { timeout: 10000 });
  const searchBox = page.getByLabel('검색어');
  await expect(searchBox).toBeVisible({ timeout: 10000 });
  await expect(searchBox).toHaveValue('kubernetes');

  const results = page.getByRole('list', { name: '검색 결과' }).getByRole('listitem');
  await expect(results.first()).toBeVisible({ timeout: 15000 });
  await expect(results.first()).toContainText(/kubernetes/i);
});

test('search indexes original material without navigation, listings or error pages', async ({
  page,
}) => {
  await page.goto('/search/');

  const indexedContent = await page.evaluate(async () => {
    const pagefind = await import(/* @vite-ignore */ `${location.origin}/pagefind/pagefind.js`);
    await pagefind.init();
    const searches = await Promise.all(
      ['kubernetes', '만냥이', 'Rust'].map((term) => pagefind.search(term)),
    );
    const results = searches.flatMap(({ results }) => results) as {
      data: () => Promise<{ content: string; url: string }>;
    }[];
    return Promise.all(
      results.map(async (result) => {
        const { content, url } = await result.data();
        return { content, url };
      }),
    );
  });

  expect(indexedContent.map(({ url }) => url)).toEqual(
    expect.arrayContaining([
      '/records/kubernetes-on-mac/k3s-with-multipass/',
      '/manyang-gureum/',
      '/records/backend/moving-a-small-backend-to-rust/',
    ]),
  );
  for (const { content, url } of indexedContent) {
    expect(url).not.toMatch(/^\/(?:404\.html|search\/|tags\/|categories\/|records\/$|series\/$)/);
    expect(content).not.toMatch(
      /본문 바로가기|INDEX \+|CLOSE ×|JI-YONG\.COM|시리즈 전체 보기|PUBLIC_GISCUS_|지금은 댓글을/,
    );
  }
});

test('more results preserve keyboard position and clearing removes only q', async ({ page }) => {
  await page.goto('/search/?q=leetcode&from=archive');
  const results = page.getByRole('list', { name: '검색 결과' }).getByRole('link');
  await expect(results).toHaveCount(5);
  await page.getByRole('button', { name: '더 보기' }).press('Enter');
  await expect(results).toHaveCount(10);
  await expect(results.nth(5)).toBeFocused();
  await page.getByRole('button', { name: '검색어 지우기' }).click();
  await expect(page.getByLabel('검색어')).toBeFocused();
  await expect(results).toHaveCount(0);
  await expect(page).toHaveURL(/\/search\/\?from=archive$/);
});

test('missing search bundle offers working archive links', async ({ page }) => {
  await page.route('**/pagefind/pagefind.js', (route) => route.abort());
  await page.goto('/search/?q=kubernetes');
  await expect(page.getByRole('alert')).toContainText('검색을 불러오지 못했어요');
  await expect(page.getByLabel('검색어')).toBeDisabled();
  await page
    .getByRole('navigation', { name: '다른 방법으로 찾기' })
    .getByRole('link', { name: '기록 목록' })
    .click();
  await expect(page).toHaveURL(/\/records\/$/);
});

test('an interrupted next page keeps the visible results and a focused retry', async ({
  context,
  page,
}) => {
  await page.goto('/search/?q=leetcode');
  const results = page.getByRole('list', { name: '검색 결과' }).getByRole('link');
  await expect(results).toHaveCount(5);
  const firstPage = await results.allTextContents();
  await context.route('**/pagefind/fragment/*.pf_fragment', (route) => route.abort(), { times: 1 });
  await page.getByRole('button', { name: '더 보기' }).press('Enter');
  const retry = page.getByRole('button', { name: '다음 결과 다시 불러오기' });
  await expect(retry).toBeFocused();
  await expect(results).toHaveText(firstPage);
  await retry.press('Enter');
  await expect(results).toHaveCount(10);
  await expect(results.nth(5)).toBeFocused();
  expect((await results.allTextContents()).slice(0, 5)).toEqual(firstPage);
});

test('search recovers when the first index download is interrupted', async ({ context, page }) => {
  // Keep interception active while the worker immediately retries the same URL.
  const downloads: string[] = [];
  await context.route('**/pagefind/index/*.pf_index', (route) => {
    downloads.push(route.request().url());
    return downloads.length === 1 ? route.abort() : route.continue();
  });
  await page.goto('/search/?q=kubernetes');
  await expect(page.locator('#search ol a').first()).toHaveAttribute(
    'href',
    '/records/kubernetes-on-mac/k3s-with-multipass/',
  );
  expect(downloads.filter((url) => url === downloads[0])).toHaveLength(2);
  await expect(page.getByRole('alert')).toBeHidden();
});

for (const query of ['kubernetes', 'kubernetes 맥']) {
  test(`a missing index file cannot report empty or partial results for ${query}`, async ({
    context,
    page,
  }) => {
    // Exercise both Pagefind runtimes. The mixed query also loads a healthy file.
    if (query === 'kubernetes') {
      await page.addInitScript(() => Object.defineProperty(window, 'Worker', { value: undefined }));
    }
    let missing: string | undefined;
    let failedAttempts = 0;
    const downloaded = new Set<string>();
    const index = '**/pagefind/index/*.pf_index';
    await context.route(index, (route) => {
      const url = route.request().url();
      missing ??= url;
      if (url === missing) {
        failedAttempts++;
        return route.fulfill({ status: 503 });
      }
      downloaded.add(url);
      return route.continue();
    });
    await page.goto(`/search/?q=${encodeURIComponent(query)}&from=archive`);
    await expect(page.getByRole('alert')).toContainText('검색을 불러오지 못했어요');
    expect(failedAttempts).toBe(2);
    if (query.includes('맥')) expect(downloaded.size).toBeGreaterThan(0);
    await expect(page.getByRole('status')).toBeEmpty();
    await expect(page.locator('#search ol li')).toHaveCount(0);
    await expect(page.getByRole('link', { name: '기록 목록', exact: true })).toBeVisible();

    await context.unroute(index);
    await page.getByRole('button', { name: '다시 시도', exact: true }).press('Enter');
    await expect(page.locator('#search ol a').first()).toHaveAttribute(
      'href',
      '/records/kubernetes-on-mac/k3s-with-multipass/',
    );
    await expect(page.getByRole('alert')).toBeHidden();
    await expect(page.getByLabel('검색어')).toBeFocused();
    expect(new URL(page.url()).searchParams.get('q')).toBe(query);
    expect(new URL(page.url()).searchParams.get('from')).toBe('archive');
  });
}

test('retrying a failed result keeps the query and restores keyboard focus', async ({
  context,
  page,
}) => {
  await context.route(
    '**/pagefind/fragment/*.pf_fragment',
    (route) => route.fulfill({ status: 503 }),
    { times: 1 },
  );
  await page.goto('/search/?q=kubernetes&from=archive');
  await expect(page.getByRole('alert')).toContainText('검색을 불러오지 못했어요');
  await page.getByRole('button', { name: '다시 시도' }).press('Enter');
  await expect(page.locator('#search ol li').first().locator('mark').first()).toContainText(
    /kubernetes/i,
  );
  await expect(page.getByLabel('검색어')).toBeFocused();
  await expect(page).toHaveURL(/\/search\/\?q=kubernetes&from=archive$/);
  await expect(page.getByRole('alert')).toBeHidden();
  await expect(page.getByRole('button', { name: '다시 시도' })).toBeHidden();
});

test('a spelling suggestion changes the query only when chosen', async ({ page }) => {
  await page.goto('/search/?q=pg+loader&from=archive');
  const input = page.getByLabel('검색어');
  const suggestion = page.getByRole('button', { name: '“pgloader” 검색하기' });
  await expect(suggestion).toBeVisible();
  await expect(input).toHaveValue('pg loader');
  await expect(page).toHaveURL(/\?q=pg\+loader&from=archive$/);
  await suggestion.press('Enter');
  await expect(input).toBeFocused();
  await expect(input).toHaveValue('pgloader');
  await expect(page).toHaveURL(/\?q=pgloader&from=archive$/);
  await expect(page.locator('#search ol a').first()).toHaveAttribute(
    'href',
    '/records/mysql-to-postgres/how-to-use-pgloader/',
  );
  await input.press('Escape');
  await expect(suggestion).toBeHidden();
  await expect(page).toHaveURL(/\?from=archive$/);
});

test('site search no-results copy suggests other ways to browse', async ({ page }) => {
  await page.goto('/search');

  await page.waitForSelector('#search input', { timeout: 10000 });
  const searchBox = page.getByLabel('검색어');
  await searchBox.fill('zzzz-no-record-drawer-0000');

  await expect(page.getByText('검색 결과가 없어요')).toBeVisible({ timeout: 15000 });
  await expect(page.getByText('다른 단어로 찾아보거나 기록과 시리즈를 둘러보세요')).toBeVisible();
  await expect(page.getByRole('alert')).toBeHidden();
  await expect(page.getByRole('button', { name: '다시 시도' })).toBeHidden();
  await expect(page.locator('#search nav a[href="/series/"]')).toBeVisible();
});

test('an ASCII miss skips the full font map until a Korean query needs it', async ({ page }) => {
  await page.goto('/search/?q=zzzz-no-record-drawer-0000');
  await expect(page.getByText('검색 결과가 없어요')).toBeVisible();

  // Check that the browser can resolve a syllable outside the published text.
  const fallbackFaces = () =>
    page.evaluate(async () => (await document.fonts.load('16px "Noto Serif KR"', '힣')).length);
  expect(await fallbackFaces()).toBe(0);
  await page.getByLabel('검색어').fill('힣');
  await expect.poll(fallbackFaces).toBeGreaterThan(0);
});

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('site search exposes a fallback form and guidance', async ({ page }) => {
    await page.goto('/search');

    await expect(page.getByLabel('검색어')).toBeVisible();
    await expect(page.getByRole('button', { name: '검색' })).toBeVisible();
    await expect(page.getByRole('button', { name: '검색' })).toBeDisabled();
    await expect(page.locator('#search nav a[href="/records/"]')).toBeVisible();
    await expect(page.getByText(/검색하려면 JavaScript가 필요해요/)).toBeVisible();
    await expect(page.getByText(/기록 목록이나 시리즈에서 글을 찾아보세요/)).toBeVisible();
  });
});
