(function () {
  var theme = null;
  try {
    theme = JSON.parse(localStorage.getItem("preferences") || "{}").theme;
  } catch (error) {
    theme = null;
  }
  if (theme !== "light" && theme !== "dark") {
    theme = window.matchMedia("(prefers-color-scheme: dark)").matches
      ? "dark"
      : "light";
  }
  document.documentElement.dataset.theme = theme;
})();
