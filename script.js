/* ==========================================================================
   Shuaib Pasha — Portfolio Interactions
   ========================================================================== */

(() => {
  const html = document.documentElement;
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // ------------------------------------------------------------------------
  // 1. Theme Toggle (persisted)
  // ------------------------------------------------------------------------
  const savedTheme = localStorage.getItem("sp-theme");
  if (savedTheme === "light" || savedTheme === "dark") {
    html.setAttribute("data-theme", savedTheme);
  }

  const toggleTheme = () => {
    const next = html.getAttribute("data-theme") === "dark" ? "light" : "dark";
    html.setAttribute("data-theme", next);
    localStorage.setItem("sp-theme", next);
  };

  document.getElementById("themeToggle")?.addEventListener("click", toggleTheme);

  // ------------------------------------------------------------------------
  // 2. Portfolio-Wide Background Canvas
  // ------------------------------------------------------------------------
  const portfolioCanvas = document.getElementById("portfolioCanvas");
  if (portfolioCanvas && !prefersReducedMotion) {
    const portfolioCtx = portfolioCanvas.getContext("2d");
    const portfolioPointer = {
      x: -1000,
      y: -1000,
      targetX: -1000,
      targetY: -1000,
    };
    const portfolioTrail = [];
    let portfolioNodes = [];
    let portfolioWidth = 0;
    let portfolioHeight = 0;

    const resizePortfolioCanvas = () => {
      portfolioWidth = window.innerWidth;
      portfolioHeight = window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      portfolioCanvas.width = portfolioWidth * dpr;
      portfolioCanvas.height = portfolioHeight * dpr;
      portfolioCanvas.style.width = `${portfolioWidth}px`;
      portfolioCanvas.style.height = `${portfolioHeight}px`;
      portfolioCtx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const count = Math.max(18, Math.min(34, Math.floor(portfolioWidth / 50)));
      portfolioNodes = Array.from({ length: count }, () => ({
        x: Math.random() * portfolioWidth,
        y: Math.random() * portfolioHeight,
        vx: (Math.random() - 0.5) * 0.22,
        vy: (Math.random() - 0.5) * 0.22,
      }));
    };

    resizePortfolioCanvas();
    window.addEventListener("resize", resizePortfolioCanvas);
    window.addEventListener("pointermove", (e) => {
      portfolioPointer.targetX = e.clientX;
      portfolioPointer.targetY = e.clientY;
    });
    document.documentElement.addEventListener("pointerleave", () => {
      portfolioPointer.targetX = -1000;
      portfolioPointer.targetY = -1000;
    });

    const updateScrollGlow = () => {
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      const progress = maxScroll > 0 ? window.scrollY / maxScroll : 0;
      document.documentElement.style.setProperty(
        "--scroll-glow-x",
        `${50 + Math.sin(progress * Math.PI * 2) * 24}%`
      );
      document.documentElement.style.setProperty(
        "--scroll-glow-y",
        `${35 + progress * 42}%`
      );
    };
    updateScrollGlow();
    window.addEventListener("scroll", updateScrollGlow, { passive: true });

    const drawPortfolioBackground = () => {
      const isLight = html.getAttribute("data-theme") === "light";
      const lineRGB = isLight ? "37, 99, 235" : "45, 212, 191";

      portfolioCtx.clearRect(0, 0, portfolioWidth, portfolioHeight);

      if (portfolioPointer.targetX > -100) {
        portfolioPointer.x += (portfolioPointer.targetX - portfolioPointer.x) * 0.16;
        portfolioPointer.y += (portfolioPointer.targetY - portfolioPointer.y) * 0.16;
        portfolioTrail.unshift({ x: portfolioPointer.x, y: portfolioPointer.y });
      } else {
        portfolioPointer.x += (-1000 - portfolioPointer.x) * 0.12;
        portfolioPointer.y += (-1000 - portfolioPointer.y) * 0.12;
        portfolioTrail.length = 0;
      }

      if (portfolioTrail.length > 16) portfolioTrail.pop();

      if (portfolioTrail.length > 1) {
        portfolioCtx.beginPath();
        portfolioTrail.forEach((point, index) => {
          if (index === 0) portfolioCtx.moveTo(point.x, point.y);
          else portfolioCtx.lineTo(point.x, point.y);
        });
        portfolioCtx.strokeStyle = `rgba(${lineRGB}, ${isLight ? 0.22 : 0.16})`;
        portfolioCtx.lineWidth = isLight ? 2 : 1.5;
        portfolioCtx.lineCap = "round";
        portfolioCtx.stroke();
      }

      if (portfolioPointer.x > -100) {
        const glow = portfolioCtx.createRadialGradient(
          portfolioPointer.x,
          portfolioPointer.y,
          0,
          portfolioPointer.x,
          portfolioPointer.y,
          300
        );
        glow.addColorStop(0, `rgba(${lineRGB}, ${isLight ? 0.08 : 0.06})`);
        glow.addColorStop(1, `rgba(${lineRGB}, 0)`);
        portfolioCtx.fillStyle = glow;
        portfolioCtx.fillRect(0, 0, portfolioWidth, portfolioHeight);
      }

      for (let i = 0; i < portfolioNodes.length; i++) {
        const node = portfolioNodes[i];
        node.x += node.vx;
        node.y += node.vy;
        if (node.x < 0 || node.x > portfolioWidth) node.vx *= -1;
        if (node.y < 0 || node.y > portfolioHeight) node.vy *= -1;

        for (let j = i + 1; j < portfolioNodes.length; j++) {
          const other = portfolioNodes[j];
          const distance = Math.hypot(node.x - other.x, node.y - other.y);
          if (distance < 150) {
            portfolioCtx.strokeStyle = `rgba(${lineRGB}, ${
              (1 - distance / 150) * (isLight ? 0.12 : 0.08)
            })`;
            portfolioCtx.lineWidth = 1;
            portfolioCtx.beginPath();
            portfolioCtx.moveTo(node.x, node.y);
            portfolioCtx.lineTo(other.x, other.y);
            portfolioCtx.stroke();
          }
        }

        portfolioCtx.fillStyle = `rgba(${lineRGB}, ${isLight ? 0.32 : 0.24})`;
        portfolioCtx.beginPath();
        portfolioCtx.arc(node.x, node.y, 1.5, 0, Math.PI * 2);
        portfolioCtx.fill();
      }

      requestAnimationFrame(drawPortfolioBackground);
    };

    requestAnimationFrame(drawPortfolioBackground);
  }

  // ------------------------------------------------------------------------
  // 3. Mobile Navigation Drawer
  // ------------------------------------------------------------------------
  const mobileToggle = document.getElementById("mobileMenuToggle");
  const mobileDrawer = document.getElementById("mobileDrawer");

  const closeMobileMenu = () => {
    if (!mobileDrawer || !mobileToggle) return;
    mobileDrawer.hidden = true;
    mobileToggle.setAttribute("aria-expanded", "false");
  };

  mobileToggle?.addEventListener("click", () => {
    if (!mobileDrawer) return;
    const isOpen = !mobileDrawer.hidden;
    mobileDrawer.hidden = isOpen;
    mobileToggle.setAttribute("aria-expanded", String(!isOpen));
  });

  mobileDrawer?.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", closeMobileMenu);
  });

  // ------------------------------------------------------------------------
  // 4. Subtle Computer-Vision Tracking Canvas (Hero Background)
  // ------------------------------------------------------------------------
  const canvas = document.getElementById("heroCanvas");
  if (canvas && !prefersReducedMotion) {
    const ctx = canvas.getContext("2d");
    const pointer = { x: -1000, y: -1000 };
    let nodes = [];
    let w = 0;
    let h = 0;

    const resize = () => {
      const rect = canvas.parentElement.getBoundingClientRect();
      w = rect.width;
      h = rect.height;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const count = Math.max(12, Math.min(26, Math.floor(w / 55)));
      nodes = Array.from({ length: count }, (_, i) => ({
        x: Math.random() * w,
        y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.35,
        vy: (Math.random() - 0.5) * 0.35,
        size: 16 + (i % 3) * 8,
        trackBox: i % 5 === 0,
        id: i + 1,
      }));
    };

    resize();
    window.addEventListener("resize", resize);

    canvas.parentElement.addEventListener("pointermove", (e) => {
      const rect = canvas.getBoundingClientRect();
      pointer.x = e.clientX - rect.left;
      pointer.y = e.clientY - rect.top;

      const nx = pointer.x / rect.width - 0.5;
      const ny = pointer.y / rect.height - 0.5;
      canvas.parentElement.style.setProperty("--grid-rx", `${54 - ny * 5}deg`);
      canvas.parentElement.style.setProperty("--grid-rz", `${-7 + nx * 3}deg`);
      canvas.parentElement.style.setProperty("--grid-x", `${nx * 8}px`);
      canvas.parentElement.style.setProperty("--grid-y", `${ny * 5}px`);
    });

    canvas.parentElement.addEventListener("pointerleave", () => {
      pointer.x = -1000;
      pointer.y = -1000;
      canvas.parentElement.style.setProperty("--grid-rx", "54deg");
      canvas.parentElement.style.setProperty("--grid-rz", "-7deg");
      canvas.parentElement.style.setProperty("--grid-x", "0px");
      canvas.parentElement.style.setProperty("--grid-y", "0px");
    });

    const draw = () => {
      const isLight = html.getAttribute("data-theme") === "light";
      const lineRGB = isLight ? "37, 99, 235" : "45, 212, 191";
      const dotColor = isLight ? "rgba(37, 99, 235, 0.58)" : "rgba(45, 212, 191, 0.38)";

      ctx.clearRect(0, 0, w, h);

      if (pointer.x > -100) {
        const spotlight = ctx.createRadialGradient(
          pointer.x,
          pointer.y,
          0,
          pointer.x,
          pointer.y,
          260
        );
        spotlight.addColorStop(0, `rgba(${lineRGB}, ${isLight ? 0.14 : 0.12})`);
        spotlight.addColorStop(1, `rgba(${lineRGB}, 0)`);
        ctx.fillStyle = spotlight;
        ctx.fillRect(0, 0, w, h);
      }

      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        n.x += n.vx;
        n.y += n.vy;

        if (n.x < 10 || n.x > w - 10) n.vx *= -1;
        if (n.y < 10 || n.y > h - 10) n.vy *= -1;

        for (let j = i + 1; j < nodes.length; j++) {
          const m = nodes[j];
          const dist = Math.hypot(n.x - m.x, n.y - m.y);
          if (dist < 135) {
            const alpha = (1 - dist / 135) * (isLight ? 0.22 : 0.16);
            ctx.strokeStyle = `rgba(${lineRGB}, ${alpha})`;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(n.x, n.y);
            ctx.lineTo(m.x, m.y);
            ctx.stroke();
          }
        }

        const pDist = Math.hypot(n.x - pointer.x, n.y - pointer.y);
        if (n.trackBox || pDist < 120) {
          const s = n.size;
          const boxAlpha = pDist < 120 ? (isLight ? 0.62 : 0.42) : (isLight ? 0.28 : 0.16);
          ctx.strokeStyle = `rgba(${lineRGB}, ${boxAlpha})`;
          ctx.lineWidth = 1;
          ctx.strokeRect(n.x - s / 2, n.y - s / 2, s, s);
        }

        ctx.fillStyle = dotColor;
        ctx.beginPath();
        ctx.arc(n.x, n.y, 2, 0, Math.PI * 2);
        ctx.fill();
      }

      requestAnimationFrame(draw);
    };

    requestAnimationFrame(draw);
  }

  // ------------------------------------------------------------------------
  // 5. Scroll Reveal & Active Nav Highlight
  // ------------------------------------------------------------------------
  const reveals = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && !prefersReducedMotion) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    reveals.forEach((el) => observer.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add("is-visible"));
  }

  const navLinks = Array.from(document.querySelectorAll(".site-nav a"));
  const sections = navLinks
    .map((a) => document.querySelector(a.getAttribute("href")))
    .filter(Boolean);

  if ("IntersectionObserver" in window && sections.length) {
    const navObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            navLinks.forEach((link) => {
              link.classList.toggle("active", link.getAttribute("href") === `#${entry.target.id}`);
            });
          }
        });
      },
      { rootMargin: "-40% 0px -50% 0px" }
    );
    sections.forEach((sec) => navObserver.observe(sec));
  }

  // ------------------------------------------------------------------------
  // 5. Skills Filter
  // ------------------------------------------------------------------------
  const filterBtns = document.querySelectorAll(".filter-btn");
  const skillCards = document.querySelectorAll(".skill-card");

  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const cat = btn.dataset.filter;
      filterBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle("active", active);
        b.setAttribute("aria-selected", String(active));
      });
      skillCards.forEach((card) => {
        const match = cat === "all" || card.dataset.category === cat;
        card.classList.toggle("hidden", !match);
      });
    });
  });

  // ------------------------------------------------------------------------
  // 6. Interactive Preview: Smart Footfall Counter
  // ------------------------------------------------------------------------
  let countIn = 0;
  let countOut = 0;
  let countAlerts = 0;
  let trackSeq = 1;
  const csvRows = ["timestamp,event,track_id,zone"];

  const trackedObj = document.getElementById("trackedObject");
  const trackedLabel = document.getElementById("trackedLabel");
  const restrictedPoly = document.getElementById("restrictedPoly");
  const zoneAlertBadge = document.getElementById("zoneAlertBadge");
  const countInEl = document.getElementById("countIn");
  const countOutEl = document.getElementById("countOut");
  const countAlertsEl = document.getElementById("countAlerts");
  const csvLogEl = document.getElementById("csvLog");

  const appendCsv = (eventName, zoneName) => {
    const now = new Date();
    const ts = now.toTimeString().slice(0, 8);
    csvRows.push(`${ts},${eventName},ID_${trackSeq},${zoneName}`);
    const latest = [csvRows[0], ...csvRows.slice(-3)];
    if (csvLogEl) csvLogEl.textContent = latest.join("\n");
    if (trackedLabel) trackedLabel.textContent = `ID #${trackSeq}`;
    trackSeq += 1;
  };

  const resetZoneVisual = () => {
    trackedObj?.classList.remove("in-zone");
    restrictedPoly?.classList.remove("breached");
    if (zoneAlertBadge) {
      zoneAlertBadge.textContent = "ZONE CLEAR";
      zoneAlertBadge.className = "alert-pill ok";
    }
  };

  document.getElementById("simIn")?.addEventListener("click", () => {
    resetZoneVisual();
    trackedObj?.setAttribute("transform", "translate(115, 160)");
    countIn += 1;
    if (countInEl) countInEl.textContent = String(countIn);
    appendCsv("CROSS_IN", "entry_line");
  });

  document.getElementById("simOut")?.addEventListener("click", () => {
    resetZoneVisual();
    trackedObj?.setAttribute("transform", "translate(90, 48)");
    countOut += 1;
    if (countOutEl) countOutEl.textContent = String(countOut);
    appendCsv("CROSS_OUT", "entry_line");
  });

  document.getElementById("simIntrusion")?.addEventListener("click", () => {
    trackedObj?.setAttribute("transform", "translate(282, 108)");
    trackedObj?.classList.add("in-zone");
    restrictedPoly?.classList.add("breached");
    countAlerts += 1;
    if (countAlertsEl) countAlertsEl.textContent = String(countAlerts);
    if (zoneAlertBadge) {
      zoneAlertBadge.textContent = "INTRUSION ALERT";
      zoneAlertBadge.className = "alert-pill danger";
    }
    appendCsv("ZONE_ALERT", "restricted_poly");
  });

  // ------------------------------------------------------------------------
  // 7. Interactive Preview: EVRAS Workflow
  // ------------------------------------------------------------------------
  const wfSteps = Array.from(document.querySelectorAll(".wf-step"));
  const evrasStatusPill = document.getElementById("evrasStatusPill");
  const evrasNote = document.getElementById("evrasNote");
  const wfDecisionText = document.getElementById("wfDecisionText");

  const setEvrasState = (stepIdx, label, pillClass, note, rejected = false) => {
    wfSteps.forEach((step, idx) => {
      step.classList.remove("active", "rejected");
      if (idx === stepIdx) {
        step.classList.add(rejected ? "rejected" : "active");
      }
    });
    if (evrasStatusPill) {
      evrasStatusPill.textContent = label;
      evrasStatusPill.className = `alert-pill ${pillClass}`;
    }
    if (evrasNote) evrasNote.textContent = note;
  };

  document.getElementById("evrasMatch")?.addEventListener("click", () => {
    setEvrasState(1, "MATCHING", "warn", "Distance-based query ranks nearby registered garages.");
  });

  document.getElementById("evrasAccept")?.addEventListener("click", () => {
    if (wfDecisionText) wfDecisionText.textContent = "Garage accepted — dispatch ready";
    setEvrasState(2, "ACCEPTED", "ok", "Garage accepted the repair request.");
  });

  document.getElementById("evrasReject")?.addEventListener("click", () => {
    if (wfDecisionText) wfDecisionText.textContent = "Garage declined — re-route to next match";
    setEvrasState(2, "REJECTED", "danger", "Garage rejected request; driver can try another nearby garage.", true);
  });

  document.getElementById("evrasComplete")?.addEventListener("click", () => {
    setEvrasState(3, "COMPLETED", "ok", "Service completed and updated in MySQL.");
  });

  // ------------------------------------------------------------------------
  // 8. Project Architecture Modals
  // ------------------------------------------------------------------------
  const projectData = {
    footfall: {
      tag: "COMPUTER VISION · 01",
      title: "Smart Footfall Counter & Restricted Zone Monitor",
      summary:
        "Academic computer vision application designed for real-time object detection, persistent multi-object tracking, directional footfall counting, and polygon-based restricted-zone monitoring.",
      bullets: [
        "Object detection powered by YOLOv8 paired with ByteTrack for multi-object ID tracking.",
        "Bidirectional tripwire line tracks entries and exits across a configured frame boundary.",
        "Polygon-based restricted zone checks trigger visual intrusion alerts when objects enter.",
        "Live visual monitoring overlay displays bounding boxes, counts, and alert status.",
        "CSV-based event logging records structured events for offline inspection.",
      ],
      stack: ["Python", "YOLOv8", "ByteTrack", "OpenCV", "CSV"],
      github: "https://github.com/PaSha2510/smart_footfall_monitor",
    },
    evras: {
      tag: "FULL-STACK WEB · 02",
      title: "EVRAS — Emergency Vehicle Repair Assistance System",
      summary:
        "Location-based web application concept connecting stranded vehicle owners with nearby garages for emergency breakdown assistance.",
      bullets: [
        "Separate registration and login flows for vehicle owners and service garages.",
        "Location-based garage discovery with distance-based matching.",
        "Repair request lifecycle supporting accept, reject, and complete actions.",
        "Relational MySQL backend developed and tested locally using PHP and XAMPP.",
      ],
      stack: ["HTML", "CSS", "JavaScript", "PHP", "MySQL", "XAMPP"],
      github: "https://github.com/PaSha2510/emergency_vehicle_repair",
    },
  };

  const projectModal = document.getElementById("projectModal");
  const modalTag = document.getElementById("modalTag");
  const modalTitle = document.getElementById("modalTitle");
  const modalSummary = document.getElementById("modalSummary");
  const modalBullets = document.getElementById("modalBullets");
  const modalStack = document.getElementById("modalStack");
  const modalGithub = document.getElementById("modalGithub");

  const closeProjectModal = () => {
    if (projectModal) projectModal.hidden = true;
  };

  document.querySelectorAll("[data-open-modal]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const data = projectData[btn.dataset.openModal];
      if (!data || !projectModal) return;
      modalTag.textContent = data.tag;
      modalTitle.textContent = data.title;
      modalSummary.textContent = data.summary;
      modalBullets.innerHTML = data.bullets.map((item) => `<li>${item}</li>`).join("");
      modalStack.innerHTML = data.stack.map((tech) => `<span>${tech}</span>`).join("");
      modalGithub.href = data.github;
      projectModal.hidden = false;
    });
  });

  document.getElementById("closeModal")?.addEventListener("click", closeProjectModal);
  document.getElementById("closeModalBtn")?.addEventListener("click", closeProjectModal);
  projectModal?.addEventListener("click", (e) => {
    if (e.target === projectModal) closeProjectModal();
  });

  // ------------------------------------------------------------------------
  // 9. Full Project Demo Modal
  // ------------------------------------------------------------------------
  const demoModal = document.getElementById("demoModal");
  const demoVideo = document.getElementById("demoVideo");
  const footfallPreview = document.getElementById("footfallPreview");

  if (prefersReducedMotion) footfallPreview?.pause();

  const closeDemoModal = () => {
    if (demoModal) demoModal.hidden = true;
    demoVideo?.pause();
  };

  document.querySelectorAll("[data-open-demo]").forEach((button) => {
    button.addEventListener("click", () => {
      if (!demoModal || !demoVideo) return;
      demoModal.hidden = false;
      demoVideo.currentTime = 0;
      demoVideo.play().catch((error) => {
        console.warn("Demo playback was blocked by the browser.", error);
      });
    });
  });

  document.getElementById("closeDemoModal")?.addEventListener("click", closeDemoModal);
  demoModal?.addEventListener("click", (e) => {
    if (e.target === demoModal) closeDemoModal();
  });

  // ------------------------------------------------------------------------
  // 10. Copy Phone & Contact Form Helper
  // ------------------------------------------------------------------------
  const copyPhoneBtn = document.getElementById("copyPhoneBtn");
  const phoneCopyHint = document.getElementById("phoneCopyHint");

  const copyPhone = async () => {
    const number = "+91 9066214036";
    try {
      await navigator.clipboard.writeText(number);
      if (phoneCopyHint) {
        phoneCopyHint.textContent = "Copied!";
        setTimeout(() => (phoneCopyHint.textContent = "Copy"), 1800);
      }
    } catch {
      if (phoneCopyHint) phoneCopyHint.textContent = number;
    }
  };

  copyPhoneBtn?.addEventListener("click", copyPhone);

  const contactForm = document.getElementById("contactForm");
  const formStatus = document.getElementById("formStatus");
  const TARGET_EMAIL = "shuaibpasha3010@gmail.com";

  contactForm?.addEventListener("submit", (e) => {
    e.preventDefault();

    if (!contactForm.checkValidity()) {
      if (formStatus) formStatus.textContent = "Please enter valid details before preparing your email.";
      contactForm.reportValidity();
      return;
    }

    const formData = new FormData(contactForm);
    const name = String(formData.get("name") || "").trim();
    const email = String(formData.get("email") || "").trim();
    const message = String(formData.get("message") || "").trim();

    if (!name || !email || !message) {
      if (formStatus) formStatus.textContent = "Please fill in all fields first.";
      return;
    }

    const subject = encodeURIComponent(`Portfolio Inquiry from ${name}`);
    const body = encodeURIComponent(`Name: ${name}\nEmail: ${email}\n\n${message}`);
    window.location.href = `mailto:${TARGET_EMAIL}?subject=${subject}&body=${body}`;
    if (formStatus) {
      formStatus.textContent = "Opening your email client with the drafted message.";
    }
  });

  // ------------------------------------------------------------------------
  // 10. Command Palette (Ctrl+K / Cmd+K)
  // ------------------------------------------------------------------------
  const cmdModal = document.getElementById("cmdModal");
  const cmdInput = document.getElementById("cmdInput");
  const cmdList = document.getElementById("cmdList");

  const actions = [
    { label: "Jump to About", hint: "Section", run: () => (location.hash = "#about") },
    { label: "Jump to Projects", hint: "Section", run: () => (location.hash = "#projects") },
    { label: "Jump to Technical Skills", hint: "Section", run: () => (location.hash = "#skills") },
    { label: "Jump to Journey (Experience & Education)", hint: "Section", run: () => (location.hash = "#journey") },
    { label: "Jump to Contact", hint: "Section", run: () => (location.hash = "#contact") },
    { label: "Open GitHub (@PaSha2510)", hint: "External", run: () => window.open("https://github.com/PaSha2510", "_blank", "noopener") },
    { label: "Copy Phone Number (+91 9066214036)", hint: "Action", run: copyPhone },
    {
      label: "Download CV (PDF)",
      hint: "Action",
      run: () => {
        const link = document.createElement("a");
        link.href = "Shuaib_Pasha_CV.pdf?v=20261226";
        link.download = "Shuaib_Pasha_CV.pdf";
        document.body.appendChild(link);
        link.click();
        link.remove();
      },
    },
    { label: "Toggle Dark / Light Theme", hint: "Theme", run: toggleTheme },
    {
      label: "Open Print View PDF",
      hint: "Action",
      run: () => window.open("print-view.pdf", "_blank", "noopener,noreferrer"),
    },
  ];

  let filteredActions = [...actions];
  let selectedIdx = 0;

  const renderCmdList = () => {
    if (!cmdList) return;
    if (!filteredActions.length) {
      cmdList.innerHTML = `<li class="cmd-item muted">No matching commands</li>`;
      return;
    }
    cmdList.innerHTML = filteredActions
      .map(
        (act, idx) =>
          `<li class="cmd-item ${idx === selectedIdx ? "selected" : ""}" role="option" data-idx="${idx}">
            <span>${act.label}</span>
            <span class="mono muted small">${act.hint}</span>
          </li>`
      )
      .join("");

    cmdList.querySelectorAll(".cmd-item[data-idx]").forEach((li) => {
      li.addEventListener("click", () => {
        const idx = Number(li.dataset.idx);
        const item = filteredActions[idx];
        closeCmd();
        item?.run();
      });
    });
  };

  const openCmd = () => {
    if (!cmdModal || !cmdInput) return;
    cmdModal.hidden = false;
    cmdInput.value = "";
    filteredActions = [...actions];
    selectedIdx = 0;
    renderCmdList();
    setTimeout(() => cmdInput.focus(), 10);
  };

  const closeCmd = () => {
    if (cmdModal) cmdModal.hidden = true;
  };

  document.getElementById("openCmd")?.addEventListener("click", openCmd);
  cmdModal?.addEventListener("click", (e) => {
    if (e.target === cmdModal) closeCmd();
  });

  cmdInput?.addEventListener("input", () => {
    const q = cmdInput.value.toLowerCase().trim();
    filteredActions = actions.filter(
      (a) => a.label.toLowerCase().includes(q) || a.hint.toLowerCase().includes(q)
    );
    selectedIdx = 0;
    renderCmdList();
  });

  cmdInput?.addEventListener("keydown", (e) => {
    if (!filteredActions.length) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      selectedIdx = (selectedIdx + 1) % filteredActions.length;
      renderCmdList();
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      selectedIdx = (selectedIdx - 1 + filteredActions.length) % filteredActions.length;
      renderCmdList();
    } else if (e.key === "Enter") {
      e.preventDefault();
      const item = filteredActions[selectedIdx];
      closeCmd();
      item?.run();
    }
  });

  document.addEventListener("keydown", (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      if (cmdModal?.hidden) openCmd();
      else closeCmd();
    } else if (e.key === "Escape") {
      closeCmd();
      closeProjectModal();
      closeDemoModal();
      closeMobileMenu();
    }
  });

  // ------------------------------------------------------------------------
  // 11. Print Button & Footer Year
  // ------------------------------------------------------------------------
  const yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());
})();
