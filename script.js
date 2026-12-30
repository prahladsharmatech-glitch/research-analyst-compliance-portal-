(function () {
  const menuToggle = document.getElementById("menuToggle");
  const drawerClose = document.getElementById("drawerClose");
  const mobileDrawer = document.getElementById("mobileDrawer");
  const drawerOverlay = document.getElementById("drawerOverlay");
  const navLinks = document.querySelectorAll(".nav-link, .drawer-link");

  /* ---------- Mobile / Tablet Drawer ---------- */
  function openDrawer() {
    mobileDrawer.classList.add("is-open");
    mobileDrawer.setAttribute("aria-hidden", "false");
    menuToggle.setAttribute("aria-expanded", "true");
    drawerOverlay.hidden = false;
    requestAnimationFrame(() => {
      drawerOverlay.classList.add("is-visible");
    });
    document.body.classList.add("drawer-open");
  }

  function closeDrawer() {
    mobileDrawer.classList.remove("is-open");
    mobileDrawer.setAttribute("aria-hidden", "true");
    menuToggle.setAttribute("aria-expanded", "false");
    drawerOverlay.classList.remove("is-visible");
    document.body.classList.remove("drawer-open");
    setTimeout(() => {
      if (!mobileDrawer.classList.contains("is-open")) {
        drawerOverlay.hidden = true;
      }
    }, 220);
  }

  if (menuToggle && mobileDrawer && drawerOverlay && drawerClose) {
    menuToggle.addEventListener("click", openDrawer);
    drawerClose.addEventListener("click", closeDrawer);
    drawerOverlay.addEventListener("click", closeDrawer);

    window.addEventListener("resize", () => {
      if (window.innerWidth > 1024 && mobileDrawer.classList.contains("is-open")) {
        closeDrawer();
      }
    });
  }

  /* ---------- Active Navigation Link ---------- */
  function setActiveNav(href) {
    navLinks.forEach((item) => {
      item.classList.toggle("active", item.getAttribute("href") === href);
    });
  }

  navLinks.forEach((link) => {
    const href = link.getAttribute("href");
    if (!href) return;

    link.addEventListener("click", (event) => {
      if (link.hasAttribute("data-open-modal")) {
        event.preventDefault();
        if (mobileDrawer && mobileDrawer.classList.contains("is-open")) {
          closeDrawer();
        }
        return;
      }

      if (href.startsWith("#")) {
        const target = document.querySelector(href);
        if (target) {
          event.preventDefault();
          target.scrollIntoView({ behavior: "smooth", block: "start" });
          setActiveNav(href);
        } else {
          event.preventDefault();
          setActiveNav(href);
        }
      }

      if (mobileDrawer && mobileDrawer.classList.contains("is-open")) {
        closeDrawer();
      }
    });
  });

  document.querySelectorAll(".brand-logo").forEach((logo) => {
    logo.addEventListener("click", (event) => {
      event.preventDefault();
      window.scrollTo({ top: 0, behavior: "smooth" });
      setActiveNav("#home");
      if (mobileDrawer && mobileDrawer.classList.contains("is-open")) {
        closeDrawer();
      }
    });
  });

  /* ---------- Contact / Consultation Modal ---------- */
  const modal = document.getElementById("contactModal");
  const modalClose = document.getElementById("modalClose");
  const modalCancel = document.getElementById("modalCancel");
  const modalTitle = document.getElementById("modalTitle");
  const topicSelect = document.getElementById("topicSelect");
  const inquiryTypeInput = document.getElementById("inquiryType");
  const inquiryForm = document.getElementById("inquiryForm");
  const formAlert = document.getElementById("formAlert");
  const submitBtn = document.getElementById("submitBtn");
  const submitLabel = submitBtn ? submitBtn.querySelector(".btn-label") : null;
  const submitSpinner = submitBtn ? submitBtn.querySelector(".btn-spinner") : null;

  function clearErrors() {
    document.querySelectorAll(".field-error").forEach((el) => {
      el.textContent = "";
    });
    if (inquiryForm) {
      inquiryForm.querySelectorAll(".is-invalid").forEach((el) => {
        el.classList.remove("is-invalid");
      });
    }
    if (formAlert) {
      formAlert.hidden = true;
      formAlert.textContent = "";
      formAlert.className = "form-alert";
    }
  }

  function showFieldError(fieldName, message) {
    const errorEl = document.querySelector(`[data-error-for="${fieldName}"]`);
    const inputEl = inquiryForm ? inquiryForm.querySelector(`[name="${fieldName}"]`) : null;
    if (errorEl) errorEl.textContent = message;
    if (inputEl) inputEl.classList.add("is-invalid");
  }

  function openModal(type = "General Inquiry") {
    if (!modal) return;
    clearErrors();
    const safeType = type || "General Inquiry";
    modalTitle.textContent = safeType === "General Inquiry" ? "Contact Us" : safeType;
    if (inquiryTypeInput) inquiryTypeInput.value = safeType;
    if (topicSelect) topicSelect.value = safeType;

    modal.hidden = false;
    modal.setAttribute("aria-hidden", "false");
    document.body.classList.add("modal-open");
    requestAnimationFrame(() => {
      modal.classList.add("is-open");
      const firstInput = document.getElementById("fullName");
      if (firstInput) firstInput.focus();
    });
  }

  function closeModal() {
    if (!modal) return;
    modal.classList.remove("is-open");
    modal.setAttribute("aria-hidden", "true");
    document.body.classList.remove("modal-open");
    setTimeout(() => {
      if (!modal.classList.contains("is-open")) {
        modal.hidden = true;
      }
    }, 200);
  }

  document.querySelectorAll("[data-open-modal]").forEach((trigger) => {
    trigger.addEventListener("click", () => {
      const type = trigger.getAttribute("data-open-modal") || "General Inquiry";
      if (mobileDrawer && mobileDrawer.classList.contains("is-open")) {
        closeDrawer();
      }
      openModal(type);
    });
  });

  if (modalClose) modalClose.addEventListener("click", closeModal);
  if (modalCancel) modalCancel.addEventListener("click", closeModal);
  if (modal) {
    modal.addEventListener("click", (event) => {
      if (event.target === modal) closeModal();
    });
  }

  if (topicSelect && inquiryTypeInput) {
    topicSelect.addEventListener("change", () => {
      inquiryTypeInput.value = topicSelect.value;
      modalTitle.textContent =
        topicSelect.value === "General Inquiry" ? "Contact Us" : topicSelect.value;
    });
  }

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      if (modal && modal.classList.contains("is-open")) {
        closeModal();
      } else if (mobileDrawer && mobileDrawer.classList.contains("is-open")) {
        closeDrawer();
      }
    }
  });

  /* ---------- Form Validation & API Submission ---------- */
  if (inquiryForm) {
    inquiryForm.addEventListener("submit", async (event) => {
      event.preventDefault();
      clearErrors();

      const name = document.getElementById("fullName").value.trim();
      const email = document.getElementById("emailAddress").value.trim();
      const phone = document.getElementById("phoneNumber").value.trim();
      const inquiryType = inquiryTypeInput ? inquiryTypeInput.value : "General Inquiry";
      const message = document.getElementById("inquiryMessage").value.trim();

      let valid = true;
      if (name.length < 2) {
        showFieldError("name", "Please enter your full name.");
        valid = false;
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        showFieldError("email", "Please enter a valid email address.");
        valid = false;
      }
      if (phone && !/^[+\d\s()-]{7,20}$/.test(phone)) {
        showFieldError("phone", "Please enter a valid phone number.");
        valid = false;
      }
      if (message.length < 10) {
        showFieldError("message", "Please share at least 10 characters about your request.");
        valid = false;
      }
      if (!valid) return;

      if (submitBtn) submitBtn.disabled = true;
      if (submitLabel) submitLabel.textContent = "Submitting...";
      if (submitSpinner) submitSpinner.hidden = false;

      try {
        const res = await fetch("/api/inquiries", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name,
            email,
            phone,
            plan: "General Inquiry",
            inquiryType,
            message,
          }),
        });
        const data = await res.json().catch(() => ({}));

        if (!res.ok) {
          throw new Error(data.error || "Unable to submit your request right now.");
        }

        formAlert.textContent =
          "Thank you! Your request has been received. Our team will get back to you soon.";
        formAlert.className = "form-alert is-success";
        formAlert.hidden = false;
        inquiryForm.reset();
      } catch (err) {
        formAlert.textContent = err.message || "Network error. Please try again.";
        formAlert.className = "form-alert is-error";
        formAlert.hidden = false;
      } finally {
        if (submitBtn) submitBtn.disabled = false;
        if (submitLabel) submitLabel.textContent = "Submit Request";
        if (submitSpinner) submitSpinner.hidden = true;
      }
    });
  }
})();
