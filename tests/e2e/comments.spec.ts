import { test, expect } from '@playwright/test';

test('giscus discussion widget renders on record posts', async ({ page }) => {
  await page.goto('/records');

  const firstPostLink = page.locator('.record-card a').first();
  await expect(firstPostLink).toBeVisible();

  const targetHref = await firstPostLink.getAttribute('href');
  await firstPostLink.click();

  if (targetHref) {
    await expect(page).toHaveURL(new RegExp(`${targetHref.replace(/\//g, '\\/')}$`));
  }

  const commentsSection = page.locator('section#comments');
  await expect(commentsSection).toBeVisible();

  if (await commentsSection.locator('script[src="https://giscus.app/client.js"]').count()) {
    await commentsSection.scrollIntoViewIfNeeded();
    await expect(commentsSection.locator('iframe.giscus-frame')).toBeVisible({ timeout: 20_000 });
  } else {
    const placeholder = commentsSection.locator('.comments__placeholder');
    await expect(placeholder).toBeVisible();
    await expect(placeholder).toHaveText(
      /지금은 댓글을 이용할 수 없어요|Comments are currently unavailable/,
    );
  }
});
