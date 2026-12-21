(() => {
  "use strict";

  const WHATSAPP_NUMBER = "573124627338";
  const WHATSAPP_ORIGIN = "https://wa.me/";
  const ALLOWED_SERVICES = new Set([
    "Diseño y desarrollo 3D",
    "Prototipado",
    "Fabricación 3D",
    "No estoy seguro"
  ]);
  const MAX_LENGTH = {
    nombre: 100,
    contacto: 120,
    descripcion: 2000
  };

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

  const header = $(".header");
  const navToggle = $(".nav-toggle");
  const navLinks = $("#navlinks");
  const dialog = $("#quote-dialog");
  const form = $("#quote-form");
  const status = $("#quote-status");

  let activeTrigger = null;
  let sending = false;

  const collapseNav = () => {
    if (!navLinks || !navToggle) return;
    navLinks.classList.remove("open");
    navToggle.setAttribute("aria-expanded", "false");
    navToggle.setAttribute("aria-label", "Abrir menú");
    document.body.classList.remove("nav-open");
  };

  if (navToggle && navLinks) {
    navToggle.addEventListener("click", () => {
      const open = navLinks.classList.toggle("open");
      navToggle.setAttribute("aria-expanded", String(open));
      navToggle.setAttribute("aria-label", open ? "Cerrar menú" : "Abrir menú");
      document.body.classList.toggle("nav-open", open);
    });

    navLinks.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", collapseNav);
    });

    document.addEventListener("click", (event) => {
      if (!navLinks.classList.contains("open")) return;
      if (navLinks.contains(event.target) || navToggle.contains(event.target)) return;
      collapseNav();
    });

    window.addEventListener("resize", () => {
      if (window.matchMedia("(min-width: 681px)").matches) collapseNav();
    });
  }

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") collapseNav();
  });

  const setHeaderState = () => {
    if (!header) return;
    header.classList.toggle("is-scrolled", window.scrollY > 8);
  };

  window.addEventListener("scroll", setHeaderState, { passive: true });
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

  if (!dialog || !form || !status) return;

  const openDialog = (trigger) => {
    activeTrigger = trigger;
    collapseNav();
    status.replaceChildren();
    if (!dialog.open) dialog.showModal();
    form.elements.nombre.focus();
  };

  $$("[data-quote]").forEach((button) => {
    button.addEventListener("click", () => openDialog(button));
  });

  const closeQuote = $("#close-quote");
  if (closeQuote) closeQuote.addEventListener("click", () => dialog.close());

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
    sending = false;
    if (activeTrigger) activeTrigger.focus();
  });

  const sanitize = (value, max) => String(value || "")
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "")
    .trim()
    .slice(0, max);

  const validators = {
    nombre: (value) => sanitize(value, MAX_LENGTH.nombre).length >= 2 ? "" : "Escribe tu nombre.",
    contacto: (value) => {
      const trimmed = sanitize(value, MAX_LENGTH.contacto);
      const email = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      const phone = /^[\d\s+\-()]{7,20}$/;
      return email.test(trimmed) || phone.test(trimmed) ? "" : "Ingresa un correo o un teléfono válido.";
    },
    servicio: (value) => ALLOWED_SERVICES.has(value) ? "" : "Selecciona un servicio.",
    descripcion: (value) => sanitize(value, MAX_LENGTH.descripcion).length >= 8 ? "" : "Describe tu proyecto con un poco más de detalle.",
    consentimiento: (_value, field) => field.checked ? "" : "Debes autorizar el tratamiento de datos para continuar."
  };

  const fieldValue = (name) => {
    const field = form.elements[name];
    if (!field) return "";
    if (field.type === "checkbox") return field.checked ? "si" : "";
    return String(field.value || "");
  };

  const showFieldError = (name, message) => {
    const field = form.elements[name];
    const error = $(`[data-error-for="${name}"]`);
    if (!field || !error) return;
    field.classList.toggle("is-invalid", Boolean(message));
    field.setAttribute("aria-invalid", message ? "true" : "false");
    error.textContent = message;
  };

  const validateForm = () => {
    let firstInvalid = null;
    Object.keys(validators).forEach((name) => {
      const field = form.elements[name];
      const message = validators[name](fieldValue(name), field);
      showFieldError(name, message);
      if (message && !firstInvalid) firstInvalid = field;
    });
    if (firstInvalid) firstInvalid.focus();
    return !firstInvalid;
  };

  const onFormEdit = (event) => {
    const name = event.target.name;
    if (validators[name]) showFieldError(name, validators[name](fieldValue(name), event.target));
    if (status.textContent.startsWith("Revisa") || status.textContent.startsWith("Debes")) {
      status.replaceChildren();
    }
  };

  form.addEventListener("input", onFormEdit);
  form.addEventListener("change", onFormEdit);

  const buildSummary = () => {
    const nombre = sanitize(form.elements.nombre.value, MAX_LENGTH.nombre);
    const contacto = sanitize(form.elements.contacto.value, MAX_LENGTH.contacto);
    const servicio = ALLOWED_SERVICES.has(form.elements.servicio.value) ? form.elements.servicio.value : "";
    const descripcion = sanitize(form.elements.descripcion.value, MAX_LENGTH.descripcion);
    return [
      "Hola, TRIDEX. Quisiera solicitar una cotización.",
      `Nombre: ${nombre}`,
      `Contacto: ${contacto}`,
      `Servicio: ${servicio}`,
      `Proyecto: ${descripcion}`
    ].join("\n");
  };

  const buildWhatsAppUrl = () => {
    const url = new URL(`${WHATSAPP_ORIGIN}${WHATSAPP_NUMBER}`);
    url.searchParams.set("text", buildSummary());
    return url;
  };

  const showWhatsAppFallback = (url) => {
    status.replaceChildren();
    const link = document.createElement("a");
    link.href = url.href;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.textContent = "Abrir WhatsApp con tu solicitud";
    status.append("No se pudo abrir WhatsApp automáticamente. ", link);
  };

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    if (sending) return;
    if (!validateForm()) {
      status.textContent = "Revisa los campos marcados para continuar.";
      return;
    }

    const whatsappUrl = buildWhatsAppUrl();
    if (whatsappUrl.origin !== "https://wa.me" || whatsappUrl.pathname !== `/${WHATSAPP_NUMBER}`) {
      status.textContent = "No se pudo preparar el envío. Inténtalo de nuevo.";
      return;
    }

    sending = true;
    const popup = window.open(whatsappUrl.href, "_blank", "noopener,noreferrer");
    if (popup) {
      status.textContent = "Se abrió WhatsApp con tu solicitud.";
    } else {
      showWhatsAppFallback(whatsappUrl);
    }
    sending = false;
  });
})();
