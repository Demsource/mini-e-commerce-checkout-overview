import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach, vi } from 'vitest';

window.scrollTo = vi.fn(); // Not implemented in jsdom

afterEach(() => {
  cleanup();
  localStorage.clear();
  vi.unstubAllGlobals();
});
