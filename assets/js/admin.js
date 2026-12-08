/* =========================================================
   The Laneeks Brand — admin dashboard
   Shows every enquiry from the website, live, across all services.
   ========================================================= */
const FB = "https://www.gstatic.com/firebasejs/10.12.2/";
const CFG = window.LANEEKS_CONFIG || {};
const fbCfg = CFG.firebase || {};
const ADMINS = (CFG.adminEmails || []).map((e) => e.toLowerCase());
const configured = Boolean(fbCfg.apiKey && fbCfg.projectId);

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

const SERVICE_NAMES = [
  "Business Name Registration", "Company (LTD) Registration", "NGO / Incorporated Trustees",
  "NAFDAC Registration", "SCUML Registration", "NEPC Export License",
  "Trademark Registration", "Patent Registration", "Copyright Registration",
  "TIN, TaxPro Max & Tax Clearance", "Compliance Certificates", "Google Business Profile",
];
const STATUSES = { new: "New", in_progress: "In progress", completed: "Completed", closed: "Closed" };

/* ---------------- State ---------------- */
let rows = [];                 // all enquiries
let mode = null;               // "live" | "sample"
let api = null;                // firebase helpers
let unsub = null;
let openId = null;
const seen = new Set();
let firstLoad = true;
const F = { q: "", service: "", status: "", sort: "desc" };

/* ---------------- Helpers ---------------- */
const toast = (msg) => {
  const t = $("#toast"); t.textContent = msg; t.classList.add("is-on");
  clearTimeout(toast._t); toast._t = setTimeout(() => t.classList.remove("is-on"), 3000);
};
const fmt = (d, withTime = true) => d.toLocaleString("en-NG", withTime
  ? { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }
  : { day: "numeric", month: "short" });
const ago = (d) => {
  const s = (Date.now() - d.getTime()) / 1000;
  if (s < 60) return "just now";
  if (s < 3600) return `${Math.floor(s / 60)}m ago`;
  if (s < 86400) return `${Math.floor(s / 3600)}h ago`;
  if (s < 604800) return `${Math.floor(s / 86400)}d ago`;
  return fmt(d, false);
};
const waNumber = (phone) => {
  let p = String(phone || "").replace(/\D/g, "");
  if (p.startsWith("0")) p = "234" + p.slice(1);
  return p;
};
const show = (id) => { ["gate", "dash"].forEach((x) => ($("#" + x).hidden = x !== id)); };
const gateView = (id) => { ["setupView", "loginView"].forEach((x) => ($("#" + x).hidden = x !== id)); show("gate"); };

/* ---------------- Rendering ---------------- */
const filtered = () => {
  const q = F.q.trim().toLowerCase();
  const out = rows.filter((r) =>
    (!F.service || r.services.includes(F.service)) &&
    (!F.status || r.status === F.status) &&
    (!q || [r.ref, r.fullName, r.phone, r.email, r.bizName, r.state, r.industry, r.services.join(" ")].join(" ").toLowerCase().includes(q)));
  out.sort((a, b) => (F.sort === "asc" ? a.date - b.date : b.date - a.date));
  return out;
};

const renderStats = () => {
  const count = (s) => rows.filter((r) => r.status === s).length;
  const week = rows.filter((r) => Date.now() - r.date.getTime() < 7 * 864e5).length;
  const cards = [
    ["", "Total enquiries", rows.length, "stat--hero"],
    ["new", "New", count("new"), "", "#B23DE0"],
    ["in_progress", "In progress", count("in_progress"), "", "#F1A800"],
    ["completed", "Completed", count("completed"), "", "#1DB45A"],
    ["week", "Last 7 days", week, "", "#4285F4"],
  ];
  $("#stats").innerHTML = cards.map(([key, label, n, cls, color]) => `
    <button type="button" class="stat ${cls} ${(key === F.status && key) || (!key && !F.status) ? "is-active" : ""}" data-stat="${key}">
      <span>${color ? `<i style="background:${color}"></i>` : ""}${label}</span><b>${n}</b>
    </button>`).join("");
};

