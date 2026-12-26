/* Añade contexto en el formulario de cotización existente.
   No crea un formulario nuevo, no guarda datos ni envía mensajes.
   Si el visitante ya escribió una descripción, no la reemplaza. */
(() => {
  "use strict";

  const root = document.getElementById("portafolio");
  const form = document.getElementById("quote-form");
  if (!root || !form) return;

  const description = form.querySelector('textarea[name="descripcion"]');
  if (!description) return;

  const prefix = "Me interesa cotizar: ";
  const allowed = new Set(
    [...root.querySelectorAll("button[data-portfolio-project]")]
      .map((button) => String(button.dataset.portfolioProject || "").trim())
      .filter((value) => value.length > 0 && value.length <= 120)
  );
  const messages = new Set([...allowed].map((project) => `${prefix}${project}.`));

  root.addEventListener("click", (event) => {
    const button = event.target.closest("button[data-portfolio-project]");
    if (!button || !root.contains(button)) return;

    const project = String(button.dataset.portfolioProject || "").trim();
    if (!allowed.has(project)) return;

    const current = description.value.trim();
    if (!current || messages.has(current)) {
      description.value = `${prefix}${project}.`;
      description.dispatchEvent(new Event("input", { bubbles: true }));
    }
  });
})();
