/* =========================================================
   Saves website enquiries to the Firebase database.
   Does nothing until Firebase is set up in config.js.
   ========================================================= */
const FB = "https://www.gstatic.com/firebasejs/10.12.2/";
const cfg = (window.LANEEKS_CONFIG || {}).firebase || {};

if (cfg.apiKey && cfg.projectId) {
  const [{ initializeApp }, { getFirestore, collection, addDoc, serverTimestamp }] = await Promise.all([
    import(FB + "firebase-app.js"),
    import(FB + "firebase-firestore.js"),
  ]);
  const db = getFirestore(initializeApp(cfg));

  window.LaneeksDB = {
    async save(d) {
      const clip = (s, n) => String(s || "").slice(0, n);
      await addDoc(collection(db, "enquiries"), {
        ref: clip(d.ref, 20),
        services: d.services.slice(0, 20).map((s) => clip(s, 80)),
        serviceIds: d.serviceIds.slice(0, 20).map((s) => clip(s, 30)),
        bizName: clip(d.bizName, 150),
        stage: clip(d.stage, 60),
        industry: clip(d.industry, 60),
        state: clip(d.state, 40),
        message: clip(d.message, 2900),
        fullName: clip(d.fullName, 110),
        phone: clip(d.phone, 25),
        email: clip(d.email, 150),
        channel: clip(d.channel, 20),
        status: "new",
        source: "website",
        createdAt: serverTimestamp(),
      });
    },
  };
}
