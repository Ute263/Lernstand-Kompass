// Optionale Zusatzblöcke unter dem Wochenplan: "Trainingszeit" und "QR-Code".
// Felder am Plan: extraTraining {enabled, deutsch{heft,task}, mathe{heft,task}}
//                 extraQr {enabled, items[{title,url}]}
// Beides ist nur eine Option und wird nur gedruckt, wenn im Druckdialog angehakt.
(function () {
  "use strict";
  const QR_SLOTS = 3;
  const DEFAULT_HEFTE = ["Zahlenfuchs"];
  const val = (id) => document.getElementById(id)?.value || "";
  const checked = (id) => document.getElementById(id)?.checked === true;
  const esc = (s) => (typeof escapeHtml === "function" ? escapeHtml(s) : String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])));

  function normUrl(raw) {
    const text = String(raw || "").trim();
    if (!text) return "";
    return /^https?:\/\//i.test(text) ? text : `https://${text}`;
  }

  function normalize(plan) {
    const t = plan?.extraTraining || {};
    const q = plan?.extraQr || {};
    const part = (x) => ({ heft: String(x?.heft || "").trim(), task: String(x?.task || "").trim() });
    const items = (Array.isArray(q.items) ? q.items : []).map((i) => ({ title: String(i?.title || "").trim(), url: String(i?.url || "").trim() }));
    while (items.length < QR_SLOTS) items.push({ title: "", url: "" });
    return {
      training: { enabled: t.enabled === true, deutsch: part(t.deutsch), mathe: part(t.mathe) },
      qr: { enabled: q.enabled === true, items: items.slice(0, QR_SLOTS) }
    };
  }

  function activeClass() {
    return (state?.classes || []).find((c) => c.id === state.activeClassId) || null;
  }
  function fixedCodes() {
    const list = activeClass()?.fixedQr;
    return (Array.isArray(list) ? list : []).map((i) => ({
      id: String(i?.id || ""), title: String(i?.title || "").trim(), url: String(i?.url || "").trim(),
      scope: i?.scope === "selected" ? "selected" : "all",
      animalIds: Array.isArray(i?.animalIds) ? i.animalIds : []
    })).filter((i) => i.url);
  }
  function fixedFor(animal) {
    return fixedCodes().filter((i) => i.scope === "all" || (animal && i.animalIds.includes(animal.id)));
  }

  function hasTraining(plan) {
    const n = normalize(plan).training;
    return Boolean(n.deutsch.heft || n.deutsch.task || n.mathe.heft || n.mathe.task);
  }
  function qrItems(plan) {
    return normalize(plan).qr.items.filter((i) => i.url);
  }

  // Aus dem Editor lesen. Ohne Editorfelder bleibt der gespeicherte Stand erhalten.
  window.lkTqReadDom = function lkTqReadDom(existing) {
    if (!document.getElementById("lkTqTrainOn")) {
      const n = normalize(existing);
      return { extraTraining: existing?.extraTraining || n.training, extraQr: existing?.extraQr || n.qr };
    }
    return {
      extraTraining: {
        enabled: checked("lkTqTrainOn"),
        deutsch: { heft: val("lkTqDeHeft").trim(), task: val("lkTqDeTask").trim() },
        mathe: { heft: val("lkTqMaHeft").trim(), task: val("lkTqMaTask").trim() }
      },
      extraQr: {
        enabled: checked("lkTqQrOn"),
        items: Array.from({ length: QR_SLOTS }, (_, i) => ({ title: val(`lkTqQrTitle${i}`).trim(), url: normUrl(val(`lkTqQrUrl${i}`)) }))
      }
    };
  };
  window.lkTqExtras = function lkTqExtras(draft) {
    const out = {};
    if (draft?.extraTraining) out.extraTraining = draft.extraTraining;
    if (draft?.extraQr) out.extraQr = draft.extraQr;
    return out;
  };

  function heftOptions() {
    const set = new Set(DEFAULT_HEFTE);
    (state?.weeklyPlans || []).forEach((p) => {
      const t = p?.extraTraining;
      [t?.deutsch?.heft, t?.mathe?.heft].forEach((h) => { if (h && String(h).trim()) set.add(String(h).trim()); });
    });
    return [...set];
  }

  window.lkTqEditorHtml = function lkTqEditorHtml(draft) {
    const n = normalize(draft);
    const opts = heftOptions().map((h) => `<option value="${esc(h)}"></option>`).join("");
    const row = (subject, key, idH, idT) => `
      <div class="lk-tq-row">
        <strong>${subject}</strong>
        <input class="text-input" id="${idH}" list="lkTqHefte" placeholder="Heft wählen oder eintippen" value="${esc(n.training[key].heft)}">
        <input class="text-input" id="${idT}" placeholder="Seite / Aufgabe, z. B. S. 7–8" value="${esc(n.training[key].task)}">
      </div>`;
    return `
      <details class="weekly-clean-more lk-tq-editor" ${(n.training.enabled || n.qr.enabled || fixedCodes().length) ? "open" : ""}>
        <summary>Trainingszeit &amp; QR-Code (optional)</summary>
        <div class="weekly-clean-more-body">
          <label class="toggle-label"><input type="checkbox" id="lkTqTrainOn" ${n.training.enabled ? "checked" : ""}> Trainingszeit unter dem Wochenplan verwenden</label>
          <datalist id="lkTqHefte">${opts}</datalist>
          <div class="lk-tq-box">
            ${row("Deutsch", "deutsch", "lkTqDeHeft", "lkTqDeTask")}
            ${row("Mathe", "mathe", "lkTqMaHeft", "lkTqMaTask")}
            <small>Eigene Hefte einfach eintippen – sie stehen beim nächsten Mal in der Auswahl.</small>
          </div>
          <label class="toggle-label"><input type="checkbox" id="lkTqQrOn" ${n.qr.enabled ? "checked" : ""}> QR-Codes unter dem Wochenplan verwenden</label>
          <div class="lk-tq-box">
            ${n.qr.items.map((it, i) => `
              <div class="lk-tq-row lk-tq-qrrow">
                <input class="text-input" id="lkTqQrTitle${i}" placeholder="Name, z. B. Anton: Lesen" value="${esc(it.title)}">
                <input class="text-input" id="lkTqQrUrl${i}" inputmode="url" placeholder="Link einfügen" value="${esc(it.url)}">
              </div>`).join("")}
            <small>Leere Zeilen werden nicht gedruckt. Mit 1–2 Codes wirkt es am ruhigsten.</small>
          </div>
          ${window.lkTqFixedHtml()}
        </div>
      </details>`;
  };

  function fixedRowHtml(it) {
    const id = it.id || `fx-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
    const animals = typeof animalsForActiveClass === "function" ? animalsForActiveClass() : [];
    const sel = it.scope === "selected";
    return `
      <div class="lk-tq-fixed" data-id="${esc(id)}">
        <div class="lk-tq-row lk-tq-qrrow">
          <input class="text-input lk-tq-fx-title" placeholder="Name, z. B. Anton: Lesen" value="${esc(it.title || "")}">
          <input class="text-input lk-tq-fx-url" inputmode="url" placeholder="Link einfügen" value="${esc(it.url || "")}">
        </div>
        <div class="lk-tq-fx-who">
          <select class="select-input lk-tq-fx-scope" onchange="this.closest('.lk-tq-fixed').querySelector('.lk-tq-fx-kids').hidden = this.value !== 'selected'">
            <option value="all" ${sel ? "" : "selected"}>Für die ganze Klasse</option>
            <option value="selected" ${sel ? "selected" : ""}>Nur für bestimmte Kinder</option>
          </select>
          <button class="link-button danger-text" type="button" onclick="this.closest('.lk-tq-fixed').remove()">Entfernen</button>
        </div>
        <div class="lk-tq-fx-kids" ${sel ? "" : "hidden"}>
          ${animals.map((a) => `<label class="toggle-label"><input type="checkbox" class="lk-tq-fx-kid" value="${esc(a.id)}" ${(it.animalIds || []).includes(a.id) ? "checked" : ""}> ${esc(a.tierEmoji || "")} ${esc(a.tierName || "")}</label>`).join("")}
        </div>
      </div>`;
  }
  window.lkTqFixedHtml = function lkTqFixedHtml() {
    return `
      <div class="lk-tq-box lk-tq-fixedbox">
        <strong>Feste QR-Codes (gelten für alle Wochenpläne)</strong>
        <small>Einmal anlegen, dann werden sie bei jedem Druck mit „QR-Codes mitdrucken“ automatisch ergänzt – für die ganze Klasse oder nur für ausgewählte Kinder.</small>
        <div id="lkTqFixedList">${fixedCodes().map(fixedRowHtml).join("")}</div>
        <div class="lk-tq-fx-actions">
          <button class="secondary" type="button" onclick="lkTqFixedAdd()">+ Fester QR-Code</button>
          <button class="primary" type="button" onclick="lkTqFixedSave()">Feste QR-Codes speichern</button>
          <span id="lkTqFixedMsg" class="lk-tq-msg"></span>
        </div>
      </div>`;
  };
  window.lkTqFixedAdd = function lkTqFixedAdd() {
    document.getElementById("lkTqFixedList")?.insertAdjacentHTML("beforeend", fixedRowHtml({ scope: "all" }));
  };
  window.lkTqFixedSave = async function lkTqFixedSave() {
    const rows = [...document.querySelectorAll("#lkTqFixedList .lk-tq-fixed")];
    const list = rows.map((r) => ({
      id: r.dataset.id,
      title: r.querySelector(".lk-tq-fx-title")?.value.trim() || "",
      url: normUrl(r.querySelector(".lk-tq-fx-url")?.value),
      scope: r.querySelector(".lk-tq-fx-scope")?.value === "selected" ? "selected" : "all",
      animalIds: [...r.querySelectorAll(".lk-tq-fx-kid:checked")].map((i) => i.value)
    })).filter((i) => i.url);
    const classes = (state.classes || []).map((c) => c.id === state.activeClassId ? { ...c, fixedQr: list } : c);
    const msg = document.getElementById("lkTqFixedMsg");
    try {
      await persist({ ...state, classes });
      if (msg) msg.textContent = `✓ ${list.length} gespeichert`;
    } catch (error) {
      if (msg) msg.textContent = "Speichern fehlgeschlagen";
      console.warn(error);
    }
  };

  // Druckdialog: Häkchen nur anzeigen, wenn der Plan Inhalte hat.
  window.lkTqPrintChoicesHtml = function lkTqPrintChoicesHtml(plan) {
    const parts = [];
    const n = normalize(plan);
    if (hasTraining(plan)) parts.push(`<label class="toggle-label lk-print-toggle"><input id="weeklyPrintTraining" type="checkbox" ${n.training.enabled ? "checked" : ""}> Trainingszeit mitdrucken</label>`);
    if (qrItems(plan).length || fixedCodes().length) parts.push(`<label class="toggle-label lk-print-toggle"><input id="weeklyPrintQr" type="checkbox" ${(n.qr.enabled || fixedCodes().length) ? "checked" : ""}> QR-Codes mitdrucken</label>`);
    return parts.join("");
  };
  window.lkTqPrintOptions = function lkTqPrintOptions() {
    return { showTraining: checked("weeklyPrintTraining"), showQr: checked("weeklyPrintQr") };
  };

  function ensureStyle() {
    if (document.getElementById("lk-tq-style")) return;
    const st = document.createElement("style");
    st.id = "lk-tq-style";
    st.textContent = `
      .lk-tq-box{display:grid;gap:8px;padding:8px 0 4px 4px}
      .lk-tq-row{display:grid;grid-template-columns:70px 1fr 1fr;gap:8px;align-items:center}
      .lk-tq-qrrow{grid-template-columns:1fr 1.4fr}
      .lk-tq-box small{color:#666}
      @media (max-width:640px){.lk-tq-row,.lk-tq-qrrow{grid-template-columns:1fr}}
      .lk-tq-block{width:100%;border:.35mm solid #444;border-radius:4mm;overflow:hidden;box-sizing:border-box;background:#fff;margin-top:5mm;break-inside:avoid;page-break-inside:avoid}
      .lk-tq-head{display:grid;grid-template-columns:28mm minmax(0,1fr) 16mm;background:#eef4fa;border-bottom:.3mm solid #444;font-weight:700;font-size:10pt;text-align:center}
      .lk-tq-head>div{padding:1.6mm 1mm}
      .lk-tq-head.single{grid-template-columns:1fr}
      .lk-tq-body{display:grid;grid-template-columns:28mm minmax(0,1fr) 16mm}
      .lk-tq-side{display:flex;align-items:center;justify-content:center;border-right:.3mm solid #555;font-size:12pt}
      .lk-tq-lines{display:block}
      .lk-tq-line{display:grid;grid-template-columns:30mm minmax(0,1fr);align-items:center;min-height:9mm;border-bottom:.2mm solid #bbb;padding:0 2mm}
      .lk-tq-line:last-child{border-bottom:0}
      .lk-tq-badge{justify-self:start;padding:.6mm 3mm;border-radius:4mm;border:.25mm solid #bbb;font-size:8.5pt;font-weight:700}
      .lk-tq-badge.de{background:#fff6dc}.lk-tq-badge.ma{background:#e9f3fb}
      .lk-tq-text{font-size:13pt;font-weight:700;text-align:center}
      .lk-tq-done{display:flex;flex-direction:column;justify-content:space-around;align-items:center;border-left:.3mm solid #555}
      .lk-tq-circle{display:inline-block;width:5.5mm;height:5.5mm;border:.3mm solid #444;border-radius:50%}
      .lk-tq-qrs{display:flex;flex-wrap:wrap;justify-content:space-around;gap:4mm;padding:4mm 6mm}
      .lk-tq-qr{display:flex;flex-direction:column;align-items:center;gap:1.6mm;max-width:46mm;text-align:center;font-size:10pt;font-weight:700}
      .lk-tq-qr svg{width:24mm;height:24mm;display:block}
      .lk-tq-qr .lk-tq-circle{margin-top:.5mm}
      .lk-tq-fixed{display:grid;gap:6px;padding:8px;border:1px solid #d9d9d9;border-radius:10px}
      .lk-tq-fx-who{display:flex;gap:10px;align-items:center;flex-wrap:wrap}
      .lk-tq-fx-kids{display:flex;flex-wrap:wrap;gap:4px 14px}
      .lk-tq-fx-actions{display:flex;gap:10px;align-items:center;flex-wrap:wrap}
      .lk-tq-msg{color:#2a7a3a;font-weight:600}
    `;
    document.head.appendChild(st);
  }

  window.lkTqPrintBlocksHtml = function lkTqPrintBlocksHtml(plan, options, animal) {
    ensureStyle();
    let html = "";
    if (options?.showTraining && plan) {
      const n = normalize(plan).training;
      const lines = [["de", "Deutsch", n.deutsch], ["ma", "Mathe", n.mathe]]
        .filter(([, , d]) => d.heft || d.task)
        .map(([c, label, d]) => `
          <div class="lk-tq-line">
            <span class="lk-tq-badge ${c}">${label}</span>
            <span class="lk-tq-text">${esc([d.heft, d.task].filter(Boolean).join(" · "))}</span>
          </div>`);
      if (lines.length) {
        html += `
          <section class="lk-tq-block lk-tq-training">
            <div class="lk-tq-head"><div>Training</div><div>Trainingszeit · 45 Minuten</div><div>Erledigt</div></div>
            <div class="lk-tq-body">
              <div class="lk-tq-side">Woche</div>
              <div class="lk-tq-lines">${lines.join("")}</div>
              <div class="lk-tq-done">${lines.map(() => `<span class="lk-tq-circle"></span>`).join("")}</div>
            </div>
          </section>`;
      }
    }
    if (options?.showQr && plan && typeof window.makeQrSvg === "function") {
      const seen = new Set();
      const items = [...fixedFor(animal), ...qrItems(plan)].filter((i) => !seen.has(i.url) && seen.add(i.url));
      if (items.length) {
        const tiles = items.map((it) => {
          let svg = "";
          try { svg = window.makeQrSvg(it.url, { scale: 4 }); } catch { svg = ""; }
          return `<div class="lk-tq-qr">${svg}<span>${esc(it.title)}</span><span class="lk-tq-circle"></span></div>`;
        }).join("");
        html += `
          <section class="lk-tq-block lk-tq-qrblock">
            <div class="lk-tq-head single"><div>QR-Code</div></div>
            <div class="lk-tq-qrs">${tiles}</div>
          </section>`;
      }
    }
    return html;
  };
})();
