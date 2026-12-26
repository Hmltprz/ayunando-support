(function () {
  var STORAGE_KEY = "ayunando_site_lang";

  function detectInitialLang() {
    var params = new URLSearchParams(window.location.search);
    var urlLang = (params.get("lang") || "").toLowerCase();
    if (urlLang === "en" || urlLang === "es") {
      return urlLang;
    }
    try {
      var saved = window.sessionStorage.getItem(STORAGE_KEY);
      if (saved === "en" || saved === "es") {
        return saved;
      }
    } catch (_) {}
    var navLang = (navigator.language || "en").toLowerCase();
    return navLang.indexOf("es") === 0 ? "es" : "en";
  }

  function applyLang(lang, updateUrl) {
    var safeLang = lang === "es" ? "es" : "en";
    document.documentElement.setAttribute("data-active-lang", safeLang);
    document.documentElement.setAttribute("lang", safeLang);

    try {
      window.sessionStorage.setItem(STORAGE_KEY, safeLang);
    } catch (_) {}

    var buttons = document.querySelectorAll("[data-set-lang]");
    buttons.forEach(function (btn) {
      var isCurrent = btn.getAttribute("data-set-lang") === safeLang;
      btn.classList.toggle("active", isCurrent);
      btn.setAttribute("aria-pressed", isCurrent ? "true" : "false");
    });

    var localizedImgs = document.querySelectorAll("img[data-src-en][data-src-es]");
    localizedImgs.forEach(function (img) {
      var nextSrc = img.getAttribute(safeLang === "es" ? "data-src-es" : "data-src-en");
      if (nextSrc && img.getAttribute("src") !== nextSrc) {
        img.setAttribute("src", nextSrc);
      }
      var nextAlt = img.getAttribute(safeLang === "es" ? "data-alt-es" : "data-alt-en");
      if (nextAlt) {
        img.setAttribute("alt", nextAlt);
      }
    });

    var titleAttr = document.body.getAttribute(safeLang === "es" ? "data-title-es" : "data-title-en");
    if (titleAttr) {
      document.title = titleAttr;
    }

    if (updateUrl && window.history && window.history.replaceState) {
      var url = new URL(window.location.href);
      url.searchParams.set("lang", safeLang);
      window.history.replaceState({}, "", url.toString());
    }
  }

  function setupCopyButtons() {
    var copyBtns = document.querySelectorAll("[data-copy-email]");
    copyBtns.forEach(function (btn) {
      btn.addEventListener("click", function () {
        var email = btn.getAttribute("data-copy-email");
        var feedback = document.getElementById("copy-feedback");
        var lang = document.documentElement.getAttribute("data-active-lang") || "en";
        var msg = lang === "es" ? "Correo copiado al portapapeles." : "Email address copied to clipboard.";

        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(email).then(function () {
            if (feedback) feedback.textContent = msg;
          });
        } else if (feedback) {
          feedback.textContent = email;
        }
      });
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    applyLang(detectInitialLang(), false);

    document.querySelectorAll("[data-set-lang]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        applyLang(btn.getAttribute("data-set-lang"), true);
      });
    });

    setupCopyButtons();
  });
})();
