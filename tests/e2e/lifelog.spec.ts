import { expect, test, type Locator } from '@playwright/test';

test('creates a daily log, persists it, updates the dashboard, and renders the scene', async ({
  page,
}, testInfo) => {
  await page.goto('/');

  const note = `E2E persistence ${testInfo.project.name}`;
  await page.getByLabel('Mood exact score').fill('9');
  await page.getByLabel('Gym exact score').fill('7');
  await page.getByLabel('Work exact score').fill('8');
  await page.getByLabel('AI Safety Research exact score').fill('10');
  await page.getByLabel('Books exact score').fill('6');
  await page.getByLabel('Socializing exact score').fill('7');
  await page.getByLabel('What happened today').fill(note);
  await page.getByLabel(/Dream/).fill('A castle jumped regions.');
  await page.getByRole('button', { name: 'Save' }).click();

  await expect(page.getByText('470 XP')).toBeVisible();
  await expect(page.getByLabel('Life dashboard')).toContainText('Recent run');
  await expect(page.getByRole('img', { name: 'Daily score chart' })).toBeVisible();

  await page.reload();

  await expect(page.getByLabel('What happened today')).toHaveValue(note);
  await expect(page.getByLabel(/Dream/)).toHaveValue('A castle jumped regions.');
  await expect(page.getByText('470 XP')).toBeVisible();

  const canvas = page.locator('canvas[data-lifelog-scene="true"]');
  await expect(canvas).toBeVisible();
  const sceneScreenshot = await page.locator('.life-scene-panel').screenshot();
  const firstFrame = await readCanvasStats(canvas);
  await page.waitForTimeout(500);
  const secondFrame = await readCanvasStats(canvas);

  expect(sceneScreenshot.byteLength).toBeGreaterThan(4_000);
  expect(firstFrame.width).toBeGreaterThan(120);
  expect(firstFrame.height).toBeGreaterThan(120);
  expect(firstFrame.ok).toBe(true);
  expect(Math.abs(firstFrame.checksum - secondFrame.checksum)).toBeGreaterThan(0);
});

async function readCanvasStats(canvas: Locator) {
  return canvas.evaluate((element) => {
    const canvasElement = element as HTMLCanvasElement;
    const context =
      canvasElement.getContext('webgl2', { preserveDrawingBuffer: true }) ??
      canvasElement.getContext('webgl', { preserveDrawingBuffer: true });

    if (!context) {
      return { ok: false, width: 0, height: 0, brightPixels: 0, checksum: 0 };
    }

    const width = context.drawingBufferWidth;
    const height = context.drawingBufferHeight;
    const pixels = new Uint8Array(width * height * 4);
    context.readPixels(0, 0, width, height, context.RGBA, context.UNSIGNED_BYTE, pixels);
    let brightPixels = 0;
    let checksum = 0;

    for (let index = 0; index < pixels.length; index += 4) {
      if (pixels[index] + pixels[index + 1] + pixels[index + 2] > 45 && pixels[index + 3] > 0) {
        brightPixels += 1;
      }
      checksum = (checksum + pixels[index] * 3 + pixels[index + 1] * 5 + pixels[index + 2] * 7) % 1_000_000_007;
    }

    return { ok: brightPixels > width * height * 0.02, width, height, brightPixels, checksum };
  });
}
