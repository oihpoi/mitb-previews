(function () {
  var root = document.documentElement;
  var site = root.getAttribute("data-site") || "site";
  var langKey = site + "-lang";
  var motionKey = site + "-motion";
  var form = document.getElementById("request-form");
  var confirmEl = document.getElementById("confirm");
  var motionBtn = document.getElementById("motion");
  var editBtn = document.getElementById("edit-request");

  var errors = {
    en: {
      name: "Add a name.",
      phone: "Add a phone number.",
      kind: "Choose one.",
      when: "Choose one."
    },
    es: {
      name: "Escribe un nombre.",
      phone: "Escribe un teléfono.",
      kind: "Elige una opción.",
      when: "Elige una opción."
    }
  };

  function lang() {
    return root.lang === "es" ? "es" : "en";
  }

  function syncLangButtons() {
    var current = lang();
    document.querySelectorAll("[data-set-lang]").forEach(function (btn) {
      var on = btn.getAttribute("data-set-lang") === current;
      btn.setAttribute("aria-pressed", on ? "true" : "false");
    });
    document.querySelectorAll("[data-aria-en]").forEach(function (el) {
      var label = el.getAttribute("data-aria-" + current);
      if (label) el.setAttribute("aria-label", label);
    });
  }

  function syncMotionButton() {
    if (!motionBtn) return;
    var paused = root.classList.contains("is-paused");
    var label = motionBtn.getAttribute((paused ? "data-play-" : "data-pause-") + lang());
    if (label) motionBtn.setAttribute("aria-label", label);
    motionBtn.setAttribute("aria-pressed", paused ? "true" : "false");
  }

  function applyLanguage() {
    var current = lang();
    document.querySelectorAll("option[data-en]").forEach(function (el) {
      var value = el.getAttribute("data-" + current);
      if (value) el.textContent = value;
    });
    document.querySelectorAll("[data-ph-en]").forEach(function (el) {
      var value = el.getAttribute("data-ph-" + current);
      if (value) el.placeholder = value;
    });
    document.querySelectorAll("[data-alt-en]").forEach(function (el) {
      var value = el.getAttribute("data-alt-" + current);
      if (value) el.alt = value;
    });
    var title = document.querySelector("title");
    if (title) {
      var nextTitle = title.getAttribute("data-" + current);
      if (nextTitle) document.title = nextTitle;
    }
    var desc = document.querySelector('meta[name="description"]');
    if (desc) {
      var nextDesc = desc.getAttribute("data-" + current);
      if (nextDesc) desc.setAttribute("content", nextDesc);
    }
    syncLangButtons();
    syncMotionButton();
  }

  function setCell(id, value) {
    var cell = document.getElementById(id);
    if (cell) cell.textContent = value;
  }

  function fieldLabel(el) {
    if (!el) return "—";
    if (el.tagName === "SELECT") {
      var opt = el.options[el.selectedIndex];
      if (!opt || !el.value) return "—";
      return opt.textContent.trim();
    }
    var value = String(el.value || "").trim();
    return value || "—";
  }

  function showError(name, message) {
    var slot = form.querySelector('[data-error="' + name + '"]');
    var field = form.elements[name];
    if (slot) slot.textContent = message;
    if (field) field.setAttribute("aria-invalid", message ? "true" : "false");
    return !message;
  }

  document.querySelectorAll("[data-set-lang]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var next = btn.getAttribute("data-set-lang");
      if (next !== "en" && next !== "es") return;
      root.lang = next;
      try {
        localStorage.setItem(langKey, next);
      } catch (err) {}
      applyLanguage();
    });
  });

  if (motionBtn) {
    motionBtn.addEventListener("click", function () {
      var paused = root.classList.toggle("is-paused");
      if (paused) root.classList.remove("motion-on");
      else root.classList.add("motion-on");
      try {
        localStorage.setItem(motionKey, paused ? "off" : "on");
      } catch (err) {}
      syncMotionButton();
    });
  }

  if (form) {
    form.addEventListener("focusin", function () {
      document.body.classList.add("form-focus");
    });
    form.addEventListener("focusout", function (event) {
      if (!form.contains(event.relatedTarget)) document.body.classList.remove("form-focus");
    });

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      var current = lang();
      var copy = errors[current];
      var ok = true;

      var name = String((form.elements.name && form.elements.name.value) || "").trim();
      if (name.length < 2) ok = showError("name", copy.name) && ok;
      else showError("name", "");

      var phone = String((form.elements.phone && form.elements.phone.value) || "");
      var digits = phone.replace(/\D/g, "");
      if (digits.length < 7 || digits.length > 15) ok = showError("phone", copy.phone) && ok;
      else showError("phone", "");

      ["kind", "when"].forEach(function (key) {
        var field = form.elements[key];
        if (!field) return;
        var value = String(field.value || "").trim();
        if (field.required && !value) ok = showError(key, copy[key] || copy.kind) && ok;
        else showError(key, "");
      });

      if (!ok) {
        var first = form.querySelector("[aria-invalid='true']");
        if (first) first.focus();
        return;
      }

      var stamp = new Date().toLocaleString(current === "es" ? "es-MX" : "en-US", {
        dateStyle: "medium",
        timeStyle: "short"
      });
      setCell("c-stamp", stamp);
      setCell("c-name", name);
      setCell("c-phone", phone.trim());
      setCell("c-kind", fieldLabel(form.elements.kind));
      setCell("c-when", fieldLabel(form.elements.when));
      setCell("c-notes", fieldLabel(form.elements.notes));
      var fx = document.getElementById("fx-preview");
      if (fx) fx.textContent = name;

      form.hidden = true;
      confirmEl.hidden = false;
      var status = document.getElementById("form-status");
      var heading = document.getElementById("confirm-title");
      if (status && heading) status.textContent = heading.textContent.trim();
      var reduce = root.classList.contains("is-paused");
      if (heading) {
        heading.focus({ preventScroll: true });
        heading.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
      }
    });
  }

  if (editBtn && form && confirmEl) {
    editBtn.addEventListener("click", function () {
      confirmEl.hidden = true;
      form.hidden = false;
      document.body.classList.remove("form-focus");
      var first = form.querySelector("input, select, textarea");
      if (first) first.focus();
    });
  }

  applyLanguage();
})();