const renderBars = () => {
  const counts = Object.fromEntries(SERVICE_NAMES.map((s) => [s, 0]));
  rows.forEach((r) => r.services.forEach((s) => (counts[s] = (counts[s] || 0) + 1)));
  const list = Object.entries(counts).sort((a, b) => b[1] - a[1]);
  const max = Math.max(1, ...list.map((x) => x[1]));
  $("#svcBars").innerHTML = `
    <button type="button" class="svc-bar ${!F.service ? "is-active" : ""}" data-svc="">
      <span class="svc-bar__name">All services</span><span class="svc-bar__n">${rows.length}</span>
    </button>` + list.map(([name, n]) => `
    <button type="button" class="svc-bar ${F.service === name ? "is-active" : ""} ${n ? "" : "svc-bar--zero"}" data-svc="${esc(name)}">
      <span class="svc-bar__name">${esc(name)}</span><span class="svc-bar__n">${n}</span>
      <span class="svc-bar__track"><i style="width:${(n / max) * 100}%"></i></span>
    </button>`).join("");
  const sel = $("#fService"); const cur = F.service;
  sel.innerHTML = `<option value="">All services</option>` + list.map(([name, n]) => `<option value="${esc(name)}">${esc(name)} (${n})</option>`).join("");
  sel.value = cur;
};

const renderList = (flashIds = []) => {
  const list = filtered();
  const af = $("#activeFilter");
  const parts = [F.service && `Service: <b>${esc(F.service)}</b>`, F.status && `Status: <b>${STATUSES[F.status]}</b>`, F.q && `Search: <b>“${esc(F.q)}”</b>`].filter(Boolean);
  af.hidden = !parts.length;
  af.innerHTML = `Showing ${list.length} of ${rows.length} · ${parts.join(" · ")} <button class="link" type="button" id="clearFilters">Clear filters</button>`;
  $("#subtitle").textContent = mode === "sample" ? "Sample preview of your dashboard." : `All applications across every service · updated ${fmt(new Date())}`;

  if (!rows.length) {
    $("#list").innerHTML = `<div class="list-empty"><b>📭</b>No enquiries yet.<br/>New enquiries from your website will appear here instantly.</div>`;
    return;
  }
  if (!list.length) {
    $("#list").innerHTML = `<div class="list-empty"><b>🔍</b>No enquiries match these filters.</div>`;
    return;
  }
  $("#list").innerHTML = list.map((r) => {
    const svcs = r.services.slice(0, 2).map((s) => `<span class="tag">${esc(s)}</span>`).join("") + (r.services.length > 2 ? `<span class="tag tag--more">+${r.services.length - 2}</span>` : "");
    return `<button type="button" class="row ${r.status === "new" ? "is-new" : ""} ${flashIds.includes(r.id) ? "flash" : ""}" data-id="${esc(r.id)}">
      <span class="row__ref"><b>${esc(r.ref || "—")}</b><small title="${esc(fmt(r.date))}">${esc(ago(r.date))}</small></span>
      <span class="row__who"><b>${esc(r.fullName)}</b><small>${esc(r.phone)}${r.email ? " · " + esc(r.email) : ""}</small></span>
      <span class="row__svcs">${svcs}</span>
      <span class="row__biz"><b>${esc(r.bizName || "—")}</b><small>${esc([r.industry, r.state].filter(Boolean).join(" · ") || "—")}</small></span>
      <span class="spill s-${esc(r.status)}">${STATUSES[r.status] || esc(r.status)}</span>
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 6 6 6-6 6"/></svg>
    </button>`;
  }).join("");
};

const renderAll = (flashIds) => { renderStats(); renderBars(); renderList(flashIds); if (openId) fillDetail(openId, true); };

