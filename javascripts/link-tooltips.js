/* Add hovering link */
document$.subscribe(function() {
  document.querySelectorAll(".md-typeset a[href]:not([title])").forEach(function(link) {
    // Skip anchor/permalink headers
    if (!link.classList.contains("headerlink")) {
      link.setAttribute("title", link.href);
    }
  });
});
