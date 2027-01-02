import '@testing-library/jest-dom'

// Node 26 expone un global `localStorage` experimental (aviso:
// "localStorage is not available because --localstorage-file was not provided")
// cuyo getter devuelve `undefined`. Al ser `globalThis === window` en jsdom, ese
// getter pisa el de jsdom y cualquier test que haga `localStorage.clear()` falla
// con "Cannot read properties of undefined". Restauramos el storage real de jsdom.
const jsdomWindow = window as unknown as {
  _localStorage?: Storage
  _sessionStorage?: Storage
}

if (typeof localStorage === 'undefined' && jsdomWindow._localStorage) {
  Object.defineProperty(window, 'localStorage', {
    configurable: true,
    enumerable: true,
    get: () => jsdomWindow._localStorage,
  })
}

if (typeof sessionStorage === 'undefined' && jsdomWindow._sessionStorage) {
  Object.defineProperty(window, 'sessionStorage', {
    configurable: true,
    enumerable: true,
    get: () => jsdomWindow._sessionStorage,
  })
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
})
