import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach, beforeAll, vi } from 'vitest';

function installMediaMocks() {
  if (typeof HTMLMediaElement === 'undefined') {
    return;
  }

  Object.defineProperty(HTMLMediaElement.prototype, 'play', {
    configurable: true,
    value: vi.fn().mockResolvedValue(undefined),
  });
  Object.defineProperty(HTMLMediaElement.prototype, 'pause', {
    configurable: true,
    value: vi.fn(),
  });
}

beforeAll(() => {
  installMediaMocks();
});

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
  installMediaMocks();
});
