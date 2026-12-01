const menuToggle = document.querySelector(".menu-toggle");
const navigation = document.querySelector(".nav");
const navLinks = [...navigation.querySelectorAll("a")];

function setMenu(open) {
  menuToggle.setAttribute("aria-expanded", String(open));
  menuToggle.setAttribute("aria-label", open ? "Cerrar menú" : "Abrir menú");
  navigation.classList.toggle("is-open", open);
}

menuToggle.addEventListener("click", () => {
  setMenu(menuToggle.getAttribute("aria-expanded") !== "true");
});
navigation.addEventListener("click", (event) => {
  const link = event.target.closest("a");
  if (!link || menuToggle.getAttribute("aria-expanded") !== "true") return;

  setMenu(false);
  const section = document.querySelector(link.hash);
  section.setAttribute("tabindex", "-1");
  section.focus({ preventScroll: true });
});
document.addEventListener("keydown", (event) => {
  if (event.key !== "Escape" || menuToggle.getAttribute("aria-expanded") !== "true") return;
  setMenu(false);
  menuToggle.focus();
});
window.matchMedia("(max-width: 960px)").addEventListener("change", () => setMenu(false));
document.documentElement.classList.add("nav-ready");
menuToggle.hidden = false;

const reason = document.querySelector("#motivo");
const whatsapp = document.querySelector("#whatsapp");
const selectedProfessional = document.querySelector("#profesional-elegida");
let professional = "";

function updateMessage() {
  const subject = reason.value.toLocaleLowerCase("es-CL");
  let request = "Quisiera coordinar una hora. Motivo: " + subject + ".";
  if (reason.value === "Convenios") request = "Quisiera consultar por sus convenios institucionales.";
  if (reason.value === "Seguros y reembolso") request = "Quisiera saber si tienen convenio con mi seguro dental y cómo puedo solicitar el reembolso.";
  if (professional) request = "Quisiera consultar por una hora con la " + professional + " para " + subject + ".";

  whatsapp.href = "https://wa.me/56977347711?text=" + encodeURIComponent("Hola, Clínica Dental Atria. " + request + " Gracias.");
  selectedProfessional.hidden = !professional;
  selectedProfessional.textContent = professional ? "Profesional elegida: " + professional : "";
}

reason.addEventListener("change", () => {
  professional = "";
  updateMessage();
});
window.addEventListener("pageshow", updateMessage);
document.querySelectorAll("[data-treatment]").forEach((link) => {
  link.addEventListener("click", () => {
    reason.value = link.dataset.treatment;
    professional = link.dataset.professional || "";
    updateMessage();
    reason.focus({ preventScroll: true });
  });
});

const careersForm = document.querySelector("#careers-form");
const careersEmail = document.querySelector("#careers-email");
const applicantName = careersForm.elements.namedItem("nombre");

applicantName.addEventListener("input", () => applicantName.setCustomValidity(""));
careersForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const fields = new FormData(careersForm);
  const name = fields.get("nombre").trim();
  if (!name) {
    applicantName.setCustomValidity("Ingresa tu nombre completo.");
    applicantName.reportValidity();
    return;
  }

  const role = fields.get("cargo");
  const email = fields.get("correo");
  const experience = fields.get("experiencia").trim();
  const draft = new URL(careersEmail.href);
  const subject = "Postulación laboral - " + role + " - " + name;
  const body = [
    "Hola, Clínica Dental Atria.",
    "",
    "Quisiera postular al cargo de " + role + ".",
    "",
    "Nombre: " + name,
    "Correo: " + email,
  ];

  if (experience) {
    body.push("", "Experiencia:", experience.replace(/\r?\n/g, "\r\n"));
  }

  body.push("", "Gracias por considerar mi postulación.");
  draft.search = "subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(body.join("\r\n"));
  window.location.href = draft.href;
});
careersForm.hidden = false;

if ("IntersectionObserver" in window) {
  const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
  if (!motionPreference.matches) {
    const revealed = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("visible");
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.1 });
    document.querySelectorAll("[data-reveal]").forEach((element) => revealed.observe(element));
    document.documentElement.classList.add("motion");
  }

  const sectionObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      const link = navLinks.find((item) => item.hash === "#" + entry.target.id);
      if (entry.isIntersecting) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    });
  }, { rootMargin: "-24% 0px -48% 0px" });

  navLinks.forEach((link) => sectionObserver.observe(document.querySelector(link.hash)));
}

