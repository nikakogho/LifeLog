import { expect, test, type Page } from '@playwright/test';

test('creates a daily log, persists it, updates the dashboard, and shows the 2D world', async ({
  page,
}, testInfo) => {
  await page.goto('/?scene=castle-courtyard');

  await expect(page.getByLabel('Fantasy world focus')).toBeVisible();
  await expect(page.locator('.world-backdrop')).toHaveAttribute('data-scene', 'castle-courtyard');
  await expect(page.locator('audio[data-scene-audio="castle-courtyard"]')).toHaveAttribute(
    'src',
    '/audio/light_rain.wav',
  );
  expect(await page.locator('.rain-drop').count()).toBeGreaterThan(18);
  await expect(page.getByRole('button', { name: /disable sound|enable sound/i })).toBeVisible();
  await expect(page.getByRole('img', { name: 'History banner chart' })).toHaveCount(0);
  await page.getByRole('button', { name: 'Recent run' }).click();
  await expect(page.getByLabel('Recent run panel')).toBeVisible();
  await page.getByRole('button', { name: 'Open daily log' }).click();

  const note = `E2E persistence ${testInfo.project.name}`;
  await setScore(page, 'Mood', 9);
  await setScore(page, 'Gym', 7);
  await setScore(page, 'Work', 8);
  await setScore(page, 'AI Safety Research', 10);
  await setScore(page, 'Books', 6);
  await setScore(page, 'Socializing', 7);
  await expect(page.getByLabel('Mood exact score')).toHaveCount(0);
  await page.getByLabel(/Dream/).fill('A castle jumped regions.');
  await page.getByLabel('What happened today').fill(note);
  await page.getByRole('button', { name: 'Save' }).click();

  await expect(page.getByText('470 XP')).toBeVisible();
  await expect(page.getByLabel('Life dashboard')).toContainText('Recent run');
  await expect(page.getByRole('img', { name: 'Daily score chart' })).toBeVisible();

  await page.reload();

  await expect(page.getByLabel('Fantasy world focus')).toBeVisible();
  await expect(page.getByLabel('Today summary')).toContainText(note);
  await page.getByRole('button', { name: 'Open daily log' }).click();
  await expect(page.getByLabel('What happened today')).toHaveValue(note);
  await expect(page.getByLabel(/Dream/)).toHaveValue('A castle jumped regions.');
  await expect(page.getByText('470 XP')).toBeVisible();

  await expect(page.locator('canvas')).toHaveCount(0);
  await expect(page.locator('.world-backdrop')).toHaveCSS('position', 'fixed');
  await expect(page.locator('.world-backdrop')).toHaveAttribute('data-environment', /sunny|rainy|snowy|muddy|slime/);
  const backdropScreenshot = await page.locator('.world-backdrop').screenshot();
  expect(backdropScreenshot.byteLength).toBeGreaterThan(4_000);

  await page.getByRole('button', { name: 'Close journal' }).click();
  await expect(page.getByLabel('Fantasy world focus')).toBeVisible();
  await expect(page.getByLabel('Today summary')).toContainText(note);
  await expect(page.getByRole('img', { name: 'History banner chart' })).toHaveCount(0);
  await page.getByRole('button', { name: 'Recent run' }).click();
  await expect(page.getByLabel('Recent run panel')).toBeVisible();
  await expect(page.getByRole('img', { name: 'History banner chart' })).toBeVisible();

  await page.getByRole('button', { name: 'Open daily log' }).click();
  await expect(page.getByLabel('Daily scores')).toBeVisible();
});

test('loads the cyber lab scene with its own art, audio, and overlay layout', async ({ page }) => {
  await page.goto('/?scene=cyber-lab');

  await expect(page.locator('.world-backdrop')).toHaveAttribute('data-scene', 'cyber-lab');
  await expect(
    page.getByRole('img', { name: 'Cyberpunk laboratory bench overlooking a neon city at night' }),
  ).toBeVisible();
  await expect(page.locator('.world-focus')).toHaveClass(/layout-cyber-lab/);
  await expect(page.locator('audio[data-scene-audio="cyber-lab"]')).toHaveAttribute(
    'src',
    '/audio/cyber-lab-hum.wav',
  );

  await expect(page.getByLabel('Recent run panel')).toBeVisible();
  await page.getByRole('button', { name: 'Open daily log' }).click();
  await expect(page.getByLabel('Daily scores')).toBeVisible();
});

test('loads the lava pit scene with embers, audio, and direct overlays', async ({ page }) => {
  await page.goto('/?scene=lava-pit');

  await expect(page.locator('.world-backdrop')).toHaveAttribute('data-scene', 'lava-pit');
  await expect(page.getByRole('img', { name: 'Volcanic lava pit fortress with spikes and a skeletal dragon' })).toBeVisible();
  await expect(page.locator('.world-focus')).toHaveClass(/layout-lava-pit/);
  await expect(page.locator('audio[data-scene-audio="lava-pit"]')).toHaveAttribute('src', '/audio/lava-rumble.wav');
  await expect(page.locator('.ember-spark')).toHaveCount(9);
  await expect(page.getByLabel('Recent run panel')).toBeVisible();
  await page.getByRole('button', { name: 'Open daily log' }).click();
  await expect(page.getByLabel('Daily scores')).toBeVisible();
});

async function setScore(page: Page, label: string, score: number) {
  await page.getByRole('slider', { name: `${label} score` }).evaluate((element, nextScore) => {
    const input = element as HTMLInputElement;
    const valueSetter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')?.set;
    valueSetter?.call(input, String(nextScore));
    input.dispatchEvent(new Event('input', { bubbles: true }));
    input.dispatchEvent(new Event('change', { bubbles: true }));
  }, score);
  await expect(page.getByLabel(`${label} score value`)).toHaveText(String(score));
}
