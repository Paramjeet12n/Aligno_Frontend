// Polyfill Node's global for browser (needed by sockjs-client)
;(window as unknown as { global: typeof window }).global = window