/* ---------------- Detail drawer ---------------- */
const drawer = $("#detail");
const fillDetail = (id, keepNotes = false) => {
  const r = rows.find((x) => x.id === id);
  if (!r) { closeDetail(); return; }
  $("#dRef").textContent = r.ref || "";
  $("#dTitle").textContent = r.fullName;
  $("#dDate").textContent = `Received ${fmt(r.date)} · via ${r.source || "website"}`;
  const first = r.fullName.split(" ")[0];
  const greet = `Hello ${first}, this is The Laneeks Brand regarding your enquiry ${r.ref} (${r.services.join(", ")}). `;
  $("#dWa").href = `https://wa.me/${waNumber(r.phone)}?text=${encodeURIComponent(greet)}`;
  $("#dCall").href = `tel:${r.phone.replace(/[^\d+]/g, "")}`;
  $("#dMail").hidden = !r.email;
  $("#dMail").href = `mailto:${r.email}?subject=${encodeURIComponent("Your enquiry " + r.ref + " — The Laneeks Brand")}&body=${encodeURIComponent(greet)}`;
  $("#dStatus").innerHTML = Object.entries(STATUSES).map(([k, v]) =>
    `<button type="button" role="radio" class="s-${k}" aria-checked="${r.status === k}" data-status="${k}">${v}</button>`).join("");
  $("#dServices").innerHTML = r.services.map((s) => `<span class="tag">${esc(s)}</span>`).join("");
  const f = (label, v, full) => `<div class="${full ? "full" : ""}"><dt>${label}</dt><dd>${esc(v || "—")}</dd></div>`;
  $("#dFields").innerHTML = [
    f("Phone / WhatsApp", r.phone), f("Email", r.email),
    f("Preferred contact", r.channel), f("Business name", r.bizName),
    f("Stage", r.stage), f("Industry", r.industry),
    f("State", r.state), f("Reference", r.ref),
    f("Client's message", r.message, true),
  ].join("");
  if (!keepNotes) $("#dNotes").value = r.notes || "";
};
const openDetail = (id) => { openId = id; fillDetail(id); drawer.hidden = false; document.body.style.overflow = "hidden"; $(".icon-btn", drawer).focus(); };
const closeDetail = () => { openId = null; drawer.hidden = true; document.body.style.overflow = ""; };

const update = async (id, patch) => {
  const r = rows.find((x) => x.id === id); if (!r) return;
  if (mode === "sample") { Object.assign(r, patch); renderAll(); return true; }
  try { await api.update(id, patch); return true; }
  catch (e) { console.error(e); toast("Couldn't save — check your connection."); return false; }
};

drawer.addEventListener("click", async (e) => {
  if (e.target.closest("[data-close]")) return closeDetail();
  const s = e.target.closest("[data-status]");
  if (s && openId) { if (await update(openId, { status: s.dataset.status })) toast(`Marked as ${STATUSES[s.dataset.status]}`); }
});
$("#dSave").addEventListener("click", async () => { if (openId && await update(openId, { notes: $("#dNotes").value.slice(0, 5000) })) toast("Notes saved"); });
$("#dDelete").addEventListener("click", async () => {
  const r = rows.find((x) => x.id === openId); if (!r) return;
  if (!confirm(`Delete enquiry ${r.ref} from ${r.fullName}? This can't be undone.`)) return;
  if (mode === "sample") { rows = rows.filter((x) => x.id !== r.id); closeDetail(); renderAll(); toast("Enquiry deleted"); return; }
  try { await api.remove(r.id); closeDetail(); toast("Enquiry deleted"); } catch (e) { console.error(e); toast("Couldn't delete — try again."); }
});

/* ---------------- Interactions ---------------- */
$("#list").addEventListener("click", (e) => { const r = e.target.closest("[data-id]"); if (r) openDetail(r.dataset.id); });
$("#svcBars").addEventListener("click", (e) => { const b = e.target.closest("[data-svc]"); if (b) { F.service = b.dataset.svc; renderAll(); } });
$("#stats").addEventListener("click", (e) => {
  const b = e.target.closest("[data-stat]"); if (!b) return;
  const k = b.dataset.stat;
  if (k === "week") { F.status = ""; F.sort = "desc"; $("#fSort").value = "desc"; }
  else F.status = k;
  $("#fStatus").value = F.status; renderAll();
});
$("#q").addEventListener("input", (e) => { F.q = e.target.value; renderList(); });
$("#fService").addEventListener("change", (e) => { F.service = e.target.value; renderAll(); });
$("#fStatus").addEventListener("change", (e) => { F.status = e.target.value; renderAll(); });
$("#fSort").addEventListener("change", (e) => { F.sort = e.target.value; renderList(); });
document.addEventListener("click", (e) => {
  if (e.target.id === "clearFilters") { Object.assign(F, { q: "", service: "", status: "" }); $("#q").value = ""; $("#fStatus").value = ""; renderAll(); }
});
document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !drawer.hidden) closeDetail(); });

