/* =========================================================
   The Laneeks Brand — site + enquiry app
   ========================================================= */
(() => {
  "use strict";
  const CFG = window.LANEEKS_CONFIG || {};
  const WA = CFG.whatsapp || "2348167565806";
  const EMAIL = CFG.email || "thelaneeks@gmail.com";
  const STORE = "laneeks_enquiries_v1";
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const arrow = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';

  /* ---------------- Data ---------------- */
  const SERVICES = [
    { id: "bn", cat: "registration", icon: "📝", agency: "CAC", name: "Business Name Registration", desc: "Register your sole proprietorship or partnership with the Corporate Affairs Commission — the quickest way to make it official." },
    { id: "ltd", cat: "registration", icon: "🏢", agency: "CAC", name: "Company (LTD) Registration", desc: "Incorporate a limited liability company: a separate legal entity that protects your personal assets and builds credibility.", feature: true },
    { id: "ngo", cat: "registration", icon: "🤝", agency: "CAC", name: "NGO / Incorporated Trustees", desc: "Register your foundation, church, association or charity as Incorporated Trustees." },
    { id: "nafdac", cat: "regulatory", icon: "🧪", agency: "NAFDAC", name: "NAFDAC Registration", desc: "Get approval for food, drinks, cosmetics, drugs, herbal and other regulated products before they hit the market.", feature: true },
    { id: "scuml", cat: "regulatory", icon: "🛡️", agency: "EFCC", name: "SCUML Registration", desc: "Mandatory registration for Designated Non-Financial Businesses and Professions with the Special Control Unit against Money Laundering." },
    { id: "nepc", cat: "regulatory", icon: "🚢", agency: "NEPC", name: "NEPC Export License", desc: "Register as an exporter with the Nigerian Export Promotion Council and take your products global." },
    { id: "tm", cat: "ip", icon: "®️", agency: "Trademark", name: "Trademark Registration", desc: "Protect your brand name and logo so no one else can use them. Your brand is your asset — secure it." },
    { id: "patent", cat: "ip", icon: "💡", agency: "Patent", name: "Patent Registration", desc: "Secure exclusive rights to your invention, design or innovative process." },
    { id: "copyright", cat: "ip", icon: "©️", agency: "Copyright", name: "Copyright Registration", desc: "Protect your creative works — books, music, software, art, films and more." },
    { id: "tax", cat: "tax", icon: "🧾", agency: "FIRS", name: "TIN, TaxPro Max & Tax Clearance", desc: "Get your Tax ID, file returns on TaxPro Max and obtain your Tax Clearance Certificate for contracts and tenders." },
    { id: "compliance", cat: "tax", icon: "📑", agency: "NSITF · BPP · PENCOM · ITF", name: "Compliance Certificates", desc: "NSITF, BPP, PENCOM and ITF registration — the certificates you need to bid for government contracts." },
    { id: "gbp", cat: "digital", icon: "📍", agency: "Google", name: "Google Business Profile", desc: "Show up on Google Search & Maps, collect reviews, and let customers find, call and visit you faster.", feature: true },
  ];
  const byId = Object.fromEntries(SERVICES.map((s) => [s.id, s]));

  const CHECKLISTS = {
    bn: ["Two proposed business names", "Valid means of ID (NIN, Int'l passport, driver's licence or voter's card)", "Passport photograph & signature", "Residential and business address", "Nature of business, phone number & email"],
    ltd: ["Two proposed company names", "Directors' & shareholders' details: ID, passport photo, signature, address", "Share capital & shareholding structure", "Registered office address", "Nature of business"],
    ngo: ["Two proposed names", "Aims & objectives / constitution", "Details of trustees: ID, passport photo, signature, address", "Minutes of meeting appointing trustees", "Address of the organisation"],
    nafdac: ["Company information & CAC documents", "Product details and label", "Information on your manufacturing process", "Your facility may be inspected to confirm it meets required standards"],
    scuml: ["CAC certificate & registration documents", "Tax Identification Number (TIN)", "Directors' means of ID", "Business address / utility bill"],
    nepc: ["CAC certificate & registration documents", "Tax Identification Number (TIN)", "Company profile & export products"],
    tm: ["Brand name and/or logo", "Owner's details (person or company)", "List of goods or services the mark covers"],
    patent: ["Description of the invention", "Drawings or diagrams (if any)", "Inventor & applicant details"],
    copyright: ["Copy or sample of the work", "Author / owner details", "Date of creation or publication"],
    tax: ["CAC certificate & registration documents", "Business details & contact information", "Financial statements (for tax clearance)"],
    compliance: ["CAC certificate & registration documents", "Tax Identification Number (TIN)", "Staff list / payroll information"],
    gbp: ["Name of the business", "Photos of the business or anything related to it", "Exact and detailed address", "Type of business", "Phone number & email address", "Short bio / description", "Website (if available)"],
  };

  const STATES = ["Abia", "Adamawa", "Akwa Ibom", "Anambra", "Bauchi", "Bayelsa", "Benue", "Borno", "Cross River", "Delta", "Ebonyi", "Edo", "Ekiti", "Enugu", "FCT (Abuja)", "Gombe", "Imo", "Jigawa", "Kaduna", "Kano", "Katsina", "Kebbi", "Kogi", "Kwara", "Lagos", "Nasarawa", "Niger", "Ogun", "Ondo", "Osun", "Oyo", "Plateau", "Rivers", "Sokoto", "Taraba", "Yobe", "Zamfara", "Outside Nigeria"];

  const TOPICS = {
    llc: {
      title: "Limited Liability Company vs Business Name",
      intro: "Both are registered with the CAC — but they protect you very differently. Here's the quick version:",
      slides: ["llc-vs-bn.jpg"],
      body: `
        <div class="compare">
          <div class="compare__col"><h4>Business Name</h4><ul>
            <li>Owned by one person or partners</li>
            <li>Owner is personally liable for debts</li>
            <li>Simpler and cheaper to register and maintain</li>
            <li>Great for freelancers & small businesses</li></ul></div>
          <div class="compare__col"><h4>Limited Company (LTD)</h4><ul>
            <li>A separate legal entity from its owners</li>
            <li>Liability limited to your shares</li>
            <li>Easier to raise investment & win contracts</li>
            <li>More compliance, e.g. annual returns</li></ul></div>
        </div>`,
      cta: { id: "ltd", label: "Not sure which? Ask us" },
    },
    nafdac: {
      title: "What is NAFDAC?",
      intro: "The National Agency for Food and Drug Administration and Control — Nigeria's federal agency, set up in 1993, that protects public health by assuring the safety of food, drugs, cosmetics, medical devices, chemicals, herbal preparations, bottled water and other products.",
      slides: ["nafdac-1.jpg", "nafdac-2.jpg", "nafdac-3.jpg", "nafdac-4.jpg", "nafdac-5.jpg", "nafdac-6.jpg", "nafdac-7.jpg", "nafdac-8.jpg"],
      body: `
        <ul class="ticks">
          <li><span><b>Mandatory:</b> registration is legally required for businesses dealing with regulated products.</span></li>
          <li><span><b>Safety & quality:</b> it ensures products are safe for consumption and meet quality standards.</span></li>
          <li><span><b>The process:</b> an application form, supporting documents, and possibly a facility inspection.</span></li>
        </ul>`,
      cta: { id: "nafdac", label: "Register my product" },
    },
    gbp: {
      title: "What is a Google Business Profile?",
      intro: "A free tool from Google that lets you show your business details and photos — phone number, website, location, services and products — right on Google Search and Google Maps.",
      slides: ["gbp-1.jpg", "gbp-2.jpg", "gbp-3.jpg", "gbp-4.jpg", "gbp-5.jpg", "hire-us.jpg"],
      body: `
        <ul class="ticks">
          <li><span><b>More sales:</b> brings patronage and connects you with customers faster.</span></li>
          <li><span><b>Visibility:</b> appear in Maps and Google's local listings.</span></li>
          <li><span><b>Social proof:</b> customers leave reviews you can use as testimonials.</span></li>
          <li><span><b>Credibility:</b> look like an authority people trust to work with.</span></li>
        </ul>`,
      cta: { id: "gbp", label: "Set up my profile" },
    },
  };

  const FAQS = [
    ["Should I register a Business Name or a Limited Company?", "A Business Name is simpler and cheaper — ideal if you're a sole trader or small partnership. A Limited Company (LTD) is a separate legal entity that protects your personal assets and makes it easier to raise funds and win contracts. Tell us about your plans in an enquiry and we'll recommend the right fit."],
    ["How long does registration take?", "It depends on the agency and how quickly your documents are ready. When we reply to your enquiry we'll give you a realistic timeline for your specific service."],
    ["Does my product need NAFDAC registration?", "If you make, import, sell or distribute food, drinks, drugs, cosmetics, medical devices, chemicals, herbal preparations, bottled water or similar regulated products in Nigeria — yes. Registration is legally required."],
    ["Is a Google Business Profile really free?", "Yes, the profile itself is free from Google. We set it up properly for you — photos, description, categories, contact details and verification — so you show up on Search and Maps."],
    ["Do I need to come to your office?", "No. We work with clients across Nigeria. Most of the process happens online, and we guide you on exactly which documents to send."],
    ["How much will it cost?", "Pricing depends on the service and your business. After your enquiry we send you a clear quote before any work starts."],
    ["What happens after I send an enquiry?", "You get a reference number straight away. We then reach out on your preferred channel — WhatsApp, call or email — with the requirements, timeline and quote."],
  ];

  /* ---------------- Utils ---------------- */
  const toast = (msg) => {
    const t = $("#toast"); t.textContent = msg; t.classList.add("is-on");
    clearTimeout(toast._t); toast._t = setTimeout(() => t.classList.remove("is-on"), 2800);
  };
  const load = () => { try { return JSON.parse(localStorage.getItem(STORE)) || []; } catch { return []; } };
  const save = (list) => { try { localStorage.setItem(STORE, JSON.stringify(list)); } catch {} };
  const fmtDate = (iso) => new Date(iso).toLocaleDateString("en-NG", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });
  const makeRef = () => "LNK-" + Date.now().toString(36).slice(-4).toUpperCase() + Math.floor(Math.random() * 90 + 10);

  /* ---------------- Nav ---------------- */
  const nav = $(".nav");
  const onScroll = () => nav.classList.toggle("is-scrolled", window.scrollY > 30);
  onScroll(); window.addEventListener("scroll", onScroll, { passive: true });
  const burger = $(".nav__burger"), mobile = $(".nav__mobile");
  const setMenu = (open) => { burger.setAttribute("aria-expanded", open); mobile.hidden = !open; if (open) nav.classList.add("is-scrolled"); else onScroll(); };
  burger.addEventListener("click", () => setMenu(burger.getAttribute("aria-expanded") !== "true"));
  mobile.addEventListener("click", (e) => { if (e.target.closest("a,button")) setMenu(false); });
  $("#year").textContent = new Date().getFullYear();

  /* ---------------- Reveal on scroll ---------------- */
  const io = "IntersectionObserver" in window ? new IntersectionObserver((entries) => {
    entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add("is-in"); io.unobserve(en.target); } });
  }, { threshold: .12, rootMargin: "0px 0px -40px" }) : null;
  const observe = (root = document) => $$(".reveal:not(.is-in)", root).forEach((el, i) => {
    el.style.transitionDelay = (el.parentElement.classList.contains("steps") || el.parentElement.classList.contains("services")) ? `${(i % 4) * 80}ms` : "";
    io ? io.observe(el) : el.classList.add("is-in");
  });

  /* ---------------- Services ---------------- */
  const grid = $("#servicesGrid");
  grid.innerHTML = SERVICES.map((s) => `
    <article class="svc reveal ${s.feature ? "svc--feature" : ""}" data-cat="${s.cat}">
      <div class="svc__top"><span class="svc__icon" aria-hidden="true">${s.icon}</span><span class="svc__agency">${esc(s.agency)}</span></div>
      <h3>${esc(s.name)}</h3>
      <p>${esc(s.desc)}</p>
      <button class="svc__btn" type="button" data-pick="${s.id}">Enquire ${arrow}</button>
    </article>`).join("");

  $$(".tab").forEach((tab) => tab.addEventListener("click", () => {
    $$(".tab").forEach((t) => { t.classList.toggle("is-active", t === tab); t.setAttribute("aria-selected", t === tab); });
    const f = tab.dataset.filter;
    $$(".svc", grid).forEach((c) => c.classList.toggle("is-hidden", f !== "all" && c.dataset.cat !== f));
  }));

  /* ---------------- Learn ---------------- */
  const panel = $("#learnPanel");
  let slideIdx = 0, slides = [];
  const renderTopic = (key) => {
    const t = TOPICS[key]; slides = t.slides; slideIdx = 0;
    panel.innerHTML = `
      <div class="carousel">
        <div class="carousel__viewport"><div class="carousel__track">
          ${t.slides.map((src, i) => `<button type="button" data-lb="${i}" aria-label="Open flier ${i + 1} of ${t.slides.length}"><img src="assets/img/${src}" alt="${esc(t.title)} — flier ${i + 1}" loading="lazy" /></button>`).join("")}
        </div></div>
        ${t.slides.length > 1 ? `<div class="carousel__ctrl">
          <div class="dots">${t.slides.map((_, i) => `<button type="button" aria-label="Go to slide ${i + 1}" data-dot="${i}"></button>`).join("")}</div>
          <div class="arrows"><button class="icon-btn" type="button" data-step="-1" aria-label="Previous slide">‹</button><button class="icon-btn" type="button" data-step="1" aria-label="Next slide">›</button></div>
        </div>` : ""}
      </div>
      <div class="learn__text">
        <h3>${esc(t.title)}</h3>
        <p>${esc(t.intro)}</p>
        ${t.body}
        <button class="btn btn--primary" type="button" data-pick="${t.cta.id}">${esc(t.cta.label)} ${arrow}</button>
      </div>`;
    panel.classList.remove("swap"); void panel.offsetWidth; panel.classList.add("swap");
    goSlide(0);
  };
  const goSlide = (i) => {
    slideIdx = (i + slides.length) % slides.length;
    const tr = $(".carousel__track", panel); if (tr) tr.style.transform = `translateX(-${slideIdx * 100}%)`;
    $$("[data-dot]", panel).forEach((d, k) => d.classList.toggle("is-active", k === slideIdx));
  };
  panel.addEventListener("click", (e) => {
    const st = e.target.closest("[data-step]"); if (st) return goSlide(slideIdx + +st.dataset.step);
    const d = e.target.closest("[data-dot]"); if (d) return goSlide(+d.dataset.dot);
    const lb = e.target.closest("[data-lb]"); if (lb) openLightbox(+lb.dataset.lb);
  });
  // swipe
  let sx = null;
  panel.addEventListener("touchstart", (e) => { if (e.target.closest(".carousel__viewport")) sx = e.touches[0].clientX; }, { passive: true });
  panel.addEventListener("touchend", (e) => { if (sx === null) return; const dx = e.changedTouches[0].clientX - sx; if (Math.abs(dx) > 40) goSlide(slideIdx + (dx < 0 ? 1 : -1)); sx = null; });
  $$(".ltab").forEach((b) => b.addEventListener("click", () => {
    $$(".ltab").forEach((x) => { x.classList.toggle("is-active", x === b); x.setAttribute("aria-selected", x === b); });
    renderTopic(b.dataset.topic);
  }));
  renderTopic("llc");

  /* ---------------- Lightbox ---------------- */
  const lb = $("#lightbox"); let lbIdx = 0, lastFocus = null;
  const showLb = () => { $("#lbImg").src = "assets/img/" + slides[lbIdx]; $("#lbImg").alt = `Flier ${lbIdx + 1}`; $("#lbCount").textContent = `${lbIdx + 1} / ${slides.length}`; const multi = slides.length > 1; $("#lbPrev").hidden = !multi; $("#lbNext").hidden = !multi; };
  const openLightbox = (i) => { lbIdx = i; lastFocus = document.activeElement; showLb(); lb.hidden = false; document.body.style.overflow = "hidden"; $(".lb-close").focus(); };
  const closeLightbox = () => { lb.hidden = true; document.body.style.overflow = ""; lastFocus && lastFocus.focus(); };
  $("#lbPrev").addEventListener("click", () => { lbIdx = (lbIdx - 1 + slides.length) % slides.length; showLb(); });
  $("#lbNext").addEventListener("click", () => { lbIdx = (lbIdx + 1) % slides.length; showLb(); });
  lb.addEventListener("click", (e) => { if (e.target.closest("[data-close]")) closeLightbox(); });

  /* ---------------- FAQ ---------------- */
  $("#faqList").innerHTML = FAQS.map(([q, a], i) => `<details class="acc"${i === 0 ? " open" : ""}><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join("");

  /* ---------------- Wizard ---------------- */
  const form = $("#enquiryForm");
  const stepsEls = $$(".wstep", form);
  const stepLabels = $$(".wizard__steps li");
  const prevBtn = $("#prevBtn"), nextBtn = $("#nextBtn"), submitBtn = $("#submitBtn");
  let step = 0;

  $("#serviceChips").innerHTML = SERVICES.map((s) => `<label class="chip"><input type="checkbox" name="services" value="${s.id}" /><span>${s.icon} ${esc(s.name)}</span></label>`).join("");
  $("#state").insertAdjacentHTML("beforeend", STATES.map((s) => `<option>${esc(s)}</option>`).join(""));

  const selected = () => $$('input[name="services"]:checked', form).map((i) => i.value);
  const renderChecklist = () => {
    const ids = selected(); const box = $("#checklist");
    box.hidden = !ids.length;
    $("#checklistBody").innerHTML = ids.map((id) => `<div class="cl-group"><strong>${esc(byId[id].name)}</strong><ul>${CHECKLISTS[id].map((x) => `<li>${esc(x)}</li>`).join("")}</ul></div>`).join("") +
      `<p class="note">Requirements can vary — we'll confirm the exact list when we reply. You don't need these ready to enquire.</p>`;
  };
  $("#serviceChips").addEventListener("change", () => { renderChecklist(); $('[data-error="services"]').hidden = true; });

  const showErr = (key, show, input) => { const e = $(`[data-error="${key}"]`); if (e) e.hidden = !show; if (input) { input.classList.toggle("is-invalid", show); input.setAttribute("aria-invalid", show); } return !show; };
  const validate = (s) => {
    if (s === 0) return showErr("services", !selected().length);
    if (s === 2) {
      const name = $("#fullName"), phone = $("#phone"), email = $("#email");
      const okN = showErr("fullName", name.value.trim().length < 2, name);
      const digits = phone.value.replace(/\D/g, "");
      const okP = showErr("phone", digits.length < 10 || digits.length > 15, phone);
      const okE = showErr("email", email.value.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim()), email);
      const okC = showErr("consent", !$("#consent").checked);
      const chan = form.channel.value;
      if (okE && chan === "Email" && !email.value.trim()) { showErr("email", true, email); $('[data-error="email"]').textContent = "Add your email so we can reply by email."; return false; }
      $('[data-error="email"]').textContent = "That email doesn't look right.";
      const ok = okN && okP && okE && okC;
      if (!ok) { const first = $(".is-invalid", stepsEls[2]); first && first.focus(); }
      return ok;
    }
    return true;
  };

  const data = () => ({
    services: selected().map((id) => byId[id].name),
    serviceIds: selected(),
    bizName: $("#bizName").value.trim(),
    stage: (form.stage.value || "").trim(),
    industry: $("#industry").value,
    state: $("#state").value,
    message: $("#message").value.trim(),
    fullName: $("#fullName").value.trim(),
    phone: $("#phone").value.trim(),
    email: $("#email").value.trim(),
    channel: form.channel.value,
  });

  const renderReview = () => {
    const d = data();
    const row = (label, val, s) => `<div class="review__row"><dt>${label}</dt><dd>${val || '<span class="muted">—</span>'}</dd><button type="button" class="review__edit" data-goto="${s}">Edit</button></div>`;
    $("#review").innerHTML = `<dl style="margin:0;display:grid;gap:10px">
      ${row("Services", `<div class="tagline">${d.services.map((s) => `<span>${esc(s)}</span>`).join("")}</div>`, 0)}
      ${row("Business", esc([d.bizName, d.stage].filter(Boolean).join(" · ")), 1)}
      ${row("Industry / State", esc([d.industry, d.state].filter(Boolean).join(" · ")), 1)}
      ${d.message ? row("Notes", esc(d.message), 1) : ""}
      ${row("Name", esc(d.fullName), 2)}
      ${row("Contact", esc([d.phone, d.email].filter(Boolean).join(" · ")), 2)}
      ${row("Reach me via", esc(d.channel), 2)}
    </dl>`;
  };
  $("#review").addEventListener("click", (e) => { const b = e.target.closest("[data-goto]"); if (b) go(+b.dataset.goto); });

  const go = (n) => {
    step = n;
    stepsEls.forEach((el, i) => el.classList.toggle("is-active", i === step));
    stepLabels.forEach((el, i) => { el.classList.toggle("is-current", i === step); el.classList.toggle("is-done", i < step); });
    $("#progressBar").style.width = `${((step + 1) / stepsEls.length) * 100}%`;
    prevBtn.hidden = step === 0;
    nextBtn.hidden = step === stepsEls.length - 1;
    submitBtn.hidden = step !== stepsEls.length - 1;
    if (step === 3) renderReview();
    const wiz = $("#wizard"); const top = wiz.getBoundingClientRect().top;
    if (top < 60 || top > window.innerHeight * .5) wiz.scrollIntoView({ behavior: "smooth", block: "start" });
    const focusable = $("legend", stepsEls[step]); focusable && focusable.setAttribute("tabindex", "-1"); focusable && focusable.focus({ preventScroll: true });
  };
  nextBtn.addEventListener("click", () => { if (validate(step)) go(step + 1); });
  prevBtn.addEventListener("click", () => go(step - 1));
  form.addEventListener("keydown", (e) => { if (e.key === "Enter" && e.target.tagName === "INPUT" && step < 3) { e.preventDefault(); nextBtn.click(); } });
  ["#fullName", "#phone", "#email"].forEach((s) => $(s).addEventListener("input", (e) => e.target.classList.remove("is-invalid")));

  const message = (d, ref) => {
    const opt = (label, v) => (v ? `${label}: ${v}` : null);
    return [
      "Hello The Laneeks Brand 👋",
      `New enquiry — Ref: ${ref}`,
      "",
      `Services: ${d.services.join(", ")}`,
      opt("Business", d.bizName), opt("Stage", d.stage), opt("Industry", d.industry),
      opt("State", d.state), opt("Notes", d.message),
      "",
      `Name: ${d.fullName}`, `Phone: ${d.phone}`, opt("Email", d.email),
      `Preferred contact: ${d.channel}`,
    ].filter((x) => x !== null).join("\n");
  };

  const waHref = (text) => `https://wa.me/${WA}?text=${encodeURIComponent(text)}`;
  const mailHref = (ref, text) => `mailto:${EMAIL}?subject=${encodeURIComponent("New enquiry " + ref)}&body=${encodeURIComponent(text)}`;

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!validate(0)) return go(0);
    if (!validate(2)) return go(2);
    const d = data(); const ref = makeRef(); const text = message(d, ref);
    submitBtn.classList.add("is-loading"); submitBtn.textContent = "Sending…";

    let delivered = false;
    if (window.LaneeksDB) {
      try {
        await Promise.race([window.LaneeksDB.save({ ref, ...d }), new Promise((_, no) => setTimeout(() => no(new Error("timeout")), 12000))]);
        delivered = true;
      } catch (err) { console.warn("Could not save enquiry to database", err); }
    }
    if (CFG.formEndpoint) {
      try {
        const res = await fetch(CFG.formEndpoint, { method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" }, body: JSON.stringify({ reference: ref, ...d, services: d.services.join(", "), _subject: `New enquiry ${ref}`, _replyto: d.email || undefined }) });
        delivered = delivered || res.ok;
      } catch {}
    }

    const list = load(); list.unshift({ ref, ...d, createdAt: new Date().toISOString(), delivered }); save(list.slice(0, 30));
    updateCount();

    $("#refCode").textContent = ref;
    $("#waLink").href = waHref(text);
    $("#mailLink").href = mailHref(ref, text);
    $("#successNote").textContent = delivered
      ? "We've received your enquiry and will be in touch shortly. Want a faster reply? Send it on WhatsApp too."
      : "To reach us instantly, send your enquiry on WhatsApp or email — it's already written for you.";
    form.hidden = true; $(".wizard__steps").hidden = true; $(".wizard__progress").hidden = true;
    $("#success").hidden = false;
    submitBtn.classList.remove("is-loading"); submitBtn.innerHTML = `Send enquiry ${arrow}`;
    $("#wizard").scrollIntoView({ behavior: "smooth", block: "center" });
  });

  $("#newEnquiry").addEventListener("click", () => {
    form.reset(); renderChecklist(); form.hidden = false; $(".wizard__steps").hidden = false; $(".wizard__progress").hidden = false; $("#success").hidden = true; go(0);
  });

  /* pick a service from anywhere → jump to wizard with it selected */
  const pick = (id) => {
    if (!$("#success").hidden) $("#newEnquiry").click();
    const box = $(`input[name="services"][value="${id}"]`, form);
    if (box && !box.checked) box.checked = true;
    renderChecklist(); go(0);
    $("#enquire").scrollIntoView({ behavior: "smooth" });
    toast(`${byId[id].name} added to your enquiry`);
  };
  document.addEventListener("click", (e) => {
    const p = e.target.closest("[data-pick]"); if (!p) return;
    e.preventDefault(); pick(p.dataset.pick);
  });

  /* ---------------- Tracker drawer ---------------- */
  const drawer = $("#tracker");
  const updateCount = () => { const n = load().length; const c = $("#navCount"); c.textContent = n; c.hidden = !n; };
  const renderTracker = () => {
    const list = load();
    $("#trackerList").innerHTML = list.length ? list.map((x, i) => `
      <div class="tcard">
        <div class="tcard__top"><span class="tcard__ref">${esc(x.ref)}</span><span class="status">${x.delivered ? "Received" : "Awaiting reply"}</span></div>
        <div class="tcard__date">${esc(fmtDate(x.createdAt))}</div>
        <p class="tcard__svcs">${esc(x.services.join(", "))}</p>
        <div class="tcard__actions">
          <a class="btn btn--wa" target="_blank" rel="noopener" href="${waHref(`Hello The Laneeks Brand, I'm following up on my enquiry ${x.ref} (${x.services.join(", ")}).`)}">Follow up on WhatsApp</a>
          <button class="btn btn--ghost" type="button" data-del="${i}">Remove</button>
        </div>
      </div>`).join("") : `<div class="empty"><b>📭</b>No enquiries yet.<br /><a href="#enquire" data-close>Make your first enquiry →</a></div>`;
  };
  const openDrawer = () => { renderTracker(); drawer.hidden = false; document.body.style.overflow = "hidden"; $(".icon-btn", drawer).focus(); };
  const closeDrawer = () => { drawer.hidden = true; document.body.style.overflow = ""; };
  $$('[data-open="tracker"]').forEach((b) => b.addEventListener("click", openDrawer));
  drawer.addEventListener("click", (e) => {
    if (e.target.closest("[data-close]")) return closeDrawer();
    const d = e.target.closest("[data-del]");
    if (d) { const l = load(); l.splice(+d.dataset.del, 1); save(l); renderTracker(); updateCount(); }
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") { if (!lb.hidden) closeLightbox(); else if (!drawer.hidden) closeDrawer(); else if (!mobile.hidden) setMenu(false); }
    if (!lb.hidden && e.key === "ArrowRight") $("#lbNext").click();
    if (!lb.hidden && e.key === "ArrowLeft") $("#lbPrev").click();
  });

  updateCount();
  observe();
})();
