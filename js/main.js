"use strict";

const nav = document.querySelector("header nav");
const navList = nav?.querySelector(":scope > ul");

if (nav && navList) {
  const normalizePath = (path) => path === "/" ? path : path.replace(/\/+$/, "");
  const currentPath = normalizePath(window.location.pathname);
  const navLinks = [...navList.querySelectorAll("a[href]")];

  navLinks.forEach((link) => {
    const linkPath = normalizePath(new URL(link.href, window.location.origin).pathname);
    const isCurrent = linkPath === currentPath;
    const isServiceAncestor = linkPath === "/services" && currentPath.startsWith("/services/");

    link.classList.toggle("active", isCurrent);
    if (isCurrent) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");

    if (isServiceAncestor) link.closest(".nav-dropdown")?.classList.add("is-active");
  });

  const navToggle = document.createElement("button");
  navToggle.className = "nav-toggle";
  navToggle.type = "button";
  navToggle.setAttribute("aria-expanded", "false");
  navToggle.setAttribute("aria-controls", "primary-navigation");
  navToggle.setAttribute("aria-label", "Open navigation menu");
  navToggle.innerHTML = '<span class="nav-toggle-icon" aria-hidden="true"></span>';

  navList.id = "primary-navigation";
  nav.insertBefore(navToggle, navList);
  nav.classList.add("has-nav-toggle");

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

const prefersReducedMotion = typeof window.matchMedia === "function"
  && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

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

const contactForm = document.querySelector("#contact-form");

if (contactForm) {
  const status = contactForm.querySelector("#form-status");
  const projectTypeSelect = contactForm.querySelector("#project-type");
  const projectTypesByService = {
    "web-development": "Custom Web Application",
    "enterprise-software": "Enterprise Software",
    "cloud-hosting-seo": "Hosting or Technical SEO",
    "product-platform": "E-Commerce or Digital Platform",
    ecommerce: "E-Commerce or Digital Platform",
    consulting: "Consulting or Maintenance"
  };
  const requestedService = typeof URLSearchParams === "function"
    ? new URLSearchParams(window.location.search).get("service")
    : "";

  if (
    projectTypeSelect &&
    requestedService &&
    Object.prototype.hasOwnProperty.call(projectTypesByService, requestedService)
  ) {
    projectTypeSelect.value = projectTypesByService[requestedService];
  }

  const createField = (input, error, validate) => input ? { input, error, validate } : null;
  const fields = [
    createField(
      contactForm.querySelector("#name, [name='name']"),
      contactForm.querySelector("#name-error"),
      (value) => value.trim() ? "" : "Please enter your name."
    ),
    createField(
      contactForm.querySelector("#email, [name='email']"),
      contactForm.querySelector("#email-error"),
      (value) => {
        if (!value.trim()) return "Please enter your email address.";
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)
          ? ""
          : "Please enter a valid email address.";
      }
    ),
    createField(
      contactForm.querySelector("#phone, [name='phone']"),
      contactForm.querySelector("#phone-error"),
      (value) => {
        if (!value.trim()) return "";
        return /^[+\d][\d\s()-]{6,}$/.test(value)
          ? ""
          : "Please enter a valid phone number.";
      }
    ),
    createField(
      contactForm.querySelector("#project-type, #service, [name='service'], [name='projectType']"),
      contactForm.querySelector("#project-type-error, #service-error"),
      (value) => value ? "" : "Please select a project type."
    ),
    createField(
      contactForm.querySelector("#message, [name='message']"),
      contactForm.querySelector("#message-error"),
      (value) => value.trim() ? "" : "Please describe your project."
    )
  ].filter(Boolean);

  const validateField = (field) => {
    const errorMessage = field.validate(field.input.value);
    if (field.error) field.error.textContent = errorMessage;
    field.input.setAttribute("aria-invalid", errorMessage ? "true" : "false");

    if (errorMessage && field.error) {
      field.input.setAttribute("aria-describedby", field.error.id);
    } else {
      field.input.removeAttribute("aria-describedby");
    }

    return !errorMessage;
  };

  fields.forEach((field) => {
    field.input.addEventListener("blur", () => validateField(field));
  });

  const submitButton = contactForm.querySelector('button[type="submit"], input[type="submit"]');
  const originalSubmitLabel = submitButton?.tagName === "INPUT"
    ? submitButton.value
    : submitButton?.textContent;
  let isSubmitting = false;

  console.info("[contact-form] Apps Script submit handler attached.");

  contactForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    console.info("[contact-form] Submit event intercepted.");
    if (isSubmitting) return;

    const isValid = fields.map(validateField).every(Boolean);
    if (!isValid) {
      if (status) status.textContent = "Please correct the highlighted fields.";
      const firstInvalid = fields.find((field) =>
        field.input.getAttribute("aria-invalid") === "true"
      );
      firstInvalid?.input.focus();
      return;
    }

    const submittedFields = new FormData(contactForm);
    const getValue = (...names) => {
      for (const fieldName of names) {
        const value = submittedFields.get(fieldName);
        if (value !== null && String(value).trim()) return String(value).trim();
      }
      return "";
    };
    const payload = {
      name: getValue("name"),
      email: getValue("email"),
      phone: getValue("phone"),
      service: getValue("service", "projectType"),
      message: getValue("message")
    };
    const endpoint = "https://script.google.com/macros/s/AKfycbzbeCW6L2NDRylOszCDfg1dgViGzOANTChrMKtHi6NreNC28njGYuo8UwkmzUVeNSV57w/exec";

    console.info("[contact-form] Sending inquiry to Apps Script Web App.", endpoint);
    isSubmitting = true;
    if (submitButton) {
      submitButton.disabled = true;
      if (submitButton.tagName === "INPUT") submitButton.value = "Sending...";
      else submitButton.textContent = "Sending...";
    }
    if (status) status.textContent = "Sending...";

    try {
      await fetch(endpoint, {
        method: "POST",
        mode: "no-cors",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify(payload)
      });

      contactForm.reset();
      fields.forEach((field) => {
        field.input.removeAttribute("aria-invalid");
        field.input.removeAttribute("aria-describedby");
        if (field.error) field.error.textContent = "";
      });
      if (status) status.textContent = "Thank you. Your inquiry has been submitted successfully.";
    } catch {
      if (status) {
        status.textContent =
          "We could not submit your inquiry. Please try again or contact us directly at +977 986-1534925.";
      }
    } finally {
      isSubmitting = false;
      if (submitButton) {
        submitButton.disabled = false;
        if (submitButton.tagName === "INPUT") submitButton.value = originalSubmitLabel;
        else submitButton.textContent = originalSubmitLabel;
      }
    }
  });
}