$("#exportBtn").addEventListener("click", () => {
  const list = filtered();
  if (!list.length) return toast("Nothing to export.");
  const cols = ["Reference", "Date", "Status", "Full name", "Phone", "Email", "Preferred contact", "Services", "Business name", "Stage", "Industry", "State", "Message", "Notes"];
  const cell = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
  const lines = [cols.map(cell).join(",")].concat(list.map((r) => [
    r.ref, fmt(r.date), STATUSES[r.status] || r.status, r.fullName, r.phone, r.email, r.channel,
    r.services.join("; "), r.bizName, r.stage, r.industry, r.state, r.message, r.notes,
  ].map(cell).join(",")));
  const blob = new Blob(["﻿" + lines.join("\r\n")], { type: "text/csv;charset=utf-8" });
  const a = Object.assign(document.createElement("a"), { href: URL.createObjectURL(blob), download: `laneeks-enquiries-${new Date().toISOString().slice(0, 10)}.csv` });
  document.body.appendChild(a); a.click(); a.remove(); URL.revokeObjectURL(a.href);
  toast(`Exported ${list.length} enquir${list.length === 1 ? "y" : "ies"}`);
});

/* ---------------- Data intake ---------------- */
const normalise = (id, d) => ({
  id,
  ref: d.ref || "", fullName: d.fullName || "Unknown", phone: d.phone || "", email: d.email || "",
  channel: d.channel || "", services: Array.isArray(d.services) ? d.services : [], bizName: d.bizName || "",
  stage: d.stage || "", industry: d.industry || "", state: d.state || "", message: d.message || "",
  status: STATUSES[d.status] ? d.status : "new", notes: d.notes || "", source: d.source || "website",
  date: d.createdAt?.toDate ? d.createdAt.toDate() : d.createdAt instanceof Date ? d.createdAt : new Date(),
});

const ingest = (list) => {
  const fresh = firstLoad ? [] : list.filter((r) => !seen.has(r.id));
  list.forEach((r) => seen.add(r.id));
  rows = list;
  renderAll(fresh.map((r) => r.id));
  if (fresh.length) {
    toast(fresh.length === 1 ? `🔔 New enquiry from ${fresh[0].fullName}` : `🔔 ${fresh.length} new enquiries`);
  }
  const n = rows.filter((r) => r.status === "new").length;
  document.title = `${n ? `(${n}) ` : ""}Enquiries Dashboard — The Laneeks Brand`;
  firstLoad = false;
};

/* ---------------- Sample mode ---------------- */
const startSample = () => {
  mode = "sample";
  const people = [
    ["Chiamaka Obi", "0803 412 7781", "Beauty & cosmetics", "Lagos", ["NAFDAC Registration", "Trademark Registration"], "in_progress", "Glow by Chi", "Operating, not registered"],
    ["Tunde Adeyemi", "0812 554 0912", "Food & beverages", "Oyo", ["Business Name Registration"], "new", "Mama T Foods", "Just an idea"],
    ["Fatima Bello", "0706 221 3345", "Non-profit / NGO", "Kano", ["NGO / Incorporated Trustees"], "new", "Hope Rising Foundation", "Just an idea"],
    ["Emeka Nwosu", "0809 776 1203", "Tech & digital", "FCT (Abuja)", ["Company (LTD) Registration", "TIN, TaxPro Max & Tax Clearance"], "completed", "Nwosu Digital Ltd", "Operating, not registered"],
    ["Blessing Udo", "0815 909 4432", "Fashion & retail", "Rivers", ["Google Business Profile"], "completed", "Udo Couture", "Registered, need more"],
    ["Ibrahim Musa", "0701 338 9021", "Agriculture", "Kaduna", ["NEPC Export License", "SCUML Registration"], "in_progress", "Musa Agro Exports", "Registered, need more"],
    ["Ngozi Eze", "0806 112 7788", "Food & beverages", "Enugu", ["NAFDAC Registration"], "new", "Zobo Delight", "Operating, not registered"],
    ["Seun Bakare", "0813 245 6670", "Real estate & construction", "Ogun", ["Compliance Certificates"], "closed", "Bakare Builders Ltd", "Registered, need more"],
    ["Amaka Okafor", "0905 678 1123", "Education", "Anambra", ["Copyright Registration"], "new", "", "Just an idea"],
    ["David Etim", "0708 990 2231", "Professional services", "Akwa Ibom", ["Business Name Registration", "Google Business Profile"], "in_progress", "Etim Consulting", "Operating, not registered"],
  ];
  const list = people.map(([fullName, phone, industry, state, services, status, bizName, stage], i) => normalise("s" + i, {
    ref: "LNK-" + (7310 + i * 37).toString(36).toUpperCase(), fullName, phone, industry, state, services, status, bizName, stage,
    email: i % 3 ? "" : fullName.split(" ")[0].toLowerCase() + "@example.com",
    channel: ["WhatsApp", "Phone call", "Email"][i % 3 === 0 ? 2 : i % 2],
    message: i % 2 ? "" : "Please send me the requirements and how long it will take.",
    createdAt: new Date(Date.now() - (i * 19 + 2) * 3600e3),
  }));
  $("#sampleBanner").hidden = false;
  $("#liveBadge").classList.add("is-off"); $("#liveBadge").lastChild.textContent = " Preview";
  $("#whoAmI").textContent = "";
  $("#signOutBtn").hidden = true;
  show("dash");
  ingest(list);
};
$("#sampleBtn").addEventListener("click", startSample);
$("#exitSample").addEventListener("click", () => location.reload());

