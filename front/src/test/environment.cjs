const { TestEnvironment } = require("jest-environment-jsdom");

const NODE_GLOBALS = [
  "fetch",
  "Request",
  "Response",
  "Headers",
  "AbortController",
  "AbortSignal",
  "TextEncoder",
  "TextDecoder",
  "structuredClone",
];

class BrowserEnvironment extends TestEnvironment {
  async setup() {
    await super.setup();
    for (const name of NODE_GLOBALS) this.global[name] = globalThis[name];
    Object.defineProperty(this.global, "crypto", {
      value: globalThis.crypto,
      configurable: true,
    });
  }
}

module.exports = BrowserEnvironment;
