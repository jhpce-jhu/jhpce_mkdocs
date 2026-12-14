function fixSiteimproveAria() {
  document.querySelectorAll("nav[aria-expanded]").forEach(function (nav) {
    nav.removeAttribute("aria-expanded");
  });

  document.querySelectorAll('details[role="group"]').forEach(function (details) {
    if (!details.hasAttribute("aria-label") && !details.hasAttribute("aria-labelledby")) {
      const summary = details.querySelector("summary");
      if (summary && summary.textContent.trim()) {
        details.setAttribute("aria-label", summary.textContent.trim());
      }
    }
  });
}

// Run immediately, on DOMContentLoaded, and after full window load (after Material's bundle.js)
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

