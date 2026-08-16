// jest-dom adds custom matchers for asserting on DOM nodes, e.g. expect(el).toBeVisible().
import '@testing-library/jest-dom';
import { vi } from 'vitest';

// Node 20.19+/22.13+ ship an experimental global `localStorage`/`sessionStorage` (backed by
// --localstorage-file, unset here). Vitest's jsdom environment only copies a key from jsdom's
// window onto globalThis when that key isn't already present on globalThis (see
// populateGlobal/getWindowKeys in vitest's jsdom environment) — since Node's experimental
// accessor is already there, `localStorage`/`sessionStorage` never get proxied through to
// jsdom's real, working implementation, and `window.localStorage` ends up undefined too (window
// is aliased to globalThis by that same setup). The actual jsdom instance is still reachable via
// globalThis.jsdom, so pull the working Storage objects from there instead.
const jsdomWindow = (globalThis as typeof globalThis & { jsdom?: { window: Window } }).jsdom
  ?.window;
if (jsdomWindow) {
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    value: jsdomWindow.localStorage,
  });
  Object.defineProperty(globalThis, 'sessionStorage', {
    configurable: true,
    value: jsdomWindow.sessionStorage,
  });
}

Object.defineProperty(window, 'matchMedia', {
  writable: true,
  value: vi.fn().mockImplementation((query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: vi.fn(),
    removeListener: vi.fn(),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn(),
  })),
});

// jsdom implements neither of these, but Base UI's Popover/Select/Drawer/Carousel primitives
// rely on them for positioning and pointer-capture-based interactions. Real classes (rather than
// vi.fn().mockImplementation()) are required — floating-ui calls `new ResizeObserver(...)`, and a
// mock function isn't reliably usable as a constructor.
class ResizeObserverMock {
  observe = vi.fn();
  unobserve = vi.fn();
  disconnect = vi.fn();
}
window.ResizeObserver =
  window.ResizeObserver ?? (ResizeObserverMock as unknown as typeof ResizeObserver);

class IntersectionObserverMock {
  observe = vi.fn();
  unobserve = vi.fn();
  disconnect = vi.fn();
  takeRecords = vi.fn(() => []);
  root = null;
  rootMargin = '';
  thresholds: ReadonlyArray<number> = [];
}
window.IntersectionObserver =
  window.IntersectionObserver ??
  (IntersectionObserverMock as unknown as typeof IntersectionObserver);

Element.prototype.scrollIntoView = Element.prototype.scrollIntoView ?? vi.fn();
Element.prototype.hasPointerCapture = Element.prototype.hasPointerCapture ?? vi.fn();
Element.prototype.setPointerCapture = Element.prototype.setPointerCapture ?? vi.fn();
Element.prototype.releasePointerCapture = Element.prototype.releasePointerCapture ?? vi.fn();
