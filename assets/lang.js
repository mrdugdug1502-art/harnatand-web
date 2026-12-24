/* हिं | EN toggle for inner pages (same behaviour as the homepage) */
(function () {
  var txt = document.querySelectorAll("[data-en]"), ar = document.querySelectorAll("[data-en-aria]");
  txt.forEach(function (el) { el.setAttribute("data-hi", el.textContent); });
  ar.forEach(function (el) { el.setAttribute("data-hi-aria", el.getAttribute("aria-label")); });
  function setLang(l) {
    var en = l === "en";
    document.documentElement.lang = l;
    txt.forEach(function (el) { el.textContent = el.getAttribute(en ? "data-en" : "data-hi"); });
    ar.forEach(function (el) { el.setAttribute("aria-label", el.getAttribute(en ? "data-en-aria" : "data-hi-aria")); });
    document.querySelectorAll(".x-lang button").forEach(function (b) { b.setAttribute("aria-pressed", b.getAttribute("data-lang") === l ? "true" : "false"); });
  }
  document.querySelectorAll(".x-lang button").forEach(function (b) {
    b.addEventListener("click", function () { setLang(b.getAttribute("data-lang")); });
  });
})();
