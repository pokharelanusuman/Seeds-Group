"use strict";

const nav = document.querySelector("header nav");
const navList = nav?.querySelector("ul");

if (nav && navList) {
  const navToggle = document.createElement("button");
  navToggle.className = "nav-toggle";
  navToggle.type = "button";
  navToggle.setAttribute("aria-expanded", "false");
  navToggle.setAttribute("aria-controls", "primary-navigation");
  navToggle.setAttribute("aria-label", "Open navigation menu");
  navToggle.innerHTML = '<span class="nav-toggle-icon" aria-hidden="true"></span>';

  navList.id = "primary-navigation";
  nav.insertBefore(navToggle, navList);

  const closeMenu = () => {
    navToggle.setAttribute("aria-expanded", "false");
    navToggle.setAttribute("aria-label", "Open navigation menu");
    navList.classList.remove("is-open");
  };

  navToggle.addEventListener("click", () => {
    const isOpen = navToggle.getAttribute("aria-expanded") === "true";
    navToggle.setAttribute("aria-expanded", String(!isOpen));
    navToggle.setAttribute("aria-label", isOpen ? "Open navigation menu" : "Close navigation menu");
    navList.classList.toggle("is-open", !isOpen);
  });

  navList.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", closeMenu);
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      closeMenu();
      navToggle.focus();
    }
  });

  window.addEventListener("resize", () => {
    if (window.innerWidth > 900) closeMenu();
  });
}

const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

if (!prefersReducedMotion && "IntersectionObserver" in window) {
  const revealTargets = document.querySelectorAll(
    "#services article, #about p, #contact > div, #contact-form"
  );

  revealTargets.forEach((target) => target.classList.add("reveal-ready"));

  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    });
  }, { rootMargin: "0px 0px -8% 0px", threshold: 0.12 });

  revealTargets.forEach((target) => revealObserver.observe(target));
}

const navLinks = [...document.querySelectorAll('nav a[href^="#"]')];
const observedSections = navLinks
  .map((link) => document.querySelector(link.getAttribute("href")))
  .filter(Boolean);

if ("IntersectionObserver" in window) {
  const activeNavObserver = new IntersectionObserver((entries) => {
    const visibleEntry = entries
      .filter((entry) => entry.isIntersecting)
      .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];

    if (!visibleEntry) return;

    navLinks.forEach((link) => {
      const isActive = link.getAttribute("href") === `#${visibleEntry.target.id}`;
      link.classList.toggle("active", isActive);
      if (isActive) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    });
  }, { rootMargin: "-20% 0px -65% 0px", threshold: [0, 0.25, 0.5] });

  observedSections.forEach((section) => activeNavObserver.observe(section));
}

const contactForm = document.querySelector("#contact-form");

if (contactForm) {
  const status = document.querySelector("#form-status");

  const fields = [
    {
      input: document.querySelector("#name"),
      error: document.querySelector("#name-error"),
      validate: (value) => value.trim() ? "" : "Please enter your name."
    },
    {
      input: document.querySelector("#email"),
      error: document.querySelector("#email-error"),
      validate: (value) => {
        if (!value.trim()) return "Please enter your email address.";
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)
          ? ""
          : "Please enter a valid email address.";
      }
    },
    {
      input: document.querySelector("#phone"),
      error: document.querySelector("#phone-error"),
      validate: (value) => {
        if (!value.trim()) return "";
        return /^[+\d][\d\s()-]{6,}$/.test(value)
          ? ""
          : "Please enter a valid phone number.";
      }
    },
    {
      input: document.querySelector("#project-type"),
      error: document.querySelector("#project-type-error"),
      validate: (value) => value ? "" : "Please select a project type."
    },
    {
      input: document.querySelector("#message"),
      error: document.querySelector("#message-error"),
      validate: (value) => value.trim() ? "" : "Please describe your project."
    }
  ];

  const validateField = (field) => {
    const errorMessage = field.validate(field.input.value);
    field.error.textContent = errorMessage;
    field.input.setAttribute("aria-invalid", errorMessage ? "true" : "false");

    if (errorMessage) {
      field.input.setAttribute("aria-describedby", field.error.id);
    } else {
      field.input.removeAttribute("aria-describedby");
    }

    return !errorMessage;
  };

  fields.forEach((field) => {
    field.input.addEventListener("blur", () => validateField(field));
  });

  contactForm.addEventListener("submit", (event) => {
    event.preventDefault();

    const isValid = fields.map(validateField).every(Boolean);
    if (!isValid) {
      status.textContent = "Please correct the highlighted fields.";
      const firstInvalid = fields.find((field) =>
        field.input.getAttribute("aria-invalid") === "true"
      );
      firstInvalid.input.focus();
      return;
    }

    const formData = new FormData(contactForm);
    const name = formData.get("name").trim();
    const email = formData.get("email").trim();
    const phone = formData.get("phone").trim() || "Not provided";
    const projectType = formData.get("projectType");
    const message = formData.get("message").trim();

    const subject = encodeURIComponent(`Project enquiry: ${projectType}`);
    const body = encodeURIComponent(
      `Name: ${name}\nEmail: ${email}\nPhone: ${phone}\nProject Type: ${projectType}\n\nProject Details:\n${message}`
    );

    status.textContent =
      "Opening your email application. If it does not open, contact us directly at +977 986-1534925.";
    window.location.href = `mailto:info@seedsgroup.com.np?subject=${subject}&body=${body}`;
  });
}