/* ---------------- Live mode (Firebase) ---------------- */
const startLive = async () => {
  const [{ initializeApp }, A, S] = await Promise.all([
    import(FB + "firebase-app.js"), import(FB + "firebase-auth.js"), import(FB + "firebase-firestore.js"),
  ]);
  const app = initializeApp(fbCfg);
  const auth = A.getAuth(app);
  const db = S.getFirestore(app);
  api = {
    update: (id, patch) => S.updateDoc(S.doc(db, "enquiries", id), { ...patch, updatedAt: S.serverTimestamp() }),
    remove: (id) => S.deleteDoc(S.doc(db, "enquiries", id)),
  };

  const loginErr = (msg) => { const el = $("#loginError"); el.textContent = msg; el.hidden = !msg; };
  $("#loginView").addEventListener("submit", async (e) => {
    e.preventDefault(); loginErr("");
    const email = $("#loginEmail").value.trim(), pass = $("#loginPass").value;
    if (!email || !pass) return loginErr("Enter your email and password.");
    const btn = $("#loginBtn"); btn.classList.add("is-loading"); btn.textContent = "Signing in…";
    try { await A.signInWithEmailAndPassword(auth, email, pass); }
    catch (err) {
      loginErr(/invalid|wrong|not-found|credential/.test(err.code || "") ? "Incorrect email or password." :
        err.code === "auth/too-many-requests" ? "Too many attempts. Wait a few minutes or reset your password." :
        "Couldn't sign in. Check your connection and try again.");
    } finally { btn.classList.remove("is-loading"); btn.textContent = "Sign in"; }
  });
  $("#resetBtn").addEventListener("click", async () => {
    const email = $("#loginEmail").value.trim();
    if (!email) return loginErr("Type your email above first, then tap “Forgot password?”.");
    try { await A.sendPasswordResetEmail(auth, email); loginErr(""); toast("Password reset email sent — check your inbox."); }
    catch { loginErr("Couldn't send the reset email. Check the address and try again."); }
  });
  $("#signOutBtn").addEventListener("click", () => A.signOut(auth));

  A.onAuthStateChanged(auth, (user) => {
    if (unsub) { unsub(); unsub = null; }
    if (!user) { rows = []; seen.clear(); firstLoad = true; closeDetail(); gateView("loginView"); return; }
    if (ADMINS.length && !ADMINS.includes((user.email || "").toLowerCase())) {
      A.signOut(auth); loginErr("This account doesn't have access to the dashboard."); return;
    }
    mode = "live";
    $("#whoAmI").textContent = user.email;
    show("dash");
    $("#list").innerHTML = `<div class="list-empty"><b>⏳</b>Loading enquiries…</div>`;
    const q = S.query(S.collection(db, "enquiries"), S.orderBy("createdAt", "desc"));
    unsub = S.onSnapshot(q, (snap) => {
      $("#liveBadge").classList.remove("is-off"); $("#liveBadge").lastChild.textContent = " Live";
      ingest(snap.docs.map((d) => normalise(d.id, d.data({ serverTimestamps: "estimate" }))));
    }, (err) => {
      console.error(err);
      $("#liveBadge").classList.add("is-off"); $("#liveBadge").lastChild.textContent = " Offline";
      $("#list").innerHTML = `<div class="list-empty"><b>⚠️</b>${err.code === "permission-denied"
        ? "This account isn't allowed to read enquiries. Check that its email is listed in firestore.rules."
        : "Couldn't load enquiries. Check your connection and refresh."}</div>`;
    });
  });
};

/* ---------------- Boot ---------------- */
if (configured) {
  startLive().catch((e) => { console.error(e); gateView("setupView"); toast("Couldn't connect to the database."); });
} else if (new URLSearchParams(location.search).has("demo")) {
  startSample();
} else {
  gateView("setupView");
}
