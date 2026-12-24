(function () {
  /* ---------- Splash Screen ---------- */
  const splashScreen = document.getElementById("splashScreen");
  const prefersReduced =
    window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const canHoverFine =
    window.matchMedia && window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  if (splashScreen) {
    if (prefersReduced) {
      splashScreen.hidden = true;
      document.body.classList.add("page-ready");
    } else {
      document.body.classList.add("is-splashing");
      setTimeout(() => {
        splashScreen.classList.add("is-hiding");
        document.body.classList.remove("is-splashing");
        document.body.classList.add("page-ready");
        setTimeout(() => {
          splashScreen.hidden = true;
        }, 720);
      }, 1400);
    }
  } else {
    document.body.classList.add("page-ready");
  }

  const menuToggle = document.getElementById("menuToggle");
  const drawerClose = document.getElementById("drawerClose");
  const mobileDrawer = document.getElementById("mobileDrawer");
  const drawerOverlay = document.getElementById("drawerOverlay");
  const navLinks = document.querySelectorAll(".nav-link, .drawer-link");
  const header = document.querySelector(".site-header");
  const scrollProgress = document.getElementById("scrollProgress");
  const featureCards = document.querySelectorAll(".feature-card");
  const buttons = document.querySelectorAll(".btn");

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
    }, 250);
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

  /* ---------- Active Nav Link & Smooth Home/Logo Scroll ---------- */
  function setActiveNav(href) {
    navLinks.forEach((item) => {
      item.classList.toggle("active", item.getAttribute("href") === href);
    });
  }

  function handleHomeClick(event) {
    const path = window.location.pathname;
    const isRootPage = path === "/" || path.endsWith("/index.html");

    if (!isRootPage) {
      event.preventDefault();
      window.location.href = "/";
      return;
    }

    event.preventDefault();
    window.scrollTo({ top: 0, behavior: "smooth" });
    setActiveNav("#home");
    if (window.history && window.history.replaceState) {
      window.history.replaceState(null, "", "#home");
    }
    if (mobileDrawer && mobileDrawer.classList.contains("is-open")) {
      closeDrawer();
    }
  }

  document.querySelectorAll('.brand-logo, a[href="#home"]').forEach((el) => {
    el.addEventListener("click", handleHomeClick);
  });

  navLinks.forEach((link) => {
    const targetHref = link.getAttribute("href");
    if (targetHref === "#home") return;
    link.addEventListener("click", () => {
      setActiveNav(targetHref);
      if (mobileDrawer && mobileDrawer.classList.contains("is-open")) {
        closeDrawer();
      }
    });
  });

  /* ---------- Scroll Progress Bar & Header Glass ---------- */
  function handleScroll() {
    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    const docHeight =
      document.documentElement.scrollHeight - document.documentElement.clientHeight;
    const percent = docHeight > 0 ? Math.min(100, (scrollTop / docHeight) * 100) : 0;

    if (scrollProgress) {
      scrollProgress.style.width = `${percent}%`;
    }

    if (header) {
      header.classList.toggle("is-scrolled", scrollTop > 20);
    }
  }

  window.addEventListener("scroll", handleScroll, { passive: true });
  handleScroll();

  /* ---------- Scroll-Triggered Reveals (IntersectionObserver) ---------- */
  const revealTargets = [
    { selector: ".why-header", className: "" },
    { selector: ".why-visual", className: "reveal-left" },
    { selector: ".feature-card", className: "reveal-right" },
    { selector: ".section-heading-center", className: "" },
    { selector: ".pricing-card", className: "" },
    { selector: ".faq-item", className: "" },
    { selector: ".stats-strip", className: "" },
    { selector: ".disclosure-card", className: "" },
    { selector: ".sample-report-bar", className: "" },
    { selector: ".contact-cta-card", className: "" },
  ];

  const allReveals = [];
  revealTargets.forEach(({ selector, className }) => {
    document.querySelectorAll(selector).forEach((el, index) => {
      el.classList.add("reveal");
      if (className) el.classList.add(className);
      if (selector === ".feature-card" || selector === ".pricing-card") {
        el.style.transitionDelay = `${index * 0.1}s`;
      }
      allReveals.push(el);
    });
  });

  if ("IntersectionObserver" in window && allReveals.length > 0) {
    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -30px 0px" }
    );
    allReveals.forEach((el) => observer.observe(el));
  } else {
    allReveals.forEach((el) => el.classList.add("is-visible"));
  }

  /* ---------- Feature Card Mouse Spotlight ---------- */
  featureCards.forEach((card) => {
    card.addEventListener("mousemove", (event) => {
      const rect = card.getBoundingClientRect();
      const x = ((event.clientX - rect.left) / rect.width) * 100;
      const y = ((event.clientY - rect.top) / rect.height) * 100;
      card.style.setProperty("--mouse-x", `${x}%`);
      card.style.setProperty("--mouse-y", `${y}%`);
    });
  });

  /* ---------- Button Click Ripple ---------- */
  buttons.forEach((button) => {
    button.addEventListener("click", (event) => {
      const rect = button.getBoundingClientRect();
      const size = Math.max(rect.width, rect.height);
      const ripple = document.createElement("span");
      ripple.className = "btn-ripple";
      ripple.style.width = `${size}px`;
      ripple.style.height = `${size}px`;
      ripple.style.left = `${event.clientX - rect.left - size / 2}px`;
      ripple.style.top = `${event.clientY - rect.top - size / 2}px`;
      button.appendChild(ripple);
      setTimeout(() => ripple.remove(), 600);
    });
  });

  /* ---------- FAQ Accordion ---------- */
  document.querySelectorAll(".faq-item .faq-question").forEach((btn) => {
    btn.addEventListener("click", () => {
      const item = btn.closest(".faq-item");
      const isOpen = item.classList.contains("is-open");

      document.querySelectorAll(".faq-item").forEach((other) => {
        other.classList.remove("is-open");
        other.querySelector(".faq-question").setAttribute("aria-expanded", "false");
      });

      if (!isOpen) {
        item.classList.add("is-open");
        btn.setAttribute("aria-expanded", "true");
      }
    });
  });

  /* ---------- Contact / Consultation Modal & API Integration ---------- */
  const modal = document.getElementById("contactModal");
  const modalClose = document.getElementById("modalClose");
  const modalCancel = document.getElementById("modalCancel");
  const modalTitle = document.getElementById("modalTitle");
  const topicSelect = document.getElementById("topicSelect");
  const inquiryTypeInput = document.getElementById("inquiryType");
  const selectedPlanInput = document.getElementById("selectedPlan");
  const planSummaryWrap = document.getElementById("planSummaryWrap");
  const planSummaryPill = document.getElementById("planSummaryPill");
  const inquiryForm = document.getElementById("inquiryForm");
  const formAlert = document.getElementById("formAlert");
  const submitBtn = document.getElementById("submitBtn");
  const submitLabel = submitBtn ? submitBtn.querySelector(".btn-label") : null;
  const submitSpinner = submitBtn ? submitBtn.querySelector(".btn-spinner") : null;

  function clearErrors() {
    document.querySelectorAll(".field-error").forEach((el) => {
      el.textContent = "";
    });
    inquiryForm.querySelectorAll(".is-invalid").forEach((el) => {
      el.classList.remove("is-invalid");
    });
    if (formAlert) {
      formAlert.hidden = true;
      formAlert.textContent = "";
      formAlert.className = "form-alert";
    }
  }

  function showAlert(message, type) {
    formAlert.textContent = message;
    formAlert.className = `form-alert ${type === "success" ? "is-success" : "is-error"}`;
    formAlert.hidden = false;
  }

  function openModal(type, plan) {
    if (mobileDrawer && mobileDrawer.classList.contains("is-open")) {
      closeDrawer();
    }
    clearErrors();
    const safeType = type || "Book A Consultation";
    modalTitle.textContent = safeType === "Pricing Plan" ? "Inquire About Plan" : safeType;
    topicSelect.value = safeType;
    inquiryTypeInput.value = safeType;

    if (plan) {
      selectedPlanInput.value = plan;
      planSummaryPill.textContent = `Selected Plan: ${plan}`;
      planSummaryWrap.hidden = false;
    } else {
      selectedPlanInput.value = "General Inquiry";
      planSummaryWrap.hidden = true;
    }

    modal.hidden = false;
    modal.setAttribute("aria-hidden", "false");
    requestAnimationFrame(() => {
      modal.classList.add("is-open");
    });
    document.body.classList.add("drawer-open");
    setTimeout(() => {
      const firstInput = document.getElementById("fullName");
      if (firstInput) firstInput.focus();
    }, 100);
  }

  function closeModal() {
    modal.classList.remove("is-open");
    modal.setAttribute("aria-hidden", "true");
    document.body.classList.remove("drawer-open");
    setTimeout(() => {
      if (!modal.classList.contains("is-open")) {
        modal.hidden = true;
      }
    }, 220);
  }

  document.querySelectorAll("[data-open-modal]").forEach((trigger) => {
    trigger.addEventListener("click", () => {
      openModal(trigger.dataset.openModal, trigger.dataset.plan || "");
    });
  });

  if (topicSelect) {
    topicSelect.addEventListener("change", () => {
      inquiryTypeInput.value = topicSelect.value;
    });
  }

  if (modalClose) modalClose.addEventListener("click", closeModal);
  if (modalCancel) modalCancel.addEventListener("click", closeModal);
  if (modal) {
    modal.addEventListener("click", (event) => {
      if (event.target === modal) closeModal();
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

  function setLoading(isLoading) {
    submitBtn.disabled = isLoading;
    if (submitLabel) submitLabel.textContent = isLoading ? "Sending..." : "Submit Request";
    if (submitSpinner) submitSpinner.hidden = !isLoading;
  }

  if (inquiryForm) {
    inquiryForm.addEventListener("submit", async (event) => {
      event.preventDefault();
      clearErrors();

      const payload = {
        name: document.getElementById("fullName").value.trim(),
        email: document.getElementById("emailAddress").value.trim(),
        phone: document.getElementById("phoneNumber").value.trim(),
        inquiryType: inquiryTypeInput.value,
        plan: selectedPlanInput.value,
        message: document.getElementById("inquiryMessage").value.trim(),
      };

      let hasClientError = false;
      if (payload.name.length < 2) {
        document.querySelector('[data-error-for="name"]').textContent =
          "Please enter your full name (at least 2 characters).";
        document.getElementById("fullName").classList.add("is-invalid");
        hasClientError = true;
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(payload.email)) {
        document.querySelector('[data-error-for="email"]').textContent =
          "Please enter a valid email address.";
        document.getElementById("emailAddress").classList.add("is-invalid");
        hasClientError = true;
      }
      if (payload.message.length < 10) {
        document.querySelector('[data-error-for="message"]').textContent =
          "Please enter at least 10 characters describing how we can help.";
        document.getElementById("inquiryMessage").classList.add("is-invalid");
        hasClientError = true;
      }

      if (hasClientError) return;

      setLoading(true);
      try {
        const response = await fetch("/api/inquiries", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        const data = await response.json().catch(() => ({}));

        if (response.status === 422 && data.fields) {
          Object.entries(data.fields).forEach(([field, msg]) => {
            const errEl = document.querySelector(`[data-error-for="${field}"]`);
            if (errEl) errEl.textContent = msg;
          });
          showAlert("Please fix the highlighted fields and try again.", "error");
          return;
        }

        if (!response.ok) {
          showAlert(
            data.error || "Unable to submit right now. Please try again shortly.",
            "error"
          );
          return;
        }

        inquiryForm.reset();
        planSummaryWrap.hidden = true;
        showAlert(
          data.message || "Thank you! Our compliance team will reach out shortly.",
          "success"
        );
      } catch {
        showAlert(
          "Could not reach the server. Start the backend with `node server.js` and try again.",
          "error"
        );
      } finally {
        setLoading(false);
      }
    });
  }

  /* ---------- Animated Stat Counters ---------- */
  const counters = document.querySelectorAll("[data-counter]");
  function animateCounter(el) {
    const target = parseFloat(el.dataset.counter);
    const decimals = Number(el.dataset.decimals || 0);
    const suffix = el.dataset.suffix || "";

    if (prefersReduced || Number.isNaN(target)) {
      el.textContent = target.toFixed(decimals) + suffix;
      return;
    }

    const duration = 1500;
    const startTime = performance.now();
    function tick(now) {
      const progress = Math.min(1, (now - startTime) / duration);
      const eased = 1 - Math.pow(1 - progress, 4); // easeOutQuart
      const value = target * eased;
      el.textContent = value.toFixed(decimals) + suffix;
      if (progress < 1) {
        requestAnimationFrame(tick);
      } else {
        el.textContent = target.toFixed(decimals) + suffix;
      }
    }
    requestAnimationFrame(tick);
  }

  if (counters.length > 0) {
    if ("IntersectionObserver" in window && !prefersReduced) {
      const counterObserver = new IntersectionObserver(
        (entries, obs) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              animateCounter(entry.target);
              obs.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.4 }
      );
      counters.forEach((el) => counterObserver.observe(el));
    } else {
      counters.forEach(animateCounter);
    }
  }

  /* ---------- Hero Cursor Aura (Desktop Fine Pointer) ---------- */
  const heroSection = document.querySelector(".hero-section");
  if (heroSection && canHoverFine && !prefersReduced) {
    heroSection.addEventListener("mousemove", (event) => {
      const rect = heroSection.getBoundingClientRect();
      const x = ((event.clientX - rect.left) / rect.width) * 100;
      const y = ((event.clientY - rect.top) / rect.height) * 100;
      heroSection.style.setProperty("--cursor-x", `${x}%`);
      heroSection.style.setProperty("--cursor-y", `${y}%`);
    });
  }

  /* ---------- Subtle Parallax Scrolling (rAF-throttled) ---------- */
  const heroGlow = document.querySelector(".hero-glow");
  const parallaxVisual = document.querySelector(".hero-visual");
  let parallaxTicking = false;

  function updateParallax() {
    parallaxTicking = false;
    if (prefersReduced || window.innerWidth <= 1024) return;
    const scrollY = window.scrollY || 0;
    if (heroGlow) {
      heroGlow.style.transform = `translate3d(0, ${Math.min(120, scrollY * 0.14)}px, 0)`;
    }
    if (parallaxVisual && scrollY < 900) {
      parallaxVisual.style.transform = `translate3d(0, ${scrollY * 0.06}px, 0)`;
    }
  }

  if (!prefersReduced) {
    window.addEventListener(
      "scroll",
      () => {
        if (!parallaxTicking) {
          parallaxTicking = true;
          requestAnimationFrame(updateParallax);
        }
      },
      { passive: true }
    );
  }

  /* ---------- Magnetic Buttons (Desktop Fine Pointer) ---------- */
  if (canHoverFine && !prefersReduced) {
    document.querySelectorAll(".btn").forEach((btn) => {
      const strength = 0.22;
      btn.addEventListener("mousemove", (event) => {
        const rect = btn.getBoundingClientRect();
        const x = (event.clientX - rect.left - rect.width / 2) * strength;
        const y = (event.clientY - rect.top - rect.height / 2) * strength;
        btn.classList.add("is-magnetic");
        btn.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0)`;
      });
      btn.addEventListener("mouseleave", () => {
        btn.classList.remove("is-magnetic");
        btn.style.transform = "";
      });
    });
  }

  /* ---------- Subtle 3D Tilt on Feature & Pricing Cards ---------- */
  if (canHoverFine && !prefersReduced) {
    document.querySelectorAll(".feature-card, .pricing-card").forEach((card) => {
      const maxTilt = card.classList.contains("pricing-card") ? 5 : 4;
      card.addEventListener("mousemove", (event) => {
        const rect = card.getBoundingClientRect();
        const px = (event.clientX - rect.left) / rect.width - 0.5;
        const py = (event.clientY - rect.top) / rect.height - 0.5;
        const rx = (-py * maxTilt).toFixed(2);
        const ry = (px * maxTilt).toFixed(2);
        card.classList.add("is-tilting");
        card.style.transform = `perspective(900px) rotateX(${rx}deg) rotateY(${ry}deg) translateY(-4px)`;
      });
      card.addEventListener("mouseleave", () => {
        card.classList.remove("is-tilting");
        card.style.transform = "";
      });
    });
  }

  /* ---------- Scroll Spy Active Navigation ---------- */
  const spySections = Array.from(document.querySelectorAll("section[id]"));
  let spyTicking = false;

  function updateScrollSpy() {
    spyTicking = false;
    const scrollY = window.scrollY || document.documentElement.scrollTop || 0;

    if (scrollY < 160) {
      setActiveNav("#home");
      return;
    }

    const offset = (header ? header.offsetHeight : 100) + 40;
    let currentId = "home";
    for (const sec of spySections) {
      const top = sec.getBoundingClientRect().top + scrollY - offset;
      if (scrollY >= top) {
        currentId = sec.getAttribute("id");
      }
    }
    setActiveNav(`#${currentId}`);
  }

  window.addEventListener(
    "scroll",
    () => {
      if (!spyTicking) {
        spyTicking = true;
        requestAnimationFrame(updateScrollSpy);
      }
    },
    { passive: true }
  );
  updateScrollSpy();

  /* ---------- Compliance Navbar Dropdown ---------- */
  const complianceDropdown = document.getElementById("complianceDropdown");
  const complianceDropdownBtn = document.getElementById("complianceDropdownBtn");

  function closeComplianceDropdown() {
    if (!complianceDropdown || !complianceDropdownBtn) return;
    complianceDropdown.classList.remove("is-open");
    complianceDropdownBtn.setAttribute("aria-expanded", "false");
  }

  if (complianceDropdown && complianceDropdownBtn) {
    complianceDropdownBtn.addEventListener("click", (event) => {
      event.stopPropagation();
      const willOpen = !complianceDropdown.classList.contains("is-open");
      complianceDropdown.classList.toggle("is-open", willOpen);
      complianceDropdownBtn.setAttribute("aria-expanded", String(willOpen));
    });

    document.addEventListener("click", (event) => {
      if (!complianceDropdown.contains(event.target)) {
        closeComplianceDropdown();
      }
    });
  }

  /* ---------- Compliance Tabs (Charter / Grievance) ---------- */
  const complianceTabs = document.querySelectorAll("[data-tab-target]");
  const compliancePanels = {
    charter: document.getElementById("panel-charter"),
    grievance: document.getElementById("panel-grievance"),
  };

  function activateComplianceTab(targetKey) {
    if (!compliancePanels[targetKey]) return;
    complianceTabs.forEach((tab) => {
      const isMatch = tab.dataset.tabTarget === targetKey;
      tab.classList.toggle("is-active", isMatch);
      tab.setAttribute("aria-selected", String(isMatch));
    });
    Object.entries(compliancePanels).forEach(([key, panel]) => {
      if (!panel) return;
      const isMatch = key === targetKey;
      panel.classList.toggle("is-active", isMatch);
      panel.hidden = !isMatch;
    });
  }

  complianceTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      activateComplianceTab(tab.dataset.tabTarget);
    });
  });

  document.querySelectorAll("[data-compliance-tab]").forEach((link) => {
    link.addEventListener("click", () => {
      activateComplianceTab(link.dataset.complianceTab);
      closeComplianceDropdown();
      if (mobileDrawer && mobileDrawer.classList.contains("is-open")) {
        closeDrawer();
      }
    });
  });

  /* ---------- Sample Research Report Modal ---------- */
  const reportModal = document.getElementById("reportModal");
  const openSampleReportBtn = document.getElementById("openSampleReport");
  const reportModalClose = document.getElementById("reportModalClose");
  const reportCloseFooter = document.getElementById("reportCloseFooter");
  const reportRequestBtn = document.getElementById("reportRequestBtn");

  function openReportModal() {
    if (!reportModal) return;
    reportModal.hidden = false;
    reportModal.setAttribute("aria-hidden", "false");
    requestAnimationFrame(() => {
      reportModal.classList.add("is-open");
    });
    document.body.classList.add("drawer-open");
  }

  function closeReportModal() {
    if (!reportModal) return;
    reportModal.classList.remove("is-open");
    reportModal.setAttribute("aria-hidden", "true");
    document.body.classList.remove("drawer-open");
    setTimeout(() => {
      if (!reportModal.classList.contains("is-open")) {
        reportModal.hidden = true;
      }
    }, 220);
  }

  if (openSampleReportBtn) openSampleReportBtn.addEventListener("click", openReportModal);
  if (reportModalClose) reportModalClose.addEventListener("click", closeReportModal);
  if (reportCloseFooter) reportCloseFooter.addEventListener("click", closeReportModal);
  if (reportRequestBtn) {
    reportRequestBtn.addEventListener("click", () => {
      closeReportModal();
    });
  }
  if (reportModal) {
    reportModal.addEventListener("click", (event) => {
      if (event.target === reportModal) closeReportModal();
    });
  }

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      closeComplianceDropdown();
      if (reportModal && reportModal.classList.contains("is-open")) {
        closeReportModal();
      }
    }
  });
})();
