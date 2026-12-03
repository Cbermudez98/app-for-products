import "@testing-library/jest-dom";

Object.defineProperty(window, "matchMedia", {
  configurable: true,
  writable: true,
  value: (query: string) => ({
    matches: false,
    media: query,
    addEventListener: () => undefined,
    removeEventListener: () => undefined,
  }),
});

Object.defineProperty(navigator, "languages", {
  configurable: true,
  get: () => ["es-CO", "es"],
});

HTMLDialogElement.prototype.showModal = function showModal() {
  this.setAttribute("open", "");
};

HTMLElement.prototype.animate = function animate() {
  return {} as Animation;
};
