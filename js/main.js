(() => {
  "use strict";

  const WHATSAPP_NUMBER = "573124627338";

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

  const header = $(".header");
  const navToggle = $(".nav-toggle");
  const navLinks = $("#navlinks");
  const dialog = $("#quote-dialog");
  const form = $("#quote-form");
  const status = $("#quote-status");

  let activeTrigger = null;

  const collapseNav = () => {
    navLinks.classList.remove("open");
    navToggle.setAttribute("aria-expanded", "false");
    navToggle.setAttribute("aria-label", "Abrir menú");
    document.body.classList.remove("nav-open");
  };

  navToggle.addEventListener("click", () => {
    const open = navLinks.classList.toggle("open");
    navToggle.setAttribute("aria-expanded", String(open));
    navToggle.setAttribute("aria-label", open ? "Cerrar menú" : "Abrir menú");
    document.body.classList.toggle("nav-open", open);
  });

  navLinks.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", collapseNav);
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") collapseNav();
  });

  document.addEventListener("click", (event) => {
    if (!navLinks.classList.contains("open")) return;
    if (navLinks.contains(event.target) || navToggle.contains(event.target)) return;
    collapseNav();
  });

  const setHeaderState = () => {
    header.classList.toggle("is-scrolled", window.scrollY > 8);
  };

  window.addEventListener("scroll", setHeaderState, { passive: true });

  window.addEventListener("resize", () => {
    if (window.matchMedia("(min-width: 681px)").matches) collapseNav();
  });

  setHeaderState();

  const sections = $$("main section[id]");
  const navAnchors = $$('.navlinks a[href^="#"]');

  if ("IntersectionObserver" in window) {
    const spy = new IntersectionObserver((entries) => {
      const visible = entries
        .filter((entry) => entry.isIntersecting)
        .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
      if (!visible) return;
      navAnchors.forEach((anchor) => {
        anchor.classList.toggle("is-active", anchor.getAttribute("href") === `#${visible.target.id}`);
      });
    }, { rootMargin: "-35% 0px -50% 0px", threshold: [0.15, 0.4, 0.7] });

    sections.forEach((section) => spy.observe(section));
  }

  const openDialog = (trigger) => {
    activeTrigger = trigger;
    collapseNav();
    status.textContent = "";
    if (!dialog.open) dialog.showModal();
    form.elements.nombre.focus();
  };

  $$("[data-quote]").forEach((button) => {
    button.addEventListener("click", () => openDialog(button));
  });

  $("#close-quote").addEventListener("click", () => dialog.close());

  dialog.addEventListener("click", (event) => {
    if (event.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    const outside =
      event.clientX < rect.left ||
      event.clientX > rect.right ||
      event.clientY < rect.top ||
      event.clientY > rect.bottom;
    if (outside) dialog.close();
  });

  dialog.addEventListener("close", () => {
    if (activeTrigger) activeTrigger.focus();
  });

  const validators = {
    nombre: (value) => value.trim().length >= 2 ? "" : "Escribe tu nombre.",
    contacto: (value) => {
      const trimmed = value.trim();
      const email = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      const phone = /^[\d\s+\-()]{7,20}$/;
      return email.test(trimmed) || phone.test(trimmed) ? "" : "Ingresa un correo o un teléfono válido.";
    },
    servicio: (value) => value ? "" : "Selecciona un servicio.",
    descripcion: (value) => value.trim().length >= 8 ? "" : "Describe tu proyecto con un poco más de detalle."
  };

  const showFieldError = (name, message) => {
    const field = form.elements[name];
    const error = $(`[data-error-for="${name}"]`);
    field.classList.toggle("is-invalid", Boolean(message));
    field.setAttribute("aria-invalid", message ? "true" : "false");
    error.textContent = message;
  };

  const validateForm = () => {
    let firstInvalid = null;
    Object.keys(validators).forEach((name) => {
      const message = validators[name](String(form.elements[name].value || ""));
      showFieldError(name, message);
      if (message && !firstInvalid) firstInvalid = form.elements[name];
    });
    if (firstInvalid) firstInvalid.focus();
    return !firstInvalid;
  };

  const onFormEdit = (event) => {
    const name = event.target.name;
    if (validators[name]) showFieldError(name, validators[name](String(event.target.value || "")));
    if (status.textContent.startsWith("Revisa")) status.textContent = "";
  };

  form.addEventListener("input", onFormEdit);
  form.addEventListener("change", onFormEdit);

  const buildSummary = () => {
    const data = new FormData(form);
    return [
      "Hola, TRIDEX. Quisiera solicitar una cotización.",
      `Nombre: ${String(data.get("nombre")).trim()}`,
      `Contacto: ${String(data.get("contacto")).trim()}`,
      `Servicio: ${String(data.get("servicio"))}`,
      `Proyecto: ${String(data.get("descripcion")).trim()}`
    ].join("\n");
  };

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    if (!validateForm()) {
      status.textContent = "Revisa los campos marcados para continuar.";
      return;
    }
    const whatsappUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(buildSummary())}`;
    window.open(whatsappUrl, "_blank", "noopener,noreferrer");
    status.textContent = "Se abrió WhatsApp con tu solicitud.";
  });
})();
