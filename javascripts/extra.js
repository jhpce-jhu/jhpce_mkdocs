function fixSiteimproveAria() {
  // 1. Remove prohibited aria-expanded attribute from <nav> elements
  document.querySelectorAll("nav[aria-expanded]").forEach(function (nav) {
    nav.removeAttribute("aria-expanded");
  });

  // 2. Give ALL <details> elements (which browsers expose as role="group") an accessible name
  document.querySelectorAll("details").forEach(function (details) {
    if (!details.hasAttribute("aria-label") && !details.hasAttribute("aria-labelledby")) {
      const summary = details.querySelector("summary");
      if (summary && summary.textContent.trim()) {
        details.setAttribute("aria-label", summary.textContent.trim());
      }
    }
  });
}

// Run immediately, on DOMContentLoaded, and after full window load
fixSiteimproveAria();
document.addEventListener("DOMContentLoaded", fixSiteimproveAria);
window.addEventListener("load", fixSiteimproveAria);

if (typeof document$ !== "undefined") {
  document$.subscribe(fixSiteimproveAria);
}

// Continuously strip aria-expanded if Material re-adds it when toggling menus
const ariaObserver = new MutationObserver(function (mutations) {
  mutations.forEach(function (mutation) {
    if (mutation.target && mutation.target.matches && mutation.target.matches("nav[aria-expanded]")) {
      mutation.target.removeAttribute("aria-expanded");
    }
  });
});

ariaObserver.observe(document.documentElement, {
  attributes: true,
  attributeFilter: ["aria-expanded"],
  subtree: true
});

