const storage = new AppStorage();
const app = document.querySelector("#app");

let state = emptyState();
let screen = "loading";
let teacherTab = "teacherHome";
let childDraft = {};
let loginError = "";
let globalMessage = "";
let childMessage = "";
let qrErrorMessage = "";
let pendingRecoveryKey = "";
let securityMessage = "";
let resetMessage = "";
let scannerMode = "child";
let scannerStream = null;
let scannerTimer = null;
let barcodeDetector = null;
let progressDetailAnimalId = "";
let currentPrintType = "";
let printReturnTab = "printPdf";
let assessmentEditorId = "";
let assessmentFormOpen = false;
let assessmentSubjectFilter = "";
let pendingBackup = null;
let lastMergeReport = null;
let factoryResetMessage = "";
let syncAssistantVisible = false;
let syncAssistantSnoozedUntil = 0;
let syncGuideStep = 0;
let syncAssistantTimer = null;
let progressFilters = {
  classId: "",
  fach: "",
  material: "",
  animalId: "",
  period: "week",
  sort: "animal",
  comparison: "both"
};
let progressAnimalTab = "overview";
let workedPagesDataIndex = null;
let classOverviewFilter = "all";
let workDoneFilters = { subject: "", status: "", source: "" };
let hasUnsavedChanges = false;

const TEACHER_GROUPS = [
  {
    id: "teacherHomeGroup",
    label: "Startseite",
    sections: [["teacherHome", "Startseite"]]
  },
  {
    id: "weeklyPlansGroup",
    label: "Wochenplan",
    sections: [["weeklyPlans", "Wochenplan erstellen"]]
  },
  {
    id: "learning",
    label: "Lernübersicht",
    sections: [
      ["overview", "Klassenübersicht"],
      ["progress", "Fortschritt pro Tier"],
      ["pendingReports", "Von Kindern gemeldet"],
      ["activeMaterials", "Aktives Arbeitsmaterial"],
      ["workbookAssignments", "Material zuweisen"],
      ["workDone", "Was ist bearbeitet?"],
      ["workbookCatalog", "Deutsch & Mathe"],
      ["today", "Heute"],
      ["help", "Hilfe/Kontrolle"],
      ["history", "Verlauf"]
    ]
  },
  {
    id: "learningGamesGroup",
    label: "Lernspiele",
    sections: [["learningGames", "Lernspiele & Tests"]]
  },
  {
    id: "assessmentGroup",
    label: "Lernzielkontrolle",
    sections: [["assessments", "Lernzielkontrolle"]]
  },
  {
    id: "children",
    label: "Klassenverwaltung",
    sections: [
      ["childrenRegistry", "Tiere verwalten"],
      ["classes", "Klassen & Gruppen"],
      ["animalMapping", "Namen zuordnen"],
      ["qrCards", "QR-Zugänge"]
    ]
  },
  {
    id: "materialsGroup",
    label: "Druck und Material",
    sections: [
      ["materialPrint", "Material drucken"],
      ["printPdf", "PDF & Druck"],
      ["excelExport", "Excel-Export"]
    ]
  },
  {
    id: "settingsGroup",
    label: "Backup und Einstellungen",
    sections: [
      ["backup", "Backup / Wiederherstellung"],
      ["cloudSync", "Microsoft & Sync"],
      ["childSettings", "Kinderansicht"],
      ["security", "PIN & Sicherheit"],
      ["storageStatus", "Speicherstatus"],
      ["privacy", "Datenschutz & Zweck"]
    ]
  }
];

const STICKER_SHEETS = [
  {
    title: "Stickerbogen 1 – Entdeckeraufgaben 1–24",
    description: "E-01 bis E-24",
    href: "materials/stickerbogen-1-deutsch-mathe-1.png"
  },
  {
    title: "Stickerbogen 2 – Entdeckeraufgaben 25–48",
    description: "E-25 bis E-48",
    href: "materials/stickerbogen-2-mathe-forscher.png"
  }
];

let trainingFilters = {
  animalId: "",
  subject: "",
  area: "",
  subcategory: "",
  status: "bearbeitet",
  date: ""
};
let pendingTrainingTaskCode = "";
let weeklyPlanEditorId = "";
let weeklyPlanSection = "current";
let weeklyPlanFocusAnimalId = "";
let weeklyPickRequest = null;
let weeklyOverrideAnimalId = "";
let weeklyPlanDraft = null;
let weeklyPrintDialogOpen = false;
let weeklyPrintPlanId = "";
let weeklyPrintDraft = null;
let currentWeeklyPrintPlan = null;
let currentWeeklyPrintOptions = null;
let weeklyStatusFilter = "all";
let teacherMaterialPicker = null;

document.addEventListener("DOMContentLoaded", initApp);

(function install9xTeacherStyles() {
  const style = document.createElement("style");
  style.id = "lk-9x-teacher-style";
  style.textContent = `
    .weekly-editor-audience-summary {
      display:flex;
      align-items:center;
      justify-content:space-between;
      gap:16px;
      margin:4px 0 14px;
      padding:11px 14px;
      border:1px solid rgba(47,111,145,.14);
      border-radius:14px;
      background:linear-gradient(135deg,rgba(236,248,255,.78),rgba(255,252,239,.78));
    }
    .weekly-editor-audience-summary > div { display:grid; gap:2px; }
    .weekly-editor-audience-summary strong { font-size:1rem; }
    .weekly-editor-audience-summary small { opacity:.67; text-align:right; }
    .weekly-editor-audience-kicker {
      font-size:.68rem;
      text-transform:uppercase;
      letter-spacing:.08em;
      opacity:.58;
    }
    .weekly-planning-mode-picker {
      display:flex;
      align-items:center;
      justify-content:space-between;
      gap:16px;
      margin:10px 0 14px;
      padding:12px 14px;
      border:1px solid rgba(47,111,145,.14);
      border-radius:14px;
      background:rgba(255,255,255,.72);
    }
    .weekly-planning-mode-copy { display:grid; gap:2px; }
    .weekly-planning-mode-copy > span {
      font-size:.68rem;
      text-transform:uppercase;
      letter-spacing:.08em;
      opacity:.58;
    }
    .weekly-planning-mode-copy small { opacity:.68; }
    .weekly-planning-mode-actions { display:flex; gap:8px; flex-wrap:wrap; }
    .weekly-planning-mode-actions .active {
      background:#e6f3fb !important;
      border-color:rgba(47,111,145,.38) !important;
      color:#234e66 !important;
      box-shadow:inset 0 0 0 1px rgba(47,111,145,.12);
    }
    .lk-deutsch-order-picker { display:grid; grid-template-columns:minmax(170px,.75fr) minmax(0,1.8fr); gap:12px; align-items:center; margin:10px 0 14px; padding:11px 13px; border:1px solid rgba(220,189,85,.24); border-radius:14px; background:rgba(255,253,243,.78); }
    .lk-deutsch-order-copy { display:grid; gap:2px; }
    .lk-deutsch-order-copy > span { font-size:.68rem; text-transform:uppercase; letter-spacing:.08em; opacity:.58; }
    .lk-deutsch-order-copy small { opacity:.68; }
    .lk-deutsch-order-list { display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); gap:7px; }
    .lk-deutsch-order-item { display:grid; grid-template-columns:auto minmax(0,1fr) auto; align-items:center; gap:7px; padding:8px 9px; border-radius:11px; background:#fff; border:1px solid rgba(47,111,145,.10); }
    .lk-deutsch-order-icon { min-width:27px; text-align:center; font-size:.78rem; font-weight:800; }
    .lk-deutsch-order-item > div { display:flex; gap:3px; }
    .lk-order-small { width:27px; height:27px; padding:0; display:grid; place-items:center; border:1px solid rgba(47,111,145,.18); border-radius:8px; background:#fff; color:#315a70; font-weight:900; cursor:pointer; }
    .lk-order-small:disabled { opacity:.20; cursor:default; }
    .training-heading-actions {
      display:flex;
      justify-content:space-between;
      align-items:end;
      gap:18px;
    }
    .training-reset-box {
      display:flex;
      align-items:end;
      gap:8px;
      padding:9px 10px;
      border-radius:13px;
      background:rgba(255,247,240,.72);
      border:1px solid rgba(170,80,50,.12);
    }
    .training-reset-box .field { margin:0; min-width:210px; }
    .danger-outline {
      border-color:rgba(160,65,45,.28) !important;
      color:#8b3f31 !important;
      background:#fff !important;
    }
    @media (max-width:800px) {
      .weekly-editor-audience-summary,
      .weekly-planning-mode-picker,
      .training-heading-actions,
      .training-reset-box { display:grid; }
      .weekly-editor-audience-summary small { text-align:left; }
      .weekly-planning-mode-actions { display:grid; grid-template-columns:1fr 1fr; }
      .lk-deutsch-order-picker { grid-template-columns:1fr; }
      .lk-deutsch-order-list { grid-template-columns:1fr; }
    }
  `;
  document.head.appendChild(style);
})();
window.addEventListener("beforeunload", (event) => {
  if (!hasUnsavedChanges) return;
  event.preventDefault();
  event.returnValue = "";
});

function lkRunWhenIdle(callback) {
  if (typeof requestIdleCallback === "function") {
    requestIdleCallback(() => callback(), { timeout: 900 });
  } else {
    setTimeout(callback, 0);
  }
}

const lkLazyScripts = new Map();
function lkLoadScriptOnce(src, globalCheck) {
  if (typeof globalCheck === "function" && globalCheck()) return Promise.resolve();
  if (lkLazyScripts.has(src)) return lkLazyScripts.get(src);
  const promise = new Promise((resolve, reject) => {
    const existing = document.querySelector(`script[data-lk-lazy-src="${src}"]`);
    if (existing) {
      existing.addEventListener("load", resolve, { once: true });
      existing.addEventListener("error", () => reject(new Error(`${src} konnte nicht geladen werden.`)), { once: true });
      return;
    }
    const script = document.createElement("script");
    script.src = src;
    script.async = true;
    script.dataset.lkLazySrc = src;
    script.onload = resolve;
    script.onerror = () => reject(new Error(`${src} konnte nicht geladen werden.`));
    document.head.appendChild(script);
  });
  lkLazyScripts.set(src, promise);
  return promise;
}

async function initApp() {
  state = await storage.load();
  await migrateSecurityState();

  // Zuerst sofort die lokal vorhandene App anzeigen. Cloud-Verbindungen und
  // Hintergrund-Synchronisation duerfen den ersten sichtbaren Bildschirm nicht blockieren.
  screen = pendingRecoveryKey ? "recoveryReveal" : (state.setupComplete ? "start" : "setup");
  render();

  if (typeof initCloudSync === "function") {
    lkRunWhenIdle(() => initCloudSync().then(() => {
      // Nur neu zeichnen, wenn der Nutzer nicht gerade tippt.
      if (!document.activeElement || !/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement.tagName)) render();
    }).catch((error) => console.warn("Cloud-Sync konnte im Hintergrund nicht initialisiert werden.", error)));
  }
}

async function migrateSecurityState() {
  if (!state.setupComplete) return;
  let changed = false;
  if (!state.pinHash && state.pin) {
    state.pinHash = await hashSecret(state.pin, "pin");
    delete state.pin;
    changed = true;
  }
  if (!state.recoveryKeyHash) {
    pendingRecoveryKey = makeRecoveryKey();
    state.recoveryKeyHash = await hashSecret(pendingRecoveryKey, "recovery");
    changed = true;
  }
  if (changed) {
    state = await storage.save(state);
  }
}

let persistQueue = Promise.resolve();
let persistPendingCount = 0;

function lkIsPlainObject(value) {
  return !!value && typeof value === "object" && !Array.isArray(value);
}

function lkRecordTimestamp(item) {
  if (typeof recordSyncTimestamp === "function") return recordSyncTimestamp(item);
  if (!item || typeof item !== "object") return 0;
  const raw = item.updatedAt || item.completedAt || item.createdAt || item.datumUhrzeit || item.erstelltAm || "";
  const parsed = Date.parse(raw);
  return Number.isFinite(parsed) ? parsed : 0;
}

function lkRecordEqual(a, b) {
  if (a === b) return true;
  try { return JSON.stringify(a) === JSON.stringify(b); } catch { return false; }
}

function lkArrayRecordKey(field, item, index = 0) {
  if (!item || typeof item !== "object") return "";
  if (field === "weeklyPlanStatuses") {
    return typeof weeklyPlanStatusNaturalKey === "function"
      ? weeklyPlanStatusNaturalKey(item)
      : [item.classId || "", item.planId || "", item.animalId || "", item.day || "", item.field || ""].join("|");
  }
  if (field === "trainingCompletions") {
    return [item.classId || "", item.animalId || "", item.taskCode || item.id || ""].join("|");
  }
  if (item.id) return `id:${item.id}`;
  if (item.entryId) return `entry:${item.entryId}`;
  if (item.code) return `code:${item.code}`;
  if (item.catalogKey) return `catalog:${item.catalogKey}`;
  return "";
}

function lkChooseConcurrentRecord(field, latestItem, desiredItem) {
  if (!latestItem) return desiredItem;
  if (!desiredItem) return latestItem;
  if (field === "weeklyPlanStatuses" && typeof mergeWeeklyPlanStatusRecord === "function") {
    return mergeWeeklyPlanStatusRecord(latestItem, desiredItem);
  }
  if (field === "weeklyPlans" && typeof mergeWeeklyPlanRecord === "function") {
    return mergeWeeklyPlanRecord(latestItem, desiredItem);
  }
  const latestTime = lkRecordTimestamp(latestItem);
  const desiredTime = lkRecordTimestamp(desiredItem);
  if (latestTime && desiredTime && latestTime > desiredTime) return latestItem;
  return desiredItem;
}

function lkReconcileArray(field, baseList, desiredList, latestList) {
  if (desiredList === baseList) return latestList;
  if (latestList === baseList) return desiredList;
  const base = Array.isArray(baseList) ? baseList : [];
  const desired = Array.isArray(desiredList) ? desiredList : [];
  const latest = Array.isArray(latestList) ? latestList : [];

  const allHaveKeys = [...base, ...desired, ...latest].every((item, index) => !item || typeof item !== "object" || !!lkArrayRecordKey(field, item, index));
  if (!allHaveKeys) return desired;

  const mapOf = (list) => {
    const map = new Map();
    list.forEach((item, index) => {
      const key = lkArrayRecordKey(field, item, index);
      if (key) map.set(key, item);
    });
    return map;
  };
  const baseMap = mapOf(base);
  const desiredMap = mapOf(desired);
  const latestMap = mapOf(latest);
  const resultMap = new Map(latestMap);

  const changedKeys = new Set([...baseMap.keys(), ...desiredMap.keys()]);
  changedKeys.forEach((key) => {
    const baseItem = baseMap.get(key);
    const desiredItem = desiredMap.get(key);
    const latestItem = latestMap.get(key);
    const desiredChanged = !lkRecordEqual(baseItem, desiredItem);
    if (!desiredChanged) return;

    // Explizites Löschen: nur löschen, wenn derselbe Datensatz nicht parallel
    // an anderer Stelle neuer verändert wurde. Datenverlust hat Vorrang vor Löschkomfort.
    if (!desiredItem) {
      if (!latestItem || lkRecordEqual(latestItem, baseItem) || lkRecordTimestamp(latestItem) <= lkRecordTimestamp(baseItem)) {
        resultMap.delete(key);
      }
      return;
    }

    if (!latestItem || lkRecordEqual(latestItem, baseItem)) {
      resultMap.set(key, desiredItem);
      return;
    }
    resultMap.set(key, lkChooseConcurrentRecord(field, latestItem, desiredItem));
  });

  // Bestehende Reihenfolge des neuesten Zustands erhalten; neue lokale Elemente
  // in der Reihenfolge des gewünschten Zustands anhängen.
  const orderedKeys = [];
  latest.forEach((item, index) => {
    const key = lkArrayRecordKey(field, item, index);
    if (key && resultMap.has(key) && !orderedKeys.includes(key)) orderedKeys.push(key);
  });
  desired.forEach((item, index) => {
    const key = lkArrayRecordKey(field, item, index);
    if (key && resultMap.has(key) && !orderedKeys.includes(key)) orderedKeys.push(key);
  });
  return orderedKeys.map((key) => resultMap.get(key));
}

function lkReconcileObject(baseObject, desiredObject, latestObject) {
  if (desiredObject === baseObject) return latestObject;
  if (latestObject === baseObject) return desiredObject;
  if (!lkIsPlainObject(desiredObject) || !lkIsPlainObject(latestObject) || !lkIsPlainObject(baseObject)) return desiredObject;
  const out = { ...latestObject };
  const keys = new Set([...Object.keys(baseObject), ...Object.keys(desiredObject)]);
  keys.forEach((key) => {
    const baseValue = baseObject[key];
    const desiredValue = desiredObject[key];
    if (desiredValue === baseValue) return;
    const latestValue = latestObject[key];
    if (Array.isArray(desiredValue) && Array.isArray(baseValue) && Array.isArray(latestValue)) {
      out[key] = lkReconcileArray(key, baseValue, desiredValue, latestValue);
    } else if (lkIsPlainObject(desiredValue) && lkIsPlainObject(baseValue) && lkIsPlainObject(latestValue)) {
      out[key] = lkReconcileObject(baseValue, desiredValue, latestValue);
    } else if (desiredValue === undefined) {
      delete out[key];
    } else {
      out[key] = desiredValue;
    }
  });
  return out;
}

function lkReconcileConcurrentState(baseState, desiredState, latestState) {
  if (baseState === latestState) return desiredState;
  const out = { ...latestState };
  const keys = new Set([...Object.keys(baseState || {}), ...Object.keys(desiredState || {})]);
  keys.forEach((key) => {
    const baseValue = baseState?.[key];
    const desiredValue = desiredState?.[key];
    if (desiredValue === baseValue) return;
    const latestValue = latestState?.[key];
    if (Array.isArray(desiredValue) && Array.isArray(baseValue) && Array.isArray(latestValue)) {
      out[key] = lkReconcileArray(key, baseValue, desiredValue, latestValue);
    } else if (lkIsPlainObject(desiredValue) && lkIsPlainObject(baseValue) && lkIsPlainObject(latestValue)) {
      out[key] = lkReconcileObject(baseValue, desiredValue, latestValue);
    } else if (desiredValue === undefined) {
      delete out[key];
    } else {
      out[key] = desiredValue;
    }
  });
  return out;
}

async function persist(nextState = state) {
  const baseState = state;
  const desiredState = nextState;
  persistPendingCount += 1;
  hasUnsavedChanges = true;

  const operation = persistQueue.then(async () => {
    const latestState = state;
    const reconciled = lkReconcileConcurrentState(baseState, desiredState, latestState);
    state = await storage.save(reconciled);
    if (typeof scheduleMicrosoftAutoBackup === "function") scheduleMicrosoftAutoBackup();
    return state;
  });

  // Die interne Kette muss nach einem Fehler weiter benutzbar bleiben; der konkrete
  // Aufrufer erhält den Fehler trotzdem über "operation" und kann einen Wechsel abbrechen.
  persistQueue = operation.catch((error) => {
    console.error("Lokales Speichern fehlgeschlagen.", error);
  });

  let saveFailed = false;
  try {
    return await operation;
  } catch (error) {
    saveFailed = true;
    globalMessage = "ACHTUNG: Die Daten konnten nicht gespeichert werden. Bitte keine weiteren Eingaben machen und die Datensicherung prüfen.";
    if (typeof window !== "undefined" && typeof window.alert === "function") window.alert(globalMessage);
    throw error;
  } finally {
    persistPendingCount = Math.max(0, persistPendingCount - 1);
    hasUnsavedChanges = saveFailed || persistPendingCount > 0;
  }
}

async function persistAndRender(nextState = state) {
  await persist(nextState);
  render();
}

function persistOptimisticSnapshot(snapshot) {
  persistPendingCount += 1;
  hasUnsavedChanges = true;
  const operation = persistQueue.then(async () => {
    await storage.save(snapshot);
    if (typeof scheduleMicrosoftAutoBackup === "function") scheduleMicrosoftAutoBackup();
    return snapshot;
  });
  persistQueue = operation.catch((error) => {
    console.error("Lokales Speichern fehlgeschlagen.", error);
  });
  operation.then(() => {
    persistPendingCount = Math.max(0, persistPendingCount - 1);
    hasUnsavedChanges = persistPendingCount > 0;
  }, (error) => {
    persistPendingCount = Math.max(0, persistPendingCount - 1);
    hasUnsavedChanges = true;
    globalMessage = "ACHTUNG: Seitenstatus nicht gespeichert. Bitte Datensicherung prüfen.";
    if (typeof window !== "undefined" && typeof window.alert === "function") window.alert(globalMessage);
  });
  return operation;
}

function render() {
  // Teure Fortschrittslisten nur einmal pro Bildschirmaufbau indizieren.
  workedPagesDataIndex = null;
  document.body.classList.toggle("print-doc-mode", screen === "printView");
  if (screen === "loading") {
    app.innerHTML = `<main class="app-shell"><div class="empty">App wird geladen...</div></main>`;
    return;
  }
  if (!state.setupComplete || screen === "setup") {
    app.innerHTML = renderSetup();
    return;
  }
  if (screen === "recoveryReveal") {
    app.innerHTML = renderRecoveryReveal();
    return;
  }
  if (screen === "qrInvalid") {
    app.innerHTML = renderQrInvalid();
    return;
  }
  if (screen === "forgotPin") {
    app.innerHTML = `<main class="app-shell">${renderTopbar("PIN zurücksetzen")}${renderForgotPin()}</main>`;
    return;
  }
  if (screen === "childStart") {
    app.innerHTML = `<main class="app-shell child">${renderTopbar(CHILD_AREA_NAME)}${renderChildStart()}</main>`;
    return;
  }
  if (screen === "qrScanner") {
    app.innerHTML = `<main class="app-shell child">${renderTopbar(CHILD_AREA_NAME)}${renderQrScanner()}</main>`;
    startQrScanner();
    return;
  }
  if (screen.startsWith("child")) {
    app.innerHTML = `<main class="app-shell child">${renderTopbar(CHILD_AREA_NAME)}${renderChildScreen()}</main>`;
    if (screen === "childSelfReport") updateChildReportMaterialOptions();
    return;
  }
  if (screen === "login") {
    app.innerHTML = `<main class="app-shell">${renderTopbar(TEACHER_AREA_NAME)}${renderLogin()}</main>`;
    return;
  }
  if (screen === "teacher") {
    app.innerHTML = `<main class="app-shell">${renderTopbar(TEACHER_AREA_NAME)}${renderTeacher()}</main>`;
    appendSyncAssistant();
    appendTeacherMaterialPicker();
    return;
  }
  if (screen === "printView") {
    app.innerHTML = renderPrintScreen();
    return;
  }
  app.innerHTML = renderStart();
  appendSyncAssistant();
}

function renderTopbar(subtitle) {
  const isChildArea = screen === "childStart" || screen === "qrScanner" || screen.startsWith("child");
  return `
    <header class="topbar">
      <div class="brand ${isChildArea ? "child-brand" : "teacher-brand"}">
        <img class="${isChildArea ? "child-topbar-logo" : "teacher-topbar-logo"}" src="./lernstand-kompass.png" alt="">
        <div>
          <h1 class="brand-title">${APP_NAME}</h1>
          <p class="brand-subtitle">${escapeHtml(subtitle)} · Aktive Klasse: ${escapeHtml(activeClass()?.name || "keine")}</p>
        </div>
      </div>
      ${isChildArea
        ? `<button class="secondary" type="button" onclick="childLogout()">Abmelden</button>`
        : `<button class="secondary app-home-button" type="button" onclick="goHome()">Zur App-Startseite</button>`}
    </header>
  `;
}

function renderSetup() {
  return `
    <main class="app-shell setup-shell">
      <section class="setup-card">
        <h1 class="brand-title">${APP_NAME} einrichten</h1>
        <p class="privacy-text">Richte die App einmalig für deine Klasse oder Lerngruppe ein. Der Kinderbereich arbeitet nur mit Tieren. Die Daten bleiben lokal auf diesem iPad/in diesem Browser.</p>
        <form class="setup-form" onsubmit="completeSetup(event)">
          <label class="field">Lehrkraft-PIN festlegen
            <input class="text-input" id="setupPin" type="password" autocomplete="new-password" inputmode="numeric">
          </label>
          <label class="field">PIN wiederholen
            <input class="text-input" id="setupPinRepeat" type="password" autocomplete="new-password" inputmode="numeric">
          </label>
          <label class="field">Name der ersten Klasse oder Lerngruppe
            <input class="text-input" id="setupClassName" placeholder="Klasse 1a" autocomplete="off">
          </label>
          <label class="field">Optionale Beschreibung
            <input class="text-input" id="setupDescription" placeholder="Deutsch und Mathe" autocomplete="off">
          </label>
          <p class="message error" id="setupError"></p>
          <button class="primary" type="submit">Einrichtung abschließen</button>
        </form>
      </section>
    </main>
  `;
}

async function completeSetup(event) {
  event.preventDefault();
  const pin = document.querySelector("#setupPin").value.trim();
  const pinRepeat = document.querySelector("#setupPinRepeat").value.trim();
  const className = document.querySelector("#setupClassName").value.trim();
  const description = document.querySelector("#setupDescription").value.trim();
  const error = document.querySelector("#setupError");

  if (pin.length < 4) {
    error.textContent = "Die PIN muss mindestens 4 Zeichen haben.";
    return;
  }
  if (pin !== pinRepeat) {
    error.textContent = "Die PINs stimmen nicht überein.";
    return;
  }
  if (!className) {
    error.textContent = "Bitte gib einen Namen für die Klasse oder Lerngruppe ein.";
    return;
  }

  pendingRecoveryKey = makeRecoveryKey();
  state = createInitialState({
    pinHash: await hashSecret(pin, "pin"),
    recoveryKeyHash: await hashSecret(pendingRecoveryKey, "recovery"),
    className,
    description
  });
  await persist(state);
  screen = "recoveryReveal";
  render();
}

function renderRecoveryReveal() {
  return `
    <main class="app-shell setup-shell">
      <section class="setup-card">
        <h1 class="brand-title">Wiederherstellungsschlüssel</h1>
        <p class="privacy-text">Bitte notiere diesen Wiederherstellungsschlüssel. Mit ihm kannst du deine PIN zurücksetzen, falls du sie vergisst. Der Schlüssel wird aus Sicherheitsgründen nicht im Klartext gespeichert.</p>
        <div class="recovery-key-box">${escapeHtml(pendingRecoveryKey)}</div>
        <button class="primary" type="button" onclick="finishRecoveryReveal()">Ich habe den Schlüssel notiert</button>
      </section>
    </main>
  `;
}

function finishRecoveryReveal() {
  pendingRecoveryKey = "";
  screen = "start";
  render();
}

function renderStart() {
  const buildLabel = window.LK_BUILD_INFO?.label || "19.09.2026 · 15:01:00 Uhr";
  return `
    <main class="app-shell modern-start-shell">
      <section class="modern-start">
        <div class="modern-start-hero">
          <img class="modern-start-logo" src="./lernstand-kompass.png" alt="Lernstand-Kompass">
          <div class="modern-start-copy">
            <span class="modern-start-kicker">Lernstand-Kompass</span>
            <h1>Willkommen zu deiner Lernreise.</h1>
            <p>${APP_SUBTITLE}</p>
          </div>
        </div>

        <div class="modern-start-main-card">
          <div class="modern-start-main-copy">
            <span class="modern-start-eyebrow">Für Kinder</span>
            <h2>${CHILD_AREA_NAME}</h2>
            <p>Hier findest du deinen Wochenplan, deine Aufgaben und kleine Lernspiele.</p>
            <div class="modern-start-feature-row" aria-hidden="true">
              <span>📘 Wochenplan</span><span>🎮 Lernspiele</span>
            </div>
          </div>
          <button class="modern-start-primary" type="button" onclick="startChildFlow()">Zur Lernreise <span>→</span></button>
        </div>

        <div class="modern-start-bottom">
          <div>
            <div class="modern-start-class">${activeClass()?.name ? `Aktive Klasse: <strong>${escapeHtml(activeClass().name)}</strong>` : "Noch keine aktive Klasse"}</div>
            <div class="lk-start-build-info">App-Version: ${escapeHtml(buildLabel)}</div>
          </div>
          <button class="modern-teacher-entry" type="button" onclick="openLogin()"><span>🔒</span> Für Lehrkräfte</button>
        </div>
      </section>
    </main>
  `;
}

function startChildFlow() {
  stopQrScanner();
  childDraft = {};
  pendingTrainingTaskCode = "";
  screen = "childStart";
  render();
}

async function startQrFlow(qrToken) {
  const animal = state.animals.find((item) => item.aktiv && item.qrToken === qrToken);
  if (!animal || !state.classes.some((item) => item.id === animal.classId)) {
    qrErrorMessage = "Dieser Zugang wurde nicht erkannt. Bitte wende dich an die Lehrkraft.";
    screen = "qrInvalid";
    render();
    return;
  }
  childDraft = { animalId: animal.id, fromQr: true };
  if (state.activeClassId !== animal.classId) {
    await persist({ ...state, activeClassId: animal.classId });
  }
  screen = "childSubject";
  render();
}

async function openLogin() {
  // Falls dieses iPad gerade in einem Kinderzugang steckt, zuerst den
  // zuvor gesicherten Lehrkraft-Zustand wiederherstellen.
  if (typeof window.lkRestoreTeacherSession === "function") {
    try { await window.lkRestoreTeacherSession(); } catch {}
  }
  loginError = "";
  screen = "login";
  render();
}

function goHome() {
  stopQrScanner();
  if (typeof resetNomenRuntime === "function") resetNomenRuntime();
  childDraft = {};
  pendingTrainingTaskCode = "";
  loginError = "";
  qrErrorMessage = "";
  screen = "start";
  render();
}

async function childLogout() {
  stopQrScanner();
  if (typeof resetNomenRuntime === "function") resetNomenRuntime();
  childDraft = {};
  pendingTrainingTaskCode = "";
  childMessage = "";
  qrErrorMessage = "";

  // Der Kinderstand wird zuerst lokal zwischengespeichert und – wenn möglich –
  // noch einmal synchronisiert. Anschließend wird auf gemeinsam genutzten iPads
  // der vollständige Lehrkraft-Zustand wiederhergestellt.
  let teacherRestored = false;
  if (typeof window.lkEndChildSession === "function") {
    try { teacherRestored = await window.lkEndChildSession(); } catch {}
  }

  // Ohne Lehrkraft-Zustand bleibt das Gerät ein Kindergerät, öffnet aber nicht
  // automatisch wieder das zuletzt verwendete Tier. So kann sofort ein anderes
  // Kind seinen QR-Code scannen.
  try {
    if (teacherRestored) sessionStorage.removeItem("lkChildLoggedOut");
    else sessionStorage.setItem("lkChildLoggedOut", "1");
  } catch {}

  // QR-Zugang vollständig aus Adresse und Hash entfernen.
  try {
    const url = new URL(location.href);
    url.searchParams.delete("k");
    const hashParams = new URLSearchParams((url.hash || "").replace(/^#/, ""));
    hashParams.delete("k");
    const nextHash = hashParams.toString();
    history.replaceState(null, "", `${url.pathname}${url.search}${nextHash ? `#${nextHash}` : ""}` || "/");
  } catch {}

  screen = "start";
  render();
}

// Inline-Buttons in Safari/iPad zuverlässig erreichbar machen.
window.childLogout = childLogout;

function renderQrInvalid() {
  return `
    <main class="app-shell child">
      <section class="center-stage">
        <div class="setup-card qr-error-card">
          <h1 class="brand-title">Zugang</h1>
          <p class="privacy-text">${escapeHtml(qrErrorMessage || "Dieser Zugang wurde nicht erkannt. Bitte wende dich an die Lehrkraft.")}</p>
          <button class="primary" type="button" onclick="goHome()">Zur Startseite</button>
        </div>
      </section>
    </main>
  `;
}

function renderChildScreen() {
  if (screen === "childAnimal") return renderAnimalSelection();
  if (screen === "childSubject") return renderSubjectSelection();
  if (screen === "childMaterial") return renderMaterialSelection();
  if (screen === "childPage") return renderPageInput();
  if (screen === "childStatus") return renderStatusSelection();
  if (screen === "childConfirm") return renderConfirmation();
  if (screen === "childTraining") return renderTrainingStart();
  if (screen === "childTrainingSubcategory") return renderTrainingSubcategorySelection();
  if (screen === "childTrainingArea") return renderTrainingArea();
  if (screen === "childTrainingConfirm") return renderTrainingConfirmation();
  if (screen === "childWeek") return renderChildWeek();
  if (screen === "childWorkbookTasks") return renderChildWorkbookTasks();
  if (screen === "childSelfReport") return renderChildSelfReport();
  if (screen === "childSelfReportConfirm") return renderChildSelfReportConfirm();
  if (screen === "childLearningGames" || screen.startsWith("childNomen")) return renderLearningGameChildScreen();
  return "";
}

function renderChildStart() {
  return `
    <section class="step-wrap child-start-wrap child-surface-card">
      <div class="child-page-intro centered">
        <span class="child-eyebrow">Schön, dass du da bist</span>
        <h2 class="child-title">${CHILD_AREA_NAME}</h2>
        <p class="child-helper-text">Wähle aus, wie du starten möchtest.</p>
      </div>
      <div class="start-grid child-choice-grid">
        <button class="start-card primary-child-card qr-card" type="button" onclick="openQrScanner('child')">
          <span class="icon">📷</span>
          <span class="child-card-title">QR-Code scannen</span>
          <span class="child-card-desc">Scanne deinen Zugang und lege direkt los.</span>
        </button>
        <button class="start-card primary-child-card animal-card" type="button" onclick="setChildScreen('childAnimal')">
          <span class="icon">🐾</span>
          <span class="child-card-title">Tier auswählen</span>
          <span class="child-card-desc">Wähle dein Tier aus der Klassenliste aus.</span>
        </button>
      </div>
      <div class="child-quiet-actions">
        <button class="lernpost-button" type="button" onclick="exportLernpost()">✉️ Lernpost</button>
        ${childMessage ? `<p class="message success">${escapeHtml(childMessage)}</p>` : ""}
      </div>
    </section>
  `;
}

function renderBackButton(target) {
  return `<div class="step-actions"><button class="secondary" type="button" onclick="setChildScreen('${target}')">Zurück</button></div>`;
}

function setChildScreen(nextScreen) {
  screen = nextScreen;
  render();
}

function renderAnimalSelection() {
  const animals = animalsForActiveClass().filter((animal) => animal.aktiv);
  return `
    <section class="step-wrap child-surface-card">
      <div class="child-page-intro">
        ${renderBackButton("childStart")}
        <span class="child-eyebrow">Dein Zugang</span>
        <h2 class="child-title">Wer bist du?</h2>
        <p class="child-helper-text">Tippe auf dein Tier.</p>
      </div>
      <div class="animal-grid">
        ${animals.map((animal) => `
          <button class="animal-button" type="button" onclick="selectAnimal('${animal.id}')">
            <span class="animal-emoji">${escapeHtml(animal.tierEmoji)}</span>
            <span class="animal-name">${escapeHtml(animal.tierName)}</span>
            <span class="animal-meta">Das bin ich</span>
          </button>
        `).join("")}
      </div>
    </section>
  `;
}

function selectAnimal(animalId) {
  childDraft.animalId = animalId;
  screen = "childSubject";
  render();
}

function renderSubjectSelection() {
  const animal = selectedAnimal();
  const settings = childViewSettings();
  const cards = [];
  const addCard = (className, icon, title, desc, action) => {
    cards.push(`<button class="subject-button ${className}" type="button" onclick="${action}"><span class="subject-icon">${icon}</span><strong>${title}</strong><span class="subject-desc">${desc}</span></button>`);
  };
  if (settings.showWeek) {
    addCard("week-subject-button", "🗓️", "Meine Woche", "Hier findest du deinen Wochenplan.", "openChildWeek()")
  }
  const hasDeutschAssignments = animal && workbookAssignmentsForChild(animal.id, "Deutsch").length > 0;
  const hasMatheAssignments = animal && workbookAssignmentsForChild(animal.id, "Mathe").length > 0;
  if (settings.abcVisibility === "always" || (settings.abcVisibility === "assigned" && hasDeutschAssignments)) {
    addCard("deutsch-subject-button", "📘", "Deutsch", "Arbeitsaufträge, Lesen und Lernwörter.", "openChildWorkbookTasks('Deutsch')")
  }
  if (settings.minimaxVisibility === "always" || (settings.minimaxVisibility === "assigned" && hasMatheAssignments)) {
    addCard("mathe-subject-button", "🔢", "Mathe", "Hier findest du deine Matheaufgaben.", "openChildWorkbookTasks('Mathe')")
  }
  if (settings.showSelfReports && settings.allowSelfReports) {
    addCard("selfreport-subject-button", "✅", "Das habe ich geschafft", "Sag deiner Lehrkraft, was du bearbeitet hast.", "openChildSelfReport()")
  }
  if (settings.showLearningGames) {
    addCard("learning-games-subject-button", "🎮", "Lernspiele", "Spiele und übe dabei ganz nebenbei.", "setChildScreen('childLearningGames')")
  }
  const qrGreeting = childDraft.fromQr && animal
    ? `<p class="qr-greeting">Hallo, <strong>${escapeHtml(animal.tierEmoji)} ${escapeHtml(animal.tierName)}</strong>!</p>`
    : "";
  return `
    <section class="step-wrap child-surface-card">
      <div class="child-page-intro">
        ${childDraft.fromQr ? "" : renderBackButton("childAnimal")}
        ${qrGreeting}
        <span class="child-eyebrow">Dein Bereich</span>
        <h2 class="child-title">${CHILD_AREA_NAME}</h2>
        <p class="child-helper-text">Wähle aus, womit du beginnen möchtest.</p>
      </div>
      <div class="subject-grid">
        ${cards.join("")}
      </div>
    </section>
  `;
}

function selectSubject(subject) {
  childDraft.fach = subject;
  screen = "childMaterial";
  render();
}

function openTrainingStart() {
  childDraft.trainingArea = "";
  childDraft.trainingSubcategory = "";
  pendingTrainingTaskCode = "";
  screen = "childTraining";
  render();
}

function openChildWeek() {
  screen = "childWeek";
  render();
}

function openChildWorkbookTasks(subject) {
  childDraft.workbookSubject = subject;
  screen = "childWorkbookTasks";
  render();
}

function openChildSelfReport() {
  childDraft.selfReport = {};
  screen = "childSelfReport";
  render();
}

function renderTrainingStart() {
  return `
    <section class="step-wrap">
      ${renderBackButton("childSubject")}
      <h2 class="child-title">Trainingszeit</h2>
      <div class="subject-grid training-area-grid">
        <button class="subject-button training-area-button" type="button" onclick="selectTrainingArea('Schule')">
          <span class="subject-icon">🏫</span>Schule
        </button>
        <button class="subject-button training-area-button" type="button" onclick="selectTrainingArea('OGS/Zuhause')">
          <span class="subject-icon">🏡</span>OGS / Zuhause
        </button>
      </div>
    </section>
  `;
}

function selectTrainingArea(area) {
  childDraft.trainingArea = area;
  childDraft.trainingSubcategory = area === "OGS/Zuhause" ? "Entdeckeraufgaben" : "";
  pendingTrainingTaskCode = "";
  screen = "childTrainingArea";
  render();
}

function renderTrainingSubcategorySelection() {
  return `
    <section class="step-wrap">
      ${renderBackButton("childTraining")}
      <h2 class="child-title">OGS / Zuhause</h2>
      <div class="subject-grid training-area-grid">
        <button class="subject-button training-area-button" type="button" onclick="selectTrainingSubcategory('Entdeckeraufgaben')">
          <span class="subject-icon">⭐</span>Entdeckeraufgaben
        </button>
      </div>
    </section>
  `;
}

function selectTrainingSubcategory(subcategory) {
  childDraft.trainingSubcategory = subcategory;
  pendingTrainingTaskCode = "";
  screen = "childTrainingArea";
  render();
}

function renderTrainingArea() {
  const area = childDraft.trainingArea || "OGS/Zuhause";
  const animal = selectedAnimal();
  const subcategory = childDraft.trainingSubcategory || "";
  const tasks = trainingTasksForArea(area)
    .filter((task) => !subcategory || task.subcategory === subcategory);
  const title = area === "Schule" ? "Trainingszeit Schule" : "Entdeckeraufgaben";
  return `
    <section class="step-wrap">
      ${renderBackButton("childTraining")}
      <h2 class="child-title">${escapeHtml(title)}</h2>
      <div class="training-task-grid">
        ${tasks.map((task) => {
          const availability = animal ? trainingTaskAvailability(animal.id, task) : { locked: false, completed: false, actionLabel: "Aufgabe ansehen", statusLabel: task.subject || "" };
          return `
            <button class="training-task-card ${availability.locked ? "completed" : ""}" type="button" ${availability.locked ? "disabled" : `onclick="openTrainingTaskModal('${escapeAttribute(task.code)}')"`}>
              <span class="training-task-symbol">${escapeHtml(task.symbol || "⭐")}</span>
              <strong>${escapeHtml(task.title || task.code)}</strong>
              <span>${escapeHtml(task.shortText || task.text || task.title)}</span>
              <small>${escapeHtml(availability.statusLabel || [task.code, task.subject].filter(Boolean).join(" · "))}</small>
              <em>${escapeHtml(availability.actionLabel)}</em>
            </button>
          `;
        }).join("")}
      </div>
      ${tasks.length ? "" : `<div class="empty">Keine Trainingsaufgaben vorhanden.</div>`}
      ${renderTrainingTaskModal()}
    </section>
  `;
}

function renderTrainingTaskModal() {
  if (!pendingTrainingTaskCode) return "";
  const area = childDraft.trainingArea || "OGS/Zuhause";
  const task = (state.trainingTasks || []).find((item) => item.code === pendingTrainingTaskCode && item.area === area);
  if (!task) return "";
  const tips = Array.isArray(task.tips) ? task.tips : [task.tip].filter(Boolean);
  const material = Array.isArray(task.material) ? task.material : String(task.material || "Lerntagebuch, Stift").split(/[,;\n]/).map((item) => item.trim()).filter(Boolean);
  const steps = Array.isArray(task.steps) && task.steps.length ? task.steps : task.instructions || [];
  return `
    <div class="training-modal-overlay" role="dialog" aria-modal="true" aria-labelledby="trainingModalTitle">
      <section class="training-modal-card">
        <button class="modal-close" type="button" aria-label="Schließen" onclick="closeTrainingTaskModal()">×</button>
        <p class="task-code">${escapeHtml(task.code)}</p>
        <h2 id="trainingModalTitle">${escapeHtml(task.title || task.text)}</h2>
        ${task.text && task.text !== task.title ? `<p class="message">${escapeHtml(task.text)}</p>` : ""}
        ${task.researchQuestion ? `
          <div class="modal-task-section">
            <strong>Forscherfrage:</strong>
            <p>${escapeHtml(task.researchQuestion)}</p>
          </div>
        ` : ""}
        <div class="modal-task-section">
          <strong>So gehst du vor:</strong>
          <ol>${steps.map((step) => `<li>${escapeHtml(step)}</li>`).join("")}</ol>
        </div>
        <div class="modal-task-grid">
          <div><strong>Tipp:</strong>${tips.length ? `<ul>${tips.map((tip) => `<li>${escapeHtml(tip)}</li>`).join("")}</ul>` : `<p>Arbeite Schritt für Schritt.</p>`}</div>
          <div><strong>Material:</strong><ul>${material.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}</ul></div>
        </div>
        <div class="confirm-actions">
          <button class="primary" type="button" onclick="startTrainingTask('${escapeAttribute(task.code)}')">Aufgabe starten</button>
          <button class="secondary" type="button" onclick="closeTrainingTaskModal()">Abbrechen</button>
        </div>
      </section>
    </div>
  `;
}

function openTrainingTaskModal(taskCode) {
  pendingTrainingTaskCode = taskCode;
  render();
}

function closeTrainingTaskModal() {
  pendingTrainingTaskCode = "";
  render();
}

async function startTrainingTask(taskCode) {
  pendingTrainingTaskCode = "";
  await completeTrainingTask(taskCode);
}

async function completeTrainingTask(taskCode) {
  const animal = selectedAnimal();
  const task = (state.trainingTasks || []).find((item) => item.code === taskCode && item.area === (childDraft.trainingArea || "OGS/Zuhause"));
  if (!animal || !task || trainingTaskAvailability(animal.id, task).locked) return;
  const timestamp = nowIso();
  const completion = {
    id: makeId(),
    classId: state.activeClassId,
    animalId: animal.id,
    tierNameSnapshot: animal.tierName,
    tierEmojiSnapshot: animal.tierEmoji,
    taskCode: task.code,
    trainingArea: task.area,
    subcategory: task.subcategory || "",
    subject: task.subject,
    taskTitle: task.title,
    taskText: task.text,
    completedAt: timestamp,
    updatedAt: timestamp,
    status: "bearbeitet"
  };
  await persist({ ...state, trainingCompletions: [...(state.trainingCompletions || []), completion] });
  screen = "childTrainingConfirm";
  render();
}

function renderTrainingConfirmation() {
  return `
    <section class="confirm-box">
      <div class="confirm-icon">✅</div>
      <h2 class="confirm-title">Trainingsaufgabe gespeichert.</h2>
      <div class="confirm-actions">
        <button class="primary" type="button" onclick="setChildScreen('childTrainingArea')">Weitere Aufgabe ansehen</button>
        <button class="secondary" type="button" onclick="goHome()">Zur Startseite</button>
      </div>
    </section>
  `;
}

function renderChildWeek() {
  const animal = selectedAnimal();
  const plans = animal ? weeklyPlansForAnimal(animal.id) : [];
  return `
    <section class="step-wrap child-week-wrap">
      ${renderBackButton("childSubject")}
      <h2 class="child-title">Meine Woche</h2>
      <p class="message">Hier siehst du alle freigegebenen Wochenpläne. Der aktuelle Wochenplan steht oben und ist markiert.</p>
      ${plans.length ? plans.map((plan) => renderChildWeeklyPlan(plan, animal)).join("") : `<div class="empty">Für dich ist noch kein Wochenplan eingetragen.</div>`}
    </section>
  `;
}

function childWeeklySectionKey(planId, section) {
  return `${planId}:${section}`;
}

function childWeeklySectionOpen(planId, section) {
  return childDraft.weeklyOpenSection === childWeeklySectionKey(planId, section);
}

function toggleChildWeeklySection(planId, section) {
  const key = childWeeklySectionKey(planId, section);
  childDraft.weeklyOpenSection = childDraft.weeklyOpenSection === key ? "" : key;
  render();
}

function renderChildWeeklyPlan(plan, animal) {
  const isCurrent = weeklyPlanIsCurrent(plan);
  const sections = [
    { key: "Deutsch", label: "Deutsch", icon: "📘" },
    { key: "Mathe", label: "Mathe", icon: "🔢" },
    { key: "Sonstiges", label: "Sonstiges", icon: "✨" }
  ].map((section) => {
    const rows = [];
    WEEK_DAYS.forEach((day) => {
      weeklyPlanItemsForDay(plan, day, animal.id).forEach((item) => {
        const sectionKey = item.label === "Deutsch" ? "Deutsch" : item.label === "Mathe" ? "Mathe" : "Sonstiges";
        if (sectionKey === section.key) rows.push({ day, item });
      });
    });
    return { ...section, rows };
  }).filter((section) => section.rows.length);

  return `
    <article class="weekly-child-plan ${isCurrent ? "current" : ""}">
      <div class="weekly-child-plan-header">
        <div>
          <h3>${escapeHtml(plan.title)}</h3>
          <p>${escapeHtml(weeklyPlanPeriodLabel(plan))}</p>
        </div>
        <span class="weekly-child-plan-badge ${isCurrent ? "current" : ""}">${isCurrent ? "Aktueller Wochenplan" : "Weiterer Wochenplan"}</span>
      </div>
      <div class="child-week-subject-buttons">
        ${sections.map((section) => {
          const doneCount = section.rows.filter(({ day, item }) => normalizeSimpleWorkStatus(weeklyPlanItemStatus(plan.id, animal.id, day, item.field)) === "fertig").length;
          const open = childWeeklySectionOpen(plan.id, section.key);
          return `<button class="child-week-subject-button ${section.key.toLowerCase()} ${open ? "open" : ""}" type="button" onclick="toggleChildWeeklySection('${escapeAttribute(plan.id)}','${escapeAttribute(section.key)}')">
            <span class="child-week-subject-icon">${section.icon}</span>
            <span class="child-week-subject-name">${escapeHtml(section.label)}</span>
            <span class="child-week-subject-progress">${doneCount}/${section.rows.length} fertig</span>
            <span class="child-week-subject-arrow">${open ? "▲" : "▼"}</span>
          </button>`;
        }).join("")}
      </div>
      ${sections.map((section) => {
        if (!childWeeklySectionOpen(plan.id, section.key)) return "";
        return `<section class="child-week-subject-panel ${section.key.toLowerCase()}">
          <h4>${section.icon} ${escapeHtml(section.label)}</h4>
          <div class="child-week-subject-list">
            ${section.rows.map(({ day, item }) => renderChildWeeklyPlanItem(plan, animal, day, item, true)).join("")}
          </div>
        </section>`;
      }).join("")}
    </article>
  `;
}

function renderChildWeeklyPlanItem(plan, animal, day, item, showDay = false) {
  const status = normalizeSimpleWorkStatus(weeklyPlanItemStatus(plan.id, animal.id, day, item.field));
  const done = status === "fertig";
  const childText = item.catalogItem ? weeklyWorkbookPlanLabel(item.catalogItem, item.taskNumber) : item.text;
  const childDetail = item.catalogItem ? childWorkbookCatalogDetailLabel(item.catalogItem) : item.detail;
  const cover = item.catalogItem ? renderWorkbookCoverImage(item.catalogItem, "weekly-child-cover") : "";
  return `
    <div class="weekly-child-item ${done ? "completed" : ""}">
      ${cover}
      <strong>${showDay ? `<span class="weekly-child-day-label">${escapeHtml(day)}</span>` : escapeHtml(item.label)}</strong>
      <div class="weekly-child-main">
        <span>${escapeHtml(childText)}</span>
        ${childDetail ? `<small>${escapeHtml(childDetail)}</small>` : ""}
      </div>
      <em>${escapeHtml(status)}</em>
      <div class="weekly-status-actions">
        <button class="small-button ${status === "teilweise" ? "active" : ""}" type="button" onclick="updateChildWeeklyStatus('${plan.id}', '${escapeAttribute(day)}', '${escapeAttribute(item.field)}', '${status === "teilweise" ? "offen" : "teilweise"}')">teilweise</button>
        <button class="primary small-button ${done ? "active child-status-done" : ""}" type="button" onclick="updateChildWeeklyStatus('${plan.id}', '${escapeAttribute(day)}', '${escapeAttribute(item.field)}', '${done ? "offen" : "fertig"}')">${done ? "✓ fertig" : "fertig"}</button>
      </div>
    </div>
  `;
}

function renderChildWorkbookTasks() {
  const animal = selectedAnimal();
  const subject = childDraft.workbookSubject || "Deutsch";
  const rows = animal ? workbookAssignmentsForChild(animal.id, subject) : [];
  const title = subject === "Deutsch" ? "Deutsch" : "Mathe";
  return `
    <section class="step-wrap child-week-wrap">
      ${renderBackButton("childSubject")}
      <h2 class="child-title">${escapeHtml(title)}</h2>
      <p class="message">Hier siehst du nur die Aufgaben, die deine Lehrkraft für dich freigegeben hat.</p>
      <div class="weekly-child-plan">
        ${rows.map((row) => renderChildWorkbookAssignmentItem(row)).join("") || `<div class="empty">Für dich ist hier gerade nichts eingetragen.</div>`}
      </div>
    </section>
  `;
}

function renderChildWorkbookAssignmentItem(row) {
  const done = row.status === "fertig";
  const label = row.catalog.workbook || (row.catalog.subject === "Deutsch" ? "Deutsch" : "Mathe");
  const cover = renderWorkbookCoverImage(row.catalog, "weekly-child-cover");
  return `
    <div class="weekly-child-item ${done ? "completed" : ""}">
      ${cover}
      <strong>${escapeHtml(label)}</strong>
      <div class="weekly-child-main">
        <span>${escapeHtml(pageRangeLabel(row.catalog))}</span>
        <small>${escapeHtml(row.catalog.title || row.catalog.area || "")}</small>
      </div>
      <em>${escapeHtml(row.status)}</em>
      <div class="weekly-status-actions">
        ${row.status === "offen" ? `<button class="small-button" type="button" onclick="updateChildWorkbookAssignmentStatus('${escapeAttribute(row.assignment.id)}','teilweise')">teilweise</button>` : ""}
        ${!done ? `<button class="primary small-button" type="button" onclick="updateChildWorkbookAssignmentStatus('${escapeAttribute(row.assignment.id)}','fertig')">fertig</button>` : ""}
      </div>
    </div>
  `;
}

function childWorkbookCatalogShortLabel(item) {
  if (!item) return "";
  const family = item.workbook || (item.subject === "Deutsch" ? "Deutsch" : item.subject === "Mathe" ? "Mathe" : "Material");
  return [family, pageRangeLabel(item)].filter(Boolean).join(" · ");
}

function childWorkbookCatalogDetailLabel(item) {
  if (!item) return "";
  if (item.workbook === "ABC der Tiere 1") return item.topicTitle || item.title || abc1CatalogDisplayTitle(item);
  return item.title || item.area || "";
}

function renderChildSelfReport() {
  const settings = childViewSettings();
  const allowed = allowedSelfReportMaterials();
  return `
    <section class="step-wrap">
      ${renderBackButton("childSubject")}
      <h2 class="child-title">Das habe ich geschafft</h2>
      <p class="message">Was hast du geschafft? Deine Lehrkraft schaut sich den Eintrag an.</p>
      <form class="page-form self-report-form" onsubmit="saveChildSelfReport(event)">
        <label class="field">Fach
          <select class="select-input" id="childReportSubject" onchange="updateChildReportMaterialOptions()">
            <option value="Deutsch">Deutsch</option>
            <option value="Mathe">Mathe</option>
          </select>
        </label>
        <label class="field">Material
          <select class="select-input" id="childReportMaterial">
            ${allowed.map((item) => `<option value="${escapeAttribute(item.value)}" data-subject="${escapeAttribute(item.subject)}">${escapeHtml(item.label)}</option>`).join("")}
          </select>
        </label>
        <label class="field">Welche Seite hast du geschafft?
          <input class="text-input" id="childReportPages" placeholder="z. B. 24 oder 24-27" inputmode="text">
        </label>
        <label class="field">Status
          <select class="select-input" id="childReportStatus">
            <option value="fertig">fertig</option>
            <option value="teilweise">teilweise</option>
          </select>
        </label>
        <label class="field">Notiz optional
          <input class="text-input" id="childReportNote" placeholder="z. B. Ich bin noch nicht ganz fertig.">
        </label>
        <button class="primary" type="submit">Speichern</button>
        <p class="message error" id="childReportMessage">${settings.allowSelfReports ? "" : "Diese Funktion ist gerade nicht freigegeben."}</p>
      </form>
    </section>
  `;
}

function renderChildSelfReportConfirm() {
  return `
    <section class="confirm-box">
      <div class="confirm-icon">✅</div>
      <h2 class="confirm-title">Danke!</h2>
      <p class="message">Deine Lehrkraft schaut sich den Eintrag an.</p>
      <div class="confirm-actions">
        <button class="primary" type="button" onclick="openChildSelfReport()">Noch etwas eintragen</button>
        <button class="secondary" type="button" onclick="setChildScreen('childSubject')">Zur Lernreise</button>
      </div>
    </section>
  `;
}

async function updateChildWeeklyStatus(planId, day, field, status) {
  const animal = selectedAnimal();
  const plan = (state.weeklyPlans || []).find((entry) => entry.id === planId && entry.active !== false);
  if (!animal || !plan || !WEEKLY_PLAN_STATUSES.includes(status) || !weeklyPlanAppliesToAnimal(plan, animal.id)) return;
  const item = weeklyPlanItemsForDay(plan, day, animal.id).find((entry) => entry.field === field);
  if (!item) {
    globalMessage = "Diese Aufgabe wurde im Wochenplan verändert. Bitte den Wochenplan erneut öffnen.";
    render();
    return;
  }
  const timestamp = nowIso();
  const pages = item.catalogItem ? weeklyCatalogPages(item.catalogItem).map(String) : [];
  const completedPages = status === "fertig" ? pages : status === "teilweise" && pages.length === 1 ? pages : [];
  const existing = weeklyPlanStatusRecord(planId, animal.id, day, field);
  const statusId = existing?.id || weeklyPlanStatusStableId(planId, animal.id, day, field);

  // Status und optionaler Lernstand-Eintrag sind zwei verschiedene Vorgänge.
  // Sonst konnten gerade Pflicht-/Heftaufgaben ohne Rückmeldung bleiben,
  // wenn die zusätzliche Lernstandsübernahme scheiterte.
  let nextState = state;
  if (existing?.progressLinked && status !== "fertig") {
    nextState = removeWeeklyProgressLink(nextState, existing.id);
  }
  const nextStatus = {
    ...(existing || {}),
    id: statusId,
    classId: plan.classId,
    planId,
    animalId: animal.id,
    day,
    field,
    workbookCatalogId: item.workbookCatalogId || item.catalogItem?.id || "",
    freeText: item.freeText || "",
    status,
    markedByChild: true,
    reviewStatus: "wartet",
    completedPages,
    openPages: pages.filter((page) => !completedPages.includes(page)),
    completedAt: status === "fertig" ? timestamp : "",
    progressLinked: status === "fertig" && existing?.progressLinked === true,
    progressEntryId: status === "fertig" ? existing?.progressEntryId || "" : "",
    createdAt: existing?.createdAt || timestamp,
    updatedAt: timestamp
  };
  nextState = {
    ...nextState,
    weeklyPlanStatuses: existing
      ? (nextState.weeklyPlanStatuses || []).map((entry) => entry.id === existing.id ? nextStatus : entry)
      : [...(nextState.weeklyPlanStatuses || []), nextStatus]
  };

  // Das Häkchen muss unabhängig von der optionalen Lernstandsübernahme
  // gespeichert werden. Insbesondere auf älteren iPads keine große
  // Fortschrittsliste vor dem eigentlichen Aufgabenstatus schreiben.
  await persist(nextState);
  render();
  if (status === "fertig" && weeklyPlanProgressMode(plan) === "auto" && item.catalogItem) {
    try {
      const linked = linkWeeklyStatusToProgress(state, statusId, { confirmed: true });
      if (linked !== state) await persist(linked);
      render();
    } catch (error) {
      console.warn("Aufgabe ist abgehakt; Übernahme in den Lernstand fehlgeschlagen.", error);
      globalMessage = "Die Aufgabe ist abgehakt. Die automatische Übernahme in den Lernstand konnte nicht abgeschlossen werden.";
      render();
    }
  }
}

async function updateChildWorkbookAssignmentStatus(assignmentId, status) {
  const animal = selectedAnimal();
  const assignment = (state.workbookAssignments || []).find((item) => item.id === assignmentId);
  if (!animal || !assignment) return;
  const catalog = workbookCatalogForActiveClass().find((item) => item.id === assignment.workbookCatalogId);
  const timestamp = nowIso();
  const existing = (state.workbookAssignmentStatuses || []).find((item) => item.assignmentId === assignmentId && item.animalId === animal.id);
  const nextStatus = {
    ...(existing || {}),
    id: existing?.id || makeId(),
    classId: state.activeClassId,
    assignmentId,
    animalId: animal.id,
    workbookCatalogId: assignment.workbookCatalogId,
    status: normalizeSimpleWorkStatus(status),
    markedByChild: true,
    reviewStatus: assignment.autoConfirm === true ? "bestätigt" : "wartet",
    progressLinked: existing?.progressLinked === true,
    progressEntryId: existing?.progressEntryId || "",
    createdAt: existing?.createdAt || timestamp,
    updatedAt: timestamp
  };
  let nextState = {
    ...state,
    workbookAssignmentStatuses: existing
      ? (state.workbookAssignmentStatuses || []).map((item) => item.id === existing.id ? nextStatus : item)
      : [...(state.workbookAssignmentStatuses || []), nextStatus]
  };
  if (catalog && nextStatus.status === "fertig" && assignment.autoConfirm === true) {
    nextState = upsertWorkbookProgressEntry(nextState, {
      classId: state.activeClassId,
      animal,
      catalog,
      status: nextStatus.status,
      source: "Zuweisung"
    });
    const linked = findWorkbookProgressDuplicate(nextState.entries || [], state.activeClassId, animal.id, catalog);
    nextState = {
      ...nextState,
      workbookAssignmentStatuses: (nextState.workbookAssignmentStatuses || []).map((item) => item.id === nextStatus.id ? {
        ...item,
        progressLinked: true,
        progressEntryId: linked?.id || "",
        confirmedAt: timestamp
      } : item)
    };
  }
  await persist(nextState);
  render();
}

async function confirmWorkbookAssignmentStatus(statusId, forcedStatus = "") {
  const statusRecord = (state.workbookAssignmentStatuses || []).find((item) => item.id === statusId);
  if (!statusRecord || statusRecord.reviewStatus !== "wartet") return;
  const catalog = workbookCatalogForClass(statusRecord.classId).find((item) => item.id === statusRecord.workbookCatalogId);
  const animal = state.animals.find((item) => item.id === statusRecord.animalId);
  if (!catalog || !animal) return;
  const timestamp = nowIso();
  const status = normalizeSimpleWorkStatus(forcedStatus || statusRecord.status);
  let nextState = upsertWorkbookProgressEntry(state, {
    classId: statusRecord.classId,
    animal,
    catalog,
    status,
    source: "Zuweisung",
    completedPages: status === "fertig" ? weeklyCatalogPages(catalog).map(String) : []
  });
  const linked = findWorkbookProgressDuplicate(nextState.entries || [], statusRecord.classId, animal.id, catalog);
  nextState = {
    ...nextState,
    workbookAssignmentStatuses: (nextState.workbookAssignmentStatuses || []).map((item) => item.id === statusId ? {
      ...item,
      status,
      reviewStatus: "bestätigt",
      progressLinked: true,
      progressEntryId: linked?.id || "",
      confirmedAt: timestamp,
      updatedAt: timestamp
    } : item)
  };
  globalMessage = "Zuweisungs-Markierung wurde bestätigt.";
  await persistAndRender(nextState);
}

async function rejectWorkbookAssignmentStatus(statusId) {
  const timestamp = nowIso();
  const statuses = (state.workbookAssignmentStatuses || []).map((item) => item.id === statusId ? {
    ...item,
    reviewStatus: "abgelehnt",
    updatedAt: timestamp
  } : item);
  globalMessage = "Zuweisungs-Markierung wurde abgelehnt.";
  await persistAndRender({ ...state, workbookAssignmentStatuses: statuses });
}

function updateChildReportMaterialOptions() {
  const subject = document.querySelector("#childReportSubject")?.value || "Deutsch";
  const select = document.querySelector("#childReportMaterial");
  if (!select) return;
  Array.from(select.options).forEach((option) => {
    option.hidden = option.dataset.subject !== subject;
  });
  const firstVisible = Array.from(select.options).find((option) => !option.hidden);
  if (firstVisible && select.selectedOptions[0]?.hidden) select.value = firstVisible.value;
}

async function saveChildSelfReport(event) {
  event.preventDefault();
  const settings = childViewSettings();
  const animal = selectedAnimal();
  if (!settings.allowSelfReports || !animal) return;
  const subject = document.querySelector("#childReportSubject")?.value || "Deutsch";
  const materialFamily = document.querySelector("#childReportMaterial")?.value || "";
  const pageText = normalizePageText(document.querySelector("#childReportPages")?.value || "");
  const status = normalizeSimpleWorkStatus(document.querySelector("#childReportStatus")?.value || "fertig");
  const note = document.querySelector("#childReportNote")?.value.trim() || "";
  const message = document.querySelector("#childReportMessage");
  if (!pageText) {
    if (message) message.textContent = "Bitte trage eine Seite oder einen Seitenbereich ein.";
    return;
  }
  if (!childMaterialFamilyAllowed(materialFamily)) {
    if (message) message.textContent = "Dieses Material ist gerade nicht freigegeben.";
    return;
  }
  const suggested = findWorkbookCatalogMatchForChildReport(subject, materialFamily, pageText, animal.id);
  const timestamp = nowIso();
  const report = {
    id: makeId(),
    classId: state.activeClassId,
    animalId: animal.id,
    tierNameSnapshot: animal.tierName,
    tierEmojiSnapshot: animal.tierEmoji,
    subject,
    materialFamily,
    pageText,
    status,
    note,
    suggestedWorkbookCatalogId: suggested?.id || "",
    selectedWorkbookCatalogId: suggested?.id || "",
    reviewStatus: "wartet",
    source: "Kind gemeldet",
    createdAt: timestamp,
    updatedAt: timestamp
  };
  await persist({ ...state, childWorkbookReports: [...(state.childWorkbookReports || []), report] });
  screen = "childSelfReportConfirm";
  render();
}

function renderMaterialSelection() {
  const materials = materialsForActiveClass().filter((material) => material.aktiv && material.fach === childDraft.fach);
  return `
    <section class="step-wrap">
      ${renderBackButton("childSubject")}
      <h2 class="child-title">Was hast du bearbeitet?</h2>
      <div class="material-grid">
        ${materials.map((material) => `
          <button class="material-button" type="button" onclick="selectMaterial('${material.id}')">${escapeHtml(childMaterialLabel(material))}</button>
        `).join("")}
      </div>
    </section>
  `;
}

function childMaterialLabel(material) {
  if (material.fach === "Deutsch" && isExtraMaterialName(material.materialName)) return "Meine Notizen";
  return material.materialName;
}

function selectMaterial(materialId) {
  const material = state.materials.find((item) => item.id === materialId && item.classId === state.activeClassId);
  if (!material) return;
  childDraft.materialName = childMaterialLabel(material);
  childDraft.seite = null;
  childDraft.zusatzText = "";
  childDraft.sprachweltTaskId = "";
  screen = "childPage";
  render();
}

function renderPageInput() {
  if (isExtraMaterialName(childDraft.materialName)) return renderExtraTextInput();
  return `
    <section class="step-wrap">
      ${renderBackButton("childMaterial")}
      <h2 class="child-title">Welche Seite?</h2>
      <form class="page-form" onsubmit="savePage(event)">
        <input class="page-input" id="pageInput" type="text" inputmode="numeric" pattern="[0-9]*" aria-label="Seite" placeholder="Seite" autocomplete="off" oninput="this.value=this.value.replace(/[^0-9]/g,'')">
        <button class="primary" type="submit">Weiter</button>
        <p class="message error" id="pageMessage"></p>
      </form>
    </section>
  `;
}

function renderExtraTextInput() {
  return `
    <section class="step-wrap">
      ${renderBackButton("childMaterial")}
      <h2 class="child-title">Meine Notizen</h2>
      <form class="page-form" onsubmit="saveExtraText(event)">
        <textarea class="page-input free-text-input lined-note-input" id="extraTextInput" rows="6" aria-label="Meine Notizen" placeholder="Schreibe Wörter, Sätze, Notizen oder Ideen auf." autocomplete="off"></textarea>
        <button class="primary" type="submit">Weiter</button>
        <p class="message error" id="pageMessage"></p>
      </form>
    </section>
  `;
}

function savePage(event) {
  event.preventDefault();
  const page = Number(document.querySelector("#pageInput").value);
  if (!page || page < 1) {
    document.querySelector("#pageMessage").textContent = "Bitte gib eine Seitenzahl größer als 0 ein.";
    return;
  }
  childDraft.seite = page;
  screen = "childStatus";
  render();
}

function saveExtraText(event) {
  event.preventDefault();
  const text = document.querySelector("#extraTextInput").value.trim();
  if (!text) {
    document.querySelector("#pageMessage").textContent = "Bitte schreibe kurz auf, was du gemacht hast.";
    return;
  }
  childDraft.seite = 0;
  childDraft.zusatzText = text;
  screen = "childStatus";
  render();
}

function renderStatusSelection() {
  return `
    <section class="step-wrap">
      ${renderBackButton("childPage")}
      <h2 class="child-title">Wie ist dein Stand?</h2>
      <div class="status-list">
        ${STATUSES.map((status) => `
          <button class="status-button" type="button" onclick="saveEntry('${status}')">
            <span class="status-icon">${STATUS_META[status].icon}</span>${STATUS_META[status].childLabel}
          </button>
        `).join("")}
      </div>
    </section>
  `;
}

async function saveEntry(status) {
  const animal = state.animals.find((item) => item.id === childDraft.animalId && item.classId === state.activeClassId);
  if (!animal || !childDraft.fach || !childDraft.materialName) return;
  if (!isExtraMaterialName(childDraft.materialName) && !childDraft.seite) return;
  if (isExtraMaterialName(childDraft.materialName) && !childDraft.zusatzText) return;

  const entry = {
    id: makeId(),
    classId: state.activeClassId,
    tierID: animal.id,
    tierNameSnapshot: animal.tierName,
    tierEmojiSnapshot: animal.tierEmoji,
    fach: childDraft.fach,
    materialName: childDraft.materialName,
    seite: childDraft.seite || 0,
    zusatzText: childDraft.zusatzText || "",
    sprachweltTaskId: childDraft.sprachweltTaskId || "",
    status,
    datumUhrzeit: nowIso(),
    erledigt: false
  };

  await persist({ ...state, entries: [...state.entries, entry] });
  screen = "childConfirm";
  render();
  if (!childDraft.fromQr) {
    window.setTimeout(() => {
      if (screen === "childConfirm") startChildFlow();
    }, 2000);
  }
}

function renderConfirmation() {
  if (childDraft.fromQr) {
    return `
      <section class="confirm-box">
        <div class="confirm-icon">✅</div>
        <h2 class="confirm-title">Danke! Dein Stand ist gespeichert.</h2>
        <p class="message">Alles ist auf diesem iPad gesichert.</p>
        ${childMessage ? `<p class="message success">${escapeHtml(childMessage)}</p>` : ""}
        <div class="confirm-actions">
          <button class="primary" type="button" onclick="startQrAgain()">Noch etwas eintragen</button>
          <button class="secondary lernpost-button" type="button" onclick="exportLernpost()">✉️ Lernpost</button>
          <button class="secondary" type="button" onclick="goHome()">Zur Startseite</button>
        </div>
      </section>
    `;
  }
  return `
    <section class="confirm-box">
      <div class="confirm-icon">✅</div>
      <h2 class="confirm-title">Danke! Dein Stand ist gespeichert.</h2>
      <p class="message">Alles ist auf diesem iPad gesichert.</p>
      ${childMessage ? `<p class="message success">${escapeHtml(childMessage)}</p>` : ""}
      <div class="confirm-actions">
        <button class="primary" type="button" onclick="startChildFlow()">Nächstes Kind</button>
        <button class="secondary lernpost-button" type="button" onclick="exportLernpost()">✉️ Lernpost</button>
      </div>
    </section>
  `;
}

function startQrAgain() {
  childDraft = { animalId: childDraft.animalId, fromQr: true };
  screen = "childSubject";
  render();
}

async function exportLernpost() {
  try {
    const packageData = makeLernpostPackage(state, state.activeClassId);
    const filename = `lernpost-${safeFilePart(activeClass()?.name || "klasse")}-${formatFileDate(new Date())}-${formatTimeForFilename(new Date())}.json`;
    const content = JSON.stringify(packageData, null, 2);
    childMessage = await shareOrSaveLernpost(filename, content);
  } catch (error) {
    childMessage = error?.name === "AbortError"
      ? "Lernpost wurde nicht verschickt."
      : "Die Lernpost konnte gerade nicht erstellt werden.";
  }
  render();
}

async function shareOrSaveLernpost(filename, content) {
  const mimeType = "application/json";
  if (typeof File !== "undefined" && navigator.share) {
    const file = new File([content], filename, { type: mimeType });
    if (!navigator.canShare || navigator.canShare({ files: [file] })) {
      await navigator.share({
        title: "Lernpost",
        text: "Lernpost an die Lehrkraft",
        files: [file]
      });
      return "Lernpost ist bereit.";
    }
  }
  await saveFileWithPickerOrDownload(filename, mimeType, content);
  return "Lernpost wurde erstellt.";
}

function formatTimeForFilename(value) {
  const date = new Date(value);
  return `${String(date.getHours()).padStart(2, "0")}${String(date.getMinutes()).padStart(2, "0")}`;
}

function renderLogin() {
  const loginMessageClass = loginError.includes("zurückgesetzt") ? "success" : "error";
  return `
    <section class="center-stage teacher-login-stage">
      <form class="login-box big-card teacher-login-card" onsubmit="checkPin(event)">
        <div class="teacher-login-mark">
          <img src="./icons/icon-192.png" alt="Lernstand-Kompass">
        </div>
        <div class="teacher-login-copy">
          <span class="teacher-login-kicker">Für Lehrkräfte</span>
          <h2>Wochenpläne und Lernstände</h2>
          <p>Dein Überblick über die Lernwoche</p>
        </div>
        <div class="teacher-login-form-fields">
          <label class="teacher-login-field-label" for="pinInput">Deine PIN</label>
          <div class="teacher-login-pin-wrap">
            <span class="teacher-login-lock" aria-hidden="true">🔒</span>
            <input class="pin-input" id="pinInput" type="password" inputmode="numeric" placeholder="PIN eingeben" autocomplete="off" aria-label="PIN für den Lehrerbereich">
          </div>
        </div>
        ${loginError ? `<p class="message ${loginMessageClass}">${escapeHtml(loginError)}</p>` : ""}
        <button class="primary teacher-login-open" type="submit">Lehrerbereich öffnen</button>
        <button class="link-button teacher-login-forgot" type="button" onclick="openForgotPin()">PIN vergessen?</button>
      </form>
    </section>
  `;
}

async function checkPin(event) {
  event.preventDefault();
  const pin = document.querySelector("#pinInput").value.trim();
  if ((await hashSecret(pin, "pin")) === state.pinHash) {
    teacherTab = "teacherHome";
    loginError = "";
    screen = "teacher";
  } else {
    loginError = "Die PIN stimmt nicht.";
  }
  render();
}

function openForgotPin() {
  resetMessage = "";
  screen = "forgotPin";
  render();
}

function openQrScanner(mode = "child") {
  stopQrScanner();
  scannerMode = mode;
  globalMessage = "";
  screen = "qrScanner";
  render();
}

function renderQrScanner() {
  return `
    <section class="step-wrap">
      <div class="step-actions">
        <button class="secondary" type="button" onclick="closeQrScanner()">Zurück</button>
      </div>
      <h2 class="child-title">Tier-Zugang scannen</h2>
      <div class="scanner-panel">
        <div class="qr-video-wrap">
          <video id="qrVideo" class="qr-video" autoplay playsinline muted></video>
          <div class="qr-scan-guide" aria-hidden="true"></div>
        </div>
        <canvas id="qrCanvas" class="qr-canvas"></canvas>
        <p class="message" id="scannerMessage">Kamera wird geöffnet...</p>
        <button class="secondary qr-retry-button" id="qrRetryButton" type="button" onclick="restartQrScanner()" hidden>Kamera neu starten</button>
      </div>
      <div class="qr-photo-fallback">
        <label class="secondary qr-photo-button" for="qrPhotoInput">QR-Code fotografieren</label>
        <input id="qrPhotoInput" class="qr-photo-input" type="file" accept="image/*" capture="environment" onchange="scanQrPhoto(event)">
        <small>Falls das Live-Scannen auf dem iPad nicht reagiert, kann der QR-Code direkt fotografiert werden.</small>
      </div>
      <form class="inline-form qr-manual-form" onsubmit="submitManualQrCode(event)">
        <label class="field">QR-Zugang manuell eingeben
          <input class="text-input" id="manualQrInput" placeholder="QR-Code, Link oder Tier-Zugang" autocomplete="off">
        </label>
        <button class="secondary" type="submit">Tier öffnen</button>
      </form>
      <p class="privacy-text">Die Erkennung läuft lokal im Browser. Es werden keine Fotos gespeichert und keine Daten übertragen. Der Code enthält nur eine anonyme Tier-ID.</p>
    </section>
  `;
}

function waitForQrVideo(video, timeoutMs = 5000) {
  if (video.readyState >= 2 && video.videoWidth && video.videoHeight) return Promise.resolve();
  return new Promise((resolve, reject) => {
    let finished = false;
    const done = (error) => {
      if (finished) return;
      finished = true;
      window.clearTimeout(timer);
      video.removeEventListener("loadedmetadata", onReady);
      video.removeEventListener("canplay", onReady);
      error ? reject(error) : resolve();
    };
    const onReady = () => {
      if (video.videoWidth && video.videoHeight) done();
    };
    const timer = window.setTimeout(() => done(new Error("video-timeout")), timeoutMs);
    video.addEventListener("loadedmetadata", onReady);
    video.addEventListener("canplay", onReady);
  });
}

async function requestQrCamera() {
  const attempts = [
    { video: { facingMode: { exact: "environment" }, width: { ideal: 1920 }, height: { ideal: 1080 } }, audio: false },
    { video: { facingMode: "environment", width: { ideal: 1280 }, height: { ideal: 960 } }, audio: false },
    { video: true, audio: false }
  ];
  let lastError = null;
  for (const constraints of attempts) {
    try {
      return await navigator.mediaDevices.getUserMedia(constraints);
    } catch (error) {
      lastError = error;
      const name = String(error?.name || "");
      if (name === "NotAllowedError" || name === "SecurityError") throw error;
    }
  }
  throw lastError || new Error("no-camera");
}

async function startQrScanner() {
  const message = document.querySelector("#scannerMessage");
  const video = document.querySelector("#qrVideo");
  const retry = document.querySelector("#qrRetryButton");
  if (!message || !video) return;
  try {
    if (!navigator.mediaDevices?.getUserMedia) throw new Error("no-camera");
    stopQrScanner();
    if (retry) retry.hidden = true;
    message.textContent = "Kamera wird geöffnet...";
    scannerStream = await requestQrCamera();
    if (screen !== "qrScanner") {
      scannerStream.getTracks().forEach((track) => track.stop());
      scannerStream = null;
      return;
    }

    video.setAttribute("playsinline", "");
    video.setAttribute("webkit-playsinline", "");
    video.muted = true;
    video.srcObject = scannerStream;
    await waitForQrVideo(video);
    await video.play();

    barcodeDetector = null;
    if ("BarcodeDetector" in window) {
      try {
        const supported = typeof BarcodeDetector.getSupportedFormats === "function"
          ? await BarcodeDetector.getSupportedFormats()
          : ["qr_code"];
        if (supported.includes("qr_code")) barcodeDetector = new BarcodeDetector({ formats: ["qr_code"] });
      } catch {
        barcodeDetector = null;
      }
    }

    if (!barcodeDetector && typeof window.jsQR !== "function") {
      try { await lkLoadScriptOnce("jsqr.js?v=20261101-perf1", () => typeof window.jsQR === "function"); } catch {}
    }
    const localFallbackAvailable = typeof window.jsQR === "function";
    if (!barcodeDetector && !localFallbackAvailable) {
      message.textContent = "Die QR-Erkennung konnte nicht geladen werden. Bitte lade die App neu.";
      if (retry) retry.hidden = false;
      return;
    }
    message.textContent = "Halte den QR-Code vollständig in das helle Quadrat. Auf dem iPad darf er ruhig etwas näher an die Kamera.";
    scanQrFrame();
  } catch (error) {
    const name = String(error?.name || "");
    if (retry) retry.hidden = false;
    message.textContent = name === "NotAllowedError" || name === "SecurityError"
      ? "Die Kamera ist nicht freigegeben. Erlaube der Lernstand-Kompass-App bzw. dieser Webseite den Kamerazugriff und tippe dann auf „Kamera neu starten“."
      : "Die Kamera konnte nicht zuverlässig gestartet werden. Tippe auf „Kamera neu starten“ oder fotografiere den QR-Code direkt.";
  }
}

async function restartQrScanner() {
  stopQrScanner();
  await startQrScanner();
}

function decodeQrCanvas(canvas, sx, sy, sw, sh, targetWidth = 1000) {
  if (typeof window.jsQR !== "function" || !sw || !sh) return "";
  const scale = Math.min(1, targetWidth / sw);
  const width = Math.max(1, Math.round(sw * scale));
  const height = Math.max(1, Math.round(sh * scale));
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d", { willReadFrequently: true });
  if (!context) return "";
  context.drawImage(document.querySelector("#qrVideo"), sx, sy, sw, sh, 0, 0, width, height);
  const image = context.getImageData(0, 0, width, height);
  const result = window.jsQR(image.data, width, height, { inversionAttempts: "attemptBoth" });
  return result?.data || "";
}

function scanQrWithJsQr(video, canvas) {
  if (typeof window.jsQR !== "function" || video.readyState < 2 || !video.videoWidth || !video.videoHeight) return "";

  const vw = video.videoWidth;
  const vh = video.videoHeight;
  let token = decodeQrCanvas(canvas, 0, 0, vw, vh, 1100);
  if (token) return token;

  const cropScale = 0.78;
  const cw = Math.round(vw * cropScale);
  const ch = Math.round(vh * cropScale);
  const cx = Math.round((vw - cw) / 2);
  const cy = Math.round((vh - ch) / 2);
  token = decodeQrCanvas(canvas, cx, cy, cw, ch, 1100);
  return token || "";
}

async function scanQrPhoto(event) {
  const file = event?.target?.files?.[0];
  const message = document.querySelector("#scannerMessage");
  if (!file) return;
  if (typeof window.jsQR !== "function") {
    try { await lkLoadScriptOnce("jsqr.js?v=20261101-perf1", () => typeof window.jsQR === "function"); } catch {}
  }
  if (typeof window.jsQR !== "function") {
    if (message) message.textContent = "Die QR-Erkennung konnte nicht geladen werden.";
    return;
  }
  try {
    if (message) message.textContent = "Foto wird geprüft …";
    const bitmap = typeof createImageBitmap === "function" ? await createImageBitmap(file) : null;
    const img = bitmap || await new Promise((resolve, reject) => {
      const element = new Image();
      element.onload = () => resolve(element);
      element.onerror = reject;
      element.src = URL.createObjectURL(file);
    });
    const canvas = document.querySelector("#qrCanvas");
    if (!canvas) return;
    const width0 = img.width || img.naturalWidth;
    const height0 = img.height || img.naturalHeight;
    const scale = Math.min(1, 1400 / width0);
    const width = Math.max(1, Math.round(width0 * scale));
    const height = Math.max(1, Math.round(height0 * scale));
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext("2d", { willReadFrequently: true });
    context.drawImage(img, 0, 0, width, height);
    const image = context.getImageData(0, 0, width, height);
    const result = window.jsQR(image.data, width, height, { inversionAttempts: "attemptBoth" });
    if (bitmap?.close) bitmap.close();
    if (event?.target) event.target.value = "";
    if (result?.data) {
      if (message) message.textContent = "QR-Code erkannt …";
      await handleScannedQrToken(result.data.trim());
    } else if (message) {
      message.textContent = "Auf dem Foto wurde kein QR-Code erkannt. Bitte fotografiere die Karte gerade, vollständig und ohne starke Spiegelung.";
    }
  } catch (error) {
    console.warn("QR-Foto konnte nicht ausgewertet werden.", error);
    if (message) message.textContent = "Das Foto konnte nicht ausgewertet werden. Bitte versuche es noch einmal.";
  }
}

async function scanQrFrame() {
  if (screen !== "qrScanner") return;
  const video = document.querySelector("#qrVideo");
  const canvas = document.querySelector("#qrCanvas");
  const message = document.querySelector("#scannerMessage");
  if (!video || !canvas || !message) return;

  try {
    let token = "";
    if (barcodeDetector && video.readyState >= 2) {
      try {
        const codes = await barcodeDetector.detect(video);
        token = codes.find((code) => code?.rawValue)?.rawValue || "";
      } catch {
        barcodeDetector = null;
      }
    }
    if (!token) token = scanQrWithJsQr(video, canvas);

    if (token) {
      message.textContent = "QR-Code erkannt …";
      await handleScannedQrToken(token.trim());
      return;
    }
  } catch (error) {
    console.warn("QR-Code konnte in diesem Kamerabild nicht ausgewertet werden.", error);
  }
  scannerTimer = window.setTimeout(scanQrFrame, 140);
}

async function handleScannedQrToken(token) {
  const animal = findAnimalForQrValue(token);
  stopQrScanner();
  if (scannerMode === "test") {
    globalMessage = animal
      ? `Tier-Code erkannt: ${animal.tierEmoji} ${animal.tierName}`
      : "Der Code wurde erkannt, gehört aber zu keinem Tier der gespeicherten Klassen.";
    screen = "teacher";
    teacherTab = "qrCards";
    render();
    return;
  }
  if (!animal) {
    qrErrorMessage = "Dieser Zugang wurde nicht gefunden. Bitte frage deine Lehrkraft.";
    screen = "qrInvalid";
    render();
    return;
  }
  childDraft = { animalId: animal.id, fromQr: true };
  if (state.activeClassId !== animal.classId) {
    await persist({ ...state, activeClassId: animal.classId });
  }
  screen = "childSubject";
  render();
}

async function submitManualQrCode(event) {
  event.preventDefault();
  const value = document.querySelector("#manualQrInput")?.value || "";
  await handleScannedQrToken(value);
}

function closeQrScanner() {
  stopQrScanner();
  if (scannerMode === "test") {
    screen = "teacher";
    teacherTab = "qrCards";
  } else {
    screen = "childStart";
  }
  render();
}

function stopQrScanner() {
  if (scannerTimer) {
    window.clearTimeout(scannerTimer);
    scannerTimer = null;
  }
  if (scannerStream) {
    scannerStream.getTracks().forEach((track) => track.stop());
    scannerStream = null;
  }
  barcodeDetector = null;
}

function renderForgotPin() {
  return `
    <section class="center-stage">
      <form class="setup-card setup-form" onsubmit="resetPinWithRecovery(event)">
        <h2 class="child-title compact-title">PIN zurücksetzen</h2>
        <p class="privacy-text">Gib deinen Wiederherstellungsschlüssel ein, um eine neue PIN festzulegen.</p>
        <label class="field">Wiederherstellungsschlüssel
          <input class="text-input" id="recoveryInput" autocomplete="off">
        </label>
        <label class="field">Neue PIN
          <input class="text-input" id="resetPin" type="password" autocomplete="new-password">
        </label>
        <label class="field">Neue PIN wiederholen
          <input class="text-input" id="resetPinRepeat" type="password" autocomplete="new-password">
        </label>
        ${resetMessage ? `<p class="message ${resetMessage.includes("nicht") || resetMessage.includes("prüfen") ? "error" : "success"}">${escapeHtml(resetMessage)}</p>` : ""}
        <button class="primary" type="submit">PIN zurücksetzen</button>
        <button class="secondary" type="button" onclick="openLogin()">Zur PIN-Anmeldung</button>
        <div class="danger-zone">
          <p class="message">Nutze diese Funktion nur, wenn du kein Backup und keinen Wiederherstellungsschlüssel mehr hast.</p>
          <button class="danger" type="button" onclick="resetWholeAppFromLogin()">App zurücksetzen</button>
        </div>
      </form>
    </section>
  `;
}

async function resetPinWithRecovery(event) {
  event.preventDefault();
  const recovery = document.querySelector("#recoveryInput").value;
  const newPin = document.querySelector("#resetPin").value.trim();
  const repeat = document.querySelector("#resetPinRepeat").value.trim();
  if ((await hashSecret(recovery, "recovery")) !== state.recoveryKeyHash) {
    resetMessage = "Der Wiederherstellungsschlüssel wurde nicht erkannt.";
    render();
    return;
  }
  if (newPin.length < 4 || newPin !== repeat) {
    resetMessage = "Bitte neue PIN prüfen.";
    render();
    return;
  }
  await persist({ ...state, pinHash: await hashSecret(newPin, "pin") });
  screen = "login";
  loginError = "PIN wurde zurückgesetzt.";
  render();
}

async function resetWholeAppFromLogin() {
  if (!confirm("Dadurch werden alle lokal gespeicherten Klassen, Tiere, Materialien und Lernstände gelöscht. Fortfahren?")) return;
  if (!confirm("Bitte bestätige: App wirklich zurücksetzen.")) return;
  await storage.clear();
  state = emptyState();
  pendingRecoveryKey = "";
  screen = "setup";
  render();
}

function renderTeacher() {
  const activeGroup = teacherGroupForTab(teacherTab);

  return `
    <section class="teacher-layout">
      <nav class="tabs modern-teacher-nav" aria-label="${TEACHER_AREA_NAME}">
        ${TEACHER_GROUPS.map((group, index) => {
          const heading = group.id === "teacherHomeGroup" ? "Übersicht"
            : group.id === "weeklyPlansGroup" ? "Planen & Lernen"
            : group.id === "children" ? "Klasse & Material"
            : group.id === "settingsGroup" ? "Verwaltung" : "";
          return `${heading ? `<div class="teacher-nav-heading">${heading}</div>` : ""}<button class="tab-button ${activeGroup.id === group.id ? "active" : ""}" type="button" onclick="setTeacherGroup('${group.id}')">${escapeHtml(group.label)}</button>`;
        }).join("")}
      </nav>
      <div class="teacher-workspace">
        ${globalMessage ? `<div class="toast">${escapeHtml(globalMessage)}</div>` : ""}
        ${renderTeacherTab()}
      </div>
    </section>
  `;
}

function teacherGroupForTab(tab) {
  return TEACHER_GROUPS.find((group) => group.sections.some(([id]) => id === tab)) || TEACHER_GROUPS[0];
}

function setTeacherGroup(groupId) {
  const group = TEACHER_GROUPS.find((item) => item.id === groupId) || TEACHER_GROUPS[0];
  setTeacherTab(group.sections[0][0]);
}

function setTeacherTab(tab) {
  stopQrScanner();
  teacherTab = tab;
  globalMessage = "";
  factoryResetMessage = "";
  render();
}

function renderTeacherTab() {
  const group = teacherGroupForTab(teacherTab);
  const activeSection = group.sections.some(([id]) => id === teacherTab) ? teacherTab : group.sections[0][0];
  const visibleSections = group.sections.filter(([, label]) => !String(label || "").startsWith("__"));
  if (group.id === "teacherHomeGroup") return renderTeacherHome();
  if (visibleSections.length === 1) return renderTeacherSection(activeSection);
  return `
    <section class="panel teacher-group-panel">
      <h2>${escapeHtml(group.label)}</h2>
      <div class="section-tabs">
        ${visibleSections.map(([id, label]) => `
          <button class="small-button ${activeSection === id ? "active" : ""}" type="button" onclick="setTeacherTab('${id}')">${escapeHtml(label)}</button>
        `).join("")}
      </div>
    </section>
    ${renderTeacherSection(activeSection)}
  `;
}

function renderTeacherSection(tab) {
  if (tab === "teacherHome") return renderTeacherHome();
  if (tab === "overview") return renderOverview();
  if (tab === "progress") return renderProgress();
  if (tab === "assessments") return renderAssessments();
  if (tab === "training") return renderTrainingOverview();
  if (tab === "learningGames") return renderLearningGamesTeacher();
  if (tab === "weeklyPlans") return renderWeeklyPlans();
  if (tab === "workbookDirect") return renderWorkbookDirectPlanning();
  if (tab === "childrenRegistry") return renderChildrenRegistry();
  if (tab === "pendingReports") return renderPendingReportsDashboard();
  if (tab === "activeMaterials") return renderActiveWorkbookMaterialsPanel();
  if (tab === "workbookAssignments") return renderWorkbookAssignmentsDashboard();
  if (tab === "workDone") return renderWorkDoneControl();
  if (tab === "workbookCatalog") return `${renderWorkbookCatalogManager()}${renderGoalSettings()}`;
  if (tab === "childSettings") return `${renderChildViewSettingsPanel()}${renderProgressSettings()}`;
  if (tab === "today") return renderToday();
  if (tab === "help") return renderHelp();
  if (tab === "history") return renderHistory();
  if (tab === "classes") return renderClasses();
  if (tab === "resources") return renderResources();
  if (tab === "materialPrint") return renderMaterialPrint();
  if (tab === "animalMapping") return renderAnimalMapping();
  if (tab === "qrCards") return renderQrCards();
  if (tab === "security") return renderSecurity();
  if (tab === "storageStatus") return renderStorageStatus();
  if (tab === "excelExport") return renderExcelExport();
  if (tab === "printPdf") return renderPrintPdf();
  if (tab === "backup") return renderBackup();
  if (tab === "cloudSync") return typeof renderCloudSyncPanel === "function" ? renderCloudSyncPanel() : `<section class="panel"><h2>Microsoft & Sync</h2><p class="message">Sync-Modul konnte nicht geladen werden.</p></section>`;
  if (tab === "privacy") return renderPrivacy();
  return "";
}

function renderTeacherHome() {
  const activeAnimals = animalsForActiveClass().filter((animal) => animal.aktiv).length;
  const currentPlans = weeklyPlansForActiveClass().filter((plan) => weeklyPlanIsCurrent(plan)).length;
  const pendingReports = (state.childWorkbookReports || []).filter((report) => report.classId === state.activeClassId && report.status === "offen").length;
  const openWeeklyStatuses = (state.weeklyPlanStatuses || []).filter((item) => item.classId === state.activeClassId && item.status !== "fertig").length;
  const cards = [
    { title: "Startseite", text: "Alle Bereiche im Überblick", icon: "🏠", action: "setTeacherGroup('teacherHomeGroup')" },
    { title: "Wochenplan", text: currentPlans ? `${currentPlans} aktueller Plan · ${openWeeklyStatuses} offene Markierungen` : "Klassenplan und individuelle Pläne erstellen", icon: "🗓️", action: "setTeacherGroup('weeklyPlansGroup')" },
    { title: "Lernstand", text: pendingReports ? `${pendingReports} Kindmeldungen warten` : "Heftseiten eintragen und den aktuellen Stand der Kinder ansehen", icon: "📈", action: "setTeacherGroup('learning')" },
    { title: "Lernspiele", text: "Nomen-Probe üben, testen und Ergebnisse auswerten", icon: "🎮", action: "setTeacherGroup('learningGamesGroup')" },
    { title: "Lernzielkontrollen", text: "ABC-Lernstandsheft, MiniMax Teste dich und weitere Lernzielkontrollen", icon: "✅", action: "setTeacherGroup('assessmentGroup')" },
    { title: "Klassenverwaltung", text: `${activeAnimals} aktive Tiere · Gruppen, Namen und QR-Zugänge`, icon: "🐾", action: "setTeacherGroup('children')" },
    { title: "Druck und Material", text: "Wochenpläne, QR-Karten, Material und Exporte", icon: "🖨️", action: "setTeacherGroup('materialsGroup')" },
    { title: "Backup und Einstellungen", text: "Sichern, zusammenführen und Kinderansicht steuern", icon: "⚙️", action: "setTeacherGroup('settingsGroup')" }
  ];
  return `
    <section class="panel teacher-home-panel modern-teacher-home">
      <div class="teacher-home-welcome"><span>Übersicht</span><h2>Was möchtest du heute erledigen?</h2><p>Alle wichtigen Bereiche auf einen Blick.</p></div>
      <div class="teacher-home-grid">
        ${cards.map((card) => `
          <button class="teacher-home-card" type="button" onclick="${card.action}">
            <span>${escapeHtml(card.icon)}</span>
            <strong>${escapeHtml(card.title)}</strong>
            <small>${escapeHtml(card.text)}</small>
          </button>
        `).join("")}
      </div>
    </section>
  `;
}

function compactWeeklyTaskLabel(row) {
  const catalog = row?.item?.catalogItem;
  if (!catalog) return escapeHtml(row?.item?.text || "Aufgabe");
  return escapeHtml(weeklyPageNumberLabel(catalog, row.item.taskNumber || "") || row.pagesLabel || "Aufgabe");
}

function compactWeeklyTaskStatus(row) {
  const status = normalizeSimpleWorkStatus(row?.status || "offen");
  if (status === "fertig") return { symbol: "✓", label: "fertig", css: "done" };
  if (status === "teilweise") return { symbol: "◐", label: "teilweise", css: "partial" };
  return { symbol: "○", label: "nicht fertig", css: "open" };
}

function weeklyRowPages(row) {
  const catalog = row?.item?.catalogItem;
  if (catalog) {
    const pages = weeklyCatalogPages(catalog).map(Number).filter((page) => Number.isFinite(page) && page > 0);
    if (pages.length) return [...new Set(pages)].sort((a, b) => a - b);
  }
  const label = String(row?.pagesLabel || row?.item?.text || "");
  return [...new Set((label.match(/\d+/g) || []).map(Number).filter((page) => Number.isFinite(page) && page > 0))].sort((a, b) => a - b);
}

function weeklyRowPageStatus(row, page) {
  const record = row?.statusRecord || weeklyPlanStatusRecord(row?.plan?.id, row?.animal?.id, row?.day, row?.item?.field);
  const explicit = record?.pageStatuses && record.pageStatuses[String(page)];
  if (explicit) return normalizeSimpleWorkStatus(explicit);
  const completed = new Set((record?.completedPages || []).map(String));
  if (completed.has(String(page))) return "fertig";
  const overall = normalizeSimpleWorkStatus(record?.status || row?.status || "offen");
  const pages = weeklyRowPages(row);
  if (overall === "fertig") {
    // Legacy-Schutz: Enthält ein älterer Datensatz bereits eine konkrete Liste
    // erledigter Seiten, darf "fertig" nicht pauschal auf weitere Seiten
    // desselben Katalogeintrags übertragen werden.
    if (record?.completedPages?.length && pages.length > 1) return "offen";
    return "fertig";
  }
  if (overall === "teilweise" && pages.length === 1) return "teilweise";
  return "offen";
}

function weeklyRowMaterialLabel(row) {
  const catalog = row?.item?.catalogItem;
  const workbook = String(catalog?.workbook || row?.workbookLabel || "Material").trim();
  return workbook || "Material";
}

function compactWeeklyTaskList(rows) {
  if (!rows.length) return `<span class="weekly-compact-empty">–</span>`;

  const pageRows = [];
  rows.forEach((row) => {
    const pages = weeklyRowPages(row);
    if (pages.length) {
      pages.forEach((page) => pageRows.push({ row, page, status: weeklyRowPageStatus(row, page), material: weeklyRowMaterialLabel(row) }));
    } else {
      pageRows.push({ row, page: null, status: normalizeSimpleWorkStatus(row?.status || "offen"), material: weeklyRowMaterialLabel(row) });
    }
  });

  const pendingRows = pageRows.filter((entry) => entry.status !== "fertig");
  if (!pendingRows.length) return `<span class="weekly-compact-empty weekly-all-done">✓ alles bearbeitet</span>`;

  const groups = new Map();
  pendingRows.forEach((entry) => {
    const key = entry.material || "Material";
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(entry);
  });

  return `<div class="weekly-compact-material-groups">${[...groups.entries()].map(([material, entries]) => `
    <div class="weekly-compact-material-group">
      <span class="weekly-compact-material-label">${escapeHtml(material)}</span>
      <div class="weekly-compact-task-list">${entries.map(({ row, page, status: current }) => {
        const label = page ? `S. ${page}` : compactWeeklyTaskLabel(row);
        const controls = [
          ["offen", "○", "offen"],
          ["teilweise", "◐", "begonnen"],
          ["fertig", "✓", "fertig"]
        ].map(([value, symbol, labelText]) => `
          <button
            class="weekly-compact-status-button ${current === value ? "active " + value : ""}"
            type="button"
            title="${escapeAttribute(labelText)}"
            aria-label="${escapeAttribute(`${String(label).replace(/<[^>]*>/g, "")} – ${labelText}`)}"
            onclick="${page
              ? `setWeeklyPlanPageStatus('${escapeAttribute(row.plan.id)}','${escapeAttribute(row.animal.id)}','${escapeAttribute(row.day)}','${escapeAttribute(row.item.field)}','${page}','${value}')`
              : `setWeeklyPlanSimpleStatus('${escapeAttribute(row.plan.id)}','${escapeAttribute(row.animal.id)}','${escapeAttribute(row.day)}','${escapeAttribute(row.item.field)}','${value}')`}"
          >${symbol}</button>
        `).join("");
        return `<span class="weekly-compact-task weekly-compact-task-editable">
          <span class="weekly-compact-task-label">${page ? escapeHtml(label) : label}</span>
          <span class="weekly-compact-status-controls" role="group" aria-label="Status ändern">${controls}</span>
        </span>`;
      }).join("")}</div>
    </div>
  `).join("")}</div>`;
}

function weeklyAnimalOverviewState(rows) {
  const required = rows.filter((row) => !row.item?.isExtraTask);
  const pageStates = [];
  required.forEach((row) => {
    const pages = weeklyRowPages(row);
    if (pages.length) pages.forEach((page) => pageStates.push(weeklyRowPageStatus(row, page)));
    else pageStates.push(normalizeSimpleWorkStatus(row.status || "offen"));
  });
  const done = pageStates.filter((status) => status === "fertig").length;
  const started = pageStates.filter((status) => status !== "offen").length;
  if (!pageStates.length) return { key: "none", label: "kein Wochenplan", done: 0, total: 0 };
  if (done === pageStates.length) return { key: "done", label: "fertig", done, total: pageStates.length };
  if (!started) return { key: "not-started", label: "nicht begonnen", done, total: pageStates.length };
  return { key: "incomplete", label: "nicht fertig", done, total: pageStates.length };
}

function setClassOverviewFilter(value) {
  classOverviewFilter = ["all", "incomplete", "not-started"].includes(value) ? value : "all";
  render();
}

function workedPageNumbersFromEntry(entry) {
  const values = [];
  const add = (value) => {
    String(value ?? "")
      .split(/[,;\s]+/)
      .map((item) => item.replace(/^S\.?/i, "").trim())
      .filter((item) => /^\d+$/.test(item))
      .forEach((item) => values.push(Number(item)));
  };
  (entry?.completedPages || []).forEach(add);
  add(entry?.catalogPages);
  add(entry?.pages);
  add(entry?.pageText);
  const from = Number(entry?.seiteVon || entry?.seite || 0);
  const to = Number(entry?.seiteBis || entry?.seite || from || 0);
  if (from > 0 && to >= from && to - from <= 30) {
    for (let page = from; page <= to; page += 1) values.push(page);
  }
  return [...new Set(values.filter((page) => Number.isFinite(page) && page > 0))];
}

function workedEntryMaterialLabel(entry) {
  const direct = String(entry?.materialName || entry?.workbook || "").trim();
  if (direct) return direct;
  const catalogId = entry?.workbookCatalogId || entry?.catalogItemId || "";
  const catalog = (state.workbookCatalog || []).find((item) => item.id === catalogId);
  return String(catalog?.workbook || "Material").trim() || "Material";
}

function materialPageKey(material, page) {
  return `${String(material || "Material").trim().toLowerCase()}|${Number(page)}`;
}

function buildWorkedPagesDataIndex() {
  if (workedPagesDataIndex) return workedPagesDataIndex;
  const entriesByAnimalSubject = new Map();
  const statusesByAnimal = new Map();
  const plansById = new Map((state.weeklyPlans || []).map((plan) => [plan.id, plan]));
  (state.entries || []).forEach((entry) => {
    if (entry.classId !== state.activeClassId) return;
    const animalId = entry.tierID || entry.animalId || entry.tierId;
    const subject = String(entry.fach || entry.subject || "");
    const key = `${animalId}|${subject}`;
    if (!entriesByAnimalSubject.has(key)) entriesByAnimalSubject.set(key, []);
    entriesByAnimalSubject.get(key).push(entry);
  });
  (state.weeklyPlanStatuses || []).forEach((status) => {
    if (status.classId !== state.activeClassId) return;
    const key = String(status.animalId || "");
    if (!statusesByAnimal.has(key)) statusesByAnimal.set(key, []);
    statusesByAnimal.get(key).push(status);
  });
  workedPagesDataIndex = { entriesByAnimalSubject, statusesByAnimal, plansById };
  return workedPagesDataIndex;
}

function workedPagesForAnimal(animalId, subject) {
  const rows = new Map();
  const rank = { offen: 0, teilweise: 1, fertig: 2 };
  const addPage = (material, page, status, updatedAt) => {
    const normalized = normalizeSimpleWorkStatus(status || "teilweise");
    const materialLabel = String(material || "Material").trim() || "Material";
    const key = materialPageKey(materialLabel, page);
    const stamp = Date.parse(updatedAt || "") || 0;
    const previous = rows.get(key);
    if (!previous || stamp > previous.stamp || (stamp === previous.stamp && rank[normalized] > rank[previous.status])) {
      rows.set(key, { page: Number(page), status: normalized, stamp, material: materialLabel, key });
    }
  };

  const workedIndex = buildWorkedPagesDataIndex();
  (workedIndex.entriesByAnimalSubject.get(`${animalId}|${subject}`) || [])
    .forEach((entry) => {
      const overall = normalizeSimpleWorkStatus(entry.workStatus || entry.status || (entry.completedPages?.length ? "fertig" : "teilweise"));
      const material = workedEntryMaterialLabel(entry);
      const completed = new Set((entry.completedPages || []).map(String));
      const explicitStatuses = entry.pageStatuses || {};
      workedPageNumbersFromEntry(entry).forEach((page) => {
        const explicit = explicitStatuses[String(page)];
        const pageStatus = explicit
          ? normalizeSimpleWorkStatus(explicit)
          : completed.has(String(page))
            ? "fertig"
            : (overall === "fertig" && !(entry.completedPages || []).length)
              ? "fertig"
              : "offen";
        if (pageStatus !== "offen" || Object.prototype.hasOwnProperty.call(explicitStatuses, String(page))) addPage(material, page, pageStatus, entry.updatedAt || entry.datumUhrzeit || entry.createdAt);
      });
    });

  (workedIndex.statusesByAnimal.get(String(animalId)) || [])
    .forEach((status) => {
      const plan = workedIndex.plansById.get(status.planId);
      if (!plan) return;
      let task = null;
      try {
        task = weeklyPlanItemsForDay(plan, status.day, animalId).find((item) => item.field === status.field);
      } catch {}
      if (!task) return;
      const taskSubject = String(task.subject || (String(status.field || "").startsWith("Mathe") ? "Mathe" : "Deutsch"));
      if (taskSubject !== subject) return;
      const material = String(task.catalogItem?.workbook || task.workbookLabel || "Material").trim() || "Material";
      const pages = task.catalogItem ? weeklyCatalogPages(task.catalogItem).map(Number) : [];
      const completed = new Set((status.completedPages || []).map(String));
      const overall = normalizeSimpleWorkStatus(status.status || "offen");
      pages.filter((page) => Number.isFinite(page) && page > 0).forEach((page) => {
        const explicit = status.pageStatuses?.[String(page)];
        const pageStatus = explicit
          ? normalizeSimpleWorkStatus(explicit)
          : completed.has(String(page))
            ? "fertig"
            : overall === "fertig" && (!completed.size || pages.length === 1)
              ? "fertig"
              : overall === "teilweise" && pages.length === 1
                ? "teilweise"
                : "offen";
        if (pageStatus !== "offen" || Object.prototype.hasOwnProperty.call(status.pageStatuses || {}, String(page))) addPage(material, page, pageStatus, status.updatedAt || status.completedAt || status.createdAt);
      });
    });

  return [...rows.values()].sort((a, b) => a.material.localeCompare(b.material, "de", { numeric: true }) || a.page - b.page);
}

function currentWeeklyPageKeys(rows, includeFinished = true) {
  const keys = new Set();
  (rows || []).forEach((row) => {
    const material = weeklyRowMaterialLabel(row);
    weeklyRowPages(row).forEach((page) => {
      const status = weeklyRowPageStatus(row, page);
      if (!includeFinished && status === "fertig") return;
      keys.add(materialPageKey(material, page));
    });
  });
  return keys;
}


function cycleWorkedPageStatus(button, animalId, subject, material, page, currentStatus) {
  const nextStatus = normalizeSimpleWorkStatus(currentStatus) === "fertig"
    ? "teilweise"
    : normalizeSimpleWorkStatus(currentStatus) === "teilweise"
      ? "offen"
      : "fertig";
  const pageKey = String(Number(page));
  const stamp = nowIso();
  let changed = false;

  const entries = (state.entries || []).map((entry) => {
    const entryAnimalId = entry.tierID || entry.animalId || entry.tierId;
    if (entry.classId !== state.activeClassId || entryAnimalId !== animalId) return entry;
    if (String(entry.fach || entry.subject || "") !== subject) return entry;
    if (workedEntryMaterialLabel(entry) !== material) return entry;
    if (!workedPageNumbersFromEntry(entry).map(String).includes(pageKey)) return entry;

    const catalogPages = workedPageNumbersFromEntry(entry).map(String);
    const pageStatuses = { ...(entry.pageStatuses || {}) };
    catalogPages.forEach((catalogPage) => {
      if (!pageStatuses[catalogPage]) {
        pageStatuses[catalogPage] = (entry.completedPages || []).map(String).includes(catalogPage) ? "fertig" : "offen";
      }
    });
    pageStatuses[pageKey] = nextStatus;
    const completedPages = catalogPages.filter((catalogPage) => normalizeSimpleWorkStatus(pageStatuses[catalogPage]) === "fertig");
    const partialPages = catalogPages.filter((catalogPage) => normalizeSimpleWorkStatus(pageStatuses[catalogPage]) === "teilweise");
    const workStatus = completedPages.length === catalogPages.length && !partialPages.length
      ? "fertig"
      : (completedPages.length || partialPages.length)
        ? "teilweise"
        : "offen";
    changed = true;
    return {
      ...entry,
      pageStatuses,
      completedPages,
      openPages: catalogPages.filter((catalogPage) => normalizeSimpleWorkStatus(pageStatuses[catalogPage]) === "offen"),
      workStatus,
      status: workStatus,
      updatedAt: stamp,
      datumUhrzeit: stamp
    };
  });

  const weeklyPlanStatuses = (state.weeklyPlanStatuses || []).map((statusRecord) => {
    if (statusRecord.classId !== state.activeClassId || statusRecord.animalId !== animalId) return statusRecord;
    const plan = (state.weeklyPlans || []).find((item) => item.id === statusRecord.planId);
    if (!plan) return statusRecord;
    let task = null;
    try {
      task = weeklyPlanItemsForDay(plan, statusRecord.day, animalId).find((item) => item.field === statusRecord.field);
    } catch {}
    if (!task) return statusRecord;
    const taskSubject = String(task.subject || (String(statusRecord.field || "").startsWith("Mathe") ? "Mathe" : "Deutsch"));
    const taskMaterial = String(task.catalogItem?.workbook || task.workbookLabel || "Material").trim() || "Material";
    const taskPages = task.catalogItem ? weeklyCatalogPages(task.catalogItem).map(String) : [];
    if (taskSubject !== subject || taskMaterial !== material || !taskPages.includes(pageKey)) return statusRecord;

    const pageStatuses = { ...(statusRecord.pageStatuses || {}) };
    const previousCompleted = new Set((statusRecord.completedPages || []).map(String));
    taskPages.forEach((taskPage) => {
      if (!pageStatuses[taskPage]) {
        const overall = normalizeSimpleWorkStatus(statusRecord.status || "offen");
        pageStatuses[taskPage] = previousCompleted.has(taskPage)
          ? "fertig"
          : (overall === "fertig" && !previousCompleted.size ? "fertig" : "offen");
      }
    });
    pageStatuses[pageKey] = nextStatus;
    const completedPages = taskPages.filter((taskPage) => normalizeSimpleWorkStatus(pageStatuses[taskPage]) === "fertig");
    const partialPages = taskPages.filter((taskPage) => normalizeSimpleWorkStatus(pageStatuses[taskPage]) === "teilweise");
    const status = completedPages.length === taskPages.length && !partialPages.length
      ? "fertig"
      : (completedPages.length || partialPages.length)
        ? "teilweise"
        : "offen";
    changed = true;
    return {
      ...statusRecord,
      pageStatuses,
      completedPages,
      status,
      updatedAt: stamp,
      completedAt: status === "fertig" ? (statusRecord.completedAt || stamp) : ""
    };
  });

  if (!changed) {
    globalMessage = "Die Seite konnte keinem gespeicherten Heft-Eintrag zugeordnet werden.";
    render();
    return;
  }
  const label = nextStatus === "fertig" ? "fertig" : nextStatus === "teilweise" ? "in Bearbeitung" : "offen";
  globalMessage = `${material} · S. ${page}: ${label}.`;

  // UI und In-Memory-State sofort aktualisieren. Dauerhaftes Speichern darf den Klick nicht blockieren.
  const nextState = { ...state, entries, weeklyPlanStatuses };
  state = nextState;
  workedPagesDataIndex = null;

  // Fertige Seiten verlassen die offene Aufgabenliste. Beim Zurücksetzen
  // muss die Übersicht aus dem neuen State neu berechnet werden, damit die
  // Seite in der richtigen Ebene wieder erscheint und nicht nur aus dem DOM
  // gelöscht wird. Die Scrollposition bleibt nach Möglichkeit erhalten.
  const previousScrollY = typeof window !== "undefined" ? window.scrollY : 0;
  render();
  if (typeof window !== "undefined" && typeof window.requestAnimationFrame === "function") {
    window.requestAnimationFrame(() => window.scrollTo(0, previousScrollY));
  }

  // Speichern/Auto-Backup asynchron; weitere Klicks bleiben währenddessen möglich.
  persistOptimisticSnapshot(nextState).catch((error) => {
    console.error("Seitenstatus konnte nicht gespeichert werden.", error);
    globalMessage = "Die Änderung konnte nicht gespeichert werden.";
  });
}

function renderWorkedPages(animalId, subject, currentRows = []) {
  const unfinishedCurrentKeys = currentWeeklyPageKeys(currentRows, false);
  const pages = workedPagesForAnimal(animalId, subject).filter((item) => !unfinishedCurrentKeys.has(item.key));
  if (!pages.length) return "";

  const groups = new Map();
  pages.forEach((item) => {
    const material = item.material || "Material";
    if (!groups.has(material)) groups.set(material, []);
    groups.get(material).push(item);
  });

  return `<div class="weekly-worked-material-groups"><span class="weekly-worked-pages-label">Weitere Seiten: <small>Status: ✓ fertig · ◐ angefangen · ○ offen</small></span>${[...groups.entries()].map(([material, items]) => `
    <div class="weekly-worked-material-group">
      <span class="weekly-worked-material-label">${escapeHtml(material)}</span>
      <div class="weekly-worked-pages">${items.map((item) => `<button type="button" class="weekly-worked-page ${item.status}" title="Klicken: Status ändern" aria-label="${escapeAttribute(`${material}, Seite ${item.page}: ${item.status === "fertig" ? "fertig" : item.status === "teilweise" ? "angefangen" : "offen"}. Status ändern`)}" onclick="cycleWorkedPageStatus(this,'${escapeAttribute(animalId)}','${escapeAttribute(subject)}','${escapeAttribute(material)}','${item.page}','${escapeAttribute(item.status)}')">S. ${item.page}<b>${item.status === "fertig" ? "✓" : item.status === "teilweise" ? "◐" : "○"}</b></button>`).join("")}</div>
    </div>
  `).join("")}</div>`;
}

function renderOverview() {
  const classId = state.activeClassId;
  const animals = animalsForActiveClass().filter((animal) => animal.aktiv);
  const allWeeklyRows = buildWeeklyProgressRows(classId);
  const summaries = animals.map((animal) => {
    const rows = allWeeklyRows.filter((row) => row.animal.id === animal.id);
    const required = rows.filter((row) => !row.item?.isExtraTask);
    const stars = rows.filter((row) => row.item?.isExtraTask);
    const deutsch = required.filter((row) => row.subject === "Deutsch");
    const mathe = required.filter((row) => row.subject === "Mathe");
    const deutschStars = stars.filter((row) => row.subject === "Deutsch");
    const matheStars = stars.filter((row) => row.subject === "Mathe");
    const sonstigeStars = stars.filter((row) => row.subject !== "Deutsch" && row.subject !== "Mathe");
    const stateInfo = weeklyAnimalOverviewState(rows);
    return { animal, rows, required, stars, deutsch, mathe, deutschStars, matheStars, sonstigeStars, stateInfo };
  });

  const counts = {
    done: summaries.filter((item) => item.stateInfo.key === "done").length,
    incomplete: summaries.filter((item) => item.stateInfo.key === "incomplete").length,
    notStarted: summaries.filter((item) => item.stateInfo.key === "not-started").length
  };

  const visible = summaries.filter((item) => {
    if (classOverviewFilter === "incomplete") return item.stateInfo.key === "incomplete" || item.stateInfo.key === "not-started";
    if (classOverviewFilter === "not-started") return item.stateInfo.key === "not-started";
    return true;
  });

  return `
    <section class="panel weekly-class-overview">
      <div class="weekly-class-overview-head">
        <div>
          <h2>Wochenplan – Klassenübersicht</h2>
          <p class="message">Kompakt nach Kind: ✓ fertig · ◐ teilweise · ○ noch offen. Sternchen zählen nicht dafür, ob der Wochenplan geschafft ist.</p>
        </div>
        <div class="weekly-class-counts" aria-label="Wochenplan-Zusammenfassung">
          <span><strong>${counts.done}</strong> fertig</span>
          <span><strong>${counts.incomplete}</strong> nicht fertig</span>
          <span><strong>${counts.notStarted}</strong> nicht begonnen</span>
        </div>
      </div>
      <div class="weekly-class-filter" role="group" aria-label="Wochenplan filtern">
        <button class="small-button ${classOverviewFilter === "all" ? "active" : ""}" type="button" onclick="setClassOverviewFilter('all')">Alle</button>
        <button class="small-button ${classOverviewFilter === "incomplete" ? "active" : ""}" type="button" onclick="setClassOverviewFilter('incomplete')">Nicht fertig</button>
        <button class="small-button ${classOverviewFilter === "not-started" ? "active" : ""}" type="button" onclick="setClassOverviewFilter('not-started')">Nicht begonnen</button>
      </div>
      <div class="weekly-class-list">
        ${visible.map(({ animal, deutsch, mathe, deutschStars, matheStars, sonstigeStars, stateInfo }) => `
          <article class="weekly-class-child ${stateInfo.key}">
            <div class="weekly-class-child-title">
              <strong>${teacherAnimalLabel(animal)}</strong>
              <span class="weekly-class-progress ${stateInfo.key}">${stateInfo.total ? `${stateInfo.done}/${stateInfo.total} Pflicht · ` : ""}${escapeHtml(stateInfo.label)}</span>
            </div>
            <div class="weekly-class-subject"><span class="weekly-class-subject-label">Deutsch</span><div>${compactWeeklyTaskList(deutsch)}${renderWorkedPages(animal.id, "Deutsch", deutsch)}${deutschStars.length ? `<div class="weekly-class-starline"><span class="weekly-class-starlabel">⭐</span><div>${compactWeeklyTaskList(deutschStars)}</div></div>` : ""}</div></div>
            <div class="weekly-class-subject"><span class="weekly-class-subject-label">Mathe</span><div>${compactWeeklyTaskList(mathe)}${renderWorkedPages(animal.id, "Mathe", mathe)}${matheStars.length ? `<div class="weekly-class-starline"><span class="weekly-class-starlabel">⭐</span><div>${compactWeeklyTaskList(matheStars)}</div></div>` : ""}</div></div>
            ${sonstigeStars.length ? `<div class="weekly-class-subject star"><span class="weekly-class-subject-label">⭐</span><div>${compactWeeklyTaskList(sonstigeStars)}</div></div>` : ""}
          </article>
        `).join("") || `<div class="empty">Für diesen Filter gibt es keine Kinder.</div>`}
      </div>
    </section>
  `;
}

function renderProgress() {
  const classId = getProgressClassId();
  const classOptions = state.classes.map((item) => `<option value="${item.id}" ${item.id === classId ? "selected" : ""}>${escapeHtml(item.name)}</option>`).join("");
  const animals = animalsForClass(classId).filter((animal) => animal.aktiv);
  const selectedAnimal = animals.find((animal) => animal.id === progressFilters.animalId) || animals[0] || null;
  if (selectedAnimal && progressFilters.animalId !== selectedAnimal.id) progressFilters.animalId = selectedAnimal.id;
  return `
    <section class="panel">
      <h2>Fortschritt pro Tier</h2>
      <p class="message">Wähle zuerst ein Tier. Wochenplan, Zuweisungen, bestätigte Kindmeldungen und Direkteingaben werden darunter gemeinsam angezeigt.</p>
      <form class="filters" onsubmit="event.preventDefault();">
        <label class="field">Klasse
          <select class="select-input" onchange="setProgressFilter('classId', this.value)">${classOptions}</select>
        </label>
        <label class="field">Tier auswählen
          <select class="select-input" onchange="setProgressFilter('animalId', this.value)">
            ${animals.map((animal) => `<option value="${animal.id}" ${selectedAnimal?.id === animal.id ? "selected" : ""}>${escapeHtml(animal.tierEmoji)} ${escapeHtml(animal.tierName)}</option>`).join("")}
          </select>
        </label>
      </form>
    </section>
    ${selectedAnimal ? renderAnimalProgressWorkspace(classId, selectedAnimal) : `<section class="panel"><div class="empty">Bitte lege zuerst ein aktives Tier an.</div></section>`}
  `;
}

function renderChildViewSettingsPanel() {
  const settings = childViewSettings();
  const allowed = settings.allowedSelfReportMaterials || {};
  return `
    <section class="panel">
      <h2>Kinderansicht</h2>
      <p class="message">Hier steuerst du, welche Wege Kinder in „Meine Lernreise“ sehen. Der vollständige Arbeitsheft-Katalog bleibt im Kinderbereich ausgeblendet.</p>
      <form class="settings-grid" onsubmit="saveChildViewSettings(event)">
        <label class="check-row">
          <input type="checkbox" id="childSettingShowWeek" ${settings.showWeek ? "checked" : ""}>
          Meine Woche anzeigen
        </label>
        <label class="field">Deutsch-Arbeitshefte anzeigen
          <select class="select-input" id="childSettingAbcVisibility">
            <option value="assigned" ${settings.abcVisibility === "assigned" ? "selected" : ""}>nur bei Zuweisung</option>
            <option value="always" ${settings.abcVisibility === "always" ? "selected" : ""}>ja</option>
            <option value="hidden" ${settings.abcVisibility === "hidden" ? "selected" : ""}>nein</option>
          </select>
        </label>
        <label class="field">Mathe-Arbeitshefte anzeigen
          <select class="select-input" id="childSettingMinimaxVisibility">
            <option value="assigned" ${settings.minimaxVisibility === "assigned" ? "selected" : ""}>nur bei Zuweisung</option>
            <option value="always" ${settings.minimaxVisibility === "always" ? "selected" : ""}>ja</option>
            <option value="hidden" ${settings.minimaxVisibility === "hidden" ? "selected" : ""}>nein</option>
          </select>
        </label>
        <label class="check-row">
          <input type="checkbox" id="childSettingShowReports" ${settings.showSelfReports ? "checked" : ""}>
          „Das habe ich geschafft“ anzeigen
        </label>
        <label class="check-row">
          <input type="checkbox" id="childSettingAllowReports" ${settings.allowSelfReports ? "checked" : ""}>
          Kinder dürfen selbst Seiten melden
        </label>
        <label class="check-row">
          <input type="checkbox" id="childSettingShowLearningGames" ${settings.showLearningGames ? "checked" : ""}>
          Lernspiele anzeigen
        </label>
        <div class="field full-width">
          <strong>Erlaubte Materialien für „Das habe ich geschafft“</strong>
          <label class="check-row"><input type="checkbox" id="childAllowedAbc" ${allowed.abc ? "checked" : ""}> ABC der Tiere</label>
          <label class="check-row"><input type="checkbox" id="childAllowedMinimax" ${allowed.minimax ? "checked" : ""}> MiniMax</label>
          <label class="check-row"><input type="checkbox" id="childAllowedOther" ${allowed.other ? "checked" : ""}> weitere Materialien</label>
        </div>
        <button class="primary" type="submit">Kinderansicht speichern</button>
      </form>
    </section>
  `;
}

function renderPendingChildWorkbookReports(classId) {
  const reports = (state.childWorkbookReports || [])
    .filter((report) => report.classId === classId && report.reviewStatus === "wartet")
    .sort((a, b) => new Date(a.createdAt || 0) - new Date(b.createdAt || 0));
  return `
    <section class="panel">
      <h2>Von Kindern gemeldet</h2>
      <p class="message">Diese Einträge warten auf Bestätigung. Erst nach deiner Bestätigung werden sie in den endgültigen Fortschritt übernommen.</p>
      <div class="table-scroll">
        <table>
          <thead><tr><th>Tier</th><th>Fach</th><th>Material</th><th>Seite</th><th>Status</th><th>mögliche Zuordnung</th><th>Datum</th><th>Notiz</th><th>Aktion</th></tr></thead>
          <tbody>
            ${reports.map((report) => renderPendingChildWorkbookReportRow(report)).join("") || `<tr><td colspan="9">Keine offenen Meldungen von Kindern.</td></tr>`}
          </tbody>
        </table>
      </div>
    </section>
  `;
}

function renderPendingReportsDashboard() {
  const classId = getProgressClassId();
  return `
    ${renderPendingChildWorkbookReports(classId)}
    ${renderPendingWorkbookAssignmentStatuses(classId)}
    ${renderPendingWeeklyPlanStatuses(classId)}
  `;
}

function renderPendingWorkbookAssignmentStatuses(classId) {
  const rows = (state.workbookAssignmentStatuses || [])
    .filter((item) => item.classId === classId && item.markedByChild && item.reviewStatus === "wartet")
    .map((status) => {
      const assignment = (state.workbookAssignments || []).find((item) => item.id === status.assignmentId);
      const catalog = workbookCatalogForClass(classId).find((item) => item.id === status.workbookCatalogId);
      const animal = animalsForClass(classId).find((item) => item.id === status.animalId);
      return assignment && catalog && animal ? { status, assignment, catalog, animal } : null;
    })
    .filter(Boolean)
    .sort((a, b) => new Date(a.status.updatedAt || 0) - new Date(b.status.updatedAt || 0));
  return `
    <section class="panel">
      <h2>Markierungen aus Zuweisungen</h2>
      <p class="message">Diese Aufgaben wurden im Kinderbereich markiert und warten auf die Bestätigung der Lehrkraft.</p>
      <div class="table-scroll">
        <table>
          <thead><tr><th>Tier</th><th>Fach</th><th>Materialeintrag</th><th>Status</th><th>Aktion</th></tr></thead>
          <tbody>
            ${rows.map((row) => `
              <tr>
                <td>${teacherAnimalLabel(row.animal)}</td>
                <td>${escapeHtml(row.catalog.subject)}</td>
                <td>${escapeHtml(workbookCatalogFullLabel(row.catalog))}</td>
                <td>${simpleWorkStatusBadge(row.status.status)}</td>
                <td class="status-action-cell">
                  <button class="small-button" type="button" onclick="confirmWorkbookAssignmentStatus('${escapeAttribute(row.status.id)}')">bestätigen</button>
                  <button class="small-button" type="button" onclick="confirmWorkbookAssignmentStatus('${escapeAttribute(row.status.id)}','teilweise')">auf teilweise setzen</button>
                  <button class="danger small-button" type="button" onclick="rejectWorkbookAssignmentStatus('${escapeAttribute(row.status.id)}')">ablehnen</button>
                </td>
              </tr>
            `).join("") || `<tr><td colspan="5">Keine offenen Zuweisungs-Markierungen.</td></tr>`}
          </tbody>
        </table>
      </div>
    </section>
  `;
}

function renderPendingWeeklyPlanStatuses(classId) {
  const rows = buildWeeklyProgressRows(classId)
    .filter((row) => row.statusRecord?.markedByChild && row.statusRecord.reviewStatus === "wartet" && normalizeSimpleWorkStatus(row.status) !== "offen" && !row.statusRecord.progressLinked);
  return `
    <section class="panel">
      <h2>Markierungen aus dem Wochenplan</h2>
      <p class="message">Wochenplan-Aufgaben werden erst nach der Bestätigung Teil des verbindlichen Lernstands.</p>
      <div class="table-scroll">
        <table>
          <thead><tr><th>Tier</th><th>Tag</th><th>Fach</th><th>Aufgabe</th><th>Status</th><th>Aktion</th></tr></thead>
          <tbody>
            ${rows.map((row) => `
              <tr>
                <td>${teacherAnimalLabel(row.animal)}</td>
                <td>${escapeHtml(row.day)}</td>
                <td>${escapeHtml(row.subject)}</td>
                <td>${escapeHtml(row.pagesLabel)} · ${escapeHtml(row.topic || row.workbookLabel)}</td>
                <td>${simpleWorkStatusBadge(row.status)}</td>
                <td><button class="small-button" type="button" onclick="confirmWeeklyPlanProgress('${escapeAttribute(row.statusRecord.id)}')">bestätigen</button></td>
              </tr>
            `).join("") || `<tr><td colspan="6">Keine offenen Wochenplan-Markierungen.</td></tr>`}
          </tbody>
        </table>
      </div>
    </section>
  `;
}

function renderWorkbookAssignmentsDashboard() {
  return renderWorkbookAssignmentManager(getProgressClassId());
}

function renderWorkDoneControl() {
  const classId = getProgressClassId();
  const entries = (state.entries || [])
    .filter((entry) => entry.classId === classId)
    .filter((entry) => !workDoneFilters.subject || entry.fach === workDoneFilters.subject)
    .filter((entry) => !workDoneFilters.status || normalizeSimpleWorkStatus(entry.workStatus || entry.status) === workDoneFilters.status)
    .filter((entry) => !workDoneFilters.source || String(entry.source || "").includes(workDoneFilters.source))
    .sort(sortNewest);
  return `
    <section class="panel">
      <h2>Was ist bearbeitet?</h2>
      <p class="message">Kontrollansicht über den zentralen Fortschritt. Jede Zeile zeigt Material, Status und Herkunft des Eintrags.</p>
      <div class="filters">
        <label class="field">Fach
          <select class="select-input" onchange="setWorkDoneFilter('subject', this.value)">
            <option value="">alles</option>
            ${SUBJECTS.map((subject) => `<option value="${subject}" ${workDoneFilters.subject === subject ? "selected" : ""}>${subject}</option>`).join("")}
          </select>
        </label>
        <label class="field">Status
          <select class="select-input" onchange="setWorkDoneFilter('status', this.value)">
            <option value="">alle</option>
            ${WEEKLY_PLAN_STATUSES.map((status) => `<option value="${status}" ${workDoneFilters.status === status ? "selected" : ""}>${status}</option>`).join("")}
          </select>
        </label>
        <label class="field">Quelle
          <select class="select-input" onchange="setWorkDoneFilter('source', this.value)">
            <option value="">alle</option>
            ${["Wochenplan", "Zuweisung", "Kind gemeldet", "Direkteingabe", "Korrektur"].map((source) => `<option value="${source}" ${workDoneFilters.source === source ? "selected" : ""}>${source}</option>`).join("")}
          </select>
        </label>
      </div>
      <div class="table-scroll">
        <table>
          <thead><tr><th>Tier</th><th>Fach</th><th>Material</th><th>Bereich</th><th>Seite</th><th>Thema</th><th>Status</th><th>Quelle</th><th>zuletzt geändert</th></tr></thead>
          <tbody>
            ${entries.map((entry) => `
              <tr>
                <td>${entryAnimal(entry)}</td>
                <td>${escapeHtml(entry.fach)}</td>
                <td>${escapeHtml(entry.materialName || "–")}</td>
                <td>${escapeHtml(entry.workbookPart || entry.workbookArea || "–")}</td>
                <td>${escapeHtml(entry.pages || entryWorkLabel(entry))}</td>
                <td>${escapeHtml(progressEntryTopicLabel(entry))}</td>
                <td>${simpleWorkStatusBadge(entry.workStatus || entry.status)}</td>
                <td>${escapeHtml(entry.source || "Direkteingabe")}</td>
                <td>${formatDateTime(entry.updatedAt || entry.datumUhrzeit)}</td>
              </tr>
            `).join("") || `<tr><td colspan="9">Für diese Auswahl gibt es keine Einträge.</td></tr>`}
          </tbody>
        </table>
      </div>
    </section>
  `;
}

function setWorkDoneFilter(field, value) {
  workDoneFilters = { ...workDoneFilters, [field]: value };
  render();
}

function applyAnimalGroupSelection(groupId, target) {
  const group = (state.animalGroups || []).find((item) => item.id === groupId);
  if (!group) return;
  const selector = target === "weeklyAnimalCheckbox"
    ? ".weeklyAnimalCheckbox"
    : `input[name='${target}']`;
  document.querySelectorAll(selector).forEach((checkbox) => {
    checkbox.checked = group.animalIds.includes(checkbox.value);
  });
  const selectedMode = document.querySelector("input[name='weeklyAssignmentMode'][value='selected']");
  if (target === "weeklyAnimalCheckbox" && selectedMode) selectedMode.checked = true;
  const assignmentMode = document.querySelector("#assignmentMode");
  if (target === "assignmentAnimal" && assignmentMode) assignmentMode.value = "selected";
}

function renderPendingChildWorkbookReportRow(report) {
  const animal = state.animals.find((item) => item.id === report.animalId) || report;
  const options = workbookCatalogOptionsForChildReport(report);
  const dateLabel = report.createdAt ? `${formatGermanDate(report.createdAt)} ${formatExcelTime(report.createdAt)}` : "ohne Datum";
  return `
    <tr>
      <td>${teacherAnimalLabel(animal)}</td>
      <td>${escapeHtml(report.subject)}</td>
      <td>${escapeHtml(childReportMaterialLabel(report.materialFamily))}</td>
      <td>${escapeHtml(report.pageText)}</td>
      <td>${simpleWorkStatusBadge(report.status)}</td>
      <td>
        ${options.length ? `
          ${renderTeacherMaterialPickerControl({
            targetId: `childReportCatalog_${report.id}`,
            subject: report.subject,
            selectedId: report.selectedWorkbookCatalogId || report.suggestedWorkbookCatalogId || "",
            label: "Zuordnung",
            classId: report.classId || state.activeClassId,
            allowUnselected: !(report.selectedWorkbookCatalogId || report.suggestedWorkbookCatalogId)
          })}
        ` : `<span class="muted">Keine eindeutige Zuordnung gefunden.</span>`}
      </td>
      <td>${escapeHtml(dateLabel)}</td>
      <td>${escapeHtml(report.note || "–")}</td>
      <td class="status-action-cell">
        <button class="small-button" type="button" onclick="confirmChildWorkbookReport('${escapeAttribute(report.id)}')">bestätigen</button>
        <button class="small-button" type="button" onclick="editChildWorkbookReport('${escapeAttribute(report.id)}')">ändern</button>
        <button class="small-button" type="button" onclick="confirmChildWorkbookReport('${escapeAttribute(report.id)}','teilweise')">auf teilweise setzen</button>
        <button class="small-button" type="button" onclick="confirmChildWorkbookReport('${escapeAttribute(report.id)}','fertig','catalog')">gesamten Bereich fertig</button>
        <button class="danger small-button" type="button" onclick="rejectChildWorkbookReport('${escapeAttribute(report.id)}')">ablehnen</button>
      </td>
    </tr>
  `;
}

function renderAnimalProgressWorkspace(classId, animal) {
  const tabs = [
    ["overview", "Überblick"],
    ["weekly", "Wochenplan"],
    ["deutsch", "Deutsch"],
    ["mathe", "Mathe"],
    ["note", "Notiz"]
  ];
  const activeTab = tabs.some(([id]) => id === progressAnimalTab) ? progressAnimalTab : "overview";
  return `
    <section class="panel animal-progress-header">
      <h2>${teacherAnimalLabel(animal)} – Fortschritt</h2>
      <div class="section-tabs">
        ${tabs.map(([id, label]) => `<button class="small-button ${activeTab === id ? "active" : ""}" type="button" onclick="setProgressAnimalTab('${id}')">${escapeHtml(label)}</button>`).join("")}
      </div>
    </section>
    ${activeTab === "overview" ? renderAnimalProgressOverview(classId, animal) : ""}
    ${activeTab === "weekly" ? renderAnimalWeeklyProgressEditor(classId, animal) : ""}
    ${activeTab === "deutsch" ? renderDirectWorkbookProgressForm(animal, "Deutsch") : ""}
    ${activeTab === "mathe" ? renderDirectWorkbookProgressForm(animal, "Mathe") : ""}
    ${activeTab === "note" ? renderAnimalProgressNote(animal) : ""}
  `;
}

function renderAnimalProgressOverview(classId, animal) {
  const entries = entriesForAnimalProgress(classId, animal.id);
  const latestDeutsch = latestWorkbookEntry(classId, animal.id, "Deutsch");
  const latestMathe = latestWorkbookEntry(classId, animal.id, "Mathe");
  const weeklyRows = buildWeeklyProgressRows(classId).filter((row) => row.animal.id === animal.id);
  const weeklyCounts = WEEKLY_PLAN_STATUSES.reduce((counts, status) => ({
    ...counts,
    [status]: weeklyRows.filter((row) => normalizeSimpleWorkStatus(row.status) === status).length
  }), {});
  const pendingCount = (state.childWorkbookReports || []).filter((item) => item.classId === classId && item.animalId === animal.id && item.reviewStatus === "wartet").length
    + (state.workbookAssignmentStatuses || []).filter((item) => item.classId === classId && item.animalId === animal.id && item.reviewStatus === "wartet").length;
  const detailRows = entries.slice(0, 12);
  return `
    <section class="panel">
      <h2>Aktueller Stand</h2>
      <div class="summary-grid">
        <div>Deutsch</div><strong>${latestDeutsch ? escapeHtml(progressEntrySummary(latestDeutsch)) : "noch kein Stand"}</strong>
        <div>Mathe</div><strong>${latestMathe ? escapeHtml(progressEntrySummary(latestMathe)) : "noch kein Stand"}</strong>
        <div>Diese Woche</div><strong>${weeklyRows.length ? `${weeklyCounts.offen || 0} offen · ${weeklyCounts.teilweise || 0} teilweise · ${weeklyCounts.fertig || 0} fertig` : "kein aktueller Wochenplan"}</strong>
        <div>Von Kindern gemeldet</div><strong>${pendingCount ? `${pendingCount} warten auf Bestätigung` : "keine offenen Meldungen"}</strong>
        <div>Aktives Deutsch-Material</div><strong>${escapeHtml(activeWorkbookSettingLabel(activeWorkbookSetting(classId, "Deutsch", { animalId: animal.id })))}</strong>
        <div>Aktives Mathe-Material</div><strong>${escapeHtml(activeWorkbookSettingLabel(activeWorkbookSetting(classId, "Mathe", { animalId: animal.id })))}</strong>
      </div>
    </section>
    <section class="panel">
      <h2>Details</h2>
      <p class="message">Kurzansicht zuerst: Deutsch und Mathe zeigen den neuesten erfassten Arbeitsheftstand. Unten stehen die letzten Fortschrittseinträge aus Wochenplan und Direkteingabe.</p>
      <div class="table-scroll">
        <table>
          <thead><tr><th>Fach</th><th>Material</th><th>Bereich</th><th>Seite</th><th>Thema</th><th>Status</th><th>Quelle</th><th>zuletzt geändert</th></tr></thead>
          <tbody>
            ${detailRows.map((entry) => `
              <tr>
                <td>${escapeHtml(entry.fach)}</td>
                <td>${escapeHtml(entry.materialName || "–")}</td>
                <td>${escapeHtml(entry.workbookPart || entry.workbookCategory || "–")}</td>
                <td>${escapeHtml(entryWorkLabel(entry))}</td>
                <td>${escapeHtml(progressEntryTopicLabel(entry))}</td>
                <td>${simpleWorkStatusBadge(entry.workStatus || entry.status)}</td>
                <td>${escapeHtml(entry.source || entry.weeklyPlanSource || "Direkteingabe")}</td>
                <td>${formatDateTime(entry.updatedAt || entry.datumUhrzeit)}</td>
              </tr>
            `).join("") || `<tr><td colspan="8">Noch keine Fortschrittseinträge vorhanden.</td></tr>`}
          </tbody>
        </table>
      </div>
    </section>
  `;
}

function renderAnimalWeeklyProgressEditor(classId, animal) {
  const rows = buildWeeklyProgressRows(classId).filter((row) => row.animal.id === animal.id);
  return `
    <section class="panel">
      <h2>Wochenplan abhaken</h2>
      <p class="message">Hier wird der Arbeitsheft-Wochenplan für ${teacherAnimalLabel(animal)} erfasst.</p>
      <div class="table-scroll">
        <table>
          <thead><tr><th>Tag</th><th>Fach</th><th>Aufgabe</th><th>Status</th><th>Aktion</th></tr></thead>
          <tbody>
            ${rows.map((row) => `
              <tr>
                <td>${escapeHtml(row.day)}</td>
                <td>${escapeHtml(row.subject)}</td>
                <td><strong>${escapeHtml(row.pagesLabel)}</strong><br><span class="muted">${escapeHtml(row.topic || row.workbookLabel)}</span></td>
                <td>${simpleWorkStatusBadge(row.status)}</td>
                <td class="status-action-cell">
                  ${["offen", "teilweise", "fertig"].map((status) => `<button class="small-button ${normalizeSimpleWorkStatus(row.status) === status ? "active" : ""}" type="button" onclick="setWeeklyPlanSimpleStatus('${escapeAttribute(row.plan.id)}','${escapeAttribute(row.animal.id)}','${escapeAttribute(row.day)}','${escapeAttribute(row.item.field)}','${status}')">${status}</button>`).join(" ")}
                </td>
              </tr>
            `).join("") || `<tr><td colspan="5">Für dieses Tier gibt es aktuell keinen Wochenplan.</td></tr>`}
          </tbody>
        </table>
      </div>
    </section>
  `;
}

function directProgressWeeklySuggestions(animal, subject) {
  const classId = animal.classId || state.activeClassId;
  const rows = buildWeeklyProgressRows(classId)
    .filter((row) => row.animal.id === animal.id && row.subject === subject && row.item?.catalogItem);
  const seen = new Set();
  return rows.filter((row) => {
    const key = `${row.item.workbookCatalogId || row.item.catalogItem?.id || ""}|${row.pagesLabel || ""}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

function renderDirectWorkbookProgressForm(animal, subject) {
  const items = workbookCatalogForActiveClass()
    .filter((item) => item.subject === subject && item.active !== false)
    .sort((a, b) => a.workbook.localeCompare(b.workbook, "de", { numeric: true }) || String(a.part || "").localeCompare(String(b.part || ""), "de", { numeric: true }) || Number(a.page) - Number(b.page));
  const formId = subject === "Deutsch" ? "directDeutschProgress" : "directMatheProgress";
  const subjectLabel = subject === "Deutsch" ? "Deutsch-Material" : "Mathe-Material";
  const weeklySuggestions = directProgressWeeklySuggestions(animal, subject);
  const weeklyDefault = weeklySuggestions[0]?.item?.catalogItem || null;
  const defaultItemId = weeklyDefault?.id || defaultWorkbookCatalogIdForSubject(subject, { animalId: animal.id, classId: animal.classId || state.activeClassId });
  const defaultItem = items.find((item) => item.id === defaultItemId) || weeklyDefault || items[0] || null;
  return `
    <section class="panel direct-progress-simple-panel">
      <h2>${escapeHtml(subject)} erfassen</h2>
      <p class="message">Bei einer Wochenplan-Aufgabe genügt ein Klick auf den passenden Status. Die Änderung wird sofort gespeichert.</p>
      ${weeklySuggestions.length ? `
        <div class="weekly-direct-suggestions weekly-direct-simple">
          <strong>Aufgaben aus dem aktuellen Wochenplan</strong>
          <div class="weekly-direct-task-list">
            ${weeklySuggestions.map((row) => {
              const current = normalizeSimpleWorkStatus(row.status || "offen");
              return `
                <div class="weekly-direct-task-row">
                  <div class="weekly-direct-task-main">
                    <strong>${escapeHtml(row.workbookLabel || row.item.catalogItem.workbook || subjectLabel)}</strong>
                    <span>${escapeHtml(row.pagesLabel || pageRangeLabel(row.item.catalogItem))}</span>
                    ${row.topic ? `<small>${escapeHtml(row.topic)}</small>` : ""}
                  </div>
                  <div class="weekly-direct-status-actions" aria-label="Status wählen">
                    <button class="small-button ${current === "offen" ? "active" : ""}" type="button" onclick="setWeeklyPlanSimpleStatus('${escapeAttribute(row.plan.id)}','${escapeAttribute(row.animal.id)}','${escapeAttribute(row.day)}','${escapeAttribute(row.item.field)}','offen')">○ offen</button>
                    <button class="small-button ${current === "teilweise" ? "active" : ""}" type="button" onclick="setWeeklyPlanSimpleStatus('${escapeAttribute(row.plan.id)}','${escapeAttribute(row.animal.id)}','${escapeAttribute(row.day)}','${escapeAttribute(row.item.field)}','teilweise')">◐ begonnen</button>
                    <button class="small-button ${current === "fertig" ? "active" : ""}" type="button" onclick="setWeeklyPlanSimpleStatus('${escapeAttribute(row.plan.id)}','${escapeAttribute(row.animal.id)}','${escapeAttribute(row.day)}','${escapeAttribute(row.item.field)}','fertig')">✓ fertig</button>
                  </div>
                </div>
              `;
            }).join("")}
          </div>
        </div>
      ` : `<div class="message">Für ${escapeHtml(subject)} ist im aktuellen Wochenplan keine Materialaufgabe eingetragen.</div>`}

      <details class="direct-extra-entry">
        <summary>+ Andere Seite eintragen</summary>
        <p class="message">Nur für zusätzlich bearbeitete Seiten, die nicht im aktuellen Wochenplan stehen.</p>
        <form class="inline-form direct-progress-form" id="${formId}" onsubmit="saveDirectWorkbookProgress(event, '${subject}', '${escapeAttribute(animal.id)}')">
          ${renderTeacherMaterialPickerControl({
            targetId: `${formId}Catalog`,
            subject,
            selectedId: defaultItem?.id || "",
            label: `${subjectLabel} auswählen`,
            animalId: animal.id,
            classId: animal.classId || state.activeClassId
          })}
          <label class="field">Seite(n)
            <input class="text-input" id="${formId}Pages" placeholder="z. B. 19 oder 19, 20">
          </label>
          <label class="field">Status
            <select class="select-input" id="${formId}Status">
              <option value="fertig">✓ fertig</option>
              <option value="teilweise">◐ begonnen</option>
              <option value="offen">○ offen</option>
            </select>
          </label>
          <label class="field">Bemerkung <span class="optional-hint">optional</span>
            <input class="text-input" id="${formId}Note" placeholder="optional">
          </label>
          <button class="primary" type="submit">Eintrag speichern</button>
        </form>
        <button class="secondary" type="button" onclick="openWorkbookCatalogManager()">+ Material hinzufügen</button>
      </details>
    </section>
  `;
}

function selectWeeklyMaterialForDirectProgress(formId, catalogId, pagesLabel, currentStatus) {
  const catalogInput = document.getElementById(`${formId}Catalog`);
  const display = document.getElementById(`${formId}CatalogDisplay`);
  const pagesInput = document.getElementById(`${formId}Pages`);
  const statusInput = document.getElementById(`${formId}Status`);
  const catalog = workbookCatalogForActiveClass().find((item) => item.id === catalogId);
  if (catalogInput) catalogInput.value = catalogId || "";
  if (display && catalog) display.textContent = workbookCatalogFullLabel(catalog);
  if (pagesInput) pagesInput.value = pagesLabel || pageRangeLabel(catalog) || "";
  if (statusInput && WEEKLY_PLAN_STATUSES.includes(normalizeSimpleWorkStatus(currentStatus))) {
    statusInput.value = normalizeSimpleWorkStatus(currentStatus);
  }
}

function renderWorkbookCatalogSelectOptions(items) {
  const workbooks = [...new Set(items.map((item) => item.workbook).filter(Boolean))];
  return workbooks.map((workbook) => {
    const groupItems = items.filter((item) => item.workbook === workbook);
    return `
      <optgroup label="${escapeAttribute(workbook)}">
        ${groupItems.map((item) => `<option value="${item.id}">${escapeHtml(workbookCatalogFullLabel(item))}</option>`).join("")}
      </optgroup>
    `;
  }).join("");
}

function renderTeacherMaterialPickerControl({ targetId, subject = "", selectedId = "", label = "Material auswählen", classId = "", allowUnselected = false, animalId = "", groupId = "" }) {
  const catalog = workbookCatalogForClass(classId || state.activeClassId)
    .filter((item) => item.active !== false && (!subject || item.subject === subject));
  const defaultId = subject ? defaultWorkbookCatalogIdForSubject(subject, { animalId, groupId, classId: classId || state.activeClassId }) : "";
  const selected = catalog.find((item) => item.id === selectedId)
    || catalog.find((item) => item.id === defaultId)
    || (allowUnselected ? null : catalog[0])
    || null;
  return `
    <div class="field material-picker-control">
      <strong>${escapeHtml(label)}</strong>
      <input type="hidden" id="${escapeAttribute(targetId)}" value="${escapeAttribute(selected?.id || "")}">
      <div class="material-picker-current" id="${escapeAttribute(targetId)}Display">${selected ? escapeHtml(workbookCatalogFullLabel(selected)) : "noch keine Auswahl"}</div>
      <button class="secondary" type="button" onclick="openTeacherMaterialPicker('field', ${jsString(subject)}, ${jsString(targetId)}, document.getElementById(${jsString(targetId)})?.value || '', ${jsString(classId || state.activeClassId)}, { animalId: ${jsString(animalId)}, groupId: ${jsString(groupId)} })">Anderes Material wählen</button>
    </div>
  `;
}

function openTeacherMaterialPicker(mode, subject = "", targetId = "", selectedId = "", classId = "", meta = {}) {
  const baseSubject = subject || "Deutsch";
  const automaticSchoolYear = effectiveActiveSchoolYear(classId || state.activeClassId, baseSubject, { animalId: meta?.animalId || "", groupId: meta?.groupId || "" });
  const catalog = workbookCatalogForPickerClass(classId || state.activeClassId, mode)
    .filter((item) => item.active !== false && (!subject || item.subject === subject))
    .sort(sortWorkbookCatalogItems);
  const defaultId = subject ? defaultWorkbookCatalogIdForSubject(subject, { animalId: meta?.animalId || "", groupId: meta?.groupId || "", classId: classId || state.activeClassId }) : "";
  const automaticCatalog = catalog.filter((item) => materialMatchesSchoolYear(item, automaticSchoolYear));
  const selected = catalog.find((item) => item.id === selectedId)
    || catalog.find((item) => item.id === defaultId)
    || automaticCatalog[0]
    || catalog[0]
    || null;
  teacherMaterialPicker = normalizeTeacherMaterialPicker({
    mode,
    targetId,
    classId: classId || state.activeClassId,
    subject: subject || selected?.subject || "Deutsch",
    allowSubjectChange: !subject,
    schoolYear: automaticSchoolYear || selected?.schoolYear || "",
    showAllYears: false,
    workbook: selected?.workbook || "",
    section: selected ? materialPickerSection(selected) : "",
    topic: selected ? materialPickerTopic(selected) : "",
    itemId: selected?.id || "",
    meta
  });
  appendTeacherMaterialPicker();
}

function sortWorkbookCatalogItems(a, b) {
  return schoolYearSortValue(a.schoolYear) - schoolYearSortValue(b.schoolYear)
    || String(a.subject || "").localeCompare(String(b.subject || ""), "de")
    || String(a.workbook || "").localeCompare(String(b.workbook || ""), "de", { numeric: true })
    || String(a.part || "").localeCompare(String(b.part || ""), "de", { numeric: true })
    || Number(a.page || 0) - Number(b.page || 0);
}

function schoolYearSortValue(value) {
  const normalized = normalizeSchoolYear(value);
  if (["1", "2", "3", "4"].includes(normalized)) return Number(normalized);
  if (normalized === "cross") return 5;
  if (normalized === "none") return 6;
  return 9;
}

function materialPickerSection(item) {
  if (!item) return "";
  if (item.workbook === "ABC der Tiere 1") {
    return item.part || item.category || item.area || "Arbeitsheft";
  }
  if (item.workbook === "ABC der Tiere 2") {
    return item.part || "Arbeitsheft";
  }
  if (String(item.workbook || "").startsWith("MiniMax")) {
    return item.part || "Gesamtes Heft";
  }
  return item.part || item.category || "Allgemein";
}

function materialPickerTopic(item) {
  if (!item) return "";
  if (item.workbook === "ABC der Tiere 1") {
    return abc1CatalogDisplayTitle(item) || item.title || item.area || item.category || "Eintrag";
  }
  if (item.workbook === "ABC der Tiere 2") {
    return item.area || item.title || "Eintrag";
  }
  if (String(item.workbook || "").startsWith("MiniMax")) {
    return item.area || item.title || "Eintrag";
  }
  return item.area || item.title || item.category || "Eintrag";
}

function workbookCatalogPickerPageLabel(item, currentTopic = "") {
  if (!item) return "";
  const pageLabel = pageRangeLabel(item);
  if (item.workbook === "ABC der Tiere 1") {
    const title = abc1CatalogDisplayTitle(item);
    const detail = abc1CatalogFibelLabel(item);
    return [pageLabel, title && title !== currentTopic ? title : "", detail].filter(Boolean).join(" · ");
  }
  return `${pageLabel}${item.title && item.title !== currentTopic ? ` · ${item.title}` : ""}`;
}

function workbookCatalogPickerSummary(item) {
  if (!item) return "";
  if (item.workbook === "ABC der Tiere 1") {
    return [
      schoolYearLabel(item.schoolYear),
      item.subject,
      item.workbook,
      abc1CatalogBookLine(item),
      abc1CatalogDisplayTitle(item),
      pageRangeLabel(item),
      abc1CatalogFibelLabel(item)
    ].filter(Boolean).join(" → ");
  }
  return [
    schoolYearLabel(item.schoolYear),
    item.subject,
    item.workbook,
    materialPickerSection(item),
    materialPickerTopic(item),
    pageRangeLabel(item)
  ].filter(Boolean).join(" → ");
}

function teacherMaterialPickerCatalog(request = teacherMaterialPicker) {
  if (!request) return [];
  return workbookCatalogForPickerClass(request.classId || state.activeClassId, request.mode)
    .filter((item) => item.active !== false && item.subject === request.subject)
    .filter((item) => request.showAllYears || materialMatchesSchoolYear(item, request.schoolYear))
    .sort(sortWorkbookCatalogItems);
}

function normalizeTeacherMaterialPicker(request) {
  const normalizedRequest = {
    ...request,
    schoolYear: normalizeSchoolYear(request.schoolYear || effectiveActiveSchoolYear(request.classId || state.activeClassId, request.subject || "Deutsch", request.meta || {}))
  };
  let catalog = teacherMaterialPickerCatalog(normalizedRequest);
  if (!catalog.length && !normalizedRequest.showAllYears) {
    normalizedRequest.showAllYears = true;
    catalog = teacherMaterialPickerCatalog(normalizedRequest);
  }
  const workbooks = uniqueSorted(catalog.map((item) => item.workbook));
  const workbook = workbooks.includes(normalizedRequest.workbook) ? normalizedRequest.workbook : workbooks[0] || "";
  const workbookItems = catalog.filter((item) => item.workbook === workbook);
  const sections = uniqueInOrder(workbookItems.map(materialPickerSection));
  const section = sections.includes(normalizedRequest.section) ? normalizedRequest.section : sections[0] || "";
  const sectionItems = workbookItems.filter((item) => materialPickerSection(item) === section);
  const topics = uniqueInOrder(sectionItems.map(materialPickerTopic));
  const topic = topics.includes(normalizedRequest.topic) ? normalizedRequest.topic : topics[0] || "";
  const topicItems = sectionItems.filter((item) => materialPickerTopic(item) === topic);
  const itemId = topicItems.some((item) => item.id === normalizedRequest.itemId) ? normalizedRequest.itemId : topicItems[0]?.id || "";
  return { ...normalizedRequest, workbook, section, topic, itemId };
}

function uniqueSorted(values) {
  return [...new Set(values.filter(Boolean))].sort((a, b) => String(a).localeCompare(String(b), "de", { numeric: true }));
}

function uniqueInOrder(values) {
  return [...new Set(values.filter(Boolean))];
}

function updateTeacherMaterialPicker(field, value) {
  if (!teacherMaterialPicker) return;
  const next = { ...teacherMaterialPicker, [field]: value };
  if (field === "subject") {
    next.workbook = "";
    next.section = "";
    next.topic = "";
    next.itemId = "";
    next.schoolYear = effectiveActiveSchoolYear(next.classId || state.activeClassId, value, next.meta || {});
    next.showAllYears = false;
  } else if (field === "schoolYear") {
    next.workbook = "";
    next.section = "";
    next.topic = "";
    next.itemId = "";
    next.showAllYears = false;
  } else if (field === "showAllYears") {
    next.workbook = "";
    next.section = "";
    next.topic = "";
    next.itemId = "";
    if (value === false || value === "false") {
      next.schoolYear = effectiveActiveSchoolYear(next.classId || state.activeClassId, next.subject || "Deutsch", next.meta || {});
    }
  } else if (field === "workbook") {
    next.section = "";
    next.topic = "";
    next.itemId = "";
  } else if (field === "section") {
    next.topic = "";
    next.itemId = "";
  } else if (field === "topic") {
    next.itemId = "";
  }
  teacherMaterialPicker = normalizeTeacherMaterialPicker(next);
  appendTeacherMaterialPicker();
}

function appendTeacherMaterialPicker() {
  document.querySelector("#teacherMaterialPickerOverlay")?.remove();
  if (!teacherMaterialPicker || screen !== "teacher") return;
  app.insertAdjacentHTML("beforeend", renderTeacherMaterialPicker());
}

function renderTeacherMaterialPicker() {
  const request = normalizeTeacherMaterialPicker(teacherMaterialPicker);
  teacherMaterialPicker = request;
  const catalog = teacherMaterialPickerCatalog(request);
  const allCatalog = workbookCatalogForPickerClass(request.classId || state.activeClassId, request.mode)
    .filter((item) => item.active !== false && item.subject === request.subject);
  const schoolYears = uniqueInOrder([
    request.schoolYear,
    ...allCatalog.map((item) => item.schoolYear || "none")
  ].filter(Boolean));
  const workbooks = uniqueSorted(catalog.map((item) => item.workbook));
  const workbookItems = catalog.filter((item) => item.workbook === request.workbook);
  const sections = uniqueInOrder(workbookItems.map(materialPickerSection));
  const sectionItems = workbookItems.filter((item) => materialPickerSection(item) === request.section);
  const topics = uniqueInOrder(sectionItems.map(materialPickerTopic));
  const topicItems = sectionItems.filter((item) => materialPickerTopic(item) === request.topic);
  const selected = topicItems.find((item) => item.id === request.itemId) || null;
  const pageStepLabel = request.mode === "weekly" ? "6. Seite" : "6. Seite / Seitenbereich";
  const automaticSchoolYear = effectiveActiveSchoolYear(request.classId || state.activeClassId, request.subject || "Deutsch", request.meta || {});
  const schoolYearStep = request.showAllYears ? 1 : 0;
  return `
    <div class="training-modal-overlay" id="teacherMaterialPickerOverlay" role="dialog" aria-modal="true" aria-labelledby="teacherMaterialPickerTitle">
      <section class="training-modal-card teacher-material-picker-card">
        <button class="modal-close" type="button" aria-label="Schließen" onclick="closeTeacherMaterialPicker()">×</button>
        <h2 id="teacherMaterialPickerTitle">Material auswählen</h2>
        <p class="message">Automatisch aktiv: ${escapeHtml(schoolYearLabel(automaticSchoolYear))}. Wähle Fach, Material, Kapitel und ${request.mode === "weekly" ? "Seite" : "Seitenbereich"}. Ein anderes Schuljahr erscheint nur über die bewusste Zusatzwahl.</p>
        <div class="teacher-material-picker-steps">
          ${request.showAllYears ? `
            <label class="field"><strong>1. Schuljahr bewusst auswählen</strong>
              <select class="select-input" onchange="updateTeacherMaterialPicker('schoolYear', this.value)">
                ${schoolYearsForSelect(schoolYears).map((year) => `<option value="${escapeAttribute(year)}" ${request.schoolYear === year ? "selected" : ""}>${escapeHtml(schoolYearLabel(year))}</option>`).join("")}
              </select>
            </label>
          ` : ""}
          <label class="field"><strong>${schoolYearStep + 1}. Fach</strong>
            <select class="select-input" onchange="updateTeacherMaterialPicker('subject', this.value)" ${request.allowSubjectChange ? "" : "disabled"}>
              ${SUBJECTS.map((subject) => `<option value="${subject}" ${request.subject === subject ? "selected" : ""}>${subject}</option>`).join("")}
            </select>
          </label>
          <label class="field"><strong>${schoolYearStep + 2}. Heft / Material</strong>
            <select class="select-input" onchange="updateTeacherMaterialPicker('workbook', this.value)">
              ${workbooks.map((workbook) => `<option value="${escapeAttribute(workbook)}" ${request.workbook === workbook ? "selected" : ""}>${escapeHtml(workbook)}</option>`).join("")}
            </select>
          </label>
          <label class="field"><strong>${schoolYearStep + 3}. Bereich / Teil</strong>
            <select class="select-input" onchange="updateTeacherMaterialPicker('section', this.value)">
              ${sections.map((section) => `<option value="${escapeAttribute(section)}" ${request.section === section ? "selected" : ""}>${escapeHtml(section)}</option>`).join("")}
            </select>
          </label>
          <label class="field"><strong>${schoolYearStep + 4}. Oberthema / Kapitel</strong>
            <select class="select-input" onchange="updateTeacherMaterialPicker('topic', this.value)">
              ${topics.map((topic) => `<option value="${escapeAttribute(topic)}" ${request.topic === topic ? "selected" : ""}>${escapeHtml(topic)}</option>`).join("")}
            </select>
          </label>
          <label class="field"><strong>${schoolYearStep + 5}. ${escapeHtml(pageStepLabel.replace(/^\d+\.\s*/, ""))}</strong>
            <select class="select-input" onchange="updateTeacherMaterialPicker('itemId', this.value)">
              ${topicItems.map((item) => `<option value="${escapeAttribute(item.id)}" ${request.itemId === item.id ? "selected" : ""}>${escapeHtml(workbookCatalogPickerPageLabel(item, request.topic))}</option>`).join("")}
            </select>
          </label>
        </div>
        <button class="secondary small-button" type="button" onclick="updateTeacherMaterialPicker('showAllYears', ${request.showAllYears ? "false" : "true"})">${request.showAllYears ? "Zurück zum Klassen-Schuljahr" : "Anderes Schuljahr anzeigen"}</button>
        ${selected ? `
          <div class="material-picker-summary">
            <strong>Auswahl</strong>
            <span>${escapeHtml(workbookCatalogPickerSummary(selected))}</span>
          </div>
        ` : `<div class="empty">Für diese Auswahl ist noch kein Katalogeintrag hinterlegt.</div>`}
        <div class="confirm-actions">
          <button class="primary" type="button" onclick="applyTeacherMaterialPickerSelection()" ${selected ? "" : "disabled"}>Übernehmen</button>
          <button class="secondary" type="button" onclick="closeTeacherMaterialPicker()">Abbrechen</button>
        </div>
      </section>
    </div>
  `;
}

function applyTeacherMaterialPickerSelection() {
  const request = teacherMaterialPicker;
  if (!request?.itemId) return;
  const selected = workbookCatalogForPickerClass(request.classId || state.activeClassId, request.mode).find((item) => item.id === request.itemId);
  if (!selected) return;
  if (request.mode === "weekly") {
    const meta = request.meta || {};
    const defaultField = selected.subject === "Deutsch" ? "Deutsch" : "Mathe";
    const field = meta.weeklySection || defaultField;
    weeklyPlanDraft = weeklyPlanDraft || collectWeeklyPlanDraftFromDom();
    setWeeklyDraftValue(weeklyPlanDraft, meta.scope, meta.animalId, meta.day, field, selected.id);
    teacherMaterialPicker = null;
    render();
    return;
  }
  const input = document.getElementById(request.targetId);
  const display = document.getElementById(`${request.targetId}Display`);
  if (input) input.value = selected.id;
  if (display) display.textContent = workbookCatalogFullLabel(selected);
  closeTeacherMaterialPicker();
}

function closeTeacherMaterialPicker() {
  teacherMaterialPicker = null;
  document.querySelector("#teacherMaterialPickerOverlay")?.remove();
}

function renderAnimalProgressNote(animal) {
  return `
    <section class="panel">
      <h2>Notiz</h2>
      <p class="message">Kurze interne Lehrkraftnotiz zu diesem Tier. Im Kinderbereich wird diese Notiz nicht angezeigt.</p>
      <form onsubmit="saveAnimalProgressNote(event, '${escapeAttribute(animal.id)}')">
        <label class="field">Notiz
          <textarea class="text-input free-text-input" id="animalProgressNote">${escapeHtml(animal.progressNote || "")}</textarea>
        </label>
        <button class="primary" type="submit">Notiz speichern</button>
      </form>
    </section>
  `;
}

function renderWorkbookDirectPlanning() {
  const classId = getProgressClassId();
  const animals = animalsForClass(classId).filter((animal) => animal.aktiv);
  const selectedAnimal = animals.find((animal) => animal.id === progressFilters.animalId) || animals[0] || null;
  if (selectedAnimal && progressFilters.animalId !== selectedAnimal.id) progressFilters.animalId = selectedAnimal.id;
  return `
    <section class="panel">
      <h2>Deutsch & Mathe direkt planen / auswählen</h2>
      <p class="message">Dieser Bereich nutzt den Arbeitsheft-Katalog. Wähle zuerst ein Tier und trage dann Deutsch- oder Mathe-Fortschritt direkt ein.</p>
      <label class="field">Tier
        <select class="select-input" onchange="setProgressFilter('animalId', this.value)">
          ${animals.map((animal) => `<option value="${animal.id}" ${selectedAnimal?.id === animal.id ? "selected" : ""}>${escapeHtml(animal.tierEmoji)} ${escapeHtml(animal.tierName)}</option>`).join("")}
        </select>
      </label>
    </section>
    ${renderWorkbookAssignmentManager(classId)}
    ${selectedAnimal ? renderDirectWorkbookProgressForm(selectedAnimal, "Deutsch") + renderDirectWorkbookProgressForm(selectedAnimal, "Mathe") : `<section class="panel"><div class="empty">Bitte lege zuerst ein aktives Tier an.</div></section>`}
  `;
}

function renderWorkbookAssignmentManager(classId) {
  const animals = animalsForClass(classId).filter((animal) => animal.aktiv);
  const groups = (state.animalGroups || []).filter((group) => group.classId === classId);
  const catalog = workbookCatalogForClass(classId)
    .filter((item) => item.active !== false && (item.subject === "Deutsch" || item.subject === "Mathe"))
    .sort((a, b) => a.subject.localeCompare(b.subject, "de") || a.workbook.localeCompare(b.workbook, "de", { numeric: true }) || Number(a.page) - Number(b.page));
  const assignments = (state.workbookAssignments || [])
    .filter((item) => item.classId === classId && item.active !== false)
    .sort((a, b) => String(b.createdAt || "").localeCompare(String(a.createdAt || "")));
  const defaultAssignmentId = defaultWorkbookCatalogIdForSubject("Deutsch", { classId }) || defaultWorkbookCatalogIdForSubject("Mathe", { classId }) || catalog[0]?.id || "";
  return `
    <section class="panel">
      <h2>Deutsch & Mathe-Zuweisung für Kinder</h2>
      <p class="message">Diese Zuweisungen erscheinen im Kinderbereich nur dann, wenn „Deutsch & Mathe-Zuweisungen anzeigen“ in der Kinderansicht aktiv ist.</p>
      <form class="inline-form" onsubmit="saveWorkbookAssignment(event)">
        ${renderTeacherMaterialPickerControl({
          targetId: "assignmentCatalogId",
          selectedId: defaultAssignmentId,
          label: "Aufgabe auswählen",
          classId
        })}
        <label class="field">Zuordnung
          <select class="select-input" id="assignmentMode">
            <option value="all">für alle Tiere</option>
            <option value="selected">für ausgewählte Tiere</option>
          </select>
        </label>
        ${groups.length ? `
          <label class="field">Tiergruppe als Auswahlhilfe
            <select class="select-input" onchange="applyAnimalGroupSelection(this.value, 'assignmentAnimal')">
              <option value="">Gruppe auswählen</option>
              ${groups.map((group) => `<option value="${escapeAttribute(group.id)}">${escapeHtml(group.name)}</option>`).join("")}
            </select>
          </label>
        ` : ""}
        <label class="field">Titel optional
          <input class="text-input" id="assignmentTitle" placeholder="z. B. Zusatz für diese Woche">
        </label>
        <label class="check-row">
          <input type="checkbox" id="assignmentAutoConfirm">
          fertige Kindmarkierung sofort in Fortschritt übernehmen
        </label>
        <div class="animal-checkbox-grid full-width">
          ${animals.map((animal) => `
            <label class="check-row">
              <input type="checkbox" name="assignmentAnimal" value="${escapeAttribute(animal.id)}">
              ${escapeHtml(animal.tierEmoji)} ${escapeHtml(animal.tierName)}
            </label>
          `).join("")}
        </div>
        <button class="primary" type="submit">Zuweisung speichern</button>
      </form>
      <div class="table-scroll">
        <table>
          <thead><tr><th>Aufgabe</th><th>Für</th><th>Status</th><th>Aktion</th></tr></thead>
          <tbody>
            ${assignments.map((assignment) => renderWorkbookAssignmentRow(assignment, animals)).join("") || `<tr><td colspan="4">Noch keine Zuweisung angelegt.</td></tr>`}
          </tbody>
        </table>
      </div>
    </section>
  `;
}

function renderWorkbookAssignmentRow(assignment, animals) {
  const catalog = workbookCatalogForClass(assignment.classId).find((item) => item.id === assignment.workbookCatalogId);
  const target = assignment.assignmentMode === "all" || !assignment.animalIds?.length
    ? "alle Tiere"
    : assignment.animalIds.map((id) => {
      const animal = animals.find((item) => item.id === id);
      return animal ? `${animal.tierEmoji} ${animal.tierName}` : "Tier";
    }).join(", ");
  const statuses = (state.workbookAssignmentStatuses || []).filter((item) => item.assignmentId === assignment.id);
  return `
    <tr>
      <td><strong>${escapeHtml(catalog ? workbookCatalogShortLabel(catalog) : "unbekannte Aufgabe")}</strong><br><span class="muted">${escapeHtml(catalog ? workbookCatalogFullLabel(catalog) : assignment.workbookCatalogId)}</span></td>
      <td>${escapeHtml(target)}</td>
      <td>${statuses.length ? escapeHtml(`${statuses.filter((item) => normalizeSimpleWorkStatus(item.status) === "fertig").length} fertig · ${statuses.filter((item) => normalizeSimpleWorkStatus(item.status) === "teilweise").length} begonnen/teilweise`) : "noch offen"}</td>
      <td><button class="danger small-button" type="button" onclick="deleteWorkbookAssignment('${escapeAttribute(assignment.id)}')">entfernen</button></td>
    </tr>
  `;
}

function renderActiveWorkbookMaterialsPanel() {
  const classId = getProgressClassId();
  const animals = animalsForClass(classId).filter((animal) => animal.aktiv);
  const groups = (state.animalGroups || []).filter((group) => group.classId === classId);
  const settings = activeWorkbookMaterialsForClass(classId);
  const classSchoolYear = activeClassSchoolYear(classId);
  return `
    <section class="panel">
      <h2>Aktives Arbeitsmaterial</h2>
      <p class="message">Lege hier fest, welches Material im Alltag zuerst vorgeschlagen wird. Das ist eine Voreinstellung, keine Sperre: Über „Anderes Material wählen“ bleibt die vollständige Auswahl erreichbar.</p>
      <form class="inline-form active-school-year-form" onsubmit="saveActiveClassSchoolYear(event)">
        <label class="field">Aktives Schuljahr der Klasse
          <select class="select-input" id="activeClassSchoolYear">
            ${SCHOOL_YEAR_OPTIONS.filter(([value]) => ["1", "2", "3", "4"].includes(value)).map(([value, label]) => `<option value="${escapeAttribute(value)}" ${classSchoolYear === value ? "selected" : ""}>${escapeHtml(label)}</option>`).join("")}
          </select>
        </label>
        <button class="primary" type="submit">Schuljahr speichern</button>
      </form>
      <div class="active-material-grid">
        <form class="active-material-card" onsubmit="saveActiveWorkbookMaterial(event, 'class', 'Deutsch', '', '')">
          <h3>Klassenstandard Deutsch</h3>
          ${renderActiveWorkbookMaterialSelects("class", "Deutsch", "", "")}
          <button class="primary" type="submit">Deutsch-Standard speichern</button>
        </form>
        <form class="active-material-card" onsubmit="saveActiveWorkbookMaterial(event, 'class', 'Mathe', '', '')">
          <h3>Klassenstandard Mathe</h3>
          ${renderActiveWorkbookMaterialSelects("class", "Mathe", "", "")}
          <button class="primary" type="submit">Mathe-Standard speichern</button>
        </form>
      </div>
    </section>

    <section class="panel">
      <h2>Gruppenabweichungen</h2>
      ${groups.length ? groups.map((group) => `
        <article class="active-material-row">
          <strong>${escapeHtml(group.name)}</strong>
          <form class="inline-form" onsubmit="saveActiveWorkbookMaterial(event, 'group', 'Deutsch', '', '${escapeAttribute(group.id)}')">
            ${renderActiveWorkbookMaterialSelects("group", "Deutsch", "", group.id)}
            <button class="small-button" type="submit">Deutsch speichern</button>
            <button class="secondary small-button" type="button" onclick="clearActiveWorkbookMaterial('group','Deutsch','', '${escapeAttribute(group.id)}')">Klassenstandard nutzen</button>
          </form>
          <form class="inline-form" onsubmit="saveActiveWorkbookMaterial(event, 'group', 'Mathe', '', '${escapeAttribute(group.id)}')">
            ${renderActiveWorkbookMaterialSelects("group", "Mathe", "", group.id)}
            <button class="small-button" type="submit">Mathe speichern</button>
            <button class="secondary small-button" type="button" onclick="clearActiveWorkbookMaterial('group','Mathe','', '${escapeAttribute(group.id)}')">Klassenstandard nutzen</button>
          </form>
        </article>
      `).join("") : `<div class="empty">Noch keine Gruppen angelegt.</div>`}
    </section>

    <section class="panel">
      <h2>Einzelkind-Abweichungen</h2>
      <p class="message">Einzelkind-Abweichungen überschreiben Gruppen und Klassenstandard.</p>
      <div class="table-scroll">
        <table>
          <thead><tr><th>Tier</th><th>Deutsch</th><th>Mathe</th></tr></thead>
          <tbody>
            ${animals.map((animal) => `
              <tr>
                <td><strong>${teacherAnimalLabel(animal)}</strong></td>
                <td>
                  ${renderActiveMaterialEffectiveSummary(animal, "Deutsch")}
                  <form class="inline-form compact-active-material-form" onsubmit="saveActiveWorkbookMaterial(event, 'animal', 'Deutsch', '${escapeAttribute(animal.id)}', '')">
                    ${renderActiveWorkbookMaterialSelects("animal", "Deutsch", animal.id, "")}
                    <button class="small-button" type="submit">speichern</button>
                    <button class="secondary small-button" type="button" onclick="clearActiveWorkbookMaterial('animal','Deutsch','${escapeAttribute(animal.id)}','')">Standard nutzen</button>
                  </form>
                </td>
                <td>
                  ${renderActiveMaterialEffectiveSummary(animal, "Mathe")}
                  <form class="inline-form compact-active-material-form" onsubmit="saveActiveWorkbookMaterial(event, 'animal', 'Mathe', '${escapeAttribute(animal.id)}', '')">
                    ${renderActiveWorkbookMaterialSelects("animal", "Mathe", animal.id, "")}
                    <button class="small-button" type="submit">speichern</button>
                    <button class="secondary small-button" type="button" onclick="clearActiveWorkbookMaterial('animal','Mathe','${escapeAttribute(animal.id)}','')">Standard nutzen</button>
                  </form>
                </td>
              </tr>
            `).join("") || `<tr><td colspan="3">Noch keine aktiven Tiere vorhanden.</td></tr>`}
          </tbody>
        </table>
      </div>
    </section>
  `;
}

function activeWorkbookMaterialsForClass(classId) {
  const today = formatFileDate(new Date());
  return (state.activeWorkbookMaterials || [])
    .filter((item) => item.classId === classId && item.active !== false)
    .filter((item) => (!item.validFrom || item.validFrom <= today) && (!item.validTo || item.validTo >= today));
}

function activeClassSchoolYear(classId = state.activeClassId) {
  const classItem = state.classes.find((item) => item.id === classId);
  return normalizeSchoolYear(classItem?.activeSchoolYear || inferSchoolYearFromClassName(classItem?.name || ""));
}

function effectiveActiveSchoolYear(classId, subject, { animalId = "", groupId = "" } = {}) {
  const override = explicitActiveWorkbookOverride(classId, subject, { animalId, groupId });
  return normalizeSchoolYear(override?.schoolYear || inferSchoolYearFromWorkbook(override?.workbook || "") || activeClassSchoolYear(classId));
}

function schoolYearLabel(value) {
  const normalized = normalizeSchoolYear(value);
  return SCHOOL_YEAR_OPTIONS.find(([option]) => option === normalized)?.[1] || (normalized ? `Schuljahr ${normalized}` : "ohne Schuljahr");
}

function schoolYearsForSelect(values) {
  const normalized = values.map(normalizeSchoolYear).filter(Boolean);
  const defaults = ["1", "2", "3", "4"];
  return uniqueInOrder([...normalized, ...defaults]).filter(Boolean);
}

function materialMatchesSchoolYear(item, schoolYear) {
  const selected = normalizeSchoolYear(schoolYear);
  if (!selected) return true;
  const itemYear = normalizeSchoolYear(item.schoolYear || "none");
  return itemYear === selected || itemYear === "cross";
}

function activeWorkbookSetting(classId, subject, { animalId = "", groupId = "" } = {}) {
  const settings = activeWorkbookMaterialsForClass(classId).filter((item) => item.subject === subject);
  if (animalId) {
    const individual = settings.find((item) => item.scope === "animal" && item.animalId === animalId);
    if (individual) return individual;
    const groupIds = (state.animalGroups || [])
      .filter((group) => group.classId === classId && group.animalIds?.includes(animalId))
      .map((group) => group.id);
    const groupSetting = settings.find((item) => item.scope === "group" && groupIds.includes(item.groupId));
    if (groupSetting) return groupSetting;
  }
  if (groupId) {
    const groupSetting = settings.find((item) => item.scope === "group" && item.groupId === groupId);
    if (groupSetting) return groupSetting;
  }
  return settings.find((item) => item.scope === "class") || null;
}

function explicitActiveWorkbookOverride(classId, subject, { animalId = "", groupId = "" } = {}) {
  const settings = activeWorkbookMaterialsForClass(classId).filter((item) => item.subject === subject);
  if (animalId) {
    const individual = settings.find((item) => item.scope === "animal" && item.animalId === animalId);
    if (individual) return individual;
    const groupIds = (state.animalGroups || [])
      .filter((group) => group.classId === classId && group.animalIds?.includes(animalId))
      .map((group) => group.id);
    const groupSetting = settings.find((item) => item.scope === "group" && groupIds.includes(item.groupId));
    if (groupSetting) return groupSetting;
  }
  if (groupId) return settings.find((item) => item.scope === "group" && item.groupId === groupId) || null;
  return null;
}

function activeWorkbookCatalogCandidates(subject, { animalId = "", classId = state.activeClassId, groupId = "" } = {}) {
  const setting = explicitActiveWorkbookOverride(classId, subject, { animalId, groupId })
    || (animalId || groupId ? null : activeWorkbookSetting(classId, subject, { animalId, groupId }));
  const schoolYear = effectiveActiveSchoolYear(classId, subject, { animalId, groupId });
  const items = workbookCatalogForClass(classId)
    .filter((item) => item.active !== false && item.subject === subject)
    .filter((item) => materialMatchesSchoolYear(item, schoolYear));
  const fallbackItems = workbookCatalogForClass(classId).filter((item) => item.active !== false && item.subject === subject);
  const scopedItems = items.length ? items : fallbackItems;
  if (!setting?.workbook) return scopedItems;
  const filtered = scopedItems.filter((item) => (
    item.workbook === setting.workbook
    && (!setting.section || materialPickerSection(item) === setting.section)
  ));
  return filtered.length ? filtered : scopedItems;
}

function defaultWorkbookCatalogIdForSubject(subject, { animalId = "", classId = state.activeClassId, groupId = "" } = {}) {
  return activeWorkbookCatalogCandidates(subject, { animalId, classId, groupId }).sort(sortWorkbookCatalogItems)[0]?.id || "";
}

function activeWorkbookCatalogIdSet(subject, { animalId = "", classId = state.activeClassId, groupId = "" } = {}) {
  return new Set(activeWorkbookCatalogCandidates(subject, { animalId, classId, groupId }).map((item) => item.id));
}

function activeWorkbookSettingLabel(setting) {
  if (!setting?.workbook) return "kein aktives Material festgelegt";
  return [schoolYearLabel(setting.schoolYear || inferSchoolYearFromWorkbook(setting.workbook)), setting.workbook, setting.section].filter(Boolean).join(" · ");
}

function activeWorkbookSettingScopeLabel(setting) {
  if (!setting) return "kein Klassenstandard";
  if (setting.scope === "animal") return "abweichend vom Klassenstandard";
  if (setting.scope === "group") return "Gruppenstandard";
  return "Klassenstandard";
}

function renderActiveMaterialEffectiveSummary(animal, subject) {
  const setting = activeWorkbookSetting(animal.classId || state.activeClassId, subject, { animalId: animal.id });
  return `
    <div class="active-material-summary">
      <strong>${escapeHtml(activeWorkbookSettingLabel(setting))}</strong>
      <span>${escapeHtml(activeWorkbookSettingScopeLabel(setting))}</span>
    </div>
  `;
}

function renderActiveWorkbookMaterialSelects(scope, subject, animalId = "", groupId = "") {
  const classId = getProgressClassId();
  const setting = activeWorkbookSetting(classId, subject, { animalId, groupId });
  const selectedSchoolYear = normalizeSchoolYear(setting?.schoolYear || activeClassSchoolYear(classId));
  const catalog = workbookCatalogForClass(classId)
    .filter((item) => item.active !== false && item.subject === subject)
    .filter((item) => materialMatchesSchoolYear(item, selectedSchoolYear));
  const fallbackCatalog = workbookCatalogForClass(classId).filter((item) => item.active !== false && item.subject === subject);
  const scopedCatalog = catalog.length ? catalog : fallbackCatalog;
  const workbooks = uniqueSorted(scopedCatalog.map((item) => item.workbook));
  const selectedWorkbook = setting?.workbook && workbooks.includes(setting.workbook) ? setting.workbook : workbooks[0] || "";
  const sections = uniqueInOrder(scopedCatalog.filter((item) => item.workbook === selectedWorkbook).map(materialPickerSection));
  const selectedSection = setting?.section && sections.includes(setting.section) ? setting.section : sections[0] || "";
  const key = activeWorkbookFormKey(scope, subject, animalId, groupId);
  return `
    <input type="hidden" name="subject" value="${escapeAttribute(subject)}">
    <label class="field compact-field">Schuljahr
      <select class="select-input" id="${escapeAttribute(key)}SchoolYear" onchange="syncActiveWorkbookWorkbooks('${escapeAttribute(key)}', '${escapeAttribute(subject)}')">
        ${SCHOOL_YEAR_OPTIONS.map(([value, label]) => `<option value="${escapeAttribute(value)}" ${selectedSchoolYear === value ? "selected" : ""}>${escapeHtml(label)}</option>`).join("")}
      </select>
    </label>
    <label class="field compact-field">Material
      <select class="select-input" id="${escapeAttribute(key)}Workbook" onchange="syncActiveWorkbookSections('${escapeAttribute(key)}', '${escapeAttribute(subject)}')">
        ${workbooks.map((workbook) => `<option value="${escapeAttribute(workbook)}" ${selectedWorkbook === workbook ? "selected" : ""}>${escapeHtml(workbook)}</option>`).join("")}
      </select>
    </label>
    <label class="field compact-field">Teil / Bereich
      <select class="select-input" id="${escapeAttribute(key)}Section" data-selected="${escapeAttribute(selectedSection)}">
        ${sections.map((section) => `<option value="${escapeAttribute(section)}" ${selectedSection === section ? "selected" : ""}>${escapeHtml(section)}</option>`).join("")}
      </select>
    </label>
    <label class="field compact-field">gültig ab optional
      <input class="text-input" type="date" id="${escapeAttribute(key)}From" value="${escapeAttribute(setting?.validFrom || "")}">
    </label>
    <label class="field compact-field">gültig bis optional
      <input class="text-input" type="date" id="${escapeAttribute(key)}To" value="${escapeAttribute(setting?.validTo || "")}">
    </label>
  `;
}

function activeWorkbookFormKey(scope, subject, animalId = "", groupId = "") {
  return `activeMat_${scope}_${subject}_${animalId || groupId || "class"}`.replace(/[^a-zA-Z0-9_]/g, "_");
}

function syncActiveWorkbookWorkbooks(key, subject) {
  const schoolYear = document.getElementById(`${key}SchoolYear`)?.value || "";
  const workbookSelect = document.getElementById(`${key}Workbook`);
  if (!workbookSelect) return;
  const catalog = workbookCatalogForClass(getProgressClassId())
    .filter((item) => item.active !== false && item.subject === subject)
    .filter((item) => materialMatchesSchoolYear(item, schoolYear));
  const fallbackCatalog = workbookCatalogForClass(getProgressClassId()).filter((item) => item.active !== false && item.subject === subject);
  const scopedCatalog = catalog.length ? catalog : fallbackCatalog;
  const workbooks = uniqueSorted(scopedCatalog.map((item) => item.workbook));
  workbookSelect.innerHTML = workbooks.map((workbook) => `<option value="${escapeAttribute(workbook)}">${escapeHtml(workbook)}</option>`).join("");
  workbookSelect.value = workbooks[0] || "";
  syncActiveWorkbookSections(key, subject);
}

function syncActiveWorkbookSections(key, subject) {
  const workbook = document.getElementById(`${key}Workbook`)?.value || "";
  const schoolYear = document.getElementById(`${key}SchoolYear`)?.value || "";
  const sectionSelect = document.getElementById(`${key}Section`);
  if (!sectionSelect) return;
  const catalog = workbookCatalogForClass(getProgressClassId())
    .filter((item) => item.active !== false && item.subject === subject && item.workbook === workbook)
    .filter((item) => materialMatchesSchoolYear(item, schoolYear));
  const sections = uniqueInOrder(catalog.map(materialPickerSection));
  const selected = sectionSelect.dataset.selected || "";
  sectionSelect.innerHTML = sections.map((section) => `<option value="${escapeAttribute(section)}" ${selected === section ? "selected" : ""}>${escapeHtml(section)}</option>`).join("");
  if (!sections.includes(sectionSelect.value)) sectionSelect.value = sections[0] || "";
  sectionSelect.dataset.selected = sectionSelect.value || "";
}

async function saveActiveWorkbookMaterial(event, scope, subject, animalId = "", groupId = "") {
  event.preventDefault();
  const classId = getProgressClassId();
  const key = activeWorkbookFormKey(scope, subject, animalId, groupId);
  const workbook = document.getElementById(`${key}Workbook`)?.value || "";
  const section = document.getElementById(`${key}Section`)?.value || "";
  const schoolYear = document.getElementById(`${key}SchoolYear`)?.value || activeClassSchoolYear(classId);
  if (!workbook) {
    globalMessage = "Bitte wähle ein Material aus.";
    render();
    return;
  }
  const timestamp = nowIso();
  const existing = (state.activeWorkbookMaterials || []).find((item) => (
    item.classId === classId
    && item.scope === scope
    && item.subject === subject
    && (scope !== "animal" || item.animalId === animalId)
    && (scope !== "group" || item.groupId === groupId)
  ));
  const nextSetting = {
    ...(existing || {}),
    id: existing?.id || makeId(),
    classId,
    subject,
    schoolYear,
    scope,
    animalId: scope === "animal" ? animalId : "",
    groupId: scope === "group" ? groupId : "",
    workbook,
    section,
    validFrom: document.getElementById(`${key}From`)?.value || "",
    validTo: document.getElementById(`${key}To`)?.value || "",
    active: true,
    createdAt: existing?.createdAt || timestamp,
    updatedAt: timestamp
  };
  const activeWorkbookMaterials = existing
    ? (state.activeWorkbookMaterials || []).map((item) => item.id === existing.id ? nextSetting : item)
    : [...(state.activeWorkbookMaterials || []), nextSetting];
  globalMessage = "Aktives Arbeitsmaterial wurde gespeichert.";
  await persistAndRender({ ...state, activeWorkbookMaterials });
}

async function saveActiveClassSchoolYear(event) {
  event.preventDefault();
  const classId = getProgressClassId();
  const activeSchoolYear = normalizeSchoolYear(document.querySelector("#activeClassSchoolYear")?.value || "");
  const classes = state.classes.map((item) => item.id === classId ? { ...item, activeSchoolYear } : item);
  globalMessage = "Aktives Schuljahr der Klasse wurde gespeichert.";
  await persistAndRender({ ...state, classes });
}

async function clearActiveWorkbookMaterial(scope, subject, animalId = "", groupId = "") {
  const timestamp = nowIso();
  const classId = getProgressClassId();
  const activeWorkbookMaterials = (state.activeWorkbookMaterials || []).map((item) => (
    item.classId === classId
    && item.scope === scope
    && item.subject === subject
    && (scope !== "animal" || item.animalId === animalId)
    && (scope !== "group" || item.groupId === groupId)
  ) ? { ...item, active: false, updatedAt: timestamp } : item);
  globalMessage = "Abweichung wurde entfernt.";
  await persistAndRender({ ...state, activeWorkbookMaterials });
}

function renderProgressTable(rows) {
  if (!rows.length) return `<div class="empty">Für diese Auswahl gibt es noch keine Einträge.</div>`;
  const showGroup = shouldShowGroupComparison();
  const showGoal = shouldShowGoalComparison();
  return `
    <div class="table-scroll">
      <table class="progress-table">
        <thead>
          <tr>
            <th>Tier</th><th>Fach</th><th>Material</th><th>erster Eintrag im Zeitraum</th><th>letzter Eintrag im Zeitraum</th>
            <th>niedrigste Seite</th><th>höchste Seite</th><th>Fortschritt</th><th>letzte Aktivität</th><th>offener Status</th>
            ${showGroup ? `<th>Vergleich zur Gruppe</th>` : ""}
            ${showGoal ? `<th>Soll-Seite</th><th>Abstand zum Soll</th>` : ""}
            <th>Hinweis</th>
          </tr>
        </thead>
        <tbody>
          ${rows.map((row) => `
            <tr>
              <td><button class="link-button" type="button" onclick="openProgressDetail('${row.animal.id}')">${teacherAnimalLabel(row.animal)}</button></td>
              <td>${escapeHtml(row.fach)}</td>
              <td>${escapeHtml(row.material)}</td>
              <td>${row.firstEntry ? escapeHtml(entryWorkLabel(row.firstEntry)) : "kein Eintrag"}</td>
              <td>${row.lastEntry ? escapeHtml(entryWorkLabel(row.lastEntry)) : "kein Eintrag"}</td>
              <td>${row.minPage == null ? "kein Eintrag" : `S. ${row.minPage}`}</td>
              <td>${row.maxPage == null ? "kein Eintrag" : `S. ${row.maxPage}`}</td>
              <td>${row.entryCount > 1 ? `+${row.progressPages}` : row.entryCount === 1 ? "nur ein Eintrag" : "kein Eintrag"}</td>
              <td>${row.lastActivity ? relativeActivity(row.lastActivity) : "kein Eintrag"}</td>
              <td>${progressStatusBadge(row)}</td>
              ${showGroup ? `<td>${escapeHtml(row.groupLabel)}</td>` : ""}
              ${showGoal ? `<td>${row.goal ? `S. ${row.goal.sollSeite}` : "kein Soll festgelegt"}</td><td>${escapeHtml(row.goalDistanceLabel)}</td>` : ""}
              <td>${renderHintBadges(row.hints)}</td>
            </tr>
          `).join("")}
        </tbody>
      </table>
    </div>
  `;
}

function renderAssessments(subjectFilter = assessmentSubjectFilter, options = {}) {
  const normalizedSubject = String(subjectFilter || "").trim();
  const excludeTypes = Array.isArray(options.excludeTypes) ? options.excludeTypes : [];
  const items = assessmentsForActiveClass()
    .filter((item) => !normalizedSubject || String(item.fach || "") === normalizedSubject)
    .filter((item) => !excludeTypes.includes(item.typ))
    .sort((a, b) => String(b.datum || "").localeCompare(String(a.datum || "")));
  const selected = items.find((item) => item.id === assessmentEditorId) || null;
  const subjectHeading = normalizedSubject ? ` · ${escapeHtml(normalizedSubject)}` : "";
  return `
    <section class="panel">
      <h2>Lernzielkontrollen${subjectHeading}</h2>
      <p class="message">Die Ergebnisse werden in der Kinderansicht nur den Tier-Pseudonymen zugeordnet. Optional hinterlegte Vornamen erscheinen ausschließlich im geschützten Lehrkraftbereich.</p>
      <div class="backup-actions">
        <button class="primary" type="button" onclick="openAssessmentForm()">Neue Lernzielkontrolle anlegen</button>
        <button class="secondary" type="button" onclick="renderAssessmentSummaryPrintView()">Gesamtübersicht als PDF</button>
        <button class="secondary" type="button" onclick="exportBeautifulExcel('active')">Excel-Export</button>
      </div>
    </section>
    ${assessmentFormOpen ? renderAssessmentForm() : ""}
    ${selected ? renderAssessmentResultsEditor(selected) : ""}
    <section class="panel">
      <h2>Übersicht aller angelegten Tests/Lernzielkontrollen</h2>
      ${items.length ? items.map((item) => `
        <article class="assessment-card">
          <div class="assessment-head">
            <strong>${escapeHtml(item.titel)}</strong>
            <span class="subject-chip ${subjectChipClass(item.fach)}">${escapeHtml(item.fach)}</span>
            <span>${item.datum ? formatGermanDate(item.datum) : "ohne Datum"}</span>
            <span>${escapeHtml(item.typ)}</span>
          </div>
          <p class="message">${escapeHtml(item.bereich || "ohne Bereich")} · ${escapeHtml(item.bewertungsart)}${assessmentMaxPoints(item) ? ` · max. ${escapeHtml(assessmentMaxPoints(item))} Punkte` : ""} · ${assessmentTasksFor(item.id).length} Aufgaben</p>
          ${item.notizKurz ? `<p class="message">${escapeHtml(item.notizKurz)}</p>` : ""}
          <p class="message">Eingetragene Ergebnisse: <strong>${assessmentResultsFor(item.id).filter((result) => result.status === "eingetragen").length}</strong></p>
          <div class="backup-actions">
            <button class="primary" type="button" onclick="openAssessmentResults('${item.id}')">Ergebnisse bearbeiten</button>
            <button class="secondary" type="button" onclick="renderAssessmentPrintView('${item.id}')">PDF erstellen</button>
            <button class="danger" type="button" onclick="deleteAssessment('${item.id}')">Löschen</button>
          </div>
        </article>
      `).join("") : `<div class="empty">Noch keine Lernzielkontrolle oder kein Test angelegt.</div>`}
    </section>
  `;
}

function renderTrainingOverview() {
  const animals = animalsForActiveClass().filter((animal) => animal.aktiv);
  const tasks = (state.trainingTasks || []).filter((task) => task.active !== false);
  const subjects = [...new Set(tasks.map((task) => task.subject).filter(Boolean))];
  const subcategories = [...new Set(tasks.map((task) => task.subcategory).filter(Boolean))];
  const rows = buildTrainingRowsForClass(state.activeClassId)
    .filter((row) => !trainingFilters.animalId || row.animalId === trainingFilters.animalId)
    .filter((row) => !trainingFilters.subject || row.subject === trainingFilters.subject)
    .filter((row) => !trainingFilters.area || row.trainingArea === trainingFilters.area)
    .filter((row) => !trainingFilters.subcategory || row.subcategory === trainingFilters.subcategory)
    .filter((row) => !trainingFilters.status || row.status === trainingFilters.status)
    .filter((row) => !trainingFilters.date || (row.completedAt && formatFileDate(new Date(row.completedAt)) === trainingFilters.date))
    .sort((a, b) => {
      if (a.status !== b.status) return a.status === "bearbeitet" ? -1 : 1;
      if (a.completedAt && b.completedAt) return new Date(b.completedAt) - new Date(a.completedAt);
      return a.tierName.localeCompare(b.tierName, "de") || a.taskCode.localeCompare(b.taskCode, "de");
    });
  return `
    <section class="panel">
      <div class="training-heading-actions">
        <div>
          <h2>Trainingszeit – Übersicht</h2>
          <p class="message">Hier sieht die Lehrkraft, welche Entdeckeraufgaben bereits bearbeitet wurden. Es werden nur Tier-Pseudonyme angezeigt.</p>
        </div>
        <div class="training-reset-box">
          <label class="field">Trainingszeit zurücksetzen für
            <select class="select-input" id="trainingResetAnimal">
              <option value="">Kind auswählen …</option>
              ${animals.map((animal) => `<option value="${escapeAttribute(animal.id)}">${escapeHtml(teacherAnimalLabel(animal))}</option>`).join("")}
            </select>
          </label>
          <button class="secondary danger-outline" type="button" onclick="resetTrainingForSelectedAnimal()">Zurücksetzen</button>
        </div>
      </div>
      <form class="filters" onsubmit="event.preventDefault();">
        <label class="field">Tier
          <select class="select-input" onchange="setTrainingFilter('animalId', this.value)">
            <option value="">alle Tiere</option>
            ${animals.map((animal) => `<option value="${animal.id}" ${trainingFilters.animalId === animal.id ? "selected" : ""}>${escapeHtml(animal.tierEmoji)} ${escapeHtml(animal.tierName)}</option>`).join("")}
          </select>
        </label>
        <label class="field">Fach
          <select class="select-input" onchange="setTrainingFilter('subject', this.value)">
            <option value="">alle Aufgaben</option>
            ${subjects.map((subject) => `<option value="${subject}" ${trainingFilters.subject === subject ? "selected" : ""}>${subject}</option>`).join("")}
          </select>
        </label>
        <label class="field">Bereich
          <select class="select-input" onchange="setTrainingFilter('area', this.value)">
            <option value="">alle Bereiche</option>
            ${["Schule", "OGS/Zuhause"].map((area) => `<option value="${area}" ${trainingFilters.area === area ? "selected" : ""}>${area}</option>`).join("")}
          </select>
        </label>
        <label class="field">Unterbereich
          <select class="select-input" onchange="setTrainingFilter('subcategory', this.value)">
            <option value="">alle Unterbereiche</option>
            ${subcategories.map((subcategory) => `<option value="${escapeAttribute(subcategory)}" ${trainingFilters.subcategory === subcategory ? "selected" : ""}>${escapeHtml(subcategory)}</option>`).join("")}
          </select>
        </label>
        <label class="field">Status
          <select class="select-input" onchange="setTrainingFilter('status', this.value)">
            ${["bearbeitet", "offen", ""].map((status) => `<option value="${status}" ${trainingFilters.status === status ? "selected" : ""}>${status || "alle"}</option>`).join("")}
          </select>
        </label>
        <label class="field">Datum
          <input class="text-input" type="date" value="${escapeAttribute(trainingFilters.date)}" onchange="setTrainingFilter('date', this.value)">
        </label>
      </form>
    </section>
    <section class="panel">
      <h2>Entdeckeraufgaben</h2>
      <p class="message">${rows.filter((row) => row.status === "bearbeitet").length} bearbeitet · ${rows.filter((row) => row.status === "offen").length} offen · ${tasks.length} Aufgaben</p>
      <div class="table-scroll">
        <table class="training-overview-table">
          <thead>
            <tr><th>Tier</th><th>Bereich</th><th>Unterbereich</th><th>Aufgaben-Code</th><th>Fach</th><th>Aufgabentext</th><th>Datum</th><th>Uhrzeit</th><th>Status</th><th>Aktion</th></tr>
          </thead>
          <tbody>
            ${rows.map((row) => `
              <tr class="${row.status === "offen" ? "muted-row" : ""}">
                <td><strong>${teacherAnimalLabel(row)}</strong></td>
                <td>${escapeHtml(row.trainingArea)}</td>
                <td>${escapeHtml(row.subcategory || "–")}</td>
                <td>${escapeHtml(row.taskCode)}</td>
                <td>${escapeHtml(row.subject)}</td>
                <td>${escapeHtml(row.taskText)}</td>
                <td>${row.completedAt ? formatGermanDate(row.completedAt) : "–"}</td>
                <td>${row.completedAt ? formatTime(row.completedAt) : "–"}</td>
                <td>${row.status === "bearbeitet" ? `<span class="badge done">bearbeitet</span>` : `<span class="badge stale">offen</span>`}</td>
                <td>${row.status === "bearbeitet" ? `<button class="small-button" type="button" onclick="resetTrainingCompletion('${row.animalId}', '${escapeAttribute(row.taskCode)}')">Aufgabe zurücksetzen</button>` : "–"}</td>
              </tr>
            `).join("") || `<tr><td colspan="10">Keine passenden Trainingsaufgaben gefunden.</td></tr>`}
          </tbody>
        </table>
      </div>
    </section>
  `;
}

function setTrainingFilter(field, value) {
  trainingFilters = { ...trainingFilters, [field]: value };
  render();
}

function renderWeeklyPlans() {
  const plans = weeklyPlansForActiveClass().sort((a, b) => String(b.validFrom || b.createdAt || "").localeCompare(String(a.validFrom || a.createdAt || "")));
  const editorPlan = weeklyPlanEditorId ? plans.find((plan) => plan.id === weeklyPlanEditorId) : null;
  const section = weeklyPlanSection || "current";
  const childWeekVisible = childViewSettings().showWeek;
  const animals = animalsForActiveClass().filter((animal) => animal.aktiv);
  const focusAnimal = animals.find((animal) => animal.id === weeklyPlanFocusAnimalId) || null;
  return `
    <section class="panel">
      <h2>Wochenpläne</h2>
      <p class="message">Der Wochenplan ist nur für Deutsch- und Mathe-Arbeitshefte/Lehrwerke sowie freie Aufgaben gedacht. Die Entdeckeraufgaben bleiben ein eigener Bereich.</p>
      ${childWeekVisible ? "" : `<p class="message error">Hinweis: „Meine Woche“ ist in der Kinderansicht gerade ausgeblendet. Kinder können gespeicherte Wochenpläne erst sehen, wenn diese Einstellung aktiv ist.</p>`}
      <div class="weekly-toolbar">
        <label class="field">Wochenplan-Bereich
          <select class="select-input" onchange="setWeeklyPlanFocus(this.value)">
            <option value="" ${focusAnimal ? "" : "selected"}>Klassenwochenplan</option>
            ${animals.map((animal) => `<option value="${escapeAttribute(animal.id)}" ${focusAnimal?.id === animal.id ? "selected" : ""}>${escapeHtml(animal.tierEmoji)} ${escapeHtml(animal.tierName)}</option>`).join("")}
          </select>
        </label>
        <label class="field">Wochenplan öffnen
          <select class="select-input" onchange="openWeeklyPlanFromDropdown(this.value)">
            <option value="">Plan auswählen</option>
            ${plans.map((plan) => `<option value="${escapeAttribute(plan.id)}" ${weeklyPlanEditorId === plan.id ? "selected" : ""}>${escapeHtml(weeklyPlanSelectLabel(plan))}</option>`).join("")}
          </select>
        </label>
        <button class="primary weekly-new-button" type="button" onclick="newWeeklyPlan()">+ Neuer Wochenplan</button>
      </div>
      <div class="section-tabs weekly-section-tabs">
        ${[
          ["current", "Aktuelle Woche"],
          ["create", "Wochenplan erstellen"],
          ["templates", "Alle Pläne"],
          ["catalog", "Arbeitsheft-Katalog"]
        ].map(([id, label]) => `<button class="small-button ${section === id ? "active" : ""}" type="button" onclick="setWeeklyPlanSection('${id}')">${label}</button>`).join("")}
      </div>
    </section>
    ${section === "current" ? renderWeeklyCurrent(plans, focusAnimal) : ""}
    ${section === "create" ? renderWeeklyPlanEditor(editorPlan, focusAnimal) : ""}
    ${section === "templates" ? renderWeeklyTemplates(plans) : ""}
    ${section === "catalog" ? renderWorkbookCatalogManager() : ""}
    ${renderWeeklyCatalogPicker()}
    ${renderWeeklyPrintDialog()}
  `;
}

function openWeeklyPlanFromDropdown(planId) {
  if (!planId) return;
  editWeeklyPlan(planId);
}

async function setWeeklyPlanFocus(animalId) {
  if (weeklyPlanSection === "create") {
    weeklyPlanDraft = collectWeeklyPlanDraftFromDom();
    if (!(await lkSaveWeeklyEditorBeforeSwitch("vor Kindwechsel"))) return;
  }
  weeklyPlanFocusAnimalId = animalId || "";
  weeklyOverrideAnimalId = animalId || weeklyOverrideAnimalId;
  render();
}

async function setWeeklyPlanSection(section) {
  if (weeklyPlanSection === "create") {
    weeklyPlanDraft = collectWeeklyPlanDraftFromDom();
    if (!(await lkSaveWeeklyEditorBeforeSwitch("vor Ansichtswechsel"))) return;
  }
  weeklyPlanSection = section;
  if (section === "create" && !weeklyPlanEditorId) weeklyPlanEditorId = "";
  render();
}

function renderWeeklyCurrent(plans, focusAnimal = null) {
  const visiblePlans = focusAnimal ? plans.filter((plan) => weeklyPlanAppliesToAnimal(plan, focusAnimal.id)) : plans;
  const currentPlans = visiblePlans.filter((plan) => weeklyPlanIsCurrent(plan));
  const relevantFallback = [];
  if (!currentPlans.length) {
    if (focusAnimal) {
      const selected = selectRelevantWeeklyPlan(visiblePlans, formatFileDate(new Date()), focusAnimal.id);
      if (selected) relevantFallback.push(selected);
    } else {
      const seen = new Set();
      animalsForActiveClass().filter((animal) => animal.aktiv).forEach((animal) => {
        const selected = selectRelevantWeeklyPlan(visiblePlans.filter((plan) => weeklyPlanAppliesToAnimal(plan, animal.id)), formatFileDate(new Date()), animal.id);
        if (selected && !seen.has(selected.id)) {
          seen.add(selected.id);
          relevantFallback.push(selected);
        }
      });
    }
  }
  const displayPlans = currentPlans.length ? currentPlans : relevantFallback;
  const title = focusAnimal ? `Aktuelle Woche für ${focusAnimal.tierEmoji} ${focusAnimal.tierName}` : "Aktuelle Woche";
  return `
    <section class="panel">
      <h2>${escapeHtml(title)}</h2>
      ${displayPlans.length
        ? `${currentPlans.length ? "" : `<p class="message">Heute ist kein Plan mit laufendem Zeitraum aktiv. Angezeigt wird der zuletzt relevante datierte Plan.</p>`}${displayPlans.map((plan) => renderWeeklyPlanSummaryCard(plan)).join("")}`
        : `<div class="empty">Für diese Woche ist noch kein Wochenplan aktiv.</div>`}
    </section>
    ${displayPlans.length ? renderWeeklyPlanStatusOverview(displayPlans) : ""}
  `;
}

function renderWeeklyTemplates(plans) {
  const sorted = [...plans].sort((a, b) => String(b.validFrom || b.createdAt || "").localeCompare(String(a.validFrom || a.createdAt || "")));
  const current = sorted.filter((plan) => weeklyPlanIsCurrent(plan));
  const other = sorted.filter((plan) => !weeklyPlanIsCurrent(plan));
  return `
    <section class="panel">
      <h2>Alle gespeicherten Wochenpläne</h2>
      <p class="message">Hier findest du auch bereits abgeschlossene oder ältere Wochenpläne. Gelöschte Pläne werden nicht mehr angezeigt.</p>
      <div class="backup-actions">
        <button class="primary" type="button" onclick="newWeeklyPlan()">Neuen Wochenplan erstellen</button>
      </div>
      ${current.length ? `<h3>Aktuell</h3>${current.map(renderWeeklyPlanSummaryCard).join("")}` : ""}
      ${other.length ? `<h3>Frühere / weitere Pläne</h3>${other.map(renderWeeklyPlanSummaryCard).join("")}` : ""}
      ${sorted.length ? "" : `<div class="empty">Noch kein Wochenplan angelegt.</div>`}
    </section>
  `;
}

function renderWeeklyPlanSummaryCard(plan) {
  const isOpenInEditor = weeklyPlanEditorId === plan.id;
  const visibility = weeklyPlanChildVisibility(plan);
  return `
    <article class="weekly-plan-card ${isOpenInEditor ? "selected" : ""}">
      <div>
        <h3>${escapeHtml(plan.title)}</h3>
        ${isOpenInEditor ? `<span class="weekly-editor-badge">Gerade im Editor geöffnet</span>` : ""}
        <span class="weekly-visibility-badge ${visibility.visible ? "visible" : "hidden-state"}">${escapeHtml(visibility.label)}</span>
        <p class="message">${escapeHtml(weeklyPlanPeriodLabel(plan))} · ${plan.assignmentMode === "all" ? "Standard für die ganze Klasse" : `${plan.animalIds.length} ausgewählte Tiere`} · Abweichungen: ${Object.keys(plan.overrides || {}).length}</p>
        ${visibility.detail ? `<p class="message">${escapeHtml(visibility.detail)}</p>` : ""}
        ${plan.note ? `<p class="message">${escapeHtml(plan.note)}</p>` : ""}
      </div>
      <div class="backup-actions">
        <button class="primary" type="button" onclick="editWeeklyPlan('${plan.id}')">Bearbeiten</button>
        <button class="primary" type="button" onclick="openWeeklyPrintDialog('${plan.id}')">Wochenplan drucken</button>
        <button class="secondary" type="button" onclick="copyWeeklyPlan('${plan.id}')">Wochenplan kopieren</button>
        <button class="danger" type="button" onclick="deleteWeeklyPlan('${plan.id}')">Löschen</button>
      </div>
    </article>
  `;
}

function renderWorkbookCatalogManager() {
  const items = workbookCatalogForActiveClass().sort((a, b) => a.subject.localeCompare(b.subject, "de") || a.workbook.localeCompare(b.workbook, "de", { numeric: true }) || String(a.part || "").localeCompare(String(b.part || ""), "de", { numeric: true }) || Number(a.page) - Number(b.page));
  return `
    <section class="panel">
      <h2>Arbeitshefte / Lehrwerke verwalten</h2>
      <p class="message">Einträge mit nur einer Startseite werden automatisch bis zur Seite vor dem nächsten Thema ergänzt. Über „bearbeiten“ kannst du Startseite, Endseite und Anzeige jederzeit korrigieren.</p>
      ${renderWorkbookCatalogOverview(items)}
      <form class="weekly-catalog-form" onsubmit="addWorkbookCatalogItem(event)">
        <label class="field">Schuljahr / Klassenstufe
          <select class="select-input" id="catalogSchoolYear">
            ${SCHOOL_YEAR_OPTIONS.map(([value, label]) => `<option value="${escapeAttribute(value)}" ${(activeClassSchoolYear(state.activeClassId) || "none") === value ? "selected" : ""}>${escapeHtml(label)}</option>`).join("")}
          </select>
        </label>
        <label class="field">Fach
          <select class="select-input" id="catalogSubject">
            <option>Deutsch</option>
            <option>Mathe</option>
          </select>
        </label>
        <label class="field">Lehrwerk / Arbeitsheft
          <input class="text-input" id="catalogWorkbook" placeholder="ABC der Tiere">
        </label>
        <label class="field">Teil
          <input class="text-input" id="catalogPart" placeholder="Teil A / Teil 1">
        </label>
        <label class="field">Bereich / Thema
          <input class="text-input" id="catalogArea" placeholder="Wir sind in Klasse 2">
        </label>
        <label class="field">Art
          <input class="text-input" id="catalogCategory" placeholder="optional, z. B. Arbeitsheft oder Thema">
        </label>
        <label class="field">Seite
          <input class="text-input" id="catalogPage" inputmode="numeric" placeholder="15" oninput="this.value=this.value.replace(/[^0-9]/g,'')">
        </label>
        <label class="field">bis Seite optional
          <input class="text-input" id="catalogPageEnd" inputmode="numeric" placeholder="22" oninput="this.value=this.value.replace(/[^0-9]/g,'')">
        </label>
        <label class="field">Thema / kurzer Inhalt
          <input class="text-input" id="catalogTitle" placeholder="Eine Infotafel gestalten">
        </label>
        <label class="field">Kompetenz optional
          <input class="text-input" id="catalogCompetence" placeholder="Lesen / Schreiben">
        </label>
        <label class="field">Bemerkung optional
          <input class="text-input" id="catalogNote">
        </label>
        <button class="primary" type="submit">Eintrag hinzufügen</button>
      </form>
      <div class="table-scroll">
        <table>
          <thead><tr><th>Schuljahr</th><th>Fach</th><th>Lehrwerk</th><th>Teil</th><th>Bereich</th><th>Art</th><th>Seitenbereich</th><th>Thema</th><th>Aktion</th></tr></thead>
          <tbody>
            ${items.map((item) => `
              <tr>
                <td>${escapeHtml(schoolYearLabel(item.schoolYear))}</td>
                <td>${escapeHtml(item.subject)}</td>
                <td>${escapeHtml(item.workbook)}</td>
                <td>${escapeHtml(item.part || "–")}</td>
                <td>${escapeHtml(item.area || "–")}</td>
                <td>${escapeHtml(item.category || "–")}</td>
                <td>${escapeHtml(pageRangeLabel(item))}</td>
                <td>${escapeHtml(item.title || "–")}</td>
                <td>
                  <button class="small-button" type="button" onclick="editWorkbookCatalogItem('${item.id}')">bearbeiten</button>
                  <button class="danger small-button" type="button" onclick="deleteWorkbookCatalogItem('${item.id}')">löschen</button>
                </td>
              </tr>
            `).join("") || `<tr><td colspan="9">Noch keine Einträge vorhanden.</td></tr>`}
          </tbody>
        </table>
      </div>
    </section>
  `;
}

function renderWorkbookCatalogOverview(items) {
  const subjects = ["Deutsch", "Mathe"];
  return `
    <div class="catalog-overview-grid">
      ${subjects.map((subject) => {
        const subjectItems = items.filter((item) => item.subject === subject && item.active !== false);
        const workbooks = [...new Set(subjectItems.map((item) => item.workbook).filter(Boolean))];
        return `
          <div class="catalog-overview">
            <h3>${escapeHtml(subject)}</h3>
            ${workbooks.map((workbook) => renderWorkbookAccordion(workbook, subjectItems.filter((item) => item.workbook === workbook))).join("") || `<p class="empty">Noch kein Material hinterlegt.</p>`}
            <button class="secondary" type="button" onclick="focusWorkbookCatalogForm('${subject}')">+ Material hinzufügen</button>
          </div>
        `;
      }).join("")}
    </div>
  `;
}

function renderWorkbookAccordion(workbook, items) {
  const parts = [...new Set(items.map((item) => item.part || "Ohne Teil"))];
  return `
    <details class="catalog-accordion">
      <summary>${escapeHtml(workbook)}</summary>
      ${parts.map((part) => {
        const partItems = items.filter((item) => (item.part || "Ohne Teil") === part);
        const areas = [...new Set(partItems.map((item) => item.area || item.title || "Ohne Bereich"))];
        return `
          <details class="catalog-accordion nested">
            <summary>${escapeHtml(part)}</summary>
            ${areas.map((area) => {
              const areaItems = partItems.filter((item) => (item.area || item.title || "Ohne Bereich") === area);
              return `
                <details class="catalog-accordion nested">
                  <summary>${escapeHtml(area)}</summary>
                  <ul class="catalog-item-list">
                    ${areaItems.map((item) => `
                      <li>
                        <strong>${escapeHtml(pageRangeLabel(item))}</strong>
                        <span>${escapeHtml(item.title || item.competence || item.category || "Eintrag")}</span>
                      </li>
                    `).join("")}
                  </ul>
                </details>
              `;
            }).join("")}
          </details>
        `;
      }).join("")}
    </details>
  `;
}

function weeklyCarryoverForAnimal(animalId, draft = {}) {
  const draftId = draft.id || "";
  const draftFrom = draft.validFrom || "";
  const candidates = weeklyPlansForAnimal(animalId)
    .filter((plan) => plan.id !== draftId)
    .filter((plan) => !draftFrom || !plan.validFrom || plan.validFrom < draftFrom)
    .sort((a, b) => String(b.validTo || b.validFrom || b.createdAt || "").localeCompare(String(a.validTo || a.validFrom || a.createdAt || "")));
  const previous = candidates[0];
  if (!previous) return null;
  const rows = [];
  // Ältere Pläne können Aufgaben unter „Woche“ oder unter einzelnen Tagen gespeichert haben.
  // Deshalb immer beide Varianten prüfen. Ein fehlender Status bedeutet ausdrücklich „offen“.
  const days = ["Woche", "Montag", "Dienstag", "Mittwoch", "Donnerstag", "Freitag"];
  const seen = new Set();
  days.forEach((day) => {
    weeklyPlanItemsForDay(previous, day, animalId).forEach((item) => {
      const key = `${day}::${item.field}`;
      if (seen.has(key)) return;
      seen.add(key);
      const status = weeklyPlanItemStatus(previous.id, animalId, day, item.field);
      if (status === "fertig") return;
      rows.push({ day, item, status: status || "offen" });
    });
  });
  return { plan: previous, rows };
}


function lkPreviousStatusRecord(planId, animalId, day, item) {
  if (!item) return null;
  const statuses = (state.weeklyPlanStatuses || [])
    .filter((row) => row.planId === planId && row.animalId === animalId && row.day === day)
    .sort((a, b) => new Date(b.updatedAt || b.createdAt || 0) - new Date(a.updatedAt || a.createdAt || 0));

  const exact = statuses.find((row) => row.field === item.field);
  if (exact) return exact;

  if (item.workbookCatalogId) {
    const byCatalog = statuses.find((row) => row.workbookCatalogId && row.workbookCatalogId === item.workbookCatalogId);
    if (byCatalog) return byCatalog;
  }

  const subject = String(item.field || "").split(":")[0];
  const legacy = statuses.filter((row) => row.field === subject || row.field === item.label);
  if (legacy.length === 1) return legacy[0];

  if (item.freeText) {
    const byText = statuses.find((row) => row.freeText && String(row.freeText).trim() === String(item.freeText).trim());
    if (byText) return byText;
  }

  return null;
}

function lkPreviousItemStatus(plan, animalId, day, item) {
  const record = lkPreviousStatusRecord(plan.id, animalId, day, item);
  if (record) return normalizeSimpleWorkStatus(record.status || "offen");

  const linked = (state.entries || [])
    .filter((entry) => entry.classId === plan.classId)
    .filter((entry) => entry.tierID === animalId)
    .filter((entry) => entry.weeklyPlanId === plan.id)
    .filter((entry) => (
      (entry.weeklyPlanDay === day && entry.weeklyPlanField === item.field)
      || (item.workbookCatalogId && entry.workbookCatalogId === item.workbookCatalogId)
    ))
    .sort((a, b) => new Date(b.updatedAt || b.datumUhrzeit || 0) - new Date(a.updatedAt || a.datumUhrzeit || 0))[0];

  if (linked) return normalizeSimpleWorkStatus(linked.workStatus || linked.status || "fertig");
  return "offen";
}

function lkPreviousWeekResultForAnimal(animalId, draft = {}) {
  const draftId = draft.id || "";
  const draftFrom = draft.validFrom || "";
  const previous = weeklyPlansForAnimal(animalId)
    .filter((plan) => plan.id !== draftId)
    .filter((plan) => !draftFrom || !plan.validFrom || plan.validFrom < draftFrom)
    .sort((a, b) => String(b.validTo || b.validFrom || b.createdAt || "").localeCompare(String(a.validTo || a.validFrom || a.createdAt || "")))[0];

  if (!previous) return null;

  const rows = [];
  const seen = new Set();
  ["Woche", "Montag", "Dienstag", "Mittwoch", "Donnerstag", "Freitag"].forEach((day) => {
    weeklyPlanItemsForDay(previous, day, animalId).forEach((item) => {
      const key = `${day}::${item.field}`;
      if (seen.has(key)) return;
      seen.add(key);
      rows.push({ day, item, status: lkPreviousItemStatus(previous, animalId, day, item) });
    });
  });

  const counts = rows.reduce((acc, row) => {
    if (row.status === "fertig") acc.fertig += 1;
    else if (row.status === "teilweise") acc.teilweise += 1;
    else acc.offen += 1;
    return acc;
  }, { fertig: 0, teilweise: 0, offen: 0 });

  return { plan: previous, rows, counts };
}

function lkPreviousStatusMeta(status) {
  if (status === "fertig") return { icon: "✓", label: "fertig", cls: "done" };
  if (status === "teilweise") return { icon: "◐", label: "teilweise", cls: "partial" };
  return { icon: "○", label: "offen", cls: "open" };
}

function renderPreviousWeekPlanningBasis(draft, animals) {
  if (!animals?.length) return "";

  const rows = animals.map((animal) => ({
    animal,
    result: lkPreviousWeekResultForAnimal(animal.id, draft)
  }));

  if (!rows.some((row) => row.result)) return "";

  return `
    <section class="lk-prev-week-basis">
      <div class="lk-prev-week-head">
        <div>
          <span class="lk-prev-week-kicker">Planungsgrundlage</span>
          <h3>Ergebnisse der vorherigen Woche</h3>
          <p>Zum Nachschauen während der Planung. Ein Kind anklicken, um die Aufgaben zu sehen.</p>
        </div>
      </div>

      <div class="lk-prev-week-list">
        ${rows.map(({ animal, result }) => {
          if (!result) {
            return `
              <div class="lk-prev-week-child lk-prev-week-empty">
                <strong>${escapeHtml(animal.tierEmoji)} ${escapeHtml(animal.tierName)}</strong>
                <span>Keine Vorwoche gefunden</span>
              </div>
            `;
          }

          const period = weeklyPlanPeriodLabel(result.plan);
          return `
            <details class="lk-prev-week-child">
              <summary>
                <div>
                  <strong>${escapeHtml(animal.tierEmoji)} ${escapeHtml(animal.tierName)}</strong>
                  <small>${escapeHtml(period || result.plan.title || "Vorwoche")}</small>
                </div>
                <div class="lk-prev-week-counts">
                  <span class="done">✓ ${result.counts.fertig}</span>
                  <span class="partial">◐ ${result.counts.teilweise}</span>
                  <span class="open">○ ${result.counts.offen}</span>
                </div>
              </summary>
              <div class="lk-prev-week-tasks">
                ${result.rows.map(({ day, item, status }) => {
                  const meta = lkPreviousStatusMeta(status);
                  const taskText = item.text || item.detail || item.label || "Aufgabe";
                  return `
                    <div class="lk-prev-week-task">
                      <span class="lk-prev-week-state ${meta.cls}">${meta.icon}</span>
                      <div>
                        <strong>${escapeHtml(taskText)}</strong>
                        <small>${day === "Woche" ? "Ganze Woche" : escapeHtml(day)} · ${escapeHtml(meta.label)}</small>
                      </div>
                    </div>
                  `;
                }).join("") || `<div class="lk-prev-week-none">Keine Aufgaben gespeichert.</div>`}
              </div>
            </details>
          `;
        }).join("")}
      </div>
    </section>
  `;
}


function lkWeekWindow(offsetWeeks = 0) {
  const now = new Date();
  const day = now.getDay();
  const mondayOffset = day === 0 ? -6 : 1 - day;
  const start = new Date(now.getFullYear(), now.getMonth(), now.getDate() + mondayOffset + (offsetWeeks * 7));
  const end = new Date(start.getFullYear(), start.getMonth(), start.getDate() + 6);
  return { start, end, startKey: formatFileDate(start), endKey: formatFileDate(end), label: `${new Intl.DateTimeFormat("de-DE", { day: "2-digit", month: "2-digit" }).format(start)}–${new Intl.DateTimeFormat("de-DE", { day: "2-digit", month: "2-digit" }).format(end)}` };
}
function lkPlanForAnimalInWeek(animalId, offsetWeeks = 0) {
  const window = lkWeekWindow(offsetWeeks);
  return weeklyPlansForAnimal(animalId).filter((plan) => {
    const from = plan.validFrom || plan.validTo || "";
    const to = plan.validTo || plan.validFrom || "";
    if (!from && !to) return false;
    return (!from || from <= window.endKey) && (!to || to >= window.startKey);
  }).sort((a,b)=>{
    const audience = weeklyPlanAudiencePriority(b, animalId) - weeklyPlanAudiencePriority(a, animalId);
    if (audience) return audience;
    return String(b.updatedAt||b.createdAt||b.validFrom||"").localeCompare(String(a.updatedAt||a.createdAt||a.validFrom||""));
  })[0] || null;
}
function lkWeekResultForAnimal(animalId, plan, future = false) {
  if (!plan) return null;
  const rows=[]; const seen=new Set();
  ["Woche","Montag","Dienstag","Mittwoch","Donnerstag","Freitag"].forEach((day)=>{
    weeklyPlanItemsForDay(plan,day,animalId).forEach((item)=>{
      const key=`${day}::${item.field}`; if(seen.has(key)) return; seen.add(key);
      rows.push({day,item,status:future?"geplant":lkPreviousItemStatus(plan,animalId,day,item)});
    });
  });
  if (future) return {plan,rows,counts:{geplant:rows.length}};
  const counts=rows.reduce((acc,row)=>{ if(row.status==="fertig") acc.fertig++; else if(row.status==="teilweise") acc.teilweise++; else acc.offen++; return acc; },{fertig:0,teilweise:0,offen:0});
  return {plan,rows,counts};
}
function lkWorkStatusRowsForPeriod(animals, period) {
  const offset=period==="previous"?-1:period==="next"?1:0; const future=period==="next";
  return animals.map((animal)=>{ const plan=lkPlanForAnimalInWeek(animal.id,offset); return {animal,result:plan?lkWeekResultForAnimal(animal.id,plan,future):null}; });
}
function lkWorkStatusPeriodLabel(period){ if(period==="previous") return "Vorherige Woche"; if(period==="next") return "Nächste Woche"; return "Aktuelle Woche"; }
function renderWeeklyWorkStatusPeriod(animals, period) {
  const rows=lkWorkStatusRowsForPeriod(animals,period); const future=period==="next"; const week=lkWeekWindow(period==="previous"?-1:future?1:0);
  if(!rows.some((row)=>row.result)) return `<div class="weekly-work-status-empty"><strong>${escapeHtml(lkWorkStatusPeriodLabel(period))}</strong><span>${escapeHtml(week.label)}</span><p>Für diese Woche ist noch kein Wochenplan vorhanden.</p></div>`;
  return `<div class="weekly-work-status-period"><div class="weekly-work-status-period-head"><div><strong>${escapeHtml(lkWorkStatusPeriodLabel(period))}</strong><span>${escapeHtml(week.label)}</span></div>${future?`<span class="weekly-work-status-teacher-only">Nur für Lehrkräfte</span>`:""}</div><div class="weekly-work-status-children">${rows.map(({animal,result})=>{
    if(!result) return `<div class="weekly-work-status-child no-data"><div><strong>${escapeHtml(animal.tierEmoji)} ${escapeHtml(animal.tierName)}</strong><small>Kein Plan für diese Woche</small></div></div>`;
    const label=weeklyPlanPeriodLabel(result.plan)||result.plan.title||"Wochenplan";
    return `<details class="weekly-work-status-child"><summary><div class="weekly-work-status-child-name"><strong>${escapeHtml(animal.tierEmoji)} ${escapeHtml(animal.tierName)}</strong><small>${escapeHtml(label)}</small></div>${future?`<div class="weekly-work-status-counts future"><span>${result.counts.geplant} geplant</span></div>`:`<div class="weekly-work-status-counts"><span class="done">✓ ${result.counts.fertig}</span><span class="partial">◐ ${result.counts.teilweise}</span><span class="open">○ ${result.counts.offen}</span></div>`}</summary><div class="weekly-work-status-tasks">${result.rows.length?result.rows.map(({day,item,status})=>{const task=item.text||item.detail||item.label||"Aufgabe"; if(future) return `<div class="weekly-work-status-task"><span class="weekly-work-status-state planned">→</span><div><strong>${escapeHtml(task)}</strong><small>${day==="Woche"?"Ganze Woche":escapeHtml(day)} · geplant</small></div></div>`; const meta=lkPreviousStatusMeta(status); return `<div class="weekly-work-status-task"><span class="weekly-work-status-state ${meta.cls}">${meta.icon}</span><div><strong>${escapeHtml(task)}</strong><small>${day==="Woche"?"Ganze Woche":escapeHtml(day)} · ${escapeHtml(meta.label)}</small></div></div>`;}).join(""):`<div class="weekly-work-status-none">Keine Aufgaben gespeichert.</div>`}</div></details>`;
  }).join("")}</div></div>`;
}
function renderWeeklyWorkStatusPanel(animals) {
  if(!animals?.length) return "";
  return `<div class="weekly-work-status-overlay" id="weeklyWorkStatusOverlay" hidden><button class="weekly-work-status-backdrop" type="button" aria-label="Schließen" onclick="closeWeeklyWorkStatusPanel()"></button><section class="weekly-work-status-panel" role="dialog" aria-modal="true" aria-labelledby="weeklyWorkStatusTitle"><div class="weekly-work-status-head"><div><span class="weekly-work-status-kicker">Planungshilfe</span><h3 id="weeklyWorkStatusTitle">Arbeitsstand der Kinder</h3><p>Bearbeitete Aufgaben nachschauen, ohne Platz in der Wochenplanung zu verlieren.</p></div><button class="secondary weekly-work-status-close" type="button" onclick="closeWeeklyWorkStatusPanel()">Schließen</button></div><div class="weekly-work-status-tabs" role="tablist" aria-label="Woche auswählen"><button class="weekly-work-status-tab" type="button" data-period="previous" onclick="switchWeeklyWorkStatusPeriod('previous')">Vorherige Woche</button><button class="weekly-work-status-tab active" type="button" data-period="current" onclick="switchWeeklyWorkStatusPeriod('current')">Aktuelle Woche</button><button class="weekly-work-status-tab" type="button" data-period="next" onclick="switchWeeklyWorkStatusPeriod('next')">Nächste Woche</button></div><div class="weekly-work-status-content" data-period-panel="previous" hidden>${renderWeeklyWorkStatusPeriod(animals,"previous")}</div><div class="weekly-work-status-content" data-period-panel="current">${renderWeeklyWorkStatusPeriod(animals,"current")}</div><div class="weekly-work-status-content" data-period-panel="next" hidden>${renderWeeklyWorkStatusPeriod(animals,"next")}</div></section></div>`;
}
function openWeeklyWorkStatusPanel(){const el=document.querySelector("#weeklyWorkStatusOverlay");if(!el)return;el.hidden=false;document.body.classList.add("weekly-work-status-open");switchWeeklyWorkStatusPeriod("current");}
function closeWeeklyWorkStatusPanel(){const el=document.querySelector("#weeklyWorkStatusOverlay");if(!el)return;el.hidden=true;document.body.classList.remove("weekly-work-status-open");}
function switchWeeklyWorkStatusPeriod(period){document.querySelectorAll(".weekly-work-status-tab").forEach((b)=>b.classList.toggle("active",b.dataset.period===period));document.querySelectorAll("[data-period-panel]").forEach((p)=>{p.hidden=p.dataset.periodPanel!==period;});}
window.openWeeklyWorkStatusPanel=openWeeklyWorkStatusPanel; window.closeWeeklyWorkStatusPanel=closeWeeklyWorkStatusPanel; window.switchWeeklyWorkStatusPeriod=switchWeeklyWorkStatusPeriod;

function renderWeeklyCarryoverCheck(draft, animals) {
  const affected = animals.map((animal) => ({ animal, carry: weeklyCarryoverForAnimal(animal.id, draft) }))
    .filter(({ carry }) => carry && carry.rows.length);
  if (!affected.length) return `
    <div class="weekly-carryover-check all-done">
      <div><strong>Abgleich mit dem vorherigen Zeitraum</strong><small>Keine offenen Aufgaben bei den Kindern gefunden.</small></div>
    </div>`;
  return `
    <div class="weekly-carryover-check">
      <div class="weekly-carryover-head">
        <div><strong>Abgleich mit dem vorherigen Zeitraum</strong><small>${affected.length} ${affected.length === 1 ? "Kind hat" : "Kinder haben"} noch offene Aufgaben. Du kannst den neuen Plan gezielt anpassen.</small></div>
      </div>
      <div class="weekly-carryover-list">
        ${affected.map(({ animal, carry }) => {
          const preview = carry.rows.slice(0, 4).map(({ item, status }) => `${item.text || item.detail || item.label}${status === "teilweise" ? " (angefangen)" : ""}`).join(" · ");
          const more = carry.rows.length > 4 ? ` · +${carry.rows.length - 4} weitere` : "";
          return `<div class="weekly-carryover-child">
            <div><strong>${escapeHtml(animal.tierEmoji)} ${escapeHtml(animal.tierName)}</strong><small>${carry.rows.length} ${carry.rows.length === 1 ? "Aufgabe" : "Aufgaben"} offen aus ${escapeHtml(carry.plan.title || weeklyPlanPeriodLabel(carry.plan))}</small><span>${escapeHtml(preview + more)}</span></div>
            <div class="weekly-carryover-actions">
              <button class="secondary" type="button" onclick="previewWeeklyDraftAsChild('${escapeAttribute(animal.id)}')">Kinderansicht</button>
              <button class="secondary" type="button" onclick="openWeeklyIndividualAdjustment('${escapeAttribute(animal.id)}')">Plan anpassen</button>
            </div>
          </div>`;
        }).join("")}
      </div>
    </div>`;
}

function openWeeklyIndividualAdjustment(animalId) {
  weeklyPlanDraft = collectWeeklyPlanDraftFromDom();
  weeklyPlanFocusAnimalId = animalId || "";
  weeklyOverrideAnimalId = animalId || "";
  render();
}

function previewWeeklyDraftAsChild(animalId) {
  const animal = animalsForActiveClass().find((item) => item.id === animalId);
  if (!animal) return;
  const draft = collectWeeklyPlanDraftFromDom();
  // Für die Vorschau braucht der noch nicht gespeicherte Plan eine temporäre ID.
  const previewPlan = { ...draft, id: draft.id || "weekly-preview", classId: draft.classId || state.activeClassId, active: true };
  document.getElementById("weeklyChildPreview")?.remove();
  const overlay = document.createElement("div");
  overlay.id = "weeklyChildPreview";
  overlay.className = "weekly-child-preview-overlay";
  overlay.innerHTML = `
    <div class="weekly-child-preview-dialog" role="dialog" aria-modal="true" aria-label="Kinderansicht Wochenplan">
      <div class="weekly-child-preview-head">
        <div><strong>Kinderansicht · ${escapeHtml(animal.tierEmoji)} ${escapeHtml(animal.tierName)}</strong><small>So sieht der individuell angepasste Plan für dieses Kind aus.</small></div>
        <button class="secondary" type="button" onclick="closeWeeklyChildPreview()">Schließen</button>
      </div>
      <div class="weekly-child-preview-body">${renderChildWeeklyPlan(previewPlan, animal)}</div>
    </div>`;
  document.body.appendChild(overlay);
}

function closeWeeklyChildPreview() {
  document.getElementById("weeklyChildPreview")?.remove();
}

function weeklyIndividualDaysForEditor(plan, animalId) {
  const days = {};
  WEEK_DAYS.forEach((day) => {
    days[day] = effectiveWeeklyDayData(plan || {}, day, animalId);
  });
  return days;
}

function weeklyPlanAudienceAnimalIds(plan = {}) {
  return Array.isArray(plan.animalIds) ? [...new Set(plan.animalIds.filter(Boolean))] : [];
}

function weeklyPlanAudienceAutoTitle(assignmentMode = "all", animalIds = []) {
  if (assignmentMode === "all") return "Klasse";
  const ids = [...new Set((animalIds || []).filter(Boolean))];
  const animals = animalsForActiveClass().filter((animal) => animal.aktiv && ids.includes(animal.id));
  const matchingGroup = (state.animalGroups || []).find((group) => (
    group.classId === state.activeClassId
    && Array.isArray(group.animalIds)
    && group.animalIds.length === ids.length
    && [...group.animalIds].sort().every((id, index) => id === [...ids].sort()[index])
  ));
  if (matchingGroup?.name) return String(matchingGroup.name);
  if (animals.length === 1) {
    const animal = animals[0];
    const name = state.teacherShowFirstNames && animal.firstName ? animal.firstName : animal.tierName || "Kind";
    return `Einzelplan – ${name}`;
  }
  if (ids.length > 1) return `Auswahl – ${ids.length} Kinder`;
  return "Wochenplan";
}

function weeklyPlanTitleLooksAutoManaged(plan = {}) {
  if (plan.titleAuto === true) return true;
  if (plan.titleAuto === false) return false;
  const title = String(plan.title || "").trim();
  if (!title) return true;
  if (/^Auswahl\s*[–-]\s*\d+\s+Kinder$/i.test(title)) return true;
  if (/^Einzelplan\s*[–-]\s*/i.test(title)) return true;
  if (["Klasse", "Wochenplan"].includes(title)) return true;
  return title === weeklyPlanAudienceAutoTitle(plan.assignmentMode || "all", weeklyPlanAudienceAnimalIds(plan));
}

function lkWeeklyTitleEdited() {
  const hidden = document.getElementById("weeklyTitleAuto");
  if (hidden) hidden.value = "0";
}
window.lkWeeklyTitleEdited = lkWeeklyTitleEdited;

function lkWeeklyAudienceSelectionChanged() {
  const mode = document.querySelector("input[name='weeklyAssignmentMode']:checked")?.value || "all";
  const ids = [...document.querySelectorAll(".weeklyAnimalCheckbox:checked")].map((input) => input.value);
  const audienceLabel = document.getElementById("weeklyAudienceLabel");
  if (audienceLabel) {
    if (mode === "all") audienceLabel.textContent = "Ganze Klasse";
    else if (ids.length === 1) {
      const animal = animalsForActiveClass().find((item) => item.id === ids[0]);
      audienceLabel.textContent = animal ? `${animal.tierEmoji || ""} ${animal.tierName || "Kind"}`.trim() : "1 Kind";
    } else audienceLabel.textContent = `${ids.length} Kinder`;
  }

  const hidden = document.getElementById("weeklyTitleAuto");
  const titleInput = document.getElementById("weeklyTitle");
  if (hidden?.value === "1" && titleInput) {
    titleInput.value = weeklyPlanAudienceAutoTitle(mode, ids);
  }
}
window.lkWeeklyAudienceSelectionChanged = lkWeeklyAudienceSelectionChanged;

function renderWeeklyPlanEditor(plan, focusAnimal = null) {
  const draft = weeklyPlanDraft || plan || {};
  const plans = weeklyPlansForActiveClass().sort((a, b) => String(b.validFrom || b.createdAt || "").localeCompare(String(a.validFrom || a.createdAt || "")));
  const draftId = draft.id || plan?.id || "";
  const isExistingPlan = Boolean(draftId && plans.some((item) => item.id === draftId));
  const title = draft.title || "Wochenplan";
  const titleAutoManaged = weeklyPlanTitleLooksAutoManaged(draft);
  const weekLabel = draft.weekLabel || "";
  const validFrom = draft.validFrom || "";
  const validTo = draft.validTo || "";
  const note = draft.note || "";
  const progressMode = weeklyPlanProgressMode(draft);
  const planningMode = draft.planningMode === "week" ? "week" : "days";
  const deutschSectionOrder = typeof window.lkNormalizeDeutschSectionOrder === "function"
    ? window.lkNormalizeDeutschSectionOrder(draft.deutschSectionOrder)
    : ["Deutsch", "Lesezeit", "Lernwörter"];
  const assignmentMode = draft.assignmentMode || "all";
  const selectedAnimals = new Set(draft.animalIds || []);
  const animals = animalsForActiveClass().filter((animal) => animal.aktiv);
  const overrideAnimal = focusAnimal || animals.find((animal) => animal.id === weeklyOverrideAnimalId) || animals[0] || null;
  const visibility = weeklyPlanChildVisibility(draft);
  if (focusAnimal) weeklyOverrideAnimalId = focusAnimal.id;
  if (!weeklyOverrideAnimalId && overrideAnimal) weeklyOverrideAnimalId = overrideAnimal.id;

  const targetAnimals = assignmentMode === "all"
    ? animals
    : animals.filter((animal) => selectedAnimals.has(animal.id));
  const audienceLabel = focusAnimal
    ? `${focusAnimal.tierEmoji || ""} ${focusAnimal.tierName || "Kind"}`.trim()
    : assignmentMode === "all"
      ? "Ganze Klasse"
      : targetAnimals.length === 1
        ? `${targetAnimals[0]?.tierEmoji || ""} ${targetAnimals[0]?.tierName || "1 Kind"}`.trim()
        : `${targetAnimals.length} Kinder`;
  const periodLabel = weeklyPlanPeriodLabel(draft);

  return `
    <section class="panel weekly-editor-clean">
      <div class="weekly-clean-head">
        <div class="weekly-clean-title">
          <span class="weekly-editor-badge ${isExistingPlan ? "edit" : "new"}">${isExistingPlan ? "Bearbeiten" : "Neu"}</span>
          <h2>Wochenplan</h2>
          <p><strong id="weeklyAudienceLabel">${escapeHtml(audienceLabel)}</strong>${periodLabel ? ` · ${escapeHtml(periodLabel)}` : ""}</p>
        </div>
        <div class="weekly-clean-head-actions">
          <label class="field compact-field">Plan wechseln
            <select class="select-input" onchange="setWeeklyPlanEditorSelection(this.value)">
              <option value="" ${isExistingPlan ? "" : "selected"}>+ Neuer Wochenplan</option>
              ${plans.map((item) => `<option value="${escapeAttribute(item.id)}" ${draftId === item.id ? "selected" : ""}>${escapeHtml(weeklyPlanSelectLabel(item))}</option>`).join("")}
            </select>
          </label>
          <span class="weekly-visibility-badge ${visibility.visible ? "visible" : "hidden-state"}">${escapeHtml(visibility.label)}</span>
          ${targetAnimals.length ? `<button class="secondary weekly-work-status-button" type="button" onclick="openWeeklyWorkStatusPanel()">Arbeitsstand der Kinder</button>` : ""}
        </div>
      </div>
      ${visibility.detail ? `<div class="weekly-clean-statusline">${escapeHtml(visibility.detail)}</div>` : ""}

      <form class="weekly-plan-form weekly-clean-form" onsubmit="saveWeeklyPlan(event)">
        <input type="hidden" id="weeklyPlanId" value="${escapeAttribute(draftId)}">

        <div class="weekly-clean-settings">
          <div class="weekly-clean-period">
            <label class="field">Zeitraum
              <input class="text-input" id="weeklyLabel" value="${escapeAttribute(weekLabel)}" placeholder="KW 37">
            </label>
            <label class="field">Von
              <input class="text-input" type="date" id="weeklyFrom" value="${escapeAttribute(validFrom)}">
            </label>
            <label class="field">Bis
              <input class="text-input" type="date" id="weeklyTo" value="${escapeAttribute(validTo)}">
            </label>
          </div>

          <div class="weekly-clean-mode">
            <span class="weekly-clean-setting-label">Planungsform</span>
            <input type="hidden" id="weeklyPlanningMode" value="${escapeAttribute(planningMode)}">
            <div class="weekly-planning-mode-actions" role="group" aria-label="Planungsansicht">
              <button class="secondary ${planningMode === "week" ? "active" : ""}" type="button" onclick="setWeeklyPlanningMode('week')">Wochenplan</button>
              <button class="secondary ${planningMode === "days" ? "active" : ""}" type="button" onclick="setWeeklyPlanningMode('days')">Tagesplan</button>
            </div>
          </div>
        </div>

        <div class="weekly-audience-editor">
          <div class="weekly-clean-section-title">
            <h3>Plan gilt für</h3>
            <span class="weekly-clean-audience">Zuordnung jederzeit änderbar</span>
          </div>
          <div class="weekly-audience-mode">
            <label class="weekly-audience-radio">
              <input type="radio" name="weeklyAssignmentMode" value="all" ${assignmentMode === "all" ? "checked" : ""} onchange="lkWeeklyAudienceModeChanged('all')">
              <strong>Ganze Klasse</strong>
            </label>
            <label class="weekly-audience-radio">
              <input type="radio" name="weeklyAssignmentMode" value="selected" ${assignmentMode !== "all" ? "checked" : ""} onchange="lkWeeklyAudienceModeChanged('selected')">
              <strong>Ausgewählte Kinder</strong>
            </label>
          </div>
          <details class="lk-audience-chooser" id="lkAudienceChooser" ${assignmentMode !== "all" ? "open" : ""}>
            <summary onclick="window.lkAudienceChooserOpen = !this.parentElement.open">Kinder auswählen <span class="lk-audience-count">${assignmentMode === "all" ? "Nur bei individuellen Plänen" : `${selectedAnimals.size} ausgewählt`}</span></summary>
          <div id="weeklyAudienceChildren" class="weekly-audience-child-grid ${assignmentMode === "all" ? "is-disabled" : ""}">
            ${animals.map((animal) => `
              <label class="weekly-audience-child">
                <input class="weeklyAnimalCheckbox" type="checkbox" value="${escapeAttribute(animal.id)}" ${selectedAnimals.has(animal.id) ? "checked" : ""} ${assignmentMode === "all" ? "disabled" : ""} onchange="lkWeeklyAudienceSelectionChanged()">
                <span>${escapeHtml(animal.tierEmoji || "🐾")}</span>
                <strong>${escapeHtml(animal.tierName || "Kind")}</strong>
              </label>
            `).join("")}
          </div>
          </details>
          <p class="lk-audience-helper">Die Auswahl bestimmt, für wen dieser Plan gilt. Die Aufgabeneingabe erfolgt darunter.</p>
        </div>

        ${focusAnimal ? `
          <div class="weekly-focus-note compact">
            <strong>Individuelle Abweichungen für ${escapeHtml(focusAnimal.tierEmoji)} ${escapeHtml(focusAnimal.tierName)}</strong>
            <small>Du siehst hier den Plan, der für dieses Kind tatsächlich gilt. Änderungen werden nur für dieses Kind gespeichert.</small>
          </div>
          ${renderWeeklyPlannerTable(weeklyIndividualDaysForEditor(draft, focusAnimal.id), "override", focusAnimal.id, planningMode, deutschSectionOrder)}
          <button class="secondary weekly-inline-action" type="button" onclick="clearWeeklyOverride('${escapeAttribute(focusAnimal.id)}')">Abweichungen leeren</button>
        ` : `
          <div class="weekly-clean-section-title">
            <h3>Aufgaben</h3>
            <span class="weekly-clean-audience">für ${escapeHtml(audienceLabel)}</span>
          </div>
          ${renderWeeklyPlannerTable(draft.days || {}, "standard", "", planningMode, deutschSectionOrder)}
        `}

        <details class="weekly-clean-more">
          <summary>Weitere Einstellungen</summary>
          <div class="weekly-clean-more-body">
            <label class="field">Titel
              <input type="hidden" id="weeklyTitleAuto" value="${titleAutoManaged ? "1" : "0"}">
              <input class="text-input" id="weeklyTitle" value="${escapeAttribute(title)}" placeholder="Wochenplan" oninput="lkWeeklyTitleEdited()">
            </label>

            ${!focusAnimal ? renderWeeklyCarryoverCheck(draft, targetAnimals) : ""}

            <div class="lk-deutsch-order-picker compact-order-picker">
              <div class="lk-deutsch-order-copy">
                <span>Deutsch</span>
                <strong>Bereiche ordnen</strong>
                <small>Gilt auch für Kinderansicht und Druck.</small>
              </div>
              <input type="hidden" id="weeklyDeutschSectionOrder" value="${escapeAttribute(deutschSectionOrder.join(","))}">
              <div class="lk-deutsch-order-list">
                ${deutschSectionOrder.map((section, index) => {
                  const label = section === "Deutsch" ? "Arbeitsaufträge" : section;
                  const icon = section === "Deutsch" ? "ABC" : section === "Lesezeit" ? "📖" : "Aa";
                  return `<div class="lk-deutsch-order-item">
                    <span class="lk-deutsch-order-icon">${escapeHtml(icon)}</span>
                    <strong>${escapeHtml(label)}</strong>
                    <div>
                      <button class="lk-order-small" type="button" ${index === 0 ? "disabled" : ""} onclick="moveDeutschSectionOrder('${escapeAttribute(section)}',-1)">↑</button>
                      <button class="lk-order-small" type="button" ${index === deutschSectionOrder.length - 1 ? "disabled" : ""} onclick="moveDeutschSectionOrder('${escapeAttribute(section)}',1)">↓</button>
                    </div>
                  </div>`;
                }).join("")}
              </div>
            </div>

            <label class="field">Bemerkung optional
              <input class="text-input" id="weeklyNote" value="${escapeAttribute(note)}">
            </label>
            <label class="field">Fortschritt
              <select class="select-input" id="weeklyProgressMode">
                <option value="confirm" ${progressMode !== "auto" ? "selected" : ""}>Nach Bestätigung übernehmen</option>
                <option value="auto" ${progressMode === "auto" ? "selected" : ""}>Automatisch übernehmen</option>
              </select>
            </label>
          </div>
        </details>

        ${window.lkTqEditorHtml?.(draft) || ""}

        <div class="backup-actions weekly-clean-actions">
          <span id="weeklyAutosaveStatus" class="weekly-autosave-status" data-mode="saved">✓ automatisch gespeichert</span>
          <button class="secondary" type="button" onclick="openWeeklyPrintDialogFromEditor()">Drucken</button>
          <button class="secondary" type="button" onclick="newWeeklyPlan()">Neuer Plan</button>
        </div>
      </form>

      ${renderWeeklyWorkStatusPanel(targetAnimals)}
    </section>
  `;
}

function renderWeeklyPlannerTable(days, scope, animalId = "") {
  const prefix = weeklyInputPrefix(scope, animalId);
  return `
    <div class="weekly-day-editor-list">
      ${WEEK_DAYS.map((day, index) => {
        const dayData = days?.[day] || {};
        return `
          <section class="weekly-day-editor-card">
            <h4>${escapeHtml(day)}</h4>
            <div class="weekly-day-editor-fields">
              <div class="weekly-editor-subject">
                <strong>Deutsch</strong>
                ${renderWeeklyPickCell("Deutsch", day, index, normalizeIdArray(dayData.deutschIds || dayData.deutschId), `${prefix}Deutsch${index}`, scope, animalId, dayData.deutschTaskNumber || "")}
              </div>
              <div class="weekly-editor-subject">
                <strong>Mathe</strong>
                ${renderWeeklyPickCell("Mathe", day, index, normalizeIdArray(dayData.matheIds || dayData.matheId), `${prefix}Mathe${index}`, scope, animalId, dayData.matheTaskNumber || "")}
              </div>
              <label class="field weekly-editor-extra"><strong>Extra</strong>
                <input class="text-input" id="${escapeAttribute(`${prefix}Free${index}`)}" value="${escapeAttribute(dayData.freeText || "")}" placeholder="z. B. Lies 10 Minuten.">
              </label>
            </div>
          </section>
        `;
      }).join("")}
    </div>
  `;
}

function renderWeeklyPickCell(subject, day, index, selectedIds, inputId, scope, animalId = "", taskNumber = "") {
  const ids = normalizeIdArray(selectedIds);
  const items = ids.map((id) => workbookCatalogForWeeklyPlanClass(state.activeClassId).find((entry) => entry.id === id)).filter(Boolean);
  const taskNumberId = `${inputId}TaskNumber`;
  return `
    <div class="weekly-pick-cell">
      <input type="hidden" id="${escapeAttribute(inputId)}" value="${escapeAttribute(ids.join(","))}">
      <div id="${escapeAttribute(inputId)}Label" class="weekly-pick-label ${items.length ? "" : "empty"}">
        ${items.length ? items.map((item) => `<span>${escapeHtml(workbookCatalogShortLabel(item))}</span>`).join("") : "keine Auswahl"}
      </div>
      <label class="weekly-task-number-label">Nr.
        <input class="text-input weekly-task-number-input" id="${escapeAttribute(taskNumberId)}" value="${escapeAttribute(taskNumber)}" placeholder="z. B. 1 + 3">
      </label>
      <div class="weekly-pick-actions">
        <button class="small-button" type="button" onclick="openWeeklyCatalogPicker('${subject}', '${escapeAttribute(day)}', '${scope}', '${escapeAttribute(animalId)}', ${index})">+ auswählen</button>
        ${items.length ? `<button class="link-button" type="button" onclick="showWorkbookCatalogInfo('${escapeAttribute(items[0].id)}')">Info</button>` : ""}
        ${items.length ? `<button class="small-button" type="button" onclick="clearWeeklyPick('${escapeAttribute(inputId)}')">leeren</button>` : ""}
      </div>
    </div>
  `;
}

function renderWeeklyCatalogPicker() {
  if (!weeklyPickRequest) return "";
  const allItems = workbookCatalogForActiveClass()
    .filter((item) => item.subject === weeklyPickRequest.subject && item.active !== false)
    .sort((a, b) => a.workbook.localeCompare(b.workbook, "de", { numeric: true }) || String(a.part || "").localeCompare(String(b.part || ""), "de", { numeric: true }) || Number(a.page) - Number(b.page));
  const filters = weeklyPickRequest.filters || {};
  const selectedWorkbook = filters.workbook || "";
  const selectedPart = filters.part || "";
  const selectedCategory = filters.category || "";
  const query = String(filters.query || "").trim().toLowerCase();
  const workbooks = [...new Set(allItems.map((item) => item.workbook).filter(Boolean))];
  const workbookItems = selectedWorkbook ? allItems.filter((item) => item.workbook === selectedWorkbook) : allItems;
  const parts = [...new Set(workbookItems.map((item) => item.part).filter(Boolean))];
  const partItems = selectedPart ? workbookItems.filter((item) => item.part === selectedPart) : workbookItems;
  const categories = [...new Set(partItems.map((item) => item.category).filter(Boolean))];
  const items = partItems.filter((item) => {
    const matchesCategory = !selectedCategory || item.category === selectedCategory;
    const matchesQuery = !query || workbookCatalogFullLabel(item).toLowerCase().includes(query);
    return matchesCategory && matchesQuery;
  });
  return `
    <div class="training-modal-overlay" role="dialog" aria-modal="true" aria-labelledby="weeklyPickerTitle">
      <section class="training-modal-card weekly-picker-card">
        <button class="modal-close" type="button" aria-label="Schließen" onclick="closeWeeklyCatalogPicker()">×</button>
        <h2 id="weeklyPickerTitle">${escapeHtml(weeklyPickRequest.subject)} auswählen</h2>
        <p class="message">${escapeHtml(weeklyPickRequest.day)} · Wähle zuerst das Material. Danach werden nur passende Einträge angezeigt.</p>
        <div class="weekly-material-tabs" role="group" aria-label="Material auswählen">
          <button class="small-button ${selectedWorkbook ? "" : "active"}" type="button" onclick="setWeeklyPickerFilter('workbook', '')">Alle</button>
          ${workbooks.map((workbook) => {
            const count = allItems.filter((item) => item.workbook === workbook).length;
            return `<button class="small-button ${selectedWorkbook === workbook ? "active" : ""}" type="button" onclick="setWeeklyPickerFilter('workbook', ${jsString(workbook)})">${escapeHtml(workbook)} <span>${count}</span></button>`;
          }).join("")}
        </div>
        <div class="weekly-picker-filters">
          <label class="field compact-field">Suche
            <input class="text-input" id="weeklyPickerSearch" value="${escapeAttribute(filters.query || "")}" placeholder="Thema, Seite oder Bereich">
          </label>
          <label class="field compact-field">Teil
            <select class="select-input" id="weeklyPickerPart" onchange="setWeeklyPickerFilter('part', this.value)">
              <option value="">Alle Teile</option>
              ${parts.map((part) => `<option value="${escapeAttribute(part)}" ${selectedPart === part ? "selected" : ""}>${escapeHtml(part)}</option>`).join("")}
            </select>
          </label>
          ${categories.length > 1 ? `
            <label class="field compact-field">Art
              <select class="select-input" id="weeklyPickerCategory" onchange="setWeeklyPickerFilter('category', this.value)">
                <option value="">Alle Arten</option>
                ${categories.map((category) => `<option value="${escapeAttribute(category)}" ${selectedCategory === category ? "selected" : ""}>${escapeHtml(category)}</option>`).join("")}
              </select>
            </label>
          ` : ""}
          <button class="secondary" type="button" onclick="setWeeklyPickerFilter('query', document.querySelector('#weeklyPickerSearch')?.value || '')">Suche anwenden</button>
          <button class="secondary" type="button" onclick="resetWeeklyPickerFilters()">Alle Filter löschen</button>
        </div>
        <p class="message" id="weeklyPickerResultCount">${items.length} Einträge sichtbar</p>
        <div class="weekly-picker-list">
          ${items.map((item) => `
            <button class="weekly-picker-item ${escapeAttribute(workbookCssClass(item.workbook))}" type="button" data-workbook="${escapeAttribute(item.workbook || "")}" data-part="${escapeAttribute(item.part || "")}" data-category="${escapeAttribute(item.category || "")}" data-search="${escapeAttribute(workbookCatalogFullLabel(item).toLowerCase())}" onclick="selectWeeklyCatalogItem('${item.id}')">
              <em>${escapeHtml(item.workbook || "Material")}</em>
              <strong>${escapeHtml(workbookCatalogShortLabel(item))}</strong>
              <span>${escapeHtml(workbookCatalogFullLabel(item))}</span>
            </button>
          `).join("") || `<div class="empty">Noch keine Katalogeinträge für ${escapeHtml(weeklyPickRequest.subject)} vorhanden. Lege sie über + Material hinzufügen im Arbeitsheft-Katalog an.</div>`}
        </div>
      </section>
    </div>
  `;
}

function openWeeklyCatalogPicker(subject, day, scope, animalId, dayIndex) {
  weeklyPlanDraft = collectWeeklyPlanDraftFromDom();
  const prefix = weeklyInputPrefix(scope, animalId);
  const weeklySection = ["Deutsch", "Lesezeit", "Lernwörter", "Mathe"].includes(subject) ? subject : "Deutsch";
  const catalogSubject = weeklySection === "Mathe" ? "Mathe" : "Deutsch";
  const selectedIds = normalizeIdArray(document.getElementById(`${prefix}${weeklySection}${dayIndex}`)?.value || "");
  const effectiveAnimalId = scope === "override" ? animalId : "";
  const defaultId = defaultWorkbookCatalogIdForSubject(catalogSubject, { animalId: effectiveAnimalId, classId: state.activeClassId });
  openTeacherMaterialPicker(
    "weekly",
    catalogSubject,
    "",
    selectedIds[selectedIds.length - 1] || defaultId,
    state.activeClassId,
    { day, scope, animalId, dayIndex, weeklySection }
  );
}

function closeWeeklyCatalogPicker() {
  weeklyPlanDraft = collectWeeklyPlanDraftFromDom();
  weeklyPickRequest = null;
  render();
}

function selectWeeklyCatalogItem(catalogId) {
  if (!weeklyPickRequest) return;
  const field = ["Deutsch", "Lesezeit", "Lernwörter", "Mathe"].includes(weeklyPickRequest.subject)
    ? weeklyPickRequest.subject
    : (weeklyPickRequest.subject === "Deutsch" ? "Deutsch" : "Mathe");
  // Mehrfachauswahl: Die Material-/Seitenauswahl bleibt nach einem Klick offen.
  // So können mehrere Seiten desselben Heftes direkt nacheinander gewählt werden.
  weeklyPlanDraft = weeklyPlanDraft || collectWeeklyPlanDraftFromDom();
  setWeeklyDraftValue(
    weeklyPlanDraft,
    weeklyPickRequest.scope,
    weeklyPickRequest.animalId,
    weeklyPickRequest.day,
    field,
    catalogId
  );
  render();
}

function clearWeeklyPick(inputId) {
  weeklyPlanDraft = collectWeeklyPlanDraftFromDom();
  const match = inputId.match(/^(weekly(?:Override_([^_]+)_)?)(Deutsch|Lesezeit|Lernwörter|Mathe)(\d)$/);
  if (match) {
    const animalId = match[2] || "";
    const field = match[3];
    const day = WEEK_DAYS[Number(match[4])];
    setWeeklyDraftValue(weeklyPlanDraft, animalId ? "override" : "standard", animalId, day, field, "");
    const dayData = animalId ? weeklyPlanDraft.overrides?.[animalId]?.days?.[day] : weeklyPlanDraft.days?.[day];
    if (dayData) {
      const key = field === "Deutsch" ? "deutschTaskNumber"
        : field === "Lesezeit" ? "lesezeitTaskNumber"
          : field === "Lernwörter" ? "lernwoerterTaskNumber"
            : "matheTaskNumber";
      dayData[key] = "";
    }
  }
  render();
}

function showWorkbookCatalogInfo(itemId) {
  const item = workbookCatalogForWeeklyPlanClass(state.activeClassId).find((entry) => entry.id === itemId)
    || workbookCatalogForActiveClass().find((entry) => entry.id === itemId);
  if (item) alert(workbookCatalogFullLabel(item));
}

function openWorkbookCatalogManager() {
  teacherTab = "weeklyPlans";
  weeklyPlanSection = "catalog";
  weeklyPickRequest = null;
  render();
}

function setWeeklyPickerFilter(key, value) {
  if (!weeklyPickRequest) return;
  const nextFilters = { ...(weeklyPickRequest.filters || {}) };
  nextFilters[key] = value || "";
  if (key === "workbook") {
    nextFilters.part = "";
    nextFilters.category = "";
  }
  if (key === "part") nextFilters.category = "";
  weeklyPickRequest = { ...weeklyPickRequest, filters: nextFilters };
  render();
}

function filterWeeklyPicker() {
  syncWeeklyPickerFilterOptions();
  const query = (document.querySelector("#weeklyPickerSearch")?.value || "").trim().toLowerCase();
  const workbook = document.querySelector("#weeklyPickerWorkbook")?.value || "";
  const part = document.querySelector("#weeklyPickerPart")?.value || "";
  const category = document.querySelector("#weeklyPickerCategory")?.value || "";
  let visibleCount = 0;
  document.querySelectorAll(".weekly-picker-item").forEach((item) => {
    const matchesQuery = !query || item.dataset.search?.includes(query);
    const matchesWorkbook = !workbook || item.dataset.workbook === workbook;
    const matchesPart = !part || item.dataset.part === part;
    const matchesCategory = !category || item.dataset.category === category;
    const isVisible = matchesQuery && matchesWorkbook && matchesPart && matchesCategory;
    item.toggleAttribute("hidden", !isVisible);
    item.classList.toggle("filtered-out", !isVisible);
    item.style.display = isVisible ? "" : "none";
    if (isVisible) visibleCount += 1;
  });
  const countLabel = document.querySelector("#weeklyPickerResultCount");
  if (countLabel) countLabel.textContent = `${visibleCount} ${visibleCount === 1 ? "Eintrag" : "Einträge"} sichtbar`;
}

function syncWeeklyPickerFilterOptions() {
  const workbook = document.querySelector("#weeklyPickerWorkbook")?.value || "";
  const part = document.querySelector("#weeklyPickerPart")?.value || "";
  const category = document.querySelector("#weeklyPickerCategory")?.value || "";
  const items = Array.from(document.querySelectorAll(".weekly-picker-item"));
  const workbookItems = items.filter((item) => !workbook || item.dataset.workbook === workbook);
  updateWeeklyPickerSelect("#weeklyPickerPart", "Alle Teile", [...new Set(workbookItems.map((item) => item.dataset.part).filter(Boolean))], part);

  const partAfterSync = document.querySelector("#weeklyPickerPart")?.value || "";
  const categoryItems = workbookItems.filter((item) => !partAfterSync || item.dataset.part === partAfterSync);
  updateWeeklyPickerSelect("#weeklyPickerCategory", "Alle Arten", [...new Set(categoryItems.map((item) => item.dataset.category).filter(Boolean))], category);
}

function updateWeeklyPickerSelect(selector, emptyLabel, values, currentValue) {
  const select = document.querySelector(selector);
  if (!select) return;
  const sortedValues = values.sort((a, b) => a.localeCompare(b, "de", { numeric: true }));
  const nextValue = currentValue && sortedValues.includes(currentValue) ? currentValue : "";
  select.innerHTML = [
    `<option value="">${escapeHtml(emptyLabel)}</option>`,
    ...sortedValues.map((value) => `<option value="${escapeAttribute(value)}">${escapeHtml(value)}</option>`)
  ].join("");
  select.value = nextValue;
}

function resetWeeklyPickerFilters() {
  if (!weeklyPickRequest) return;
  weeklyPickRequest = {
    ...weeklyPickRequest,
    filters: { workbook: "", part: "", category: "", query: "" }
  };
  render();
}

function openWeeklyPrintDialog(planId) {
  weeklyPrintPlanId = planId;
  weeklyPrintDraft = null;
  weeklyPrintDialogOpen = true;
  render();
}

async function openWeeklyPrintDialogFromEditor() {
  const draft = collectWeeklyPlanDraftFromDom();
  weeklyPrintDraft = draft;
  weeklyPrintPlanId = draft.id || "";
  try {
    if (typeof window.lkAutoSaveWeeklyPlan === "function") {
      await window.lkAutoSaveWeeklyPlan({ snapshot: draft, reason: "vor Druck", immediate: true });
    } else if (draft.id) {
      const existing = (state.weeklyPlans || []).find((plan) => plan.id === draft.id);
      const timestamp = nowIso();
      const nextPlan = normalizeWeeklyPlan({ ...(existing || {}), ...draft, updatedAt: timestamp, createdAt: existing?.createdAt || draft.createdAt || timestamp }, state.activeClassId);
      const weeklyPlans = existing
        ? (state.weeklyPlans || []).map((plan) => plan.id === draft.id ? nextPlan : plan)
        : [...(state.weeklyPlans || []), nextPlan];
      await persist({ ...state, weeklyPlans });
    }
    weeklyPrintDraft = (state.weeklyPlans || []).find((plan) => plan.id === weeklyPrintPlanId) || draft;
    weeklyPrintDialogOpen = true;
    render();
  } catch (error) {
    console.error("Wochenplan konnte vor dem Drucken nicht gespeichert werden.", error);
    globalMessage = "Der Wochenplan konnte vor dem Drucken nicht sicher gespeichert werden. Bitte versuche es erneut.";
    weeklyPrintDialogOpen = false;
    render();
  }
}

function closeWeeklyPrintDialog() {
  weeklyPrintDialogOpen = false;
  weeklyPrintPlanId = "";
  weeklyPrintDraft = null;
  render();
}

function renderWeeklyPrintDialog() {
  if (!weeklyPrintDialogOpen) return "";
  const plan = weeklyPrintDraft || (state.weeklyPlans || []).find((item) => item.id === weeklyPrintPlanId);
  const animals = animalsForActiveClass().filter((animal) => animal.aktiv);
  return `
    <div class="training-modal-overlay" role="dialog" aria-modal="true" aria-labelledby="weeklyPrintTitle">
      <section class="training-modal-card weekly-print-card">
        <button class="modal-close" type="button" aria-label="Schließen" onclick="closeWeeklyPrintDialog()">×</button>
        <h2 id="weeklyPrintTitle">Wochenplan drucken</h2>
        <p class="message">Der Ausdruck enthält nur Wochenplan-Inhalte. Vornamen, Bewertungen, Noten und interne Bemerkungen werden standardmäßig nicht gedruckt.</p>
        ${plan ? `
          <div class="weekly-print-options">
            <label class="field">Variante
              <select class="select-input" id="weeklyPrintVariant">
                <option value="compact">Kompakter Wochenplan (eine Seite)</option>
                <option value="short">Kurzfassung</option>
                <option value="detail">Ausführliche Fassung</option>
              </select>
            </label>
            <label class="field">Ziel
              <select class="select-input" id="weeklyPrintTarget" onchange="toggleWeeklyPrintTarget()">
                <option value="all">für alle gleich</option>
                <option value="single">ein einzelnes Tier</option>
                <option value="selected">ausgewählte Tiere</option>
              </select>
            </label>
            <label class="field weekly-print-animal-select hidden" id="weeklyPrintSingleWrap">Tier
              <select class="select-input" id="weeklyPrintSingleAnimal">
                ${animals.map((animal) => `<option value="${animal.id}">${escapeHtml(animal.tierEmoji)} ${escapeHtml(animal.tierName)}</option>`).join("")}
              </select>
            </label>
            <div class="weekly-print-animal-grid hidden" id="weeklyPrintSelectedWrap">
              ${animals.map((animal) => `<label class="toggle-label"><input class="weeklyPrintAnimalCheckbox" type="checkbox" value="${animal.id}"> ${escapeHtml(animal.tierEmoji)} ${escapeHtml(animal.tierName)}</label>`).join("")}
            </div>
          </div>
          <div class="weekly-print-options">
            <fieldset class="option-fieldset">
              <legend>Tage</legend>
              ${WEEK_DAYS.map((day) => `<label class="toggle-label"><input class="weeklyPrintDayCheckbox" type="checkbox" value="${day}" checked> ${escapeHtml(day)}</label>`).join("")}
            </fieldset>
            <fieldset class="option-fieldset">
              <legend>Darstellung</legend>
              <label class="toggle-label"><input id="weeklyPrintTheme" type="checkbox" checked> mit Thema</label>
              <label class="toggle-label"><input id="weeklyPrintExtra" type="checkbox" checked> mit Extra-Aufgabe</label>
              <label class="toggle-label"><input id="weeklyPrintCheckboxes" type="checkbox" checked> mit Ankreuzfeldern</label>
              <label class="toggle-label"><input id="weeklyPrintFirstNames" type="checkbox"> Vornamen anzeigen (nur interner Ausdruck)</label>
            </fieldset>
          </div>
          <div class="backup-actions">
            <button class="primary" type="button" onclick="startWeeklyPlanPrint()">Druckvorschau öffnen</button>
            <button class="secondary" type="button" onclick="closeWeeklyPrintDialog()">Abbrechen</button>
          </div>
        ` : `<div class="empty">Bitte speichere oder öffne zuerst einen Wochenplan.</div>`}
      </section>
    </div>
  `;
}

function toggleWeeklyPrintTarget() {
  const target = document.querySelector("#weeklyPrintTarget")?.value || "all";
  document.querySelector("#weeklyPrintSingleWrap")?.classList.toggle("hidden", target !== "single");
  document.querySelector("#weeklyPrintSelectedWrap")?.classList.toggle("hidden", target !== "selected");
}

function startWeeklyPlanPrint() {
  const plan = weeklyPrintDraft || (state.weeklyPlans || []).find((item) => item.id === weeklyPrintPlanId);
  if (!plan) return;
  const target = document.querySelector("#weeklyPrintTarget")?.value || "all";
  const selectedDays = [...document.querySelectorAll(".weeklyPrintDayCheckbox:checked")].map((input) => input.value);
  const selectedAnimals = target === "single"
    ? [document.querySelector("#weeklyPrintSingleAnimal")?.value].filter(Boolean)
    : target === "selected"
      ? [...document.querySelectorAll(".weeklyPrintAnimalCheckbox:checked")].map((input) => input.value)
      : [];
  currentWeeklyPrintPlan = plan;
  currentWeeklyPrintOptions = {
    variant: document.querySelector("#weeklyPrintVariant")?.value || "short",
    target,
    animalIds: selectedAnimals,
    days: selectedDays.length ? selectedDays : [...WEEK_DAYS],
    showTheme: document.querySelector("#weeklyPrintTheme")?.checked !== false,
    showExtra: document.querySelector("#weeklyPrintExtra")?.checked !== false,
    showCheckboxes: document.querySelector("#weeklyPrintCheckboxes")?.checked === true,
    showFirstNames: document.querySelector("#weeklyPrintFirstNames")?.checked === true,
    ...(window.lkTqPrintOptions?.() || {})
  };
  weeklyPrintDialogOpen = false;
  currentPrintType = "weeklyPlan";
  printReturnTab = "weeklyPlans";
  screen = "printView";
  render();
}

function setWeeklyOverrideAnimal(animalId) {
  weeklyPlanDraft = collectWeeklyPlanDraftFromDom();
  weeklyOverrideAnimalId = animalId;
  render();
}

function clearWeeklyOverride(animalId) {
  if (!animalId) return;
  weeklyPlanDraft = collectWeeklyPlanDraftFromDom();
  if (weeklyPlanDraft.overrides) delete weeklyPlanDraft.overrides[animalId];
  render();
}

function lkWeeklyAudienceModeChanged(mode) {
  const selected = mode === "selected";
  const boxes = [...document.querySelectorAll(".weeklyAnimalCheckbox")];
  boxes.forEach((input) => { input.disabled = !selected; });
  document.getElementById("weeklyAudienceChildren")?.classList.toggle("is-disabled", !selected);
  const chooser = document.getElementById("lkAudienceChooser");
  if (chooser) chooser.open = selected;
  window.lkAudienceChooserOpen = selected;

  // Beim Wechsel von "Ganze Klasse" zu "Ausgewählte Kinder" nie einen
  // versehentlich leeren Zielkreis speichern. Wenn noch niemand markiert ist,
  // wird das aktuell fokussierte Kind bzw. das erste aktive Kind vorausgewählt.
  if (selected && !boxes.some((input) => input.checked)) {
    const preferred = boxes.find((input) => input.value === weeklyPlanFocusAnimalId) || boxes[0];
    if (preferred) preferred.checked = true;
  }

  lkWeeklyAudienceSelectionChanged();
  if (typeof window.lkAutoSaveWeeklyPlan === "function") {
    window.lkAutoSaveWeeklyPlan({ reason: "Zielgruppe", immediate: true });
  }
}
window.lkWeeklyAudienceModeChanged = lkWeeklyAudienceModeChanged;

function collectWeeklyPlanDraftFromDom() {
  const existing = (state.weeklyPlans || []).find((plan) => plan.id === (document.querySelector("#weeklyPlanId")?.value || "")) || {};
  const standardVisible = weeklyPlannerInputsVisible("standard");
  const overrideVisible = weeklyOverrideAnimalId && weeklyPlannerInputsVisible("override", weeklyOverrideAnimalId);
  const assignmentModeInput = document.querySelector("input[name='weeklyAssignmentMode']:checked");
  const checkedAnimalInputs = [...document.querySelectorAll(".weeklyAnimalCheckbox:checked")];
  const assignmentMode = assignmentModeInput?.value || weeklyPlanDraft?.assignmentMode || existing.assignmentMode || "all";
  const selectedAnimalIds = checkedAnimalInputs.length || document.querySelector(".weeklyAnimalCheckbox")
    ? checkedAnimalInputs.map((item) => item.value)
    : [...(weeklyPlanDraft?.animalIds || existing.animalIds || [])];
  const titleAuto = document.getElementById("weeklyTitleAuto")?.value === "1";
  const enteredTitle = document.querySelector("#weeklyTitle")?.value.trim() || "Wochenplan";
  const draft = {
    ...existing,
    id: document.querySelector("#weeklyPlanId")?.value || existing.id || "",
    title: titleAuto ? weeklyPlanAudienceAutoTitle(assignmentMode, selectedAnimalIds) : enteredTitle,
    titleAuto,
    weekLabel: document.querySelector("#weeklyLabel")?.value.trim() || "",
    validFrom: document.querySelector("#weeklyFrom")?.value || "",
    validTo: document.querySelector("#weeklyTo")?.value || "",
    note: document.querySelector("#weeklyNote")?.value.trim() || "",
    planningMode: document.querySelector("#weeklyPlanningMode")?.value || weeklyPlanDraft?.planningMode || existing.planningMode || "days",
    deutschSectionOrder: typeof window.lkNormalizeDeutschSectionOrder === "function"
      ? window.lkNormalizeDeutschSectionOrder(String(document.querySelector("#weeklyDeutschSectionOrder")?.value || "").split(",").filter(Boolean).length
          ? String(document.querySelector("#weeklyDeutschSectionOrder")?.value || "").split(",")
          : (weeklyPlanDraft?.deutschSectionOrder || existing.deutschSectionOrder))
      : (weeklyPlanDraft?.deutschSectionOrder || existing.deutschSectionOrder || ["Deutsch", "Lesezeit", "Lernwörter"]),
    assignmentMode,
    animalIds: selectedAnimalIds,
    progressMode: document.querySelector("#weeklyProgressMode")?.value || existing.progressMode || "confirm",
    autoCreateEntries: (document.querySelector("#weeklyProgressMode")?.value || existing.progressMode) === "auto",
    days: standardVisible ? readWeeklyDaysFromDom("standard") : { ...(weeklyPlanDraft?.days || existing.days || {}) },
    // Sobald zwischen Kindern gewechselt wurde, enthält weeklyPlanDraft alle
    // bisher bearbeiteten individuellen Pläne. Dieser Entwurf muss Vorrang vor
    // dem zuletzt gespeicherten Stand haben, sonst gehen die Eingaben des zuvor
    // bearbeiteten Kindes beim nächsten Wechsel wieder verloren.
    overrides: { ...(weeklyPlanDraft?.overrides || existing.overrides || {}) },
    ...(window.lkTqReadDom?.(weeklyPlanDraft || existing) || {})
  };
  if (weeklyOverrideAnimalId && overrideVisible) {
    const overrideDays = readWeeklyDaysFromDom("override", weeklyOverrideAnimalId);
    if (weeklyDaysHaveContent(overrideDays)) {
      draft.overrides[weeklyOverrideAnimalId] = { days: overrideDays, fullOverride: true };
    }
  }
  return draft;
}

function weeklyPlannerInputsVisible(scope, animalId = "") {
  const prefix = weeklyInputPrefix(scope, animalId);
  return Boolean(document.getElementById(`${prefix}Deutsch0`));
}

function readWeeklyDaysFromDom(scope, animalId = "") {
  const prefix = weeklyInputPrefix(scope, animalId);
  const days = {};
  WEEK_DAYS.forEach((day, index) => {
    const deutschIds = normalizeIdArray(document.getElementById(`${prefix}Deutsch${index}`)?.value || "");
    const matheIds = normalizeIdArray(document.getElementById(`${prefix}Mathe${index}`)?.value || "");
    days[day] = {
      deutschId: deutschIds[0] || "",
      deutschIds,
      deutschTaskNumber: normalizeTaskNumberText(document.getElementById(`${prefix}Deutsch${index}TaskNumber`)?.value || ""),
      matheId: matheIds[0] || "",
      matheIds,
      matheTaskNumber: normalizeTaskNumberText(document.getElementById(`${prefix}Mathe${index}TaskNumber`)?.value || ""),
      freeText: document.getElementById(`${prefix}Free${index}`)?.value.trim() || ""
    };
  });
  return days;
}

function weeklyDaysHaveContent(days) {
  return Object.values(days || {}).some((day) => normalizeIdArray(day.deutschIds || day.deutschId).length || normalizeIdArray(day.matheIds || day.matheId).length || day.deutschTaskNumber || day.matheTaskNumber || day.freeText);
}

function setWeeklyDraftValue(draft, scope, animalId, day, field, value) {
  const key = field === "Deutsch" ? "deutschIds" : "matheIds";
  const legacyKey = field === "Deutsch" ? "deutschId" : "matheId";
  const updateDay = (target) => {
    const current = normalizeIdArray(target[key] || target[legacyKey]);
    const next = value ? [...new Set([...current, value])] : [];
    target[key] = next;
    target[legacyKey] = next[0] || "";
  };
  if (scope === "override" && animalId) {
    draft.overrides = draft.overrides || {};
    draft.overrides[animalId] = draft.overrides[animalId] || { days: {} };
    draft.overrides[animalId].days[day] = draft.overrides[animalId].days[day] || { deutschId: "", matheId: "", freeText: "" };
    updateDay(draft.overrides[animalId].days[day]);
  } else {
    draft.days = draft.days || {};
    draft.days[day] = draft.days[day] || { deutschId: "", matheId: "", freeText: "" };
    updateDay(draft.days[day]);
  }
}

function renderWeeklyPlanStatusOverview(plans = weeklyPlansForActiveClass()) {
  const animals = animalsForActiveClass().filter((animal) => animal.aktiv);
  const allRows = plans.flatMap((plan) => animals
    .filter((animal) => weeklyPlanAppliesToAnimal(plan, animal.id))
    .flatMap((animal) => WEEK_DAYS.flatMap((day) => weeklyPlanItemsForDay(plan, day, animal.id).map((item) => ({
      plan,
      animal,
      day,
      item,
      statusRecord: weeklyPlanStatusRecord(plan.id, animal.id, day, item.field)
    })))));
  const rows = allRows
    .map((row) => ({ ...row, status: normalizeSimpleWorkStatus(row.statusRecord?.status || "offen") }))
    .filter((row) => weeklyStatusFilterMatches(row, weeklyStatusFilter));
  return `
    <section class="panel">
      <h2>Wochenplan-Status</h2>
      <p class="message">Hier sieht die Lehrkraft, welches Tier welche Arbeitsheft-Aufgabe aus dem Wochenplan offen, teilweise oder fertig hat und ob sie schon im Fortschritt steht.</p>
      <label class="field compact-filter">Filter
        <select class="select-input" onchange="setWeeklyStatusFilter(this.value)">
          ${[
            ["all", "alle"],
            ["offen", "offen"],
            ["teilweise", "teilweise"],
            ["fertig", "fertig"],
            ["linked", "in Fortschritt übernommen"]
          ].map(([value, label]) => `<option value="${value}" ${weeklyStatusFilter === value ? "selected" : ""}>${label}</option>`).join("")}
        </select>
      </label>
      <div class="table-scroll">
        <table>
          <thead><tr><th>Wochenplan</th><th>Tier</th><th>Tag</th><th>Bereich</th><th>Aufgabe</th><th>Seiten</th><th>Status</th><th>Fortschritt</th><th>Aktion</th></tr></thead>
          <tbody>
            ${rows.map((row) => `
              <tr class="${row.statusRecord?.progressLinked ? "" : "muted-row"}">
                <td>${escapeHtml(row.plan.title)}</td>
                <td><strong>${teacherAnimalLabel(row.animal)}</strong></td>
                <td>${escapeHtml(row.day)}</td>
                <td>${escapeHtml(row.item.label)}</td>
                <td>${escapeHtml(row.item.text)}</td>
                <td>${escapeHtml(weeklyItemPageSummary(row.item))}</td>
                <td>${weeklyStatusBadge(row.status)}</td>
                <td>${weeklyProgressLinkBadge(row.statusRecord)}</td>
                <td>${weeklyStatusActions(row)}</td>
              </tr>
            `).join("") || `<tr><td colspan="9">Noch keine passenden Wochenplan-Aufgaben vorhanden.</td></tr>`}
          </tbody>
        </table>
      </div>
    </section>
  `;
}

async function addWorkbookCatalogItem(event) {
  event.preventDefault();
  const schoolYear = normalizeSchoolYear(document.querySelector("#catalogSchoolYear")?.value || "none");
  const subject = document.querySelector("#catalogSubject")?.value || "Deutsch";
  const workbook = document.querySelector("#catalogWorkbook")?.value.trim() || "";
  const part = document.querySelector("#catalogPart")?.value.trim() || "";
  const area = document.querySelector("#catalogArea")?.value.trim() || "";
  const category = document.querySelector("#catalogCategory")?.value.trim() || "";
  const page = Number(document.querySelector("#catalogPage")?.value || 0);
  const pageEnd = Number(document.querySelector("#catalogPageEnd")?.value || 0);
  const title = document.querySelector("#catalogTitle")?.value.trim() || "";
  const competence = document.querySelector("#catalogCompetence")?.value.trim() || "";
  const note = document.querySelector("#catalogNote")?.value.trim() || "";
  if (!workbook || !page) {
    globalMessage = "Bitte gib Lehrwerk und Seite ein.";
    render();
    return;
  }
  const timestamp = nowIso();
  const pageLabel = pageEnd >= page ? formatCatalogPageLabel(page, pageEnd) : String(page);
  const catalogBase = { subject, schoolYear, workbook, part, area, category, title, startPage: page };
  await persistAndRender({
    ...state,
    workbookCatalog: [...(state.workbookCatalog || []), {
      id: makeId(),
      classId: state.activeClassId,
      catalogKey: makeWorkbookCatalogKey(catalogBase),
      subject,
      schoolYear,
      workbook,
      part,
      area,
      category,
      page,
      startPage: page,
      pageEnd: pageEnd >= page ? pageEnd : "",
      endPage: pageEnd >= page ? pageEnd : page,
      pageLabel,
      displayPages: formatCatalogDisplayPages(pageLabel),
      pageRangeMode: pageEnd >= page ? "explicit" : "auto",
      title,
      competence,
      note,
      active: true,
      createdAt: timestamp,
      updatedAt: timestamp
    }]
  });
}

async function editWorkbookCatalogItem(itemId) {
  const item = workbookCatalogForActiveClass().find((entry) => entry.id === itemId);
  if (!item) return;
  const startAnswer = window.prompt("Startseite:", String(item.startPage || item.page || ""));
  if (startAnswer == null) return;
  const startPage = Number(String(startAnswer).replace(/[^0-9]/g, ""));
  if (!startPage) {
    globalMessage = "Bitte gib eine gültige Startseite ein.";
    render();
    return;
  }
  const endAnswer = window.prompt("Endseite:", String(item.endPage || item.pageEnd || startPage));
  if (endAnswer == null) return;
  const endPage = Number(String(endAnswer).replace(/[^0-9]/g, "")) || startPage;
  if (endPage < startPage) {
    globalMessage = "Die Endseite darf nicht vor der Startseite liegen.";
    render();
    return;
  }
  const displayAnswer = window.prompt("Seitenanzeige:", pageRangeLabel(item));
  if (displayAnswer == null) return;
  const pageLabel = normalizeCatalogPageLabel(displayAnswer) || formatCatalogPageLabel(startPage, endPage);
  const title = window.prompt("Thema / kurzer Inhalt:", item.title || "");
  if (title == null) return;
  const area = window.prompt("Bereich / Oberthema:", item.area || "");
  if (area == null) return;
  const schoolYearAnswer = window.prompt("Schuljahr / Klassenstufe (1, 2, 3, 4, schuljahrübergreifend, ohne Zuordnung):", schoolYearLabel(item.schoolYear));
  if (schoolYearAnswer == null) return;
  const schoolYear = normalizeSchoolYear(schoolYearAnswer);
  const timestamp = nowIso();
  const workbookCatalog = (state.workbookCatalog || []).map((entry) => entry.id === itemId ? {
    ...entry,
    schoolYear,
    area: area.trim(),
    title: title.trim(),
    page: startPage,
    startPage,
    pageEnd: endPage > startPage ? endPage : "",
    endPage,
    pageLabel,
    displayPages: formatCatalogDisplayPages(pageLabel),
    pageRangeMode: "explicit",
    updatedAt: timestamp
  } : entry);
  globalMessage = "Der Materialeintrag wurde angepasst.";
  await persistAndRender({ ...state, workbookCatalog });
}

function focusWorkbookCatalogForm(subject) {
  const subjectSelect = document.querySelector("#catalogSubject");
  if (subjectSelect) subjectSelect.value = subject;
  const yearSelect = document.querySelector("#catalogSchoolYear");
  if (yearSelect) yearSelect.value = activeClassSchoolYear(state.activeClassId) || "none";
  document.querySelector("#catalogWorkbook")?.focus();
}

async function deleteWorkbookCatalogItem(itemId) {
  if (!confirm("Diesen Lehrwerk-Eintrag wirklich löschen?")) return;
  await persistAndRender({ ...state, workbookCatalog: (state.workbookCatalog || []).filter((item) => item.id !== itemId) });
}

async function lkSaveWeeklyEditorBeforeSwitch(reason = "Wechsel") {
  if (!document.querySelector(".weekly-plan-form")) return true;
  try {
    if (typeof window.lkFlushWeeklyPlanAutosave === "function") {
      await window.lkFlushWeeklyPlanAutosave();
    } else if (typeof collectWeeklyPlanDraftFromDom === "function") {
      const draft = collectWeeklyPlanDraftFromDom();
      if (draft && typeof window.lkAutoSaveWeeklyPlan === "function") {
        await window.lkAutoSaveWeeklyPlan({ snapshot: draft, reason, immediate: true });
      }
    }
    return true;
  } catch (error) {
    console.error("Wochenplan konnte vor dem Wechsel nicht gespeichert werden.", error);
    globalMessage = "Der Wochenplan konnte nicht gespeichert werden. Der Wechsel wurde abgebrochen.";
    render();
    return false;
  }
}

async function newWeeklyPlan() {
  if (!(await lkSaveWeeklyEditorBeforeSwitch("vor neuem Wochenplan"))) return;
  const timestamp = nowIso();
  const focusAnimalId = weeklyPlanFocusAnimalId || "";
  const nextPlan = {
    id: makeId(),
    classId: state.activeClassId,
    title: "Wochenplan",
    titleAuto: false,
    weekLabel: "",
    validFrom: "",
    validTo: "",
    note: "",
    planningMode: "days",
    deutschSectionOrder: ["Deutsch", "Lesezeit", "Lernwörter"],
    assignmentMode: focusAnimalId ? "selected" : "all",
    animalIds: focusAnimalId ? [focusAnimalId] : [],
    progressMode: "confirm",
    autoCreateEntries: false,
    days: {},
    overrides: {},
    active: true,
    createdAt: timestamp,
    updatedAt: timestamp
  };
  // Ein neuer Plan existiert ab dem Klick bereits persistent. Damit kann ein
  // Kind-/Planwechsel keinen noch rein visuellen Entwurf verlieren.
  await persist({ ...state, weeklyPlans: [...(state.weeklyPlans || []), nextPlan] });
  weeklyPlanEditorId = nextPlan.id;
  weeklyPlanDraft = { ...nextPlan };
  weeklyPickRequest = null;
  weeklyPlanSection = "create";
  render();
}

async function editWeeklyPlan(planId) {
  if (!(await lkSaveWeeklyEditorBeforeSwitch("vor Planwechsel"))) return;
  weeklyPlanEditorId = planId;
  weeklyPlanDraft = null;
  weeklyPickRequest = null;
  weeklyPlanSection = "create";
  render();
}

async function setWeeklyPlanEditorSelection(planId) {
  if (planId) {
    await editWeeklyPlan(planId);
    return;
  }
  await newWeeklyPlan();
}

function weeklyPlanSelectLabel(plan) {
  return [
    plan.title || "Wochenplan",
    weeklyPlanPeriodLabel(plan),
    weeklyPlanIsCurrent(plan) ? "aktuell" : ""
  ].filter(Boolean).join(" · ");
}

async function copyWeeklyPlan(planId) {
  const plan = (state.weeklyPlans || []).find((item) => item.id === planId);
  if (!plan) return;
  const timestamp = nowIso();
  const copy = {
    ...plan,
    id: makeId(),
    title: `${plan.title} Kopie`,
    titleAuto: false,
    weekLabel: "",
    validFrom: "",
    validTo: "",
    days: JSON.parse(JSON.stringify(plan.days || {})),
    overrides: JSON.parse(JSON.stringify(plan.overrides || {})),
    createdAt: timestamp,
    updatedAt: timestamp
  };
  weeklyPlanEditorId = copy.id;
  weeklyPlanDraft = null;
  weeklyPickRequest = null;
  weeklyPlanSection = "create";
  await persistAndRender({ ...state, weeklyPlans: [...(state.weeklyPlans || []), copy] });
}

async function deleteWeeklyPlan(planId) {
  if (!confirm("Diesen Wochenplan wirklich löschen? Er wird auf allen Lehrkraftgeräten ausgeblendet. Bereits dokumentierte Kinderstände bleiben zur Sicherheit erhalten.")) return;
  const timestamp = nowIso();
  const weeklyPlans = (state.weeklyPlans || []).map((plan) => plan.id === planId
    ? { ...plan, active: false, deletedAt: timestamp, updatedAt: timestamp }
    : plan);
  if (weeklyPlanEditorId === planId) {
    weeklyPlanEditorId = "";
    weeklyPlanDraft = null;
    weeklyPickRequest = null;
    weeklyPlanSection = "templates";
  }
  await persistAndRender({ ...state, weeklyPlans });
}

async function saveWeeklyPlan(event) {
  event?.preventDefault();
  const draft = collectWeeklyPlanDraftFromDom();
  const planId = draft.id || "";
  const timestamp = nowIso();
  const existing = (state.weeklyPlans || []).find((plan) => plan.id === planId);
  const nextPlan = {
    ...(existing || {}),
    id: existing?.id || makeId(),
    classId: state.activeClassId,
    title: draft.title || "Wochenplan",
    weekLabel: draft.weekLabel || "",
    validFrom: draft.validFrom || "",
    validTo: draft.validTo || "",
    note: draft.note || "",
    planningMode: draft.planningMode === "week" ? "week" : "days",
    deutschSectionOrder: typeof window.lkNormalizeDeutschSectionOrder === "function"
      ? window.lkNormalizeDeutschSectionOrder(draft.deutschSectionOrder)
      : (draft.deutschSectionOrder || ["Deutsch", "Lesezeit", "Lernwörter"]),
    assignmentMode: draft.assignmentMode || "all",
    animalIds: draft.animalIds || [],
    progressMode: draft.progressMode || "confirm",
    autoCreateEntries: draft.progressMode === "auto",
    days: draft.days || {},
    overrides: draft.overrides || {},
    ...(window.lkTqExtras?.(draft) || {}),
    active: true,
    createdAt: existing?.createdAt || timestamp,
    updatedAt: timestamp
  };
  weeklyPlanEditorId = nextPlan.id;
  weeklyPlanDraft = null;
  weeklyPickRequest = null;
  const weeklyPlans = existing
    ? (state.weeklyPlans || []).map((plan) => plan.id === existing.id ? nextPlan : plan)
    : [...(state.weeklyPlans || []), nextPlan];
  const visibility = weeklyPlanChildVisibility(nextPlan);
  globalMessage = visibility.visible
    ? `Wochenplan gespeichert. ${visibility.label}.`
    : `Wochenplan gespeichert. ${visibility.detail || "Er ist aktuell noch nicht in der Kinderansicht sichtbar."}`;
  await persistAndRender({ ...state, weeklyPlans });
}

async function resetTrainingForSelectedAnimal() {
  const animalId = document.querySelector("#trainingResetAnimal")?.value || "";
  if (!animalId) {
    globalMessage = "Bitte wähle zuerst ein Kind aus.";
    render();
    return;
  }

  const animal = animalsForActiveClass().find((item) => item.id === animalId);
  const matching = (state.trainingCompletions || []).filter((item) => (
    item.classId === state.activeClassId
    && item.animalId === animalId
    && item.status === "bearbeitet"
  ));

  if (!matching.length) {
    globalMessage = `${animal ? teacherAnimalLabel(animal) : "Für dieses Kind"} gibt es keine bearbeiteten Trainingsaufgaben zum Zurücksetzen.`;
    render();
    return;
  }

  if (!confirm(`Möchtest du die Trainingszeit für ${animal ? teacherAnimalLabel(animal) : "dieses Kind"} wirklich zurücksetzen? ${matching.length} bearbeitete Aufgabe${matching.length === 1 ? "" : "n"} werden wieder auf „offen“ gesetzt.`)) return;

  const timestamp = nowIso();
  const resetIds = new Set(matching.map((item) => item.id));
  const trainingCompletions = (state.trainingCompletions || []).map((item) => (
    resetIds.has(item.id)
      ? {
          ...item,
          status: "offen",
          updatedAt: timestamp,
          resetAt: timestamp,
          resetNote: "Trainingszeit durch Lehrkraft zurückgesetzt"
        }
      : item
  ));

  const historyRows = matching.map((completion) => ({
    id: makeId(),
    classId: completion.classId,
    animalId: completion.animalId,
    taskCode: completion.taskCode,
    subcategory: completion.subcategory || defaultTrainingSubcategory(completion.taskCode),
    oldStatus: "bearbeitet",
    newStatus: "offen",
    changedAt: timestamp,
    note: "Trainingszeit durch Lehrkraft zurückgesetzt"
  }));

  await persist({
    ...state,
    trainingCompletions,
    trainingHistory: [...(state.trainingHistory || []), ...historyRows]
  });

  globalMessage = `Trainingszeit für ${animal ? teacherAnimalLabel(animal) : "das Kind"} zurückgesetzt.`;
  render();
}

async function resetTrainingCompletion(animalId, taskCode) {
  if (!confirm("Möchtest du diese Aufgabe wirklich für dieses Tier zurücksetzen?")) return;
  const completion = (state.trainingCompletions || []).find((item) => (
    item.classId === state.activeClassId
    && item.animalId === animalId
    && item.taskCode === taskCode
    && item.status === "bearbeitet"
  ));
  if (!completion) return;
  const timestamp = nowIso();
  const trainingCompletions = (state.trainingCompletions || []).map((item) => (
    item.id === completion.id
      ? { ...item, status: "offen", updatedAt: timestamp, resetAt: timestamp, resetNote: "durch Lehrkraft zurückgesetzt" }
      : item
  ));
  const trainingHistory = [
    ...(state.trainingHistory || []),
    {
      id: makeId(),
      classId: completion.classId,
      animalId: completion.animalId,
      taskCode: completion.taskCode,
      subcategory: completion.subcategory || defaultTrainingSubcategory(completion.taskCode),
      oldStatus: "bearbeitet",
      newStatus: "offen",
      changedAt: timestamp,
      note: "durch Lehrkraft zurückgesetzt"
    }
  ];
  await persistAndRender({ ...state, trainingCompletions, trainingHistory });
}

function renderAssessmentForm() {
  return `
    <section class="panel">
      <h2>Neue Lernzielkontrolle anlegen</h2>
      <form class="assessment-form" onsubmit="addAssessment(event)">
        <label class="field">Titel
          <input class="text-input" id="newAssessmentTitle" placeholder="Lernzielkontrolle Plus und Minus bis 20" autocomplete="off">
        </label>
        <label class="field">Fach
          <select class="select-input" id="newAssessmentSubject">${ASSESSMENT_SUBJECTS.map((subject) => `<option ${String(assessmentSubjectFilter || "") === subject ? "selected" : ""}>${escapeHtml(subject)}</option>`).join("")}</select>
        </label>
        <label class="field">Bereich
          <input class="text-input" id="newAssessmentArea" placeholder="Zahlenraum bis 20" autocomplete="off">
        </label>
        <label class="field">Datum
          <input class="text-input" id="newAssessmentDate" type="date" value="${formatFileDate(new Date())}">
        </label>
        <label class="field">Typ
          <select class="select-input" id="newAssessmentType">${ASSESSMENT_TYPES.map((type) => `<option>${escapeHtml(type)}</option>`).join("")}</select>
        </label>
        <label class="field">Bewertungsart
          <select class="select-input" id="newAssessmentGrading" onchange="toggleAssessmentMaxPoints(this.value)">
            ${ASSESSMENT_GRADING_TYPES.map((type) => `<option>${escapeHtml(type)}</option>`).join("")}
          </select>
        </label>
        <label class="field" id="newAssessmentMaxWrap">Maximale Punktzahl
          <input class="text-input" id="newAssessmentMaxPoints" type="number" min="1" step="0.5" placeholder="20">
        </label>
        <label class="field assessment-wide">Kurze Inhaltsbeschreibung
          <input class="text-input" id="newAssessmentNote" maxlength="120" placeholder="Plusaufgaben bis 20" autocomplete="off">
        </label>
        <label class="field assessment-wide">Aufgabenliste
          <textarea class="text-input assessment-task-input" id="newAssessmentTasks" rows="5" placeholder="Aufgabe 1; Zahlen ordnen; 4; Zahlverständnis&#10;Aufgabe 2; Plusaufgaben; 6; Rechnen&#10;Aufgabe 3; Sachaufgabe; 5; Modellieren"></textarea>
          <span class="field-help">Eine Aufgabe pro Zeile: Nummer; kurzer Aufgabenname; Maximalpunkte; Kompetenz optional.</span>
        </label>
        <div class="backup-actions assessment-wide">
          <button class="primary" type="submit">Speichern</button>
          <button class="secondary" type="button" onclick="closeAssessmentForm()">Abbrechen</button>
        </div>
      </form>
    </section>
  `;
}

function renderAssessmentResultsEditor(assessment) {
  const animals = animalsForActiveClass().filter((animal) => animal.aktiv);
  const tasks = assessmentTasksFor(assessment.id);
  const showPoints = assessmentUsesPoints(assessment);
  const showNote = assessmentUsesNote(assessment);
  const showSymbol = assessmentUsesSymbol(assessment);
  const maxPoints = assessmentMaxPoints(assessment);
  return `
    <section class="panel">
      <button class="secondary" type="button" onclick="closeAssessmentResults()">Zur Übersicht</button>
      <h2>Ergebnisse eintragen</h2>
      <p class="message"><strong>${escapeHtml(assessment.titel)}</strong> · ${escapeHtml(assessment.fach)} · ${escapeHtml(assessment.bereich || "ohne Bereich")} · ${assessment.datum ? formatGermanDate(assessment.datum) : "ohne Datum"}${maxPoints ? ` · max. ${escapeHtml(maxPoints)} Punkte` : ""}</p>
      ${showPoints && !tasks.length ? `
        <div class="assessment-max-row">
          <label class="field">Maximale Punktzahl
            <input class="text-input small-input" type="number" min="0.5" step="0.5" value="${escapeAttribute(assessment.maxPunkte || "")}" placeholder="z. B. 20" onchange="setAssessmentMaxPoints('${assessment.id}', this.value)">
          </label>
          ${maxPoints ? "" : `<p class="assessment-max-hint">Bitte zuerst die maximale Punktzahl eintragen. Dann berechnet die App Gesamt, Prozent und einen Notenvorschlag.</p>`}
        </div>
      ` : ""}
      <div class="table-scroll">
        <table class="assessment-result-table">
          <thead>
            <tr>
              <th>Tier</th>
              ${showPoints && tasks.length ? tasks.map((task) => `<th>${escapeHtml(task.number)}<br><small>${escapeHtml(task.title)}<br>/${escapeHtml(task.maxPoints)}</small></th>`).join("") : ""}
              ${showPoints && !tasks.length ? "<th>Punkte</th>" : ""}
              ${showPoints ? "<th>Gesamt</th><th>%</th><th>Vorschlag</th>" : ""}
              ${showPoints ? "<th>Endgültige Bewertung</th>" : ""}
              ${showNote ? "<th>Note</th>" : ""}
              ${showPoints ? "<th>Endgültige Note</th>" : ""}
              ${showSymbol ? "<th>Symbol</th>" : ""}
              <th>Status</th>
              <th>Bemerkung</th>
            </tr>
          </thead>
          <tbody>
            ${animals.map((animal) => {
              const result = assessmentResultFor(assessment.id, animal.id);
              const summary = calculateAssessmentResultSummary(assessment, result);
              return `
                <tr data-lk-assessment-row="${escapeAttribute(animal.id)}">
                  <td><strong>${teacherAnimalLabel(animal)}</strong></td>
                  ${showPoints && tasks.length ? tasks.map((task) => `<td><input class="text-input small-input" type="number" min="0" max="${escapeAttribute(task.maxPoints)}" step="0.5" value="${escapeAttribute(result?.taskPoints?.[task.id] ?? "")}" onchange="updateAssessmentTaskPoint('${assessment.id}', '${animal.id}', '${task.id}', this.value)"></td>`).join("") : ""}
                  ${showPoints && !tasks.length ? `<td><input class="text-input small-input" type="number" min="0" step="0.5" value="${escapeAttribute(result?.punkte ?? "")}" onchange="updateAssessmentResult('${assessment.id}', '${animal.id}', 'punkte', this.value)"></td>` : ""}
                  ${showPoints ? `<td data-lk-sum="points">${escapeHtml(summary.pointsLabel)}</td><td data-lk-sum="percent">${escapeHtml(summary.percentLabel)}</td><td data-lk-sum="rating">${escapeHtml(summary.note ? `${summary.rating} (${summary.note})` : "–")}</td>` : ""}
                  ${showPoints ? `<td><select class="select-input small-input" data-lk-final="rating" onchange="updateAssessmentResult('${assessment.id}', '${animal.id}', 'finalRating', this.value)">${["", "sehr gut", "gut", "befriedigend", "ausreichend", "mangelhaft", "ungenügend"].map((rating) => `<option value="${rating}" ${String(result?.finalRating || "") === rating ? "selected" : ""}>${rating || "–"}</option>`).join("")}</select></td>` : ""}
                  ${showNote ? `<td><select class="select-input small-input" onchange="updateAssessmentResult('${assessment.id}', '${animal.id}', 'note', this.value)">${["", "1", "2", "3", "4", "5", "6"].map((note) => `<option value="${note}" ${String(result?.note || "") === note ? "selected" : ""}>${note || "–"}</option>`).join("")}</select></td>` : ""}
                  ${showPoints ? `<td><select class="select-input small-input" data-lk-final="note" onchange="updateAssessmentResult('${assessment.id}', '${animal.id}', 'finalNote', this.value)">${["", "1", "2", "3", "4", "5", "6"].map((note) => `<option value="${note}" ${String(result?.finalNote || "") === note ? "selected" : ""}>${note || "–"}</option>`).join("")}</select></td>` : ""}
                  ${showSymbol ? `<td><select class="select-input small-input" onchange="updateAssessmentResult('${assessment.id}', '${animal.id}', 'symbol', this.value)">${["", ...ASSESSMENT_SYMBOLS].map((symbol) => `<option value="${escapeAttribute(symbol)}" ${String(result?.symbol || "") === symbol ? "selected" : ""}>${symbol || "–"}</option>`).join("")}</select></td>` : ""}
                  <td><select class="select-input assessment-status-select" onchange="updateAssessmentResult('${assessment.id}', '${animal.id}', 'status', this.value)">${ASSESSMENT_RESULT_STATUSES.map((status) => `<option value="${escapeAttribute(status)}" ${String(result?.status || "eingetragen") === status ? "selected" : ""}>${escapeHtml(status)}</option>`).join("")}</select></td>
                  <td><input class="text-input" maxlength="120" value="${escapeAttribute(result?.remark || "")}" onchange="updateAssessmentResult('${assessment.id}', '${animal.id}', 'remark', this.value)" placeholder="kurz und sachlich"></td>
                </tr>
              `;
            }).join("")}
          </tbody>
        </table>
      </div>
      <div class="backup-actions">
        <button class="primary" type="button" onclick="confirmAssessmentResultsSaved()">Ergebnisse speichern</button>
        <button class="secondary" type="button" onclick="renderAssessmentPrintView('${assessment.id}')">PDF im Querformat öffnen</button>
      </div>
    </section>
  `;
}

function renderProgressDetail(classId, classOptions, materialOptions) {
  const animal = state.animals.find((item) => item.id === progressDetailAnimalId && item.classId === classId);
  if (!animal) {
    progressDetailAnimalId = "";
    return renderProgress();
  }
  const entries = filterEntriesForProgress(state.entries.filter((entry) => entry.classId === classId && entry.tierID === animal.id), {
    classId,
    fach: progressFilters.fach,
    material: progressFilters.material,
    period: progressFilters.period
  }).sort((a, b) => new Date(a.datumUhrzeit) - new Date(b.datumUhrzeit));
  const rows = buildProgressRows({
    classId,
    fach: progressFilters.fach,
    material: progressFilters.material,
    animalId: animal.id,
    period: progressFilters.period
  });
  const latestDeutsch = latestEntryForAnimalClass(classId, animal.id, "Deutsch");
  const latestMathe = latestEntryForAnimalClass(classId, animal.id, "Mathe");
  const openItems = state.entries.filter((entry) => entry.classId === classId && entry.tierID === animal.id && !entry.erledigt && entry.status !== "fertig");
  const lastActivity = state.entries.filter((entry) => entry.classId === classId && entry.tierID === animal.id).sort(sortNewest)[0];

  return `
    <section class="panel">
      <button class="secondary" type="button" onclick="closeProgressDetail()">Zur Fortschrittstabelle</button>
      <h2>Verlauf von ${teacherAnimalLabel(animal)}</h2>
      <form class="filters" onsubmit="event.preventDefault();">
        <label class="field">Klasse
          <select class="select-input" onchange="setProgressFilter('classId', this.value)">${classOptions}</select>
        </label>
        <label class="field">Fach
          <select class="select-input" onchange="setProgressFilter('fach', this.value)">
            <option value="">Alle Fächer</option>
            ${SUBJECTS.map((subject) => `<option value="${subject}" ${progressFilters.fach === subject ? "selected" : ""}>${subject}</option>`).join("")}
          </select>
        </label>
        <label class="field">Material
          <select class="select-input" onchange="setProgressFilter('material', this.value)">
            <option value="">Alle Materialien</option>${materialOptions}
          </select>
        </label>
        <label class="field">Zeitraum
          <select class="select-input" onchange="setProgressFilter('period', this.value)">${progressPeriodOptions()}</select>
        </label>
      </form>
    </section>
    <section class="panel">
      <h2>Zusammenfassung</h2>
      <div class="summary-grid">
        <div>letzter Stand Deutsch</div><strong>${latestDeutsch ? escapeHtml(entryStandLabel(latestDeutsch)) : "kein Eintrag"}</strong>
        <div>letzter Stand Mathe</div><strong>${latestMathe ? escapeHtml(entryStandLabel(latestMathe)) : "kein Eintrag"}</strong>
        <div>Fortschritt im Zeitraum</div><strong>${rows.reduce((sum, row) => sum + row.progressPages, 0)} Seiten</strong>
        <div>letzte Aktivität</div><strong>${lastActivity ? relativeActivity(lastActivity.datumUhrzeit) : "kein Eintrag"}</strong>
        <div>offene Hilfe/Kontrolle</div><strong>${openItems.length ? `${openItems.length} offen` : "keine offen"}</strong>
        <div>Vergleich zur Gruppe</div><strong>${escapeHtml(rows.find((row) => row.groupLabel !== "kein Vergleich möglich")?.groupLabel || "kein Vergleich möglich")}</strong>
        <div>Abstand zur Soll-Seite</div><strong>${escapeHtml(rows.find((row) => row.goalDistanceLabel !== "kein Soll festgelegt")?.goalDistanceLabel || "kein Soll festgelegt")}</strong>
      </div>
    </section>
    <section class="panel">
      <h2>Chronologische Liste</h2>
      ${entries.length ? `
        <div class="table-scroll">
          <table>
            <thead><tr><th>Datum</th><th>Uhrzeit</th><th>Fach</th><th>Material</th><th>Seite/Aufgabe</th><th>Status</th></tr></thead>
            <tbody>
              ${entries.map((entry) => `
                <tr>
                  <td>${formatGermanDate(entry.datumUhrzeit)}</td>
                  <td>${formatTime(entry.datumUhrzeit)}</td>
                  <td>${escapeHtml(entry.fach)}</td>
                  <td>${escapeHtml(entry.materialName)}</td>
                  <td>${escapeHtml(entryWorkLabel(entry))}</td>
                  <td>${statusBadge(entry.status, entry.erledigt)}</td>
                </tr>
              `).join("")}
            </tbody>
          </table>
        </div>
      ` : `<div class="empty">Für diese Auswahl gibt es noch keine Einträge.</div>`}
    </section>
    ${renderWeeklyProgressForAnimal(classId, animal.id)}
  `;
}

function renderWeeklyProgressOverview(classId) {
  const rows = buildWeeklyProgressRows(classId);
  if (!rows.length) return "";
  const animals = animalsForClass(classId).filter((animal) => animal.aktiv);
  const summaryRows = animals.map((animal) => {
    const animalRows = rows.filter((row) => row.animal.id === animal.id);
    return {
      animal,
      deutschPlanned: weeklyPagesForSummary(animalRows, "Deutsch", "planned"),
      deutschDone: weeklyPagesForSummary(animalRows, "Deutsch", "done"),
      mathePlanned: weeklyPagesForSummary(animalRows, "Mathe", "planned"),
      matheDone: weeklyPagesForSummary(animalRows, "Mathe", "done"),
      openCount: animalRows.filter((row) => normalizeSimpleWorkStatus(row.status) === "offen").length,
      partialCount: animalRows.filter((row) => normalizeSimpleWorkStatus(row.status) === "teilweise").length
    };
  });
  return `
    <section class="panel">
      <h2>Wochenplan-Fortschritt</h2>
      <p class="message">Hier werden die geplanten Arbeitsheftseiten aus dem aktuellen Wochenplan mit dem Fortschritt der Tiere verbunden.</p>
      <div class="table-scroll">
        <table>
          <thead><tr><th>Tier</th><th>Deutsch geplant</th><th>Deutsch fertig</th><th>Mathe geplant</th><th>Mathe fertig</th><th>offen</th><th>teilweise</th></tr></thead>
          <tbody>
            ${summaryRows.map((row) => `
              <tr>
                <td><button class="link-button" type="button" onclick="openProgressDetail('${row.animal.id}')">${teacherAnimalLabel(row.animal)}</button></td>
                <td>${escapeHtml(row.deutschPlanned || "–")}</td>
                <td>${escapeHtml(row.deutschDone || "–")}</td>
                <td>${escapeHtml(row.mathePlanned || "–")}</td>
                <td>${escapeHtml(row.matheDone || "–")}</td>
                <td>${row.openCount}</td>
                <td>${row.partialCount}</td>
              </tr>
            `).join("")}
          </tbody>
        </table>
      </div>
    </section>
  `;
}

function renderWeeklyProgressForAnimal(classId, animalId) {
  const rows = buildWeeklyProgressRows(classId).filter((row) => row.animal.id === animalId);
  if (!rows.length) return "";
  return `
    <section class="panel">
      <h2>Wochenplan-Seiten</h2>
      <div class="table-scroll">
        <table>
          <thead><tr><th>Fach</th><th>Lehrwerk</th><th>Seite</th><th>Thema</th><th>Quelle</th><th>Status</th><th>Fortschritt</th></tr></thead>
          <tbody>
            ${rows.map((row) => `
              <tr>
                <td>${escapeHtml(row.subject)}</td>
                <td>${escapeHtml(row.workbookLabel)}</td>
                <td>${escapeHtml(row.pagesLabel)}</td>
                <td>${escapeHtml(row.topic || "–")}</td>
                <td>${escapeHtml(row.source)}</td>
                <td>${weeklyStatusBadge(row.status)}</td>
                <td>${row.progressLinked ? `<span class="badge done">übernommen</span>` : simpleWorkStatusBadge(row.status)}</td>
              </tr>
            `).join("")}
          </tbody>
        </table>
      </div>
    </section>
  `;
}

function overviewWeeklyPlanForAnimal(classId, animalId) {
  const candidates = (state.weeklyPlans || [])
    .filter((plan) => plan.classId === classId && plan.active !== false)
    .filter((plan) => weeklyPlanAppliesToAnimal(plan, animalId));
  return selectRelevantWeeklyPlan(candidates, formatFileDate(new Date()), animalId);
}

function buildWeeklyProgressRows(classId) {
  const animals = animalsForClass(classId).filter((animal) => animal.aktiv);
  return animals.flatMap((animal) => {
    const plan = overviewWeeklyPlanForAnimal(classId, animal.id);
    if (!plan) return [];
    return WEEK_DAYS.flatMap((day) => weeklyPlanItemsForDay(plan, day, animal.id)
      .filter((item) => item.catalogItem)
      .map((item) => {
        const statusRecord = weeklyPlanStatusRecord(plan.id, animal.id, day, item.field);
        const catalog = item.catalogItem;
        return {
          plan,
          animal,
          day,
          item,
          subject: catalog.subject,
          workbookLabel: [catalog.workbook, String(catalog.part || "").replace("Teil ", "")].filter(Boolean).join(" "),
          pagesLabel: pageRangeLabel(catalog),
          topic: catalog.title || catalog.area || "",
          source: plan.weekLabel || plan.title,
          status: normalizeSimpleWorkStatus(statusRecord?.status || "offen"),
          statusRecord: statusRecord || null,
          progressLinked: statusRecord?.progressLinked === true,
          progressEntryId: statusRecord?.progressEntryId || ""
        };
      }));
  });
}

function weeklyPagesForSummary(rows, subject, mode) {
  const selected = rows.filter((row) => row.subject === subject && (mode === "planned" || row.progressLinked || normalizeSimpleWorkStatus(row.status) === "fertig"));
  return [...new Set(selected.map((row) => row.pagesLabel).filter(Boolean))].join(", ");
}

function renderToday() {
  const today = new Date().toDateString();
  const entries = entriesForActiveClass().filter((entry) => new Date(entry.datumUhrzeit).toDateString() === today).sort(sortNewest);
  return renderEntryTable("Heute", entries, false);
}

function renderHelp() {
  const entries = entriesForActiveClass()
    .filter((entry) => !entry.erledigt && (entry.status === "brauche Hilfe" || entry.status === "bitte kontrollieren"))
    .sort(sortNewest);
  if (!entries.length) {
    return `<section class="panel"><h2>Hilfe/Kontrolle</h2><div class="empty">Keine offenen Hilfe- oder Kontrollwünsche.</div></section>`;
  }

  return `
    <section class="panel">
      <h2>Hilfe/Kontrolle</h2>
      <div class="table-scroll">
        <table>
          <thead><tr><th>Zeit</th><th>Tier</th><th>Fach</th><th>Material</th><th>Seite/Aufgabe</th><th>Status</th><th>Aktion</th></tr></thead>
          <tbody>
            ${entries.map((entry) => `
              <tr>
                <td>${formatDateTime(entry.datumUhrzeit)}</td>
                <td>${entryAnimal(entry)}</td>
                <td>${escapeHtml(entry.fach)}</td>
                <td>${escapeHtml(entry.materialName)}</td>
                <td>${escapeHtml(entryWorkLabel(entry))}</td>
                <td>${statusBadge(entry.status, entry.erledigt)}</td>
                <td><button class="small-button" type="button" onclick="markEntryDone('${entry.id}')">als erledigt markieren</button></td>
              </tr>
            `).join("")}
          </tbody>
        </table>
      </div>
    </section>
  `;
}

async function markEntryDone(entryId) {
  const entries = state.entries.map((entry) => entry.id === entryId ? { ...entry, erledigt: true } : entry);
  await persistAndRender({ ...state, entries });
}

function renderHistory() {
  const animalOptions = animalsForActiveClass().map((animal) => `<option value="${animal.id}">${escapeHtml(animal.tierEmoji)} ${escapeHtml(animal.tierName)}</option>`).join("");
  const materialOptions = [...new Set(materialsForActiveClass().map((material) => material.materialName))]
    .sort((a, b) => a.localeCompare(b, "de"))
    .map((name) => `<option value="${escapeAttribute(name)}">${escapeHtml(name)}</option>`)
    .join("");

  return `
    <section class="panel">
      <h2>Verlauf</h2>
      <form class="filters" onsubmit="event.preventDefault(); renderHistoryResults();">
        <label class="field">Tier<select class="select-input" id="filterAnimal"><option value="">Alle Tiere</option>${animalOptions}</select></label>
        <label class="field">Fach<select class="select-input" id="filterSubject"><option value="">Alle Fächer</option><option>Deutsch</option><option>Mathe</option></select></label>
        <label class="field">Material<select class="select-input" id="filterMaterial"><option value="">Alle Materialien</option>${materialOptions}</select></label>
        <label class="field">Status<select class="select-input" id="filterStatus"><option value="">Alle Status</option>${STATUSES.map((status) => `<option>${status}</option>`).join("")}</select></label>
        <label class="field">Zeitraum<select class="select-input" id="filterPeriod"><option value="all">alle</option><option value="today">heute</option><option value="week">diese Woche</option></select></label>
        <button class="primary" type="submit">Anzeigen</button>
      </form>
    </section>
    <section class="panel" id="historyResults">${renderHistoryRows(entriesForActiveClass().sort(sortNewest))}</section>
  `;
}

function renderHistoryResults() {
  const animal = document.querySelector("#filterAnimal").value;
  const subject = document.querySelector("#filterSubject").value;
  const material = document.querySelector("#filterMaterial").value;
  const status = document.querySelector("#filterStatus").value;
  const period = document.querySelector("#filterPeriod").value;
  const now = new Date();
  const entries = entriesForActiveClass().filter((entry) => {
    const date = new Date(entry.datumUhrzeit);
    if (animal && entry.tierID !== animal) return false;
    if (subject && entry.fach !== subject) return false;
    if (material && entry.materialName !== material) return false;
    if (status && entry.status !== status) return false;
    if (period === "today" && date.toDateString() !== now.toDateString()) return false;
    if (period === "week" && !sameWeek(date, now)) return false;
    return true;
  }).sort(sortNewest);
  document.querySelector("#historyResults").innerHTML = renderHistoryRows(entries);
}

function renderHistoryRows(entries) {
  if (!entries.length) return `<div class="empty">Für diese Auswahl gibt es keine Einträge.</div>`;
  return `
    <div class="table-scroll">
      <table>
        <thead><tr><th>Datum</th><th>Tier</th><th>Fach</th><th>Material</th><th>Seite/Aufgabe</th><th>Status</th></tr></thead>
        <tbody>
          ${entries.map((entry) => `
            <tr>
              <td>${formatDateTime(entry.datumUhrzeit)}</td>
              <td>${entryAnimal(entry)}</td>
              <td>${escapeHtml(entry.fach)}</td>
              <td>${escapeHtml(entry.materialName)}</td>
              <td>${escapeHtml(entryWorkLabel(entry))}</td>
              <td>${statusBadge(entry.status, entry.erledigt)}</td>
            </tr>
          `).join("")}
        </tbody>
      </table>
    </div>
  `;
}

function renderEntryTable(title, entries, showDate) {
  if (!entries.length) return `<section class="panel"><h2>${title}</h2><div class="empty">Keine Einträge vorhanden.</div></section>`;
  return `
    <section class="panel">
      <h2>${title}</h2>
      <div class="table-scroll">
        <table>
          <thead><tr><th>${showDate ? "Datum" : "Uhrzeit"}</th><th>Tier</th><th>Fach</th><th>Material</th><th>Seite/Aufgabe</th><th>Status</th></tr></thead>
          <tbody>
            ${entries.map((entry) => `
              <tr>
                <td>${showDate ? formatDateTime(entry.datumUhrzeit) : formatTime(entry.datumUhrzeit)}</td>
                <td>${entryAnimal(entry)}</td>
                <td>${escapeHtml(entry.fach)}</td>
                <td>${escapeHtml(entry.materialName)}</td>
                <td>${escapeHtml(entryWorkLabel(entry))}</td>
                <td>${statusBadge(entry.status, entry.erledigt)}</td>
              </tr>
            `).join("")}
          </tbody>
        </table>
      </div>
    </section>
  `;
}

function renderClasses() {
  const animals = animalsForActiveClass().filter((animal) => animal.aktiv);
  const groups = (state.animalGroups || []).filter((group) => group.classId === state.activeClassId);
  return `
    <section class="panel">
      <h2>Klassen & Gruppen</h2>
      <p class="message">Aktive Klasse für ${CHILD_AREA_NAME}: <strong>${escapeHtml(activeClass()?.name || "keine")}</strong></p>
      <div class="class-list">
        ${state.classes.map((classItem) => `
          <div class="manage-row">
            <input class="text-input" value="${escapeAttribute(classItem.name)}" aria-label="Name" onchange="updateClassItem('${classItem.id}', 'name', this.value)">
            <input class="text-input" value="${escapeAttribute(classItem.beschreibung || "")}" aria-label="Beschreibung" placeholder="Beschreibung optional" onchange="updateClassItem('${classItem.id}', 'beschreibung', this.value)">
            <button class="small-button" type="button" onclick="useClass('${classItem.id}')" ${classItem.id === state.activeClassId ? "disabled" : ""}>Als aktive Klasse verwenden</button>
            <button class="danger" type="button" onclick="deleteEntriesForClass('${classItem.id}')">Lernstände dieser Klasse löschen</button>
            <button class="danger" type="button" onclick="deleteClassItem('${classItem.id}')">Klasse löschen</button>
          </div>
        `).join("")}
      </div>
    </section>
    <section class="panel">
      <h2>Neue Klasse/Lerngruppe anlegen</h2>
      <form class="inline-form" onsubmit="addClassItem(event)">
        <label class="field">Name<input class="text-input" id="newClassName" autocomplete="off"></label>
        <label class="field">Beschreibung optional<input class="text-input" id="newClassDescription" autocomplete="off"></label>
        <button class="primary" type="submit">Anlegen</button>
      </form>
    </section>
    <section class="panel">
      <h2>Tiergruppen bilden</h2>
      <p class="message">Gruppen sind Auswahlhilfen für Wochenpläne und Zuweisungen. Gespeichert werden weiterhin die stabilen Tier-IDs.</p>
      ${groups.map((group) => `
        <div class="manage-row">
          <strong>${escapeHtml(group.name)}</strong>
          <span>${group.animalIds.map((id) => {
            const animal = animals.find((item) => item.id === id);
            return animal ? `${animal.tierEmoji} ${animal.tierName}` : "";
          }).filter(Boolean).map(escapeHtml).join(", ") || "keine Tiere"}</span>
          <button class="danger" type="button" onclick="deleteAnimalGroup('${escapeAttribute(group.id)}')">Gruppe löschen</button>
        </div>
      `).join("") || `<p class="message">Noch keine Tiergruppe angelegt.</p>`}
      <form class="inline-form" onsubmit="addAnimalGroup(event)">
        <label class="field">Gruppenname<input class="text-input" id="newAnimalGroupName" placeholder="z. B. Leseteam"></label>
        <div class="animal-checkbox-grid full-width">
          ${animals.map((animal) => `<label class="check-row"><input type="checkbox" name="newAnimalGroupMember" value="${escapeAttribute(animal.id)}"> ${escapeHtml(animal.tierEmoji)} ${escapeHtml(animal.tierName)}</label>`).join("")}
        </div>
        <button class="primary" type="submit">Gruppe anlegen</button>
      </form>
    </section>
  `;
}

async function addAnimalGroup(event) {
  event.preventDefault();
  const name = document.querySelector("#newAnimalGroupName")?.value.trim() || "";
  const animalIds = [...document.querySelectorAll("input[name='newAnimalGroupMember']:checked")].map((input) => input.value);
  if (!name || !animalIds.length) {
    globalMessage = "Bitte gib einen Gruppennamen ein und wähle mindestens ein Tier.";
    render();
    return;
  }
  const timestamp = nowIso();
  const group = { id: makeId(), classId: state.activeClassId, name, animalIds, createdAt: timestamp, updatedAt: timestamp };
  await persistAndRender({ ...state, animalGroups: [...(state.animalGroups || []), group] });
}

async function deleteAnimalGroup(groupId) {
  if (!confirm("Diese Tiergruppe löschen? Tiere und Lernstände bleiben erhalten.")) return;
  await persistAndRender({ ...state, animalGroups: (state.animalGroups || []).filter((group) => group.id !== groupId) });
}

async function useClass(classId) {
  await persistAndRender({ ...state, activeClassId: classId });
}

async function addClassItem(event) {
  event.preventDefault();
  const name = document.querySelector("#newClassName").value.trim();
  const beschreibung = document.querySelector("#newClassDescription").value.trim();
  if (!name) return;
  const classItem = createClassItem(name, beschreibung);
  await persistAndRender({
    ...state,
    activeClassId: classItem.id,
    classes: [...state.classes, classItem],
    animals: [...state.animals, ...createDefaultAnimals(classItem.id)],
    materials: [...state.materials, ...createDefaultMaterials(classItem.id)],
    workbookCatalog: [...(state.workbookCatalog || []), ...createDefaultWorkbookCatalog(classItem.id)]
  });
}

async function updateClassItem(classId, field, value) {
  const cleanValue = String(value).trim();
  if (field === "name" && !cleanValue) return render();
  const classes = state.classes.map((item) => item.id === classId ? { ...item, [field]: cleanValue } : item);
  await persist({ ...state, classes });
}

async function deleteEntriesForClass(classId) {
  if (!confirm("Alle Lernstände dieser Klasse löschen? Tiere und Materialien bleiben erhalten.")) return;
  await persistAndRender({ ...state, entries: state.entries.filter((entry) => entry.classId !== classId) });
}

async function deleteClassItem(classId) {
  if (state.classes.length <= 1) {
    alert("Die letzte Klasse kann nicht gelöscht werden.");
    return;
  }
  if (!confirm("Diese Klasse und alle dazugehörigen Lernstände werden gelöscht. Fortfahren?")) return;
  if (!confirm("Bitte bestätige: Klasse wirklich löschen.")) return;
  const classes = state.classes.filter((item) => item.id !== classId);
  const activeClassId = state.activeClassId === classId ? classes[0]?.id || null : state.activeClassId;
  await persistAndRender({
    ...state,
    activeClassId,
    classes,
    animals: state.animals.filter((item) => item.classId !== classId),
    animalGroups: (state.animalGroups || []).filter((item) => item.classId !== classId),
    materials: state.materials.filter((item) => item.classId !== classId),
    entries: state.entries.filter((item) => item.classId !== classId),
    goals: state.goals.filter((item) => item.classId !== classId),
    assessments: (state.assessments || []).filter((item) => item.classId !== classId),
    assessmentTasks: (state.assessmentTasks || []).filter((item) => item.classId !== classId),
    assessmentResults: (state.assessmentResults || []).filter((item) => item.classId !== classId),
    trainingCompletions: (state.trainingCompletions || []).filter((item) => item.classId !== classId),
    trainingHistory: (state.trainingHistory || []).filter((item) => item.classId !== classId),
    workbookCatalog: (state.workbookCatalog || []).filter((item) => item.classId !== classId),
    workbookAssignments: (state.workbookAssignments || []).filter((item) => item.classId !== classId),
    workbookAssignmentStatuses: (state.workbookAssignmentStatuses || []).filter((item) => item.classId !== classId),
    childWorkbookReports: (state.childWorkbookReports || []).filter((item) => item.classId !== classId),
    activeWorkbookMaterials: (state.activeWorkbookMaterials || []).filter((item) => item.classId !== classId),
    weeklyPlans: (state.weeklyPlans || []).filter((item) => item.classId !== classId),
    weeklyPlanStatuses: (state.weeklyPlanStatuses || []).filter((item) => item.classId !== classId)
  });
}

function renderChildrenRegistry() {
  const animals = animalsForActiveClass();
  return `
    <section class="panel">
      <h2>Tiere verwalten</h2>
      <p class="message">Tier-IDs und bestehende QR-Codes bleiben bei Änderungen erhalten. Vornamen und interne Notizen sind nur im geschützten Lehrkraftbereich sichtbar.</p>
      ${animals.map((animal) => `
        <div class="editor-row">
          <input class="text-input emoji-input" value="${escapeAttribute(animal.tierEmoji)}" aria-label="Tier-Emoji" onchange="updateAnimal('${animal.id}', 'tierEmoji', this.value)">
          <input class="text-input" value="${escapeAttribute(animal.tierName)}" aria-label="Tiername" onchange="updateAnimal('${animal.id}', 'tierName', this.value)">
          <input class="text-input" value="${escapeAttribute(animal.progressNote || "")}" aria-label="Interne Notiz" placeholder="interne Notiz optional" onchange="updateAnimal('${animal.id}', 'progressNote', this.value)">
          <label class="toggle-label"><input type="checkbox" ${animal.aktiv ? "checked" : ""} onchange="updateAnimal('${animal.id}', 'aktiv', this.checked)"> aktiv</label>
          <button class="danger" type="button" onclick="deleteAnimal('${animal.id}')">löschen</button>
        </div>
      `).join("")}
      <form class="inline-form" onsubmit="addAnimal(event)">
        <input class="text-input emoji-input" id="newAnimalEmoji" placeholder="Emoji" aria-label="Neues Tier-Emoji">
        <input class="text-input" id="newAnimalName" placeholder="Neues Tier" aria-label="Neues Tier">
        <button class="primary" type="submit">Tier hinzufügen</button>
      </form>
    </section>
  `;
}

function renderResources() {
  return `
    ${renderChildrenRegistry()}
    <section class="panel">
      <h2>Materialien verwalten</h2>
      ${SUBJECTS.map((subject) => renderMaterialGroup(subject)).join("")}
    </section>
    ${renderGoalSettings()}
    ${renderProgressSettings()}
  `;
}

function renderMaterialPrint() {
  const tasks = printableTrainingTasks();
  const groups = ["Entdeckeraufgaben"];
  return `
    <section class="panel">
      <h2>Stickerbögen</h2>
      <p class="privacy-text">Die fertigen Stickerbögen sind als feste Vorlagen hinterlegt. Sie enthalten keine Vornamen, keine Tier-Zuordnung, keine Bewertungen und keine Punkte.</p>
      <p class="message"><strong>Druckhinweis:</strong> Bitte mit 100 % / tatsächliche Größe drucken. Nicht an Seite anpassen.</p>
      <div class="file-card-grid">
        ${STICKER_SHEETS.map((sheet) => `
          <article class="file-card">
            <h3>${escapeHtml(sheet.title)}</h3>
            <p>${escapeHtml(sheet.description)}</p>
            <div class="backup-actions">
              <a class="primary file-button" href="${escapeAttribute(sheet.href)}" target="_blank" rel="noopener">öffnen</a>
              <a class="secondary file-button" href="${escapeAttribute(sheet.href)}" download>herunterladen</a>
            </div>
          </article>
        `).join("")}
      </div>
      <div class="backup-actions">
        <button class="secondary" type="button" onclick="openAllStickerSheets()">Alle Stickerbögen öffnen</button>
      </div>
    </section>
    <section class="panel">
      <h2>Bearbeitbare Vorlagen</h2>
      <p class="message">Noch keine bearbeitbare Word-Vorlage hinterlegt. Die verbindlichen Druckvorlagen sind die festen Stickerbögen oben.</p>
    </section>
    <section class="panel">
      <h2>Aufgabenübersicht</h2>
      <p class="privacy-text">Digitale Liste der 48 aktiven Aufgaben. Diese Texte sind die Grundlage für Kinderbereich, Aufgabenfenster, Druckübersicht und Stickerbögen.</p>
      <div class="backup-actions">
        <button class="primary" type="button" onclick="printTrainingMaterial('all', 'overview')">Aufgabenüberblick drucken</button>
      </div>
      ${groups.map((group) => {
        const groupTasks = tasks.filter((task) => task.subcategory === group);
        return `
          <div class="material-task-overview">
            <h3>${escapeHtml(group)}</h3>
            ${groupTasks.map((task) => `
              <div class="material-task-line">
                <strong>${escapeHtml(task.code)}</strong>
                <span>${escapeHtml(stickerText(task))}</span>
              </div>
            `).join("")}
          </div>
        `;
      }).join("")}
    </section>
    <section class="panel">
      <details class="fallback-export">
        <summary>Erweiterte Druckoptionen</summary>
        <p class="message">Diese dynamische Druckfunktion ist nur eine Notlösung. Für Etiketten bitte die festen Stickerbögen verwenden, weil Browser-Ränder Etikettenpositionen verändern können.</p>
        <div class="material-print-mode">
          <label><input type="radio" name="materialPrintMode" value="overview" checked> Übersichtsliste</label>
          <label><input type="radio" name="materialPrintMode" value="stickers"> dynamischer Stickerbogen</label>
          <label><input type="radio" name="materialPrintMode" value="both"> beides</label>
        </div>
        <div class="sticker-select-tools">
          <button class="small-button" type="button" onclick="setStickerSelection('all')">alle auswählen</button>
          <button class="small-button" type="button" onclick="setStickerSelection('none')">Auswahl löschen</button>
          ${groups.map((group) => `<button class="small-button" type="button" onclick="setStickerSelection('${escapeAttribute(group)}')">${escapeHtml(group)}</button>`).join("")}
        </div>
        <div class="backup-actions material-print-actions">
          <button class="primary" type="button" onclick="printTrainingMaterial('all')">Alle Aufgaben dynamisch drucken</button>
          ${groups.map((group) => `<button class="secondary" type="button" onclick="printTrainingMaterial('${escapeAttribute(group)}')">Nur ${escapeHtml(group)}</button>`).join("")}
          <button class="secondary" type="button" onclick="printSelectedTrainingMaterial()">Ausgewählte Aufgaben dynamisch drucken</button>
        </div>
        <div class="sticker-task-select-grid">
          ${tasks.map((task) => `
            <label class="sticker-task-select">
              <input type="checkbox" class="sticker-task-checkbox" value="${escapeAttribute(task.code)}">
              <span class="sticker-select-icon">${escapeHtml(stickerIconForTask(task))}</span>
              <strong>${escapeHtml(task.code)}</strong>
              <span>${escapeHtml(stickerText(task))}</span>
              <em>${escapeHtml(task.subcategory || "")}</em>
            </label>
          `).join("")}
        </div>
      </details>
      <div id="printArea" class="print-area" aria-hidden="true"></div>
    </section>
  `;
}

function openAllStickerSheets() {
  STICKER_SHEETS.forEach((sheet) => window.open(sheet.href, "_blank", "noopener"));
}

function printableTrainingTasks() {
  return (state.trainingTasks || [])
    .filter((task) => task.active !== false && task.area === "OGS/Zuhause" && task.subcategory === "Entdeckeraufgaben")
    .sort((a, b) => String(a.code || "").localeCompare(String(b.code || ""), "de", { numeric: true }));
}

function setStickerSelection(mode) {
  document.querySelectorAll(".sticker-task-checkbox").forEach((checkbox) => {
    const task = (state.trainingTasks || []).find((item) => item.code === checkbox.value);
    checkbox.checked = mode === "all" || (task && task.subcategory === mode);
  });
}

function selectedMaterialPrintMode() {
  return document.querySelector("input[name='materialPrintMode']:checked")?.value || "overview";
}

function printSelectedTrainingMaterial() {
  const selectedCodes = [...document.querySelectorAll(".sticker-task-checkbox:checked")].map((item) => item.value);
  const tasks = printableTrainingTasks().filter((task) => selectedCodes.includes(task.code));
  if (!tasks.length) {
    globalMessage = "Bitte wähle mindestens eine Aufgabe aus.";
    render();
    return;
  }
  printTrainingMaterialTasks(tasks, selectedMaterialPrintMode());
}

function printTrainingMaterial(group, mode = selectedMaterialPrintMode()) {
  const tasks = printableTrainingTasks().filter((task) => group === "all" || task.subcategory === group);
  printTrainingMaterialTasks(tasks, mode);
}

function printTrainingMaterialTasks(tasks, mode) {
  const printArea = document.querySelector("#printArea");
  if (!printArea) return;
  if (!tasks.length) {
    globalMessage = "Für diese Auswahl gibt es keine Aufgaben.";
    render();
    return;
  }
  const normalizedMode = ["overview", "stickers", "both"].includes(mode) ? mode : "overview";
  const sections = [];
  if (normalizedMode === "overview" || normalizedMode === "both") sections.push(renderTrainingOverviewPrint(tasks));
  if (normalizedMode === "stickers" || normalizedMode === "both") sections.push(renderTrainingStickerPrint(tasks));
  printArea.innerHTML = sections.join("");
  window.print();
}

function printSelectedTrainingStickers() {
  const selectedCodes = [...document.querySelectorAll(".sticker-task-checkbox:checked")].map((item) => item.value);
  const tasks = printableTrainingTasks().filter((task) => selectedCodes.includes(task.code));
  if (!tasks.length) {
    globalMessage = "Bitte wähle mindestens eine Aufgabe aus.";
    render();
    return;
  }
  printTrainingStickerTasks(tasks);
}

function printTrainingStickers(group) {
  const tasks = printableTrainingTasks().filter((task) => group === "all" || task.subcategory === group);
  printTrainingStickerTasks(tasks);
}

function printTrainingStickerTasks(tasks) {
  printTrainingMaterialTasks(tasks, "stickers");
}

function renderTrainingOverviewPrint(tasks) {
  const groups = ["Entdeckeraufgaben"];
  return `
    <section class="training-overview-print-page">
      <header class="training-print-header">
        <h1>Meine Trainingsaufgaben</h1>
        <p>Aufgabenüberblick für dein Lerntagebuch</p>
      </header>
      ${groups.map((group) => {
        const groupTasks = tasks.filter((task) => task.subcategory === group);
        if (!groupTasks.length) return "";
        return `
          <section class="training-print-group ${stickerClassForTask({ subcategory: group })}">
            <h2>${escapeHtml(group)}</h2>
            <div class="training-overview-list">
              ${groupTasks.map((task) => `
                <div class="training-overview-row">
                  <strong>${escapeHtml(task.code)}</strong>
                  <span>${escapeHtml(stickerText(task))}</span>
                  <span class="overview-check" aria-hidden="true">☐</span>
                </div>
              `).join("")}
            </div>
          </section>
        `;
      }).join("")}
    </section>
  `;
}

function renderTrainingStickerPrint(tasks) {
  return `
    <div class="sticker-print-page">
      ${tasks.map((task) => `
        <article class="task-sticker ${stickerClassForTask(task)}">
          <div class="task-sticker-code">${escapeHtml(task.code)}</div>
          <div class="task-sticker-text">${escapeHtml(stickerText(task))}</div>
          <div class="task-sticker-icon" aria-hidden="true">${escapeHtml(stickerIconForTask(task))}</div>
          <div class="task-sticker-area">${escapeHtml(task.subcategory || "")}</div>
        </article>
      `).join("")}
    </div>
  `;
}

function stickerText(task) {
  return String(task.analogText || task.shortText || task.text || task.title || "").trim();
}

function stickerClassForTask(task) {
  if (String(task.code || "").startsWith("D-")) return "deutsch-sticker";
  if (String(task.code || "").startsWith("M-")) return "mathe-sticker";
  return "forscher-sticker";
}

function stickerIconForTask(task) {
  if (task.symbol) return task.symbol;
  const code = String(task.code || "");
  const title = `${task.title || ""} ${task.text || ""}`.toLowerCase();
  if (code.startsWith("D-10") || title.includes("buch") || title.includes("les")) return "📖";
  if (code.startsWith("D-")) return "✏️";
  if (code === "M-02") return "➕";
  if (code === "M-03") return "➖";
  if (code === "M-05") return "🔷";
  if (code.startsWith("M-")) return "🔢";
  if (code === "F-03") return "💧";
  if (code === "F-04") return "🧲";
  if (code === "F-05") return "👂";
  if (code === "F-06" || code === "F-07") return "🌿";
  if (code === "F-11") return "🌦️";
  if (code === "F-12") return "☀️";
  if (code === "F-14") return "🧍";
  if (code.startsWith("F-")) return "🔎";
  return task.symbol || "⭐";
}

function renderAnimalMapping() {
  const animals = animalsForActiveClass().filter((animal) => animal.aktiv);
  return `
    <section class="panel">
      <h2>Tier-Zuordnung</h2>
      <p class="privacy-text">Optional kann die Lehrkraft hier einen Vornamen zum Tier hinterlegen. Diese Zuordnung ist nur im PIN-geschützten Bereich sichtbar. Im Kinderbereich, in QR-Codes und in anonymisierten Exporten erscheinen weiterhin nur Tiere.</p>
      <label class="toggle-label mapping-toggle">
        <input type="checkbox" ${state.teacherShowFirstNames ? "checked" : ""} onchange="updateTeacherNameVisibility(this.checked)">
        Vornamen im Lehrkraftbereich anzeigen
      </label>
    </section>
    <section class="panel">
      <h2>Vornamen verwalten</h2>
      <div class="table-scroll">
        <table>
          <thead><tr><th>Tier</th><th>Vorname optional</th><th>Anzeige im Lehrkraftbereich</th></tr></thead>
          <tbody>
            ${animals.map((animal) => `
              <tr>
                <td><strong>${escapeHtml(animal.tierEmoji)} ${escapeHtml(animal.tierName)}</strong></td>
                <td><input class="text-input" value="${escapeAttribute(animal.firstName || "")}" autocomplete="off" placeholder="Vorname optional" onchange="updateAnimalFirstName('${animal.id}', this.value)"></td>
                <td>${state.teacherShowFirstNames && animal.firstName ? `${escapeHtml(animal.tierEmoji)} ${escapeHtml(animal.tierName)} · ${escapeHtml(animal.firstName)}` : `${escapeHtml(animal.tierEmoji)} ${escapeHtml(animal.tierName)}`}</td>
              </tr>
            `).join("") || `<tr><td colspan="3">Keine aktiven Tiere vorhanden.</td></tr>`}
          </tbody>
        </table>
      </div>
      <p class="message">Backups enthalten die lokal gespeicherte Zuordnung, damit sie auf einem Hauptgerät wiederhergestellt werden kann. QR-Codes enthalten weiterhin nur die anonyme Tier-ID.</p>
    </section>
  `;
}

async function updateTeacherNameVisibility(showNames) {
  await persistAndRender({ ...state, teacherShowFirstNames: Boolean(showNames) });
}

async function updateAnimalFirstName(animalId, value) {
  const firstName = String(value || "").trim();
  const animals = state.animals.map((animal) => animal.id === animalId ? { ...animal, firstName } : animal);
  await persist({ ...state, animals });
}

function renderGoalSettings() {
  const goals = goalsForActiveClass().sort((a, b) => a.fach.localeCompare(b.fach, "de") || a.material.localeCompare(b.material, "de"));
  return `
    <section class="panel">
      <h2>Soll-Seiten</h2>
      <p class="message">Lege pro Fach und Material eine aktuelle Soll-Seite fest. Diese Werte werden nur in der ${TEACHER_AREA_NAME} angezeigt.</p>
      ${goals.map((goal) => `
        <div class="editor-row goal-row">
          <select class="select-input" onchange="updateGoal('${goal.id}', 'fach', this.value)">
            ${SUBJECTS.map((subject) => `<option value="${subject}" ${goal.fach === subject ? "selected" : ""}>${subject}</option>`).join("")}
          </select>
          <select class="select-input" aria-label="Material" onchange="updateGoal('${goal.id}', 'material', this.value)">
            ${goalMaterialOptions(goal.fach, goal.material)}
          </select>
          <input class="text-input number-input" type="number" min="1" value="${goal.sollSeite}" aria-label="Soll-Seite" onchange="updateGoal('${goal.id}', 'sollSeite', this.value)">
          <input class="text-input" type="date" value="${escapeAttribute(goal.gueltigAbDatum || formatFileDate(new Date()))}" aria-label="gültig ab" onchange="updateGoal('${goal.id}', 'gueltigAbDatum', this.value)">
          <input class="text-input" value="${escapeAttribute(goal.notiz || "")}" aria-label="Notiz optional" placeholder="Notiz optional" onchange="updateGoal('${goal.id}', 'notiz', this.value)">
          <button class="danger" type="button" onclick="deleteGoal('${goal.id}')">löschen</button>
        </div>
      `).join("") || `<p class="message">Noch keine Soll-Seite festgelegt.</p>`}
      <form class="inline-form" onsubmit="addGoal(event)">
        <label class="field">Fach
          <select class="select-input" id="newGoalSubject" onchange="refreshNewGoalMaterialOptions()">${SUBJECTS.map((subject) => `<option>${subject}</option>`).join("")}</select>
        </label>
        <label class="field">Material
          <select class="select-input" id="newGoalMaterial">${goalMaterialOptions(SUBJECTS[0])}</select>
        </label>
        <label class="field">Soll-Seite
          <input class="text-input" id="newGoalPage" type="number" min="1" inputmode="numeric">
        </label>
        <label class="field">gültig ab
          <input class="text-input" id="newGoalDate" type="date" value="${formatFileDate(new Date())}">
        </label>
        <label class="field">Notiz optional
          <input class="text-input" id="newGoalNote" autocomplete="off">
        </label>
        <button class="primary" type="submit">Soll-Seite speichern</button>
      </form>
    </section>
  `;
}

function renderProgressSettings() {
  const settings = state.progressSettings || DEFAULT_PROGRESS_SETTINGS;
  return `
    <section class="panel">
      <h2>Fortschritts-Einstellungen</h2>
      <form class="filters" onsubmit="event.preventDefault();">
        <label class="field">Tage bis „länger kein Eintrag“
          <input class="text-input" type="number" min="1" value="${settings.staleDays}" onchange="updateProgressSetting('staleDays', this.value)">
        </label>
        <label class="field">„braucht Blick“ unter Gruppenschnitt
          <input class="text-input" type="number" min="1" value="${settings.groupLookThreshold}" onchange="updateProgressSetting('groupLookThreshold', this.value)">
        </label>
        <label class="field">„deutlicher Abstand“ unter Gruppenschnitt
          <input class="text-input" type="number" min="1" value="${settings.groupFarThreshold}" onchange="updateProgressSetting('groupFarThreshold', this.value)">
        </label>
        <label class="field">„weiter voraus“ über Gruppenschnitt
          <input class="text-input" type="number" min="1" value="${settings.aheadThreshold}" onchange="updateProgressSetting('aheadThreshold', this.value)">
        </label>
        <label class="toggle-label"><input type="checkbox" ${settings.showGroupComparison ? "checked" : ""} onchange="updateProgressSetting('showGroupComparison', this.checked)"> Gruppenschnitt anzeigen</label>
        <label class="toggle-label"><input type="checkbox" ${settings.showGoalComparison ? "checked" : ""} onchange="updateProgressSetting('showGoalComparison', this.checked)"> Soll-Seite anzeigen</label>
      </form>
    </section>
  `;
}

function renderMaterialGroup(subject) {
  const materials = materialsForActiveClass().filter((material) => material.fach === subject);
  return `
    <div class="resource-group">
      <h3>${subject}</h3>
      ${materials.map((material) => `
        <div class="editor-row material-row">
          <input class="text-input" value="${escapeAttribute(material.materialName)}" aria-label="Material" onchange="updateMaterial('${material.id}', 'materialName', this.value)">
          <label class="toggle-label"><input type="checkbox" ${material.aktiv ? "checked" : ""} onchange="updateMaterial('${material.id}', 'aktiv', this.checked)"> aktiv</label>
          <button class="danger" type="button" onclick="deleteMaterial('${material.id}')">löschen</button>
        </div>
      `).join("")}
      <form class="inline-form" onsubmit="addMaterial(event, '${subject}')">
        <input class="text-input" id="newMaterial${subject}" placeholder="Neues Material" aria-label="Neues Material">
        <button class="primary" type="submit">Material hinzufügen</button>
      </form>
    </div>
  `;
}

async function updateAnimal(animalId, field, value) {
  const animals = state.animals.map((animal) => {
    if (animal.id !== animalId) return animal;
    if (field === "aktiv") return { ...animal, aktiv: Boolean(value) };
    const cleanValue = String(value).trim();
    return cleanValue ? { ...animal, [field]: cleanValue } : animal;
  });
  await persist({ ...state, animals });
}

async function addAnimal(event) {
  event.preventDefault();
  const tierEmoji = document.querySelector("#newAnimalEmoji").value.trim();
  const tierName = document.querySelector("#newAnimalName").value.trim();
  if (!tierEmoji || !tierName) return;
  await persistAndRender({
    ...state,
    animals: [...state.animals, { id: makeId(), classId: state.activeClassId, tierName, tierEmoji, aktiv: true, qrToken: makeUniqueQrToken() }]
  });
}

async function deleteAnimal(animalId) {
  if (!confirm("Dieses Tier löschen? Bestehende Einträge bleiben im Verlauf mit dem gespeicherten Tier-Pseudonym erhalten.")) return;
  await persistAndRender({ ...state, animals: state.animals.filter((animal) => animal.id !== animalId) });
}

async function updateMaterial(materialId, field, value) {
  const materials = state.materials.map((material) => {
    if (material.id !== materialId) return material;
    if (field === "aktiv") return { ...material, aktiv: Boolean(value) };
    const cleanValue = String(value).trim();
    return cleanValue ? { ...material, [field]: cleanValue } : material;
  });
  await persist({ ...state, materials });
}

async function addMaterial(event, subject) {
  event.preventDefault();
  const input = document.querySelector(`#newMaterial${subject}`);
  const materialName = input.value.trim();
  if (!materialName) return;
  await persistAndRender({
    ...state,
    materials: [...state.materials, { id: makeId(), classId: state.activeClassId, fach: subject, materialName, aktiv: true }]
  });
}

async function deleteMaterial(materialId) {
  if (!confirm("Dieses Material löschen? Bestehende Einträge bleiben im Verlauf erhalten.")) return;
  await persistAndRender({ ...state, materials: state.materials.filter((material) => material.id !== materialId) });
}

async function addGoal(event) {
  event.preventDefault();
  const fach = document.querySelector("#newGoalSubject").value;
  const material = document.querySelector("#newGoalMaterial").value.trim();
  const sollSeite = Number(document.querySelector("#newGoalPage").value);
  const gueltigAbDatum = document.querySelector("#newGoalDate").value || formatFileDate(new Date());
  const notiz = document.querySelector("#newGoalNote").value.trim();
  if (!material || !Number.isInteger(sollSeite) || sollSeite <= 0) return;
  await persistAndRender({
    ...state,
    goals: [...state.goals, { id: makeId(), classId: state.activeClassId, fach, material, sollSeite, gueltigAbDatum, notiz }]
  });
}

async function updateGoal(goalId, field, value) {
  const goals = state.goals.map((goal) => {
    if (goal.id !== goalId) return goal;
    if (field === "fach") {
      const cleanSubject = String(value).trim();
      const firstMaterial = materialsForActiveClass().find((material) => material.fach === cleanSubject && material.aktiv)?.materialName || goal.material;
      return cleanSubject ? { ...goal, fach: cleanSubject, material: firstMaterial } : goal;
    }
    if (field === "sollSeite") {
      const sollSeite = Number(value);
      return Number.isInteger(sollSeite) && sollSeite > 0 ? { ...goal, sollSeite } : goal;
    }
    const cleanValue = String(value).trim();
    if (field === "material" && !cleanValue) return goal;
    return { ...goal, [field]: cleanValue };
  });
  if (field === "fach") {
    await persistAndRender({ ...state, goals });
  } else {
    await persist({ ...state, goals });
  }
}

async function deleteGoal(goalId) {
  if (!confirm("Diese Soll-Seite löschen?")) return;
  await persistAndRender({ ...state, goals: state.goals.filter((goal) => goal.id !== goalId) });
}

function goalMaterialOptions(subject, selected = "") {
  const materials = materialsForActiveClass()
    .filter((material) => material.fach === subject && material.aktiv)
    .map((material) => material.materialName)
    .sort((a, b) => a.localeCompare(b, "de"));
  const options = materials.length ? materials : [selected].filter(Boolean);
  return options.map((name) => `<option value="${escapeAttribute(name)}" ${name === selected ? "selected" : ""}>${escapeHtml(name)}</option>`).join("");
}

function refreshNewGoalMaterialOptions() {
  const subject = document.querySelector("#newGoalSubject")?.value || SUBJECTS[0];
  const select = document.querySelector("#newGoalMaterial");
  if (!select) return;
  select.innerHTML = goalMaterialOptions(subject);
}

async function updateProgressSetting(field, value) {
  const current = state.progressSettings || DEFAULT_PROGRESS_SETTINGS;
  const progressSettings = { ...current };
  if (typeof value === "boolean") {
    progressSettings[field] = value;
  } else {
    const number = Number(value);
    if (!Number.isFinite(number) || number < 1) return;
    progressSettings[field] = Math.round(number);
  }
  await persist({ ...state, progressSettings });
}

async function addAssessment(event) {
  event.preventDefault();
  const titel = document.querySelector("#newAssessmentTitle").value.trim();
  const fach = document.querySelector("#newAssessmentSubject").value;
  const bereich = document.querySelector("#newAssessmentArea").value.trim();
  const datum = document.querySelector("#newAssessmentDate").value || formatFileDate(new Date());
  const typ = document.querySelector("#newAssessmentType").value;
  const bewertungsart = document.querySelector("#newAssessmentGrading").value;
  const maxPunkteValue = Number(document.querySelector("#newAssessmentMaxPoints")?.value || 0);
  const notizKurz = document.querySelector("#newAssessmentNote").value.trim();
  const tasks = parseAssessmentTasksInput(document.querySelector("#newAssessmentTasks")?.value || "");
  if (!titel) return;
  const timestamp = nowIso();
  const taskMaxPoints = tasks.reduce((sum, task) => sum + Number(task.maxPoints || 0), 0);
  const item = {
    id: makeId(),
    classId: state.activeClassId,
    titel,
    fach,
    bereich,
    datum,
    typ,
    bewertungsart,
    maxPunkte: assessmentGradingNeedsPoints(bewertungsart) ? (taskMaxPoints || (maxPunkteValue > 0 ? maxPunkteValue : "")) : "",
    notizKurz,
    createdAt: timestamp,
    updatedAt: timestamp
  };
  const assessmentTasks = tasks.map((task, index) => ({
    ...task,
    id: makeId(),
    assessmentId: item.id,
    classId: state.activeClassId,
    number: task.number || String(index + 1),
    createdAt: timestamp,
    updatedAt: timestamp
  }));
  assessmentFormOpen = false;
  assessmentEditorId = item.id;
  await persistAndRender({
    ...state,
    assessments: [...(state.assessments || []), item],
    assessmentTasks: [...(state.assessmentTasks || []), ...assessmentTasks]
  });
}

async function updateAssessment(assessmentId, field, value) {
  const timestamp = nowIso();
  const assessments = (state.assessments || []).map((item) => (
    item.id === assessmentId ? { ...item, [field]: String(value).trim(), updatedAt: timestamp } : item
  ));
  await persist({ ...state, assessments });
}

async function deleteAssessment(assessmentId) {
  if (!confirm("Diese Lernzielkontrolle und alle zugehörigen Ergebnisse werden gelöscht. Fortfahren?")) return;
  if (assessmentEditorId === assessmentId) assessmentEditorId = "";
  const taskIds = (state.assessmentTasks || []).filter((item) => item.assessmentId === assessmentId).map((item) => item.id);
  const resultIds = (state.assessmentResults || []).filter((item) => item.assessmentId === assessmentId).map((item) => item.id);
  // Löschvermerk setzen: Ohne ihn holte der OneDrive-Abgleich die gelöschte
  // Lernzielkontrolle sofort wieder vom anderen Gerät bzw. aus der Cloud zurück.
  let deletedRecords = withDeletedRecords(state, "assessments", [assessmentId]);
  deletedRecords = withDeletedRecords({ deletedRecords }, "assessmentTasks", taskIds);
  deletedRecords = withDeletedRecords({ deletedRecords }, "assessmentResults", resultIds);
  globalMessage = "Lernzielkontrolle wurde gelöscht.";
  await persistAndRender({
    ...state,
    deletedRecords,
    assessments: (state.assessments || []).filter((item) => item.id !== assessmentId),
    assessmentTasks: (state.assessmentTasks || []).filter((item) => item.assessmentId !== assessmentId),
    assessmentResults: (state.assessmentResults || []).filter((item) => item.assessmentId !== assessmentId)
  });
}

function openAssessmentForm() {
  assessmentFormOpen = true;
  assessmentEditorId = "";
  render();
}

function closeAssessmentForm() {
  assessmentFormOpen = false;
  render();
}

function openAssessmentResults(assessmentId) {
  assessmentFormOpen = false;
  assessmentEditorId = assessmentId;
  render();
}

function closeAssessmentResults() {
  assessmentEditorId = "";
  render();
}

function toggleAssessmentMaxPoints(gradingType) {
  const wrapper = document.querySelector("#newAssessmentMaxWrap");
  if (wrapper) wrapper.hidden = !assessmentGradingNeedsPoints(gradingType);
}

async function updateAssessmentResult(assessmentId, animalId, field, value) {
  const assessment = (state.assessments || []).find((item) => item.id === assessmentId);
  const animal = state.animals.find((item) => item.id === animalId);
  if (!assessment || !animal) return;
  const timestamp = nowIso();
  const existing = assessmentResultFor(assessmentId, animalId);
  const cleanValue = cleanAssessmentResultValue(field, value);
  const result = enrichAssessmentResult(assessment, {
    ...(existing || {
      id: makeId(),
      assessmentId,
      classId: assessment.classId,
      animalId,
      tierNameSnapshot: animal.tierName,
      tierEmojiSnapshot: animal.tierEmoji,
      punkte: "",
      maxPunkteSnapshot: assessment.maxPunkte || "",
      note: "",
      symbol: "",
      status: "eingetragen",
      createdAt: timestamp
    }),
    [field]: cleanValue,
    maxPunkteSnapshot: assessmentMaxPoints(assessment) || existing?.maxPunkteSnapshot || "",
    updatedAt: timestamp
  });
  const others = (state.assessmentResults || []).filter((item) => !(item.assessmentId === assessmentId && item.animalId === animalId));
  await persist({ ...state, assessmentResults: withAssessmentPercentiles(assessmentId, [...others, result]) });
  refreshAssessmentResultRow(assessmentId, animalId);
}

async function updateAssessmentTaskPoint(assessmentId, animalId, taskId, value) {
  const assessment = (state.assessments || []).find((item) => item.id === assessmentId);
  const animal = state.animals.find((item) => item.id === animalId);
  if (!assessment || !animal) return;
  const timestamp = nowIso();
  const existing = assessmentResultFor(assessmentId, animalId);
  const cleanValue = cleanAssessmentResultValue("punkte", value);
  const taskPoints = { ...(existing?.taskPoints || {}) };
  if (cleanValue === "") delete taskPoints[taskId];
  else taskPoints[taskId] = cleanValue;
  const result = enrichAssessmentResult(assessment, {
    ...(existing || {
      id: makeId(),
      assessmentId,
      classId: assessment.classId,
      animalId,
      tierNameSnapshot: animal.tierName,
      tierEmojiSnapshot: animal.tierEmoji,
      note: "",
      symbol: "",
      status: "eingetragen",
      createdAt: timestamp
    }),
    taskPoints,
    updatedAt: timestamp
  });
  const others = (state.assessmentResults || []).filter((item) => !(item.assessmentId === assessmentId && item.animalId === animalId));
  await persist({ ...state, assessmentResults: withAssessmentPercentiles(assessmentId, [...others, result]) });
  refreshAssessmentResultRow(assessmentId, animalId);
}

// Aktualisiert Gesamt, %, Vorschlag und die vorausgefüllte Bewertung/Note einer Zeile direkt,
// ohne die ganze Seite neu zu zeichnen (sonst verliert das nächste Eingabefeld auf dem iPad den Fokus).
function refreshAssessmentResultRow(assessmentId, animalId) {
  if (typeof document === "undefined" || assessmentEditorId !== assessmentId) return;
  const assessment = (state.assessments || []).find((item) => item.id === assessmentId);
  const row = Array.from(document.querySelectorAll("tr[data-lk-assessment-row]")).find((item) => item.dataset.lkAssessmentRow === animalId);
  if (!assessment || !row) return;
  const result = assessmentResultFor(assessmentId, animalId);
  const summary = calculateAssessmentResultSummary(assessment, result);
  const setText = (key, text) => {
    const cell = row.querySelector(`[data-lk-sum="${key}"]`);
    if (cell) cell.textContent = text;
  };
  setText("points", summary.pointsLabel);
  setText("percent", summary.percentLabel);
  setText("rating", summary.note ? `${summary.rating} (${summary.note})` : "–");
  const ratingSelect = row.querySelector('[data-lk-final="rating"]');
  if (ratingSelect && ratingSelect !== document.activeElement) ratingSelect.value = result?.finalRating || "";
  const noteSelect = row.querySelector('[data-lk-final="note"]');
  if (noteSelect && noteSelect !== document.activeElement) noteSelect.value = result?.finalNote || "";
}

// Höchstpunktzahl nachträglich setzen (nur bei LZK ohne Aufgabenliste) und alle Ergebnisse neu berechnen.
async function setAssessmentMaxPoints(assessmentId, value) {
  const assessment = (state.assessments || []).find((item) => item.id === assessmentId);
  if (!assessment || assessmentTasksFor(assessmentId).length) return;
  const number = Number(String(value).replace(",", "."));
  const maxPunkte = Number.isFinite(number) && number > 0 ? number : "";
  const timestamp = nowIso();
  const updatedAssessment = { ...assessment, maxPunkte, updatedAt: timestamp };
  const assessments = (state.assessments || []).map((item) => item.id === assessmentId ? updatedAssessment : item);
  const recalculated = (state.assessmentResults || []).map((item) => {
    if (item.assessmentId !== assessmentId) return item;
    return enrichAssessmentResult(updatedAssessment, { ...item, maxPunkteSnapshot: maxPunkte, updatedAt: timestamp });
  });
  await persistAndRender({ ...state, assessments, assessmentResults: withAssessmentPercentiles(assessmentId, recalculated) });
}

function cleanAssessmentResultValue(field, value) {
  if (field === "punkte") {
    if (String(value).trim() === "") return "";
    const number = Number(value);
    return Number.isFinite(number) && number >= 0 ? number : "";
  }
  if (field === "status") return ASSESSMENT_RESULT_STATUSES.includes(value) ? value : "eingetragen";
  if (field === "symbol") return ASSESSMENT_SYMBOLS.includes(value) ? value : "";
  if (field === "finalNote" || field === "note") return ["", "1", "2", "3", "4", "5", "6"].includes(String(value)) ? String(value) : "";
  if (field === "finalRating") return ["", "sehr gut", "gut", "befriedigend", "ausreichend", "mangelhaft", "ungenügend"].includes(String(value)) ? String(value) : "";
  return String(value || "").trim();
}

function confirmAssessmentResultsSaved() {
  globalMessage = "Ergebnisse wurden gespeichert.";
  render();
}

function renderAssessmentPrintView(assessmentId) {
  currentPrintType = `assessment:${assessmentId}`;
  printReturnTab = "assessments";
  screen = "printView";
  render();
}

function renderAssessmentSummaryPrintView() {
  currentPrintType = "assessmentSummary";
  printReturnTab = "assessments";
  screen = "printView";
  render();
}

function renderBackup() {
  const settings = {
    enabled: state.multiDeviceReminderEnabled !== false,
    time: state.multiDeviceReminderTime || "13:00"
  };
  return `
    <section class="panel">
      <h2>Datensicherung</h2>
      <p class="privacy-text">Die Lernstände werden weiterhin lokal auf diesem iPad/in diesem Browser gespeichert. Zusätzlich kannst du unter „Sicherung & Kindergeräte“ eine OneDrive-Sicherung aktivieren. Ohne Cloud-Anbindung bleibt der bisherige Datei-Backup-Weg vollständig erhalten.</p>
      <p class="message success">Alle Änderungen gespeichert. Zuletzt gespeichert: ${state.lastSavedAt ? formatDateTime(state.lastSavedAt) : "noch nicht gespeichert"}.</p>
      <div class="backup-actions">
        <button class="primary" type="button" onclick="saveCurrentData()">Daten speichern</button>
      </div>
      <p class="privacy-text">Beim normalen Speichern wird keine Datei heruntergeladen. Ein Backup ist eine bewusste Sicherungsdatei.</p>
      ${renderLastBackupStatus()}
      <div class="backup-actions">
        <button class="primary" type="button" onclick="exportActiveClassBackup()">Backup aktive Klasse speichern</button>
        <button class="primary" type="button" onclick="exportFullBackup()">Gesamtbackup speichern</button>
        ${canShareFiles() ? `<button class="secondary" type="button" onclick="exportFullBackupShare()">Gesamtbackup in Dateien sichern (Teilen)</button>` : ""}
        <button class="secondary" type="button" onclick="exportActiveClassCsv()">CSV aktive Klasse speichern</button>
      </div>
    </section>
    <section class="panel">
      <h2>Mehrere Geräte verwenden</h2>
      <p class="privacy-text">Ohne eingerichteten Cloud-Sync kannst du weiterhin mehrere iPads über Backup-Dateien abgleichen. Wenn unter „Sicherung & Kindergeräte“ die OneDrive-Sicherung eingerichtet ist, steht zusätzlich der OneDrive-Abgleich zur Verfügung.</p>
      <p class="message"><strong>Ohne Cloud-Sync:</strong> Nutze auf dem Hauptgerät immer „Backup zusammenführen“, nicht „Backup wiederherstellen“, damit keine Einträge verloren gehen. Nach dem Einlesen einer Datei wählst du, was geschehen soll.</p>
      <div class="backup-actions">
        <button class="primary recommended-action" type="button" onclick="openBackupFilePicker()">Backup-Datei einlesen</button>
        <button class="secondary" type="button" onclick="startMultiDeviceSyncGuide()">Mehrgeräte-Abgleich starten</button>
      </div>
      <input class="visually-hidden" id="backupFile" type="file" accept="application/json,.json" onchange="handleBackupFileSelected(event)">
      ${renderPendingBackupChoice()}
      ${renderMergeReport()}
      ${renderSyncGuide()}
    </section>
    ${renderFactoryResetPanel()}
  `;
}

function renderFactoryResetPanel() {
  return `
    <section class="panel danger-panel">
      <h2>App zurücksetzen</h2>
      <p class="privacy-text"><strong>Achtung:</strong> Dadurch werden alle lokal gespeicherten Daten auf diesem Gerät gelöscht. Bitte erstelle vorher ein Backup. Diese Aktion kann nicht rückgängig gemacht werden.</p>
      <div class="backup-actions">
        <button class="primary" type="button" onclick="exportFullBackup()">Backup jetzt erstellen</button>
      </div>
      <div class="reset-form">
        <label class="toggle-label">
          <input id="factoryResetBackupDone" type="checkbox">
          Ich habe vorher ein Backup erstellt oder möchte trotz Warnung zurücksetzen.
        </label>
        <label class="field">Lehrkraft-PIN
          <input id="factoryResetPin" class="text-input" type="password" inputmode="numeric" autocomplete="current-password" placeholder="PIN eingeben">
        </label>
        <label class="field">Bestätigungswort
          <input id="factoryResetWord" class="text-input" autocomplete="off" placeholder="ZURÜCKSETZEN">
        </label>
        <p class="message">Möchtest du die App wirklich auf Werkseinstellung zurücksetzen? Gib zur Sicherheit die Lehrkraft-PIN und das Wort <strong>ZURÜCKSETZEN</strong> ein.</p>
        <button class="danger" type="button" onclick="factoryResetApp()">Alle lokalen Daten zurücksetzen</button>
        ${factoryResetMessage ? `<p class="message warning-message">${escapeHtml(factoryResetMessage)}</p>` : ""}
      </div>
    </section>
  `;
}

async function factoryResetApp() {
  const backupConfirmed = document.querySelector("#factoryResetBackupDone")?.checked;
  const pin = document.querySelector("#factoryResetPin")?.value || "";
  const confirmationWord = (document.querySelector("#factoryResetWord")?.value || "").trim();

  if (!backupConfirmed) {
    factoryResetMessage = "Bitte bestätige zuerst, dass du ein Backup erstellt hast oder bewusst ohne Backup zurücksetzt.";
    render();
    return;
  }
  if ((await hashSecret(pin, "pin")) !== state.pinHash) {
    factoryResetMessage = "Die Lehrkraft-PIN stimmt nicht.";
    render();
    return;
  }
  if (confirmationWord !== "ZURÜCKSETZEN") {
    factoryResetMessage = "Bitte gib das Bestätigungswort ZURÜCKSETZEN ein.";
    render();
    return;
  }
  if (!confirm("Möchtest du die App wirklich auf Werkseinstellung zurücksetzen?")) return;
  if (!confirm("Letzte Warnung: Alle lokalen Daten auf diesem Gerät werden gelöscht. Diese Aktion kann nicht rückgängig gemacht werden.")) return;

  await storage.clear();
  state = emptyState();
  screen = "setup";
  teacherTab = "teacherHome";
  childDraft = {};
  pendingBackup = null;
  lastMergeReport = null;
  factoryResetMessage = "";
  globalMessage = "";
  pendingRecoveryKey = "";
  syncGuideStep = 0;
  stopScanner();
  render();
}

function renderPendingBackupChoice() {
  if (!pendingBackup) return "";
  const type = pendingBackupType();
  const isLernpost = type === "lernpost";
  return `
    <div class="backup-decision">
      <h3>${isLernpost ? "Lernpost gefunden" : "Was möchtest du tun?"}</h3>
      <p class="message">Ausgewählte Datei: <strong>${escapeHtml(pendingBackup.name)}</strong></p>
      <div class="backup-actions">
        <button class="primary recommended-action" type="button" onclick="finishBackupImport('merge')">${isLernpost ? "Lernpost zusammenführen" : "Backup zusammenführen"}</button>
        ${isLernpost ? "" : `<button class="danger" type="button" onclick="finishBackupImport('restore')">Backup wiederherstellen</button>`}
        <button class="secondary" type="button" onclick="cancelPendingBackup()">Abbrechen</button>
      </div>
      <p class="message">${isLernpost ? "Die Lernpost ergänzt nur neue Kindereingaben. Vorhandene Daten bleiben erhalten." : "Empfohlen ist „Backup zusammenführen“. Dabei werden nur neue Daten ergänzt; vorhandene Daten bleiben erhalten."}</p>
    </div>
  `;
}

function pendingBackupType() {
  try {
    return JSON.parse(pendingBackup?.content || "{}")?.type || "";
  } catch {
    return "";
  }
}

function renderMergeReport() {
  if (!lastMergeReport) return "";
  return `
    <div class="merge-report">
      <h3>Backup wurde zusammengeführt.</h3>
      <div class="status-grid">
        <div>neu ergänzte Klassen</div><strong>${lastMergeReport.addedClasses}</strong>
        <div>neu ergänzte Tiere</div><strong>${lastMergeReport.addedAnimals}</strong>
        <div>neu ergänzte Materialien</div><strong>${lastMergeReport.addedMaterials}</strong>
        <div>neu ergänzte Arbeitsstand-Einträge</div><strong>${lastMergeReport.addedEntries}</strong>
        <div>neu ergänzte Lernzielkontrollen</div><strong>${lastMergeReport.addedAssessments || 0}</strong>
        <div>neu ergänzte LZK-Aufgaben</div><strong>${lastMergeReport.addedAssessmentTasks || 0}</strong>
        <div>neu ergänzte Testergebnisse</div><strong>${lastMergeReport.addedAssessmentResults || 0}</strong>
        <div>neu ergänzte Trainingsaufgaben</div><strong>${lastMergeReport.addedTrainingTasks || 0}</strong>
        <div>neu ergänzte Trainings-Bearbeitungen</div><strong>${lastMergeReport.addedTrainingCompletions || 0}</strong>
        <div>neu ergänzte Trainings-Änderungen</div><strong>${lastMergeReport.addedTrainingHistory || 0}</strong>
        <div>neu ergänzte Lehrwerk-Einträge</div><strong>${lastMergeReport.addedWorkbookCatalog || 0}</strong>
        <div>neu ergänzte Deutsch/Mathe-Zuweisungen</div><strong>${lastMergeReport.addedWorkbookAssignments || 0}</strong>
        <div>neu ergänzte Zuweisungs-Status</div><strong>${lastMergeReport.addedWorkbookAssignmentStatuses || 0}</strong>
        <div>neu ergänzte Kindmeldungen</div><strong>${lastMergeReport.addedChildWorkbookReports || 0}</strong>
        <div>neu ergänzte aktive Arbeitsmaterialien</div><strong>${lastMergeReport.addedActiveWorkbookMaterials || 0}</strong>
        <div>neu ergänzte Wochenpläne</div><strong>${lastMergeReport.addedWeeklyPlans || 0}</strong>
        <div>neu ergänzte Wochenplan-Status</div><strong>${lastMergeReport.addedWeeklyPlanStatuses || 0}</strong>
        <div>übersprungene doppelte Einträge</div><strong>${lastMergeReport.skippedDuplicateEntries}</strong>
        <div>übersprungene doppelte Lernzielkontrollen</div><strong>${lastMergeReport.skippedDuplicateAssessments || 0}</strong>
        <div>übersprungene doppelte LZK-Aufgaben</div><strong>${lastMergeReport.skippedDuplicateAssessmentTasks || 0}</strong>
        <div>übersprungene doppelte Testergebnisse</div><strong>${lastMergeReport.skippedDuplicateAssessmentResults || 0}</strong>
        <div>übersprungene doppelte Trainings-Bearbeitungen</div><strong>${lastMergeReport.skippedDuplicateTrainingCompletions || 0}</strong>
        <div>übersprungene doppelte Trainings-Änderungen</div><strong>${lastMergeReport.skippedDuplicateTrainingHistory || 0}</strong>
        <div>übersprungene doppelte Lehrwerk-Einträge</div><strong>${lastMergeReport.skippedDuplicateWorkbookCatalog || 0}</strong>
        <div>übersprungene doppelte Deutsch/Mathe-Zuweisungen</div><strong>${lastMergeReport.skippedDuplicateWorkbookAssignments || 0}</strong>
        <div>übersprungene doppelte Zuweisungs-Status</div><strong>${lastMergeReport.skippedDuplicateWorkbookAssignmentStatuses || 0}</strong>
        <div>übersprungene doppelte Kindmeldungen</div><strong>${lastMergeReport.skippedDuplicateChildWorkbookReports || 0}</strong>
        <div>übersprungene doppelte aktive Arbeitsmaterialien</div><strong>${lastMergeReport.skippedDuplicateActiveWorkbookMaterials || 0}</strong>
        <div>übersprungene doppelte Wochenpläne</div><strong>${lastMergeReport.skippedDuplicateWeeklyPlans || 0}</strong>
        <div>übersprungene doppelte Wochenplan-Status</div><strong>${lastMergeReport.skippedDuplicateWeeklyPlanStatuses || 0}</strong>
        <div>Konflikte</div><strong>${lastMergeReport.conflicts.length}</strong>
        <div>Zeitpunkt</div><strong>${formatDateTime(lastMergeReport.mergedAt)}</strong>
      </div>
      ${lastMergeReport.conflicts.length ? `<p class="message">${lastMergeReport.conflicts.map(escapeHtml).join("<br>")}</p>` : ""}
    </div>
  `;
}

function renderSyncGuide() {
  if (!syncGuideStep) return "";
  const steps = [
    "Sammle die Backups der anderen iPads.",
    "Importiere jedes Backup einzeln mit „Backup zusammenführen“.",
    "Erstelle danach auf dem Hauptgerät ein neues Gesamtbackup."
  ];
  return `
    <div class="sync-guide">
      <h3>Mehrgeräte-Abgleich</h3>
      <div class="sync-steps">
        ${steps.map((step, index) => `<div class="${syncGuideStep === index + 1 ? "active" : ""}"><strong>Schritt ${index + 1}</strong><span>${escapeHtml(step)}</span></div>`).join("")}
      </div>
      <div class="backup-actions">
        <button class="primary recommended-action" type="button" onclick="openBackupFilePicker()">${syncGuideStep === 2 ? "Nächstes Backup zusammenführen" : "Backup zusammenführen"}</button>
        <button class="secondary" type="button" onclick="advanceSyncGuide()">Weiter</button>
        <button class="primary" type="button" onclick="exportFullBackup()">Gesamtbackup exportieren</button>
        <button class="secondary" type="button" onclick="finishSyncGuide()">Fertig</button>
      </div>
    </div>
  `;
}

function openBackupFilePicker() {
  const input = document.querySelector("#backupFile");
  if (input) {
    input.value = "";
    input.click();
  }
}

async function handleBackupFileSelected(event) {
  const file = event.target.files?.[0];
  if (!file) return;
  try {
    pendingBackup = { name: file.name, content: await file.text() };
    globalMessage = "";
  } catch {
    globalMessage = "Backup-Datei konnte nicht gelesen werden.";
  }
  render();
}

function cancelPendingBackup() {
  pendingBackup = null;
  render();
}

async function finishBackupImport(mode) {
  if (!pendingBackup) return;
  try {
    const backup = JSON.parse(pendingBackup.content);
    if (mode === "restore") {
      if (!confirm("Alle aktuellen lokalen Daten werden durch die Backup-Datei ersetzt. Das kann nicht rückgängig gemacht werden. Fortfahren?")) return;
      const restored = restoreFullBackup(backup);
      const expectedCounts = {
        entries: (restored.entries || []).length,
        weeklyPlanStatuses: (restored.weeklyPlanStatuses || []).length,
        weeklyPlans: (restored.weeklyPlans || []).length
      };
      // Wiederherstellung bewusst direkt lokal speichern. Kein Cloud-Abgleich und keine Auto-Sicherung.
      const safeRestored = {
        ...restored,
        microsoftSync: { ...(restored.microsoftSync || {}), autoBackup: false }
      };
      state = await storage.save(safeRestored);
      const verified = await storage.load();
      const actualCounts = {
        entries: (verified.entries || []).length,
        weeklyPlanStatuses: (verified.weeklyPlanStatuses || []).length,
        weeklyPlans: (verified.weeklyPlans || []).length
      };
      const ok = expectedCounts.entries === actualCounts.entries
        && expectedCounts.weeklyPlanStatuses === actualCounts.weeklyPlanStatuses
        && expectedCounts.weeklyPlans === actualCounts.weeklyPlans;
      if (!ok) {
        throw new Error(`Wiederherstellung konnte nicht verifiziert werden. Erwartet: ${expectedCounts.entries} Lernstände / ${expectedCounts.weeklyPlanStatuses} Wochenplanstatus. Gespeichert: ${actualCounts.entries} / ${actualCounts.weeklyPlanStatuses}.`);
      }
      state = verified;
      lastMergeReport = null;
      globalMessage = `Backup sicher wiederhergestellt und geprüft: ${actualCounts.entries} Lernstände, ${actualCounts.weeklyPlanStatuses} Wochenplanstatus, ${actualCounts.weeklyPlans} Wochenpläne.`;
    } else {
      const result = mergeBackupData(state, backup);
      await persist(result.state);
      lastMergeReport = result.report;
      globalMessage = backup.type === "lernpost" ? "Lernpost wurde zusammengeführt." : "Backup wurde zusammengeführt.";
    }
    pendingBackup = null;
  } catch (error) {
    globalMessage = error.message || "Backup konnte nicht importiert werden.";
  }
  render();
}

async function updateMultiDeviceReminderSetting(field, value) {
  await persist({
    ...state,
    [field]: field === "multiDeviceReminderEnabled" ? Boolean(value) : String(value || "13:00")
  });
  render();
}

function startMultiDeviceSyncGuide() {
  syncGuideStep = 1;
  teacherTab = "backup";
  screen = "teacher";
  render();
}

function advanceSyncGuide() {
  syncGuideStep = Math.min(3, syncGuideStep + 1);
  render();
}

function finishSyncGuide() {
  syncGuideStep = 0;
  render();
}

function startMultiDeviceReminderTimer() {
  if (syncAssistantTimer) window.clearInterval(syncAssistantTimer);
  checkMultiDeviceReminder();
  syncAssistantTimer = window.setInterval(checkMultiDeviceReminder, 60 * 1000);
}

function checkMultiDeviceReminder() {
  if (!state.setupComplete || syncAssistantVisible) return;
  if (!shouldShowMultiDeviceReminder()) return;
  syncAssistantVisible = true;
  render();
}

function shouldShowMultiDeviceReminder() {
  if (state.multiDeviceReminderEnabled === false) return false;
  if (screen !== "start" && screen !== "teacher") return false;
  if (Date.now() < syncAssistantSnoozedUntil) return false;
  const today = formatFileDate(new Date());
  if (state.multiDeviceReminderLastDismissedDate === today) return false;
  const reminderMinutes = parseReminderTime(state.multiDeviceReminderTime || "13:00");
  const now = new Date();
  const currentMinutes = now.getHours() * 60 + now.getMinutes();
  return currentMinutes >= reminderMinutes;
}

function parseReminderTime(value) {
  const match = String(value || "13:00").match(/^(\d{1,2}):(\d{2})$/);
  if (!match) return 13 * 60;
  const hours = Math.min(23, Math.max(0, Number(match[1])));
  const minutes = Math.min(59, Math.max(0, Number(match[2])));
  return hours * 60 + minutes;
}

function appendSyncAssistant() {
  if (!syncAssistantVisible) return;
  app.insertAdjacentHTML("beforeend", renderSyncAssistantOverlay());
}

function renderSyncAssistantOverlay() {
  return `
    <div class="sync-assistant-overlay" role="dialog" aria-modal="true" aria-labelledby="syncAssistantTitle">
      <section class="sync-assistant-card">
        <h2 id="syncAssistantTitle">Mehrgeräte-Abgleich</h2>
        <p class="privacy-text">Es ist ${escapeHtml(state.multiDeviceReminderTime || "13:00")} Uhr. Wenn du heute mehrere iPads benutzt hast, führe jetzt den Backup-Abgleich durch. Exportiere zuerst die Backups der anderen Geräte und importiere sie auf dem Hauptgerät mit „Backup zusammenführen“. Dadurch werden neue Einträge ergänzt, ohne vorhandene Daten zu überschreiben.</p>
        <div class="backup-actions">
          <button class="primary recommended-action" type="button" onclick="assistantMergeBackup()">Backup zusammenführen</button>
          <button class="secondary" type="button" onclick="assistantExportBackup()">Backup exportieren</button>
          <button class="secondary" type="button" onclick="dismissSyncAssistantToday()">Heute nicht mehr erinnern</button>
          <button class="secondary" type="button" onclick="snoozeSyncAssistant()">Später erinnern</button>
        </div>
      </section>
    </div>
  `;
}

function assistantMergeBackup() {
  syncAssistantVisible = false;
  screen = "teacher";
  teacherTab = "backup";
  render();
  window.setTimeout(openBackupFilePicker, 0);
}

function assistantExportBackup() {
  syncAssistantVisible = false;
  screen = "teacher";
  teacherTab = "backup";
  render();
  exportFullBackup();
}

async function dismissSyncAssistantToday() {
  syncAssistantVisible = false;
  await persist({
    ...state,
    multiDeviceReminderLastDismissedDate: formatFileDate(new Date())
  });
  render();
}

function snoozeSyncAssistant() {
  syncAssistantVisible = false;
  syncAssistantSnoozedUntil = Date.now() + 30 * 60 * 1000;
  render();
}

function renderExcelExport() {
  return `
    <section class="panel">
      <h2>Excel-Export</h2>
      <p class="privacy-text">Erstellt eine gestaltete Excel-Datei als Lernstands-Planer. Standardmäßig werden nur Tier-Pseudonyme exportiert. Interne Exporte mit Vornamen müssen bewusst gewählt werden.</p>
      <div class="backup-actions">
        <button class="primary" type="button" onclick="exportBeautifulExcel('active')">Schöne Excel-Datei aktive Klasse</button>
        <button class="primary" type="button" onclick="exportBeautifulExcel('all')">Schöne Excel-Datei alle Klassen</button>
        <button class="secondary" type="button" onclick="exportBeautifulExcel('today')">Schöne Tagesliste</button>
        <button class="secondary" type="button" onclick="exportBeautifulExcel('help')">Schöne Hilfe-/Kontrollliste</button>
      </div>
      <details class="fallback-export">
        <summary>Interner Export mit Vornamen</summary>
        <p class="message">Nur für die interne Arbeit der Lehrkraft. Diese Dateien enthalten die optional gespeicherten Vornamen und sollten geschützt abgelegt werden.</p>
        <div class="backup-actions">
          <button class="primary" type="button" onclick="exportBeautifulExcel('active', true)">Interne Excel-Datei aktive Klasse</button>
          <button class="primary" type="button" onclick="exportBeautifulExcel('all', true)">Interne Excel-Datei alle Klassen</button>
          <button class="secondary" type="button" onclick="exportExcelActiveClass(true)">Interne CSV aktive Klasse</button>
          <button class="secondary" type="button" onclick="exportExcelAllClasses(true)">Interne CSV alle Klassen</button>
        </div>
      </details>
      <p class="message">Die Datei wird lokal im Browser als echte .xlsx-Arbeitsmappe erzeugt. Falls das nicht klappt, erscheint ein Hinweis für den einfachen CSV-Export.</p>
      <details class="fallback-export">
        <summary>Einfache CSV-Dateien als Fallback</summary>
        <div class="backup-actions">
          <button class="secondary" type="button" onclick="exportExcelActiveClass()">CSV aktive Klasse</button>
          <button class="secondary" type="button" onclick="exportExcelAllClasses()">CSV alle Klassen</button>
          <button class="secondary" type="button" onclick="exportExcelToday()">CSV heute</button>
          <button class="secondary" type="button" onclick="exportExcelHelpControl()">CSV Hilfe/Kontrolle</button>
        </div>
      </details>
    </section>
  `;
}

function renderPrintPdf() {
  return `
    <section class="panel">
      <h2>Druckansicht / PDF</h2>
      <p class="privacy-text">Öffnet eine gestaltete Druckansicht direkt aus der App. Im Druckdialog kann die Übersicht auch als PDF gespeichert werden. Es werden keine Kindernamen, Fotos oder KI-Daten angezeigt.</p>
      <div class="backup-actions">
        <button class="primary" type="button" onclick="renderPrintView('today')">Tagesübersicht drucken</button>
        <button class="primary" type="button" onclick="renderPrintView('week')">Wochenübersicht drucken</button>
        <button class="secondary" type="button" onclick="renderPrintView('helpControl')">Hilfe & Kontrolle drucken</button>
        <button class="secondary" type="button" onclick="renderPrintView('progress')">Fortschritt drucken</button>
        <button class="primary" type="button" onclick="renderPrintView('report')">Gesamtbericht drucken</button>
      </div>
      <p class="message">Die Druckansicht liest nur die lokal gespeicherten Daten und verändert keine Lernstände.</p>
    </section>
  `;
}

function renderPrintView(type) {
  currentPrintType = type;
  printReturnTab = "printPdf";
  screen = "printView";
  render();
}

function closePrintView() {
  currentPrintType = "";
  screen = "teacher";
  teacherTab = printReturnTab || "printPdf";
  printReturnTab = "printPdf";
  render();
}

function renderPrintScreen() {
  const classItem = activeClass();
  const className = classItem?.name || "keine aktive Klasse";
  const generatedAt = new Date();
  const context = buildPrintContext(classItem, generatedAt);
  const titles = {
    today: "Lernstand-Kompass – Tagesübersicht",
    week: "Lernstand-Kompass – Wochenübersicht",
    helpControl: "Offene Hilfe und Kontrolle",
    progress: "Fortschritt und Arbeitstempo",
    training: "Trainingszeit",
    report: "Lernstand-Kompass – Gesamtbericht",
    weeklyPlan: "Mein Wochenplan",
    assessmentSummary: "Tests & Lernzielkontrollen – Gesamtübersicht"
  };
  const type = currentPrintType || "today";
  const assessmentId = type.startsWith("assessment:") ? type.split(":")[1] : "";
  const assessment = assessmentId ? (state.assessments || []).find((item) => item.id === assessmentId) : null;
  return `
    <style>${printViewCss(type !== "weeklyPlan")}</style>
    <div class="print-toolbar" aria-label="Druckwerkzeuge">
      <strong>${escapeHtml(assessment ? assessment.titel : titles[type] || "Druckansicht")}</strong>
      <button type="button" onclick="${type === "weeklyPlan" ? "(window.lkPrintFittedWeeklyPlan ? lkPrintFittedWeeklyPlan() : window.print())" : "window.print()"}">Drucken / Als PDF speichern</button>
      <button type="button" onclick="closePrintView()">Zurück</button>
      <button type="button" onclick="closePrintView()">Fenster schließen</button>
    </div>
    <main class="print-page ${type === "weeklyPlan" ? "weekly-print-sheet" : ""}">
      ${type === "today" ? renderPrintToday(context, className, generatedAt) : ""}
      ${type === "week" ? renderPrintWeek(context, className, generatedAt) : ""}
      ${type === "helpControl" ? renderPrintHelpControl(context, className, generatedAt) : ""}
      ${type === "progress" ? renderPrintProgress(context, className, generatedAt) : ""}
      ${type === "training" ? renderPrintTraining(context, className, generatedAt) : ""}
      ${type === "report" ? renderPrintReport(context, className, generatedAt) : ""}
      ${type === "weeklyPlan" ? renderPrintWeeklyPlan(className, generatedAt) : ""}
      ${assessment ? renderPrintAssessment(assessment, className, generatedAt) : ""}
      ${type === "assessmentSummary" ? renderPrintAssessmentSummary(className, generatedAt) : ""}
    </main>
  `;
}

function buildPrintContext(classItem, generatedAt) {
  const classId = classItem?.id || state.activeClassId;
  const animals = state.animals.filter((animal) => animal.classId === classId && animal.aktiv);
  const entries = state.entries.filter((entry) => entry.classId === classId);
  const todayStart = new Date(generatedAt);
  todayStart.setHours(0, 0, 0, 0);
  const todayEnd = addDays(todayStart, 1);
  const weekStart = startOfWeek(generatedAt);
  const weekEnd = addDays(weekStart, 7);
  const todayEntries = entries.filter((entry) => {
    const date = new Date(entry.datumUhrzeit);
    return date >= todayStart && date < todayEnd;
  }).sort(sortNewest);
  const weekEntries = entries.filter((entry) => {
    const date = new Date(entry.datumUhrzeit);
    return date >= weekStart && date < weekEnd;
  }).sort(sortNewest);
  const openEntries = entries
    .filter((entry) => !entry.erledigt && (entry.status === "brauche Hilfe" || entry.status === "bitte kontrollieren"))
    .sort(sortNewest);
  const staleAnimals = animals.filter((animal) => {
    const latest = entries.filter((entry) => entry.tierID === animal.id).sort(sortNewest)[0];
    return !latest || daysSince(latest.datumUhrzeit) >= (state.progressSettings || DEFAULT_PROGRESS_SETTINGS).staleDays;
  });
  const progressRows = sortProgressRows(buildProgressRows({
    classId,
    fach: "",
    material: "",
    animalId: "",
    period: "week"
  }), "animal");
  const overviewRows = buildBeautifulOverviewRows(animals, entries);
  const trainingRows = buildTrainingRowsForClass(classId).filter((row) => row.status === "bearbeitet");
  return {
    classId,
    animals,
    entries,
    todayEntries,
    weekEntries,
    openEntries,
    staleAnimals,
    progressRows,
    overviewRows,
    trainingRows
  };
}

function renderPrintToday(context, className, generatedAt) {
  return `
    ${printHero("Lernstand-Kompass – Tagesübersicht", `Klasse: ${className} · Datum: ${formatGermanDate(generatedAt)}`)}
    ${renderPrintKpis([
      ["Einträge heute", context.todayEntries.length, "neutral"],
      ["Offene Hilfe", context.openEntries.filter((entry) => entry.status === "brauche Hilfe").length, "help"],
      ["Offene Kontrolle", context.openEntries.filter((entry) => entry.status === "bitte kontrollieren").length, "check"],
      ["Länger kein Eintrag", context.staleAnimals.length, "stale"]
    ])}
    <section class="print-section">
      <h2>Heute bearbeitet</h2>
      ${context.todayEntries.length ? renderPrintEntryTable(context.todayEntries, ["Uhrzeit", "Tier", "Fach", "Material", "Seite/Aufgabe", "Status"], false) : printEmpty("Heute wurden noch keine Lernstände eingetragen.")}
    </section>
  `;
}

function renderPrintWeek(context, className, generatedAt) {
  return `
    ${printHero("Lernstand-Kompass – Wochenübersicht", `Klasse: ${className} · erstellt am ${formatGermanDate(generatedAt)} um ${formatTime(generatedAt)} Uhr`)}
    ${renderPrintKpis([
      ["Tiere mit Eintrag", new Set(context.weekEntries.map((entry) => entry.tierID)).size, "neutral"],
      ["Einträge diese Woche", context.weekEntries.length, "neutral"],
      ["Offene Hilfe", context.openEntries.filter((entry) => entry.status === "brauche Hilfe").length, "help"],
      ["Offene Kontrolle", context.openEntries.filter((entry) => entry.status === "bitte kontrollieren").length, "check"],
      ["Deutsch Durchschnitt", formatAverage(latestPagesByAnimalSubject(context.entries, "Deutsch")), "deutsch"],
      ["Mathe Durchschnitt", formatAverage(latestPagesByAnimalSubject(context.entries, "Mathe")), "mathe"]
    ])}
    ${renderPrintOverviewSection(context.overviewRows)}
  `;
}

function renderPrintHelpControl(context, className, generatedAt) {
  return `
    ${printHero("Offene Hilfe und Kontrolle", `Klasse: ${className} · erstellt am ${formatGermanDate(generatedAt)} um ${formatTime(generatedAt)} Uhr`)}
    <section class="print-section">
      ${context.openEntries.length ? renderPrintHelpCards(context.openEntries) : printEmpty("Keine offenen Hilfe- oder Kontrollwünsche.")}
    </section>
  `;
}

function renderPrintProgress(context, className, generatedAt) {
  return `
    ${printHero("Fortschritt und Arbeitstempo", `Klasse: ${className} · Zeitraum: diese Woche · erstellt am ${formatGermanDate(generatedAt)} um ${formatTime(generatedAt)} Uhr`)}
    <section class="print-section">
      ${renderPrintProgressTable(context.progressRows)}
    </section>
  `;
}

function renderPrintTraining(context, className, generatedAt) {
  const rows = context.trainingRows.sort((a, b) => new Date(b.completedAt || 0) - new Date(a.completedAt || 0));
  return `
    ${printHero("Trainingszeit", `Klasse: ${className} · erstellt am ${formatGermanDate(generatedAt)} um ${formatTime(generatedAt)} Uhr`)}
    <section class="print-section">
      ${rows.length ? `
        <table class="planner-table training-print-table">
          <thead>
            <tr><th>Tier</th><th>Bereich</th><th>Unterbereich</th><th>Aufgaben-Code</th><th>Fach</th><th>Aufgabentext</th><th>Datum</th><th>Uhrzeit</th><th>Status</th></tr>
          </thead>
          <tbody>
            ${rows.map((row) => `
              <tr>
                <td class="print-animal">${teacherAnimalLabel(row)}</td>
                <td>${escapeHtml(row.trainingArea)}</td>
                <td>${escapeHtml(row.subcategory || "–")}</td>
                <td>${escapeHtml(row.taskCode)}</td>
                <td>${escapeHtml(row.subject)}</td>
                <td>${escapeHtml(row.taskText)}</td>
                <td>${row.completedAt ? formatGermanDate(row.completedAt) : "–"}</td>
                <td>${row.completedAt ? formatTime(row.completedAt) : "–"}</td>
                <td>${printStatusPill("bearbeitet")}</td>
              </tr>
            `).join("")}
          </tbody>
        </table>
      ` : printEmpty("Noch keine Trainingsaufgaben bearbeitet.")}
    </section>
  `;
}

function renderPrintReport(context, className, generatedAt) {
  const dataRows = context.entries.slice().sort(sortNewest).slice(0, 20);
  return `
    ${printHero("Lernstand-Kompass – Gesamtbericht", `Klasse: ${className} · erstellt am ${formatGermanDate(generatedAt)} um ${formatTime(generatedAt)} Uhr`)}
    ${renderPrintKpis([
      ["Aktive Tiere", context.animals.length, "neutral"],
      ["Einträge diese Woche", context.weekEntries.length, "neutral"],
      ["Einträge heute", context.todayEntries.length, "neutral"],
      ["Offene Hilfe", context.openEntries.filter((entry) => entry.status === "brauche Hilfe").length, "help"],
      ["Offene Kontrolle", context.openEntries.filter((entry) => entry.status === "bitte kontrollieren").length, "check"],
      ["Länger kein Eintrag", context.staleAnimals.length, "stale"]
    ])}
    ${renderPrintOverviewSection(context.overviewRows)}
    <div class="page-break"></div>
    ${printSectionTitle("Hilfe & Kontrolle")}
    ${context.openEntries.length ? renderPrintHelpCards(context.openEntries) : printEmpty("Keine offenen Hilfe- oder Kontrollwünsche.")}
    <div class="page-break"></div>
    ${printSectionTitle("Fortschritt")}
    ${renderPrintProgressTable(context.progressRows)}
    ${dataRows.length ? `
      <div class="page-break"></div>
      ${printSectionTitle("Kurze Rohdatenübersicht")}
      ${renderPrintEntryTable(dataRows, ["Datum", "Tier", "Fach", "Material", "Seite/Aufgabe", "Status"], true)}
    ` : ""}
  `;
}

function renderPrintAssessment(assessment, className, generatedAt) {
  const animals = state.animals.filter((animal) => animal.classId === assessment.classId && animal.aktiv).sort((a, b) => a.tierName.localeCompare(b.tierName, "de"));
  const results = animals.map((animal) => assessmentResultFor(assessment.id, animal.id) || {
    assessmentId: assessment.id,
    classId: assessment.classId,
    animalId: animal.id,
    tierNameSnapshot: animal.tierName,
    tierEmojiSnapshot: animal.tierEmoji,
    punkte: "",
    maxPunkteSnapshot: assessment.maxPunkte || "",
    note: "",
    symbol: "",
    status: ""
  });
  const counts = assessmentResultCounts(results.filter((result) => result.status));
  return `
    ${printHero("Tests & Lernzielkontrollen", `Klasse/Lerngruppe: ${className} · erstellt am ${formatGermanDate(generatedAt)} um ${formatTime(generatedAt)} Uhr`)}
    <section class="print-section">
      <h2>${escapeHtml(assessment.titel)}</h2>
      <div class="assessment-print-meta">
        <span><strong>Fach:</strong> ${escapeHtml(assessment.fach)}</span>
        <span><strong>Bereich:</strong> ${escapeHtml(assessment.bereich || "–")}</span>
        <span><strong>Datum:</strong> ${assessment.datum ? formatGermanDate(assessment.datum) : "–"}</span>
        <span><strong>Typ:</strong> ${escapeHtml(assessment.typ)}</span>
        <span><strong>Bewertungsart:</strong> ${escapeHtml(assessment.bewertungsart)}</span>
        ${assessment.maxPunkte ? `<span><strong>Max. Punkte:</strong> ${escapeHtml(assessment.maxPunkte)}</span>` : ""}
      </div>
    </section>
    <section class="print-section">
      ${renderAssessmentResultPrintTable(assessment, results)}
    </section>
    ${renderPrintKpis([
      ["eingetragen", counts.eingetragen, "neutral"],
      ["fehlt", counts.fehlt, "stale"],
      ["nachschreiben", counts.nachschreiben, "help"],
      ["nicht teilgenommen", counts["nicht teilgenommen"], "check"]
    ])}
  `;
}

function renderAssessmentResultPrintTable(assessment, results) {
  const showPoints = assessmentUsesPoints(assessment);
  const showNote = assessmentUsesNote(assessment);
  const showSymbol = assessmentUsesSymbol(assessment);
  const headers = ["Tier"];
  if (showPoints) headers.push("Punkte", "Prozent", "Bewertungsvorschlag", "Endgültige Bewertung", "Notenvorschlag", "Endgültige Note");
  if (showNote) headers.push("Note");
  if (showSymbol) headers.push("Symbol");
  headers.push("Status", "Bemerkung");
  return `
    <table class="planner-table assessment-print-table">
      <thead><tr>${headers.map((header) => `<th>${escapeHtml(header)}</th>`).join("")}</tr></thead>
      <tbody>
        ${results.length ? results.map((result) => `
          <tr>
            <td class="print-animal">${escapeHtml(assessmentAnimalLabel(result))}</td>
            ${showPoints ? `<td>${escapeHtml(formatAssessmentPoints(result))}</td><td>${escapeHtml(formatAssessmentPercent(result))}</td><td>${escapeHtml(result.suggestedRating || "–")}</td><td>${escapeHtml(result.finalRating || "–")}</td><td>${escapeHtml(result.suggestedNote || "–")}</td><td>${escapeHtml(result.finalNote || "–")}</td>` : ""}
            ${showNote ? `<td>${escapeHtml(result.note || "–")}</td>` : ""}
            ${showSymbol ? `<td>${escapeHtml(result.symbol || "–")}</td>` : ""}
            <td>${escapeHtml(result.status || "–")}</td>
            <td>${escapeHtml(result.remark || "–")}</td>
          </tr>
        `).join("") : `<tr><td colspan="${headers.length}">Noch keine Ergebnisse eingetragen.</td></tr>`}
      </tbody>
    </table>
  `;
}

function renderPrintAssessmentSummary(className, generatedAt) {
  const assessments = assessmentsForActiveClass().sort((a, b) => String(a.datum || "").localeCompare(String(b.datum || "")));
  const animals = animalsForActiveClass().filter((animal) => animal.aktiv).sort((a, b) => a.tierName.localeCompare(b.tierName, "de"));
  return `
    ${printHero("Tests & Lernzielkontrollen – Gesamtübersicht", `Klasse/Lerngruppe: ${className} · erstellt am ${formatGermanDate(generatedAt)} um ${formatTime(generatedAt)} Uhr`)}
    <section class="print-section">
      ${assessments.length ? `
        <table class="planner-table assessment-summary-table">
          <thead>
            <tr>
              <th>Tier</th>
              ${assessments.map((assessment) => `<th>${escapeHtml(assessmentMatrixHeader(assessment))}</th>`).join("")}
            </tr>
          </thead>
          <tbody>
            ${animals.map((animal) => `
              <tr>
                <td class="print-animal">${teacherAnimalLabel(animal)}</td>
                ${assessments.map((assessment) => `<td>${escapeHtml(formatAssessmentMatrixValue(assessment, assessmentResultFor(assessment.id, animal.id)))}</td>`).join("")}
              </tr>
            `).join("")}
          </tbody>
        </table>
      ` : printEmpty("Noch keine Tests oder Lernzielkontrollen angelegt.")}
    </section>
  `;
}

function renderPrintWeeklyPlan(className) {
  const plan = currentWeeklyPrintPlan;
  const options = currentWeeklyPrintOptions || {};
  if (!plan) return printEmpty("Es ist kein Wochenplan für den Druck ausgewählt.");
  const animalIds = options.target === "all" ? [] : options.animalIds || [];
  const animals = animalIds.map((id) => animalsForActiveClass().find((animal) => animal.id === id)).filter(Boolean);
  const printTargets = options.target === "all" || !animals.length ? [{ animal: null }] : animals.map((animal) => ({ animal }));
  return printTargets.map(({ animal }, index) => `
    ${index > 0 ? `<div class="page-break"></div>` : ""}
    <section class="weekly-print-page ${options.variant === "compact" ? "compact" : ""}">
      ${printWeeklyPlanHero(className, plan, animal, options)}
      <div class="weekly-print-name-field"><strong>Name:</strong><span></span></div>
      <div class="weekly-print-days">
        ${(options.days || WEEK_DAYS).map((day) => renderWeeklyPrintDay(plan, day, animal, options)).join("")}
        ${renderWeeklyPrintInfoBox()}
      </div>
    </section>
  `).join("");
}

function printWeeklyPlanHero(className, plan, animal, options) {
  const subtitle = [
    `Klasse: ${className}`,
    weeklyPlanPeriodLabel(plan),
    animal ? `Mein Tier: ${animal.tierEmoji} ${animal.tierName}${options.showFirstNames && animal.firstName ? ` · ${animal.firstName}` : ""}` : ""
  ].filter(Boolean).join(" · ");
  return `
    <header class="weekly-print-hero">
      <h1>Mein Wochenplan</h1>
      <p>${escapeHtml(subtitle)}</p>
    </header>
  `;
}

function renderWeeklyPrintDay(plan, day, animal, options) {
  const items = weeklyPlanItemsForDay(plan, day, animal?.id || "");
  const grouped = {
    Deutsch: items.filter((item) => item.label === "Deutsch"),
    Mathe: items.filter((item) => item.label === "Mathe"),
    Extra: options.showExtra === false ? [] : items.filter((item) => item.label === "Extra")
  };
  return `
    <article class="weekly-print-day">
      <h2>${escapeHtml(day)}</h2>
      ${renderWeeklyPrintSubject("📘", "Deutsch", grouped.Deutsch, options)}
      ${renderWeeklyPrintSubject("🔢", "Mathe", grouped.Mathe, options)}
      ${options.showExtra !== false ? renderWeeklyPrintSubject("⭐", "Extra", grouped.Extra, options) : ""}
    </article>
  `;
}

function renderWeeklyPrintInfoBox() {
  return `
    <article class="weekly-print-day weekly-print-info">
      <h2>Info</h2>
      <div class="weekly-print-info-lines">
        <span></span>
        <span></span>
        <span></span>
        <span></span>
      </div>
    </article>
  `;
}

function renderWeeklyPrintSubject(icon, label, items, options) {
  const checkbox = `<span class="weekly-print-done"><span class="weekly-print-checkbox" aria-hidden="true"></span></span>`;
  const subjectClass = label.toLowerCase();
  return `
    <div class="weekly-print-subject ${escapeAttribute(subjectClass)}">
      <h3>${icon} ${escapeHtml(label)}</h3>
      ${items.length ? items.map((item) => `
        <div class="weekly-print-task ${(item.catalogItem || item.isWorksheetTask || item.isMicrophoneTask) ? "with-cover" : "no-cover"} ${item.socialForm ? "has-social-form" : ""}">
          ${checkbox}
          ${item.catalogItem ? renderWorkbookCoverImage(item.catalogItem, "weekly-print-cover") : item.isWorksheetTask ? `<img class="weekly-print-cover" src="./materials/cover-arbeitsblatt.png" alt="Arbeitsblatt">` : item.isMicrophoneTask ? `<img class="weekly-print-cover weekly-print-microphone" src="./materials/icon-microphone.png" alt="Mikrofon">` : ""}
          ${item.socialForm && typeof weeklySocialFormIconHtml === "function" ? weeklySocialFormIconHtml(item.socialForm, "weekly-print-social-form") : ""}
          <div>
            <strong>${escapeHtml(weeklyPrintTaskTitle(item))}</strong>
            ${weeklyPrintTaskMeta(item) ? `<span>${escapeHtml(weeklyPrintTaskMeta(item))}</span>` : ""}
          </div>
        </div>
      `).join("") : `<p class="weekly-print-free">frei</p>`}
    </div>
  `;
}

function weeklyPrintTaskTitle(item) {
  if (!item?.catalogItem) return item?.text || "";
  const material = item.catalogItem.workbook || (item.catalogItem.subject === "Deutsch" ? "ABC der Tiere" : item.catalogItem.subject === "Mathe" ? "MiniMax" : "Material");
  const topic = weeklyCatalogTopicLabel(item.catalogItem);
  return [material, topic].filter(Boolean).join(" – ");
}

function weeklyPrintTaskMeta(item) {
  if (!item?.catalogItem) return "";
  return weeklyPageNumberLabel(item.catalogItem, item.taskNumber);
}

function renderPrintOverviewSection(rows) {
  return `
    <section class="print-section">
      <h2>Übersicht pro Tier</h2>
      <table class="planner-table">
        <thead>
          <tr><th>Tier</th><th>Deutsch letzter Stand</th><th>Mathe letzter Stand</th><th>letzte Aktivität</th><th>offener Status</th><th>Hinweis</th></tr>
        </thead>
        <tbody>
          ${rows.map((row) => `
            <tr>
              <td class="print-animal">${teacherAnimalLabel(row.animal)}</td>
              <td>${escapeHtml(row.deutsch)}</td>
              <td>${escapeHtml(row.mathe)}</td>
              <td>${escapeHtml(row.latestActivity)}</td>
              <td>${printStatusPill(row.status)}</td>
              <td>${printHintPill(row.hint)}</td>
            </tr>
          `).join("") || `<tr><td colspan="6">Noch keine Tiere vorhanden.</td></tr>`}
        </tbody>
      </table>
    </section>
  `;
}

function renderPrintProgressTable(rows) {
  const visibleRows = rows.filter((row) => row.entryCount || row.openEntry || row.hints.some((hint) => hint !== "kein Eintrag"));
  if (!visibleRows.length) return printEmpty("Für diese Woche gibt es noch keine Fortschrittseinträge.");
  return `
    <table class="planner-table progress-print-table">
      <thead>
        <tr>
          <th>Tier</th><th>Fach</th><th>Material</th><th>erste Seite</th><th>aktuelle Seite</th><th>Fortschritt</th>
          <th>Gruppenschnitt</th><th>Abstand zur Gruppe</th><th>letzte Aktivität</th><th>Hinweis</th>
        </tr>
      </thead>
      <tbody>
        ${visibleRows.map((row) => `
          <tr>
            <td class="print-animal">${teacherAnimalLabel(row.animal)}</td>
            <td><span class="subject-chip ${row.fach === "Deutsch" ? "deutsch" : "mathe"}">${escapeHtml(row.fach)}</span></td>
            <td>${escapeHtml(row.material)}</td>
            <td>${row.firstEntry ? escapeHtml(entryWorkLabel(row.firstEntry)) : "–"}</td>
            <td>${row.lastEntry ? escapeHtml(entryWorkLabel(row.lastEntry)) : "–"}</td>
            <td>${row.entryCount > 1 ? `+${row.progressPages}` : row.entryCount === 1 ? "nur ein Eintrag" : "–"}</td>
            <td>${row.groupAverage == null ? "–" : `S. ${formatDecimal(row.groupAverage)}`}</td>
            <td>${row.groupDistance == null ? "–" : signedNumber(row.groupDistance)}</td>
            <td>${row.lastActivity ? relativeActivity(row.lastActivity) : "–"}</td>
            <td>${row.hints.map((hint) => printHintPill(hint)).join(" ")}</td>
          </tr>
        `).join("")}
      </tbody>
    </table>
  `;
}

function renderPrintHelpCards(entries) {
  return `
    <div class="print-card-list">
      ${entries.map((entry) => {
        const isHelp = entry.status === "brauche Hilfe";
        return `
          <article class="help-card ${isHelp ? "help" : "check"}">
            <div>
              <strong>${escapeHtml(entry.tierEmojiSnapshot)} ${escapeHtml(entry.tierNameSnapshot)}</strong>
              <span>${escapeHtml(entry.fach)} · ${escapeHtml(entry.materialName)} · ${escapeHtml(entryWorkLabel(entry))}</span>
            </div>
            <div>${printStatusPill(entry.status)}</div>
            <p>${isHelp ? "Hilfewunsch offen" : "Kontrolle offen"} · ${formatDateTime(entry.datumUhrzeit)}</p>
          </article>
        `;
      }).join("")}
    </div>
  `;
}

function renderPrintEntryTable(entries, headers, showDate) {
  return `
    <table class="planner-table">
      <thead><tr>${headers.map((header) => `<th>${escapeHtml(header)}</th>`).join("")}</tr></thead>
      <tbody>
        ${entries.map((entry) => `
          <tr>
            <td>${showDate ? formatGermanDate(entry.datumUhrzeit) : formatTime(entry.datumUhrzeit)}</td>
            <td class="print-animal">${escapeHtml(entry.tierEmojiSnapshot)} ${escapeHtml(entry.tierNameSnapshot)}</td>
            <td><span class="subject-chip ${entry.fach === "Deutsch" ? "deutsch" : "mathe"}">${escapeHtml(entry.fach)}</span></td>
            <td>${escapeHtml(entry.materialName)}</td>
            <td>${escapeHtml(entryWorkLabel(entry))}</td>
            <td>${printStatusPill(entry.status)}</td>
          </tr>
        `).join("")}
      </tbody>
    </table>
  `;
}

function printHero(title, subtitle) {
  return `
    <header class="print-hero">
      <p>Lernstand-Kompass</p>
      <h1>${escapeHtml(title)}</h1>
      <span>${escapeHtml(subtitle)}</span>
    </header>
  `;
}

function renderPrintKpis(items) {
  return `
    <section class="kpi-grid">
      ${items.map(([label, value, tone]) => `
        <article class="kpi-card ${tone}">
          <span>${escapeHtml(label)}</span>
          <strong>${escapeHtml(value)}</strong>
        </article>
      `).join("")}
    </section>
  `;
}

function printSectionTitle(title) {
  return `<section class="print-section section-heading"><h2>${escapeHtml(title)}</h2></section>`;
}

function printEmpty(text) {
  return `<div class="print-empty">${escapeHtml(text)}</div>`;
}

function printStatusPill(status) {
  const safeStatus = status && status !== "–" ? status : "fertig";
  const className = safeStatus === "brauche Hilfe" ? "help" : safeStatus === "bitte kontrollieren" ? "check" : safeStatus === "offen" ? "stale" : "done";
  return `<span class="print-pill ${className}">${escapeHtml(status || "–")}</span>`;
}

function printHintPill(hint) {
  const className = hint.includes("offen") || hint.includes("Blick") || hint.includes("Unterstützung")
    ? "help"
    : hint.includes("länger")
      ? "stale"
      : hint.includes("voraus") || hint.includes("Zusatz")
        ? "ahead"
        : "done";
  return `<span class="print-pill ${className}">${escapeHtml(hint)}</span>`;
}

function formatDecimal(value) {
  return String(Math.round(value * 10) / 10).replace(".", ",");
}

function formatGermanDate(value) {
  return new Intl.DateTimeFormat("de-DE", { day: "2-digit", month: "2-digit", year: "numeric" }).format(new Date(value));
}

function printViewCss(landscape = false) {
  return `
    :root {
      --aubergine: #452143;
      --cream: #faf7ef;
      --ink: #2e3038;
      --muted: #686e7a;
      --line: #ded8cf;
      --blue-soft: #dff0ff;
      --green-soft: #def6df;
      --orange-soft: #fff0c5;
      --check-soft: #dfefff;
      --red-soft: #ffe4e7;
    }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      font-family: "Grundschrift", "Trebuchet MS", "Segoe UI", Arial, sans-serif;
      color: var(--ink);
      background: #eee9df;
    }
    .print-toolbar {
      position: sticky;
      top: 0;
      z-index: 10;
      display: flex;
      gap: 10px;
      justify-content: center;
      padding: 12px;
      background: rgba(255, 255, 255, 0.96);
      border-bottom: 1px solid #ddd;
    }
    .print-toolbar button {
      border: 0;
      border-radius: 8px;
      padding: 10px 14px;
      color: white;
      background: var(--aubergine);
      font: inherit;
      font-weight: 800;
      cursor: pointer;
    }
    .print-toolbar button + button {
      color: var(--aubergine);
      background: #f2edf4;
    }
    .print-page {
      width: min(100%, 210mm);
      min-height: 297mm;
      margin: 18px auto;
      padding: 12mm;
      background: var(--cream);
      box-shadow: 0 20px 50px rgba(43, 34, 24, 0.18);
    }
    .print-hero {
      margin-bottom: 16px;
      padding: 18px 20px;
      border-radius: 14px;
      color: white;
      background: var(--aubergine);
    }
    .print-hero p {
      margin: 0 0 4px;
      font-size: 0.92rem;
      font-weight: 800;
      letter-spacing: 0.04em;
      text-transform: uppercase;
      opacity: 0.82;
    }
    .print-hero h1 {
      margin: 0;
      font-size: 1.9rem;
      line-height: 1.15;
      letter-spacing: 0;
    }
    .print-hero span {
      display: block;
      margin-top: 8px;
      opacity: 0.9;
      font-weight: 700;
    }
    .kpi-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 10px;
      margin: 0 0 16px;
    }
    .kpi-card {
      min-height: 82px;
      padding: 13px 14px;
      border: 1px solid var(--line);
      border-radius: 12px;
      background: #fffdf8;
      page-break-inside: avoid;
    }
    .kpi-card span {
      display: block;
      color: var(--muted);
      font-weight: 800;
      font-size: 0.92rem;
    }
    .kpi-card strong {
      display: block;
      margin-top: 8px;
      color: var(--aubergine);
      font-size: 1.85rem;
      line-height: 1;
    }
    .kpi-card.deutsch { background: var(--blue-soft); }
    .kpi-card.mathe,
    .kpi-card.neutral { background: #fffdf8; }
    .kpi-card.help { background: var(--orange-soft); }
    .kpi-card.check { background: var(--check-soft); }
    .kpi-card.stale { background: var(--red-soft); }
    .print-section {
      margin-top: 14px;
      page-break-inside: avoid;
    }
    .print-section h2 {
      margin: 0 0 10px;
      color: var(--aubergine);
      font-size: 1.28rem;
      letter-spacing: 0;
      page-break-after: avoid;
    }
    .section-heading {
      padding-top: 10px;
    }
    .planner-table {
      width: 100%;
      border-collapse: separate;
      border-spacing: 0;
      overflow: hidden;
      border: 1px solid var(--line);
      border-radius: 12px;
      background: white;
      font-size: 0.9rem;
    }
    .planner-table th,
    .planner-table td {
      padding: 9px 10px;
      border-bottom: 1px solid #ece5da;
      text-align: left;
      vertical-align: top;
    }
    .planner-table th {
      color: white;
      background: var(--aubergine);
      font-weight: 850;
    }
    .planner-table tbody tr:nth-child(even) td {
      background: #fbf8f1;
    }
    .planner-table tbody tr:last-child td {
      border-bottom: 0;
    }
    .print-animal {
      font-weight: 850;
      white-space: nowrap;
    }
    .subject-chip,
    .print-pill {
      display: inline-flex;
      align-items: center;
      min-height: 24px;
      margin: 1px 2px 1px 0;
      padding: 3px 8px;
      border-radius: 999px;
      font-weight: 850;
      white-space: nowrap;
    }
    .subject-chip.deutsch { background: var(--blue-soft); color: #1e5b91; }
    .subject-chip.mathe { background: var(--green-soft); color: #24763a; }
    .print-pill.done { background: var(--green-soft); color: #24763a; }
    .print-pill.help { background: var(--orange-soft); color: #9b6100; }
    .print-pill.check { background: var(--check-soft); color: #235d9f; }
    .print-pill.stale { background: var(--red-soft); color: #9a3a46; }
    .print-pill.ahead { background: #e9f0ff; color: #4253a4; }
    .print-card-list {
      display: grid;
      gap: 10px;
    }
    .help-card {
      display: grid;
      grid-template-columns: 1fr auto;
      gap: 8px 12px;
      padding: 14px 16px;
      border: 1px solid var(--line);
      border-radius: 14px;
      page-break-inside: avoid;
    }
    .help-card.help { background: var(--orange-soft); }
    .help-card.check { background: var(--check-soft); }
    .help-card strong {
      display: block;
      margin-bottom: 4px;
      font-size: 1.12rem;
    }
    .help-card span,
    .help-card p {
      margin: 0;
      color: var(--muted);
      font-weight: 750;
    }
    .help-card p {
      grid-column: 1 / -1;
    }
    .print-empty {
      padding: 24px;
      border: 1px dashed var(--line);
      border-radius: 14px;
      color: var(--muted);
      background: #fffdf8;
      font-weight: 800;
      text-align: center;
    }
    .progress-print-table {
      font-size: 0.82rem;
    }
    .assessment-print-meta {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 8px;
      padding: 12px;
      border: 1px solid var(--line);
      border-radius: 12px;
      background: #fffdf8;
      font-weight: 750;
    }
    .assessment-print-table,
    .assessment-summary-table {
      font-size: 0.82rem;
    }
    .assessment-summary-table th,
    .assessment-summary-table td {
      padding: 7px 8px;
    }
    .page-break {
      break-before: page;
      page-break-before: always;
      height: 1px;
    }
    .print-page.weekly-print-sheet {
      padding: 7mm;
      background: #fffaf0;
    }
    .weekly-print-page {
      min-height: 265mm;
      display: grid;
      grid-template-rows: auto auto 1fr;
      gap: 7px;
    }
    .weekly-print-hero {
      margin-bottom: 0;
      padding: 11px 14px 12px;
      border: 2px solid #b9ddf4;
      border-radius: 18px;
      background: linear-gradient(135deg, #e9f7ff 0%, #fff8d9 58%, #f0f8e8 100%);
      color: #17324d;
      box-shadow: none;
      text-align: center;
    }
    .weekly-print-hero h1 {
      margin: 0;
      color: #17324d;
      font-size: 1.82rem;
      line-height: 1.02;
    }
    .weekly-print-hero p {
      margin: 4px 0 0;
      color: #17324d;
      font-size: 1rem;
      font-weight: 850;
    }
    .weekly-print-name-field {
      display: grid;
      grid-template-columns: auto 1fr;
      gap: 10px;
      align-items: end;
      padding: 8px 12px;
      border: 1.5px solid #d9e6f0;
      border-radius: 14px;
      background: #ffffff;
      color: #17324d;
      font-size: 1.12rem;
      font-weight: 850;
    }
    .weekly-print-name-field span {
      min-height: 20px;
      border-bottom: 2px solid #9fb6ca;
    }
    .weekly-print-days {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      grid-auto-rows: 1fr;
      gap: 7px;
    }
    .weekly-print-day {
      display: grid;
      gap: 5px;
      padding: 8px;
      border: 1.5px solid #d9e6f0;
      border-radius: 16px;
      background: #ffffff;
      box-sizing: border-box;
      min-width: 0;
      break-inside: avoid;
      page-break-inside: avoid;
    }
    .weekly-print-day:nth-child(5) {
      min-height: 46mm;
    }
    .weekly-print-day h2 {
      display: flex;
      align-items: center;
      justify-content: center;
      margin: 0;
      min-height: 34px;
      padding: 4px 9px;
      border-radius: 999px;
      background: #f1edff;
      color: #452143;
      font-size: 1.32rem;
      line-height: 1.1;
      text-align: center;
    }
    .weekly-print-subject {
      display: grid;
      grid-template-columns: 90px minmax(0, 1fr);
      gap: 8px;
      align-content: center;
      align-items: center;
      padding: 10px 7px 8px;
      border-radius: 12px;
      background: #f7fbff;
    }
    .weekly-print-subject.deutsch {
      background: #fff2f2;
    }
    .weekly-print-subject.mathe {
      background: #eef8ff;
    }
    .weekly-print-subject.extra {
      background: #fff8d9;
    }
    .weekly-print-subject h3 {
      margin: 0;
      color: #17324d;
      font-size: 1.08rem;
      line-height: 1.15;
      align-self: center;
    }
    .weekly-print-subject p {
      margin: 0;
      color: #7b8795;
      font-size: 1.05rem;
      font-weight: 850;
    }
    .weekly-print-free {
      align-self: center;
      padding: 6px 9px;
      border: 1px dashed #d8cfc1;
      border-radius: 10px;
      background: rgba(255, 255, 255, 0.72);
    }
    .weekly-print-task {
      display: grid;
      grid-template-columns: auto auto minmax(0, 1fr);
      gap: 7px;
      align-items: center;
      margin-bottom: 4px;
      min-height: 31px;
      padding: 7px 8px;
      border-radius: 10px;
      background: rgba(255, 255, 255, 0.82);
      line-height: 1.2;
    }
    .weekly-print-task.no-cover {
      grid-template-columns: auto minmax(0, 1fr);
    }
    .weekly-print-task.has-social-form {
      grid-template-columns: auto auto auto minmax(0, 1fr);
    }
    .weekly-print-task.no-cover.has-social-form {
      grid-template-columns: auto auto minmax(0, 1fr);
    }
    .weekly-print-social-form {
      width: 25px;
      height: 25px;
    }
    .weekly-print-cover {
      width: 22px;
      height: 31px;
      object-fit: cover;
      border: 1px solid #ddd6c8;
      border-radius: 4px;
      background: #fff;
    }
    .weekly-print-microphone { object-fit: contain; }
    .weekly-print-task strong,
    .weekly-print-task div span {
      display: block;
    }
    .weekly-print-task strong {
      color: #17324d;
      font-size: 1.16rem;
    }
    .weekly-print-task div span {
      margin-top: 1px;
      color: #5f7186;
      font-size: 0.98rem;
      font-weight: 750;
    }
    .weekly-print-checkbox {
      width: 18px;
      height: 18px;
      border: 2px solid #5a71d6;
      border-radius: 5px;
      background: #eef3ff;
    }
    .weekly-print-done {
      display: inline-flex;
      align-items: center;
      justify-self: center;
      align-self: center;
    }
    .weekly-print-info-lines {
      display: grid;
      gap: 8px;
      padding: 7px 8px 4px;
    }
    .weekly-print-info-lines span {
      min-height: 20px;
      border-bottom: 1.5px dashed #b8c9d8;
    }
    .weekly-print-page.compact .weekly-print-hero {
      margin-bottom: 0;
      padding: 9px 12px;
      border-radius: 16px;
    }
    .weekly-print-page.compact .weekly-print-hero h1 {
      font-size: 1.55rem;
    }
    .weekly-print-page.compact .weekly-print-hero p {
      font-size: 0.86rem;
    }
    .weekly-print-page.compact .weekly-print-days {
      gap: 5px;
    }
    .weekly-print-page.compact .weekly-print-day {
      gap: 4px;
      padding: 6px;
      border-radius: 14px;
    }
    .weekly-print-page.compact .weekly-print-day h2 {
      min-height: 28px;
      padding: 3px 8px;
      font-size: 1.16rem;
    }
    .weekly-print-page.compact .weekly-print-subject {
      grid-template-columns: 76px minmax(0, 1fr);
      gap: 5px;
      align-content: center;
      align-items: center;
      padding: 7px 5px 6px;
      border-radius: 10px;
    }
    .weekly-print-page.compact .weekly-print-subject h3 {
      font-size: 0.9rem;
      line-height: 1.1;
    }
    .weekly-print-page.compact .weekly-print-task {
      grid-template-columns: auto minmax(0, 1fr);
      gap: 5px;
      margin-bottom: 2px;
      min-height: 27px;
      padding: 5px 6px;
      font-size: 0.9rem;
      line-height: 1.14;
    }
    .weekly-print-page.compact .weekly-print-task.has-social-form {
      grid-template-columns: auto auto minmax(0, 1fr);
    }
    .weekly-print-page.compact .weekly-print-social-form {
      width: 21px;
      height: 21px;
    }
    .weekly-print-page.compact .weekly-print-cover {
      display: none;
    }
    .weekly-print-page.compact .weekly-print-checkbox {
      width: 15px;
      height: 15px;
      border-width: 1.5px;
    }
    .weekly-print-page.compact .weekly-print-task strong {
      font-size: 0.96rem;
    }
    .weekly-print-page.compact .weekly-print-task div span {
      display: block;
      font-size: 0.78rem;
      line-height: 1.12;
    }
    .weekly-print-page.compact .weekly-print-note {
      margin-top: 4px;
      font-size: 0.62rem;
    }
    @page {
      size: A4 ${landscape ? "landscape" : "portrait"};
      margin: ${landscape ? "10mm" : "7mm"};
    }
    @media print {
      body {
        background: white;
        -webkit-print-color-adjust: exact;
        print-color-adjust: exact;
      }
      .print-toolbar {
        display: none;
      }
      .print-page {
        width: auto;
        min-height: auto;
        margin: 0;
        padding: 0;
        box-shadow: none;
        background: white;
      }
      .print-hero,
      .kpi-card,
      .help-card,
      .print-empty {
        break-inside: avoid;
        page-break-inside: avoid;
      }
      thead {
        display: table-header-group;
      }
      tr {
        break-inside: avoid;
        page-break-inside: avoid;
      }
    }
  `;
}

function renderQrCards() {
  const animals = animalsForActiveClass().filter((animal) => animal.aktiv);
  return `
    <section class="panel">
      <h2>Tier-QR-Codes</h2>
      <p class="message">Die QR-Codes enthalten keine Vornamen und keine Lernstände. Sie enthalten nur eine anonyme Tier-ID.</p>
      <div class="backup-actions">
        <button class="primary" type="button" onclick="printAllQrCards()">Alle QR-Karten der aktiven Klasse drucken</button>
        <button class="secondary" type="button" onclick="openQrScanner('test')">QR-Reader testen</button>
      </div>
    </section>
    <section class="qr-card-grid">
      ${animals.map((animal) => renderQrCardPreview(animal)).join("") || `<div class="empty">Keine aktiven Tiere vorhanden.</div>`}
    </section>
    <div id="printArea" class="print-area" aria-hidden="true"></div>
  `;
}

function renderQrCardPreview(animal) {
  const payload = qrPayloadForAnimal(animal);
  return `
    <article class="qr-card-preview" data-qr-token="${escapeAttribute(payload)}">
      <div class="qr-animal">
        <span class="qr-animal-emoji">${escapeHtml(animal.tierEmoji)}</span>
        <strong>${escapeHtml(animal.tierName)}</strong>
      </div>
      <div class="qr-code-wrap">${makeQrSvg(payload, { scale: 4 })}</div>
      <p class="qr-token">Tier-ID: ${escapeHtml(animal.id)}</p>
      <p class="qr-small">Lernstand-Kompass</p>
      <div class="qr-actions">
        <button class="primary" type="button" onclick="printSingleQrCard('${animal.id}')">Karte drucken</button>
      </div>
    </article>
  `;
}

async function regenerateQrToken(animalId) {
  if (!confirm("Der alte Tier-Code funktioniert danach nicht mehr. Fortfahren?")) return;
  const animals = state.animals.map((animal) => animal.id === animalId ? { ...animal, qrToken: makeUniqueQrToken(animalId) } : animal);
  await persistAndRender({ ...state, animals });
}

async function setQrScannerEnabled(enabled) {
  await persist({ ...state, qrScannerEnabled: Boolean(enabled) });
}

function printSingleQrCard(animalId) {
  const animal = state.animals.find((item) => item.id === animalId && item.classId === state.activeClassId);
  if (!animal) return;
  printQrCards([animal]);
}

function printAllQrCards() {
  printQrCards(animalsForActiveClass().filter((animal) => animal.aktiv));
}

function printQrCards(animals) {
  const printArea = document.querySelector("#printArea");
  if (!printArea) return;
  printArea.innerHTML = `
    <div class="qr-print-page">
      ${animals.map((animal) => {
        const payload = qrPayloadForAnimal(animal);
        return `
        <article class="qr-print-card">
          <div class="qr-print-emoji">${escapeHtml(animal.tierEmoji)}</div>
          <div class="qr-print-name">${escapeHtml(animal.tierName)}</div>
          <div class="qr-print-code">${makeQrSvg(payload, { scale: 4 })}</div>
          <div class="qr-token">Tier-ID: ${escapeHtml(animal.id)}</div>
          <div class="qr-print-title">Lernstand-Kompass</div>
        </article>
      `;
      }).join("")}
    </div>
  `;
  window.print();
}

function qrPayloadForAnimal(animal) {
  return `animalId=${animal.id}`;
}

function findAnimalForQrValue(value) {
  const raw = String(value || "").trim();
  const candidates = new Set([raw]);
  try {
    const parsed = new URL(raw);
    ["animalId", "tier", "qr"].forEach((key) => {
      const param = parsed.searchParams.get(key);
      if (param) candidates.add(param);
    });
  } catch {
    if (raw.includes("=")) {
      const params = new URLSearchParams(raw);
      ["animalId", "tier", "qr"].forEach((key) => {
        const param = params.get(key);
        if (param) candidates.add(param);
      });
    }
  }
  return state.animals.find((item) => (
    item.aktiv
    && (
      candidates.has(item.id)
      || candidates.has(item.qrToken)
      || candidates.has(slugifyAnimalName(item.tierName))
      || candidates.has(item.tierName)
    )
  )) || null;
}

function slugifyAnimalName(value) {
  return String(value || "")
    .toLowerCase()
    .replaceAll("ä", "ae")
    .replaceAll("ö", "oe")
    .replaceAll("ü", "ue")
    .replaceAll("ß", "ss")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function makeUniqueQrToken(exceptAnimalId = "") {
  const usedTokens = new Set(state.animals.filter((animal) => animal.id !== exceptAnimalId).map((animal) => animal.qrToken).filter(Boolean));
  const token = makeQrToken(usedTokens);
  usedTokens.add(token);
  return token;
}

function renderSecurity() {
  return `
    <section class="panel">
      <h2>PIN & Sicherheit</h2>
      <form class="filters" onsubmit="changePin(event)">
        <label class="field">Aktuelle PIN<input class="text-input" id="currentPin" type="password" autocomplete="current-password"></label>
        <label class="field">Neue PIN<input class="text-input" id="newPin" type="password" autocomplete="new-password"></label>
        <label class="field">Neue PIN wiederholen<input class="text-input" id="newPinRepeat" type="password" autocomplete="new-password"></label>
        <button class="primary" type="submit">PIN ändern</button>
      </form>
      ${securityMessage ? `<p class="message ${securityMessage.includes("wurde") || securityMessage.includes("notiere") ? "success" : "error"}">${escapeHtml(securityMessage)}</p>` : ""}
    </section>
    <section class="panel">
      <h2>Wiederherstellungsschlüssel</h2>
      <p class="privacy-text">Die PIN schützt die ${TEACHER_AREA_NAME} auf diesem Gerät. Es gibt keinen geheimen Universal-PIN. Falls du die PIN vergisst, kannst du sie nur mit dem Wiederherstellungsschlüssel zurücksetzen. Ohne Wiederherstellungsschlüssel bleibt nur das Zurücksetzen der App und anschließend der Import eines Backups.</p>
      <button class="secondary" type="button" onclick="regenerateRecoveryKey()">Neuen Wiederherstellungsschlüssel erzeugen</button>
      ${pendingRecoveryKey ? `
        <div class="recovery-key-panel">
          <p>Bitte notiere den neuen Wiederherstellungsschlüssel. Er wird nicht im Klartext gespeichert.</p>
          <div class="recovery-key-box">${escapeHtml(pendingRecoveryKey)}</div>
          <button class="primary" type="button" onclick="hideRecoveryKey()">Ich habe den Schlüssel notiert</button>
        </div>
      ` : ""}
    </section>
  `;
}

async function changePin(event) {
  event.preventDefault();
  const currentPin = document.querySelector("#currentPin").value.trim();
  const newPin = document.querySelector("#newPin").value.trim();
  const repeat = document.querySelector("#newPinRepeat").value.trim();
  if ((await hashSecret(currentPin, "pin")) !== state.pinHash) {
    securityMessage = "Die aktuelle PIN stimmt nicht.";
    render();
    return;
  }
  if (newPin.length < 4 || newPin !== repeat) {
    securityMessage = "Bitte neue PIN prüfen.";
    render();
    return;
  }
  await persist({ ...state, pinHash: await hashSecret(newPin, "pin") });
  securityMessage = "PIN wurde geändert.";
  render();
}

async function regenerateRecoveryKey() {
  if (!confirm("Der alte Wiederherstellungsschlüssel funktioniert danach nicht mehr. Fortfahren?")) return;
  pendingRecoveryKey = makeRecoveryKey();
  await persist({ ...state, recoveryKeyHash: await hashSecret(pendingRecoveryKey, "recovery") });
  securityMessage = "Bitte notiere den neuen Wiederherstellungsschlüssel.";
  render();
}

function hideRecoveryKey() {
  pendingRecoveryKey = "";
  render();
}

function renderStorageStatus() {
  const latestAssessmentChange = latestAssessmentUpdatedAt();
  return `
    <section class="panel">
      <h2>Speicherstatus</h2>
      <div class="status-grid">
        <div>Einrichtung gefunden</div><strong>${state.setupComplete ? "ja" : "nein"}</strong>
        <div>Speicherart</div><strong>${escapeHtml(storage.getStorageType())}</strong>
        <div>Speicherstatus</div><strong>${hasUnsavedChanges ? "Nicht gespeicherte Änderungen vorhanden" : "Alle Änderungen gespeichert"}</strong>
        <div>Datenversion</div><strong>${escapeHtml(state.dataVersion || "1.0")}</strong>
        <div>aktive Klasse</div><strong>${escapeHtml(activeClass()?.name || "keine")}</strong>
        <div>Anzahl Klassen</div><strong>${state.classes.length}</strong>
        <div>Anzahl Tiere</div><strong>${state.animals.length}</strong>
        <div>Anzahl Tiergruppen</div><strong>${(state.animalGroups || []).length}</strong>
        <div>Tier-Zuordnung mit Vornamen</div><strong>${state.animals.some((animal) => animal.firstName) ? "ja" : "nein"}</strong>
        <div>Vornamen im Lehrkraftbereich sichtbar</div><strong>${state.teacherShowFirstNames ? "ja" : "nein"}</strong>
        <div>Anzahl Materialien</div><strong>${state.materials.length}</strong>
        <div>Anzahl Lernstände</div><strong>${state.entries.length}</strong>
        <div>Anzahl Lernzielkontrollen</div><strong>${(state.assessments || []).length}</strong>
        <div>Anzahl LZK-Aufgaben</div><strong>${(state.assessmentTasks || []).length}</strong>
        <div>Anzahl gespeicherter Testergebnisse</div><strong>${(state.assessmentResults || []).length}</strong>
        <div>Anzahl Trainingsaufgaben</div><strong>${(state.trainingTasks || []).length}</strong>
        <div>Anzahl bearbeiteter Trainingsaufgaben</div><strong>${(state.trainingCompletions || []).filter((item) => item.status === "bearbeitet").length}</strong>
        <div>Anzahl Trainings-Änderungen</div><strong>${(state.trainingHistory || []).length}</strong>
        <div>Anzahl Lehrwerk-Einträge</div><strong>${(state.workbookCatalog || []).length}</strong>
        <div>Anzahl aktiver Arbeitsmaterial-Einstellungen</div><strong>${(state.activeWorkbookMaterials || []).filter((item) => item.active !== false).length}</strong>
        <div>Anzahl Deutsch/Mathe-Zuweisungen</div><strong>${(state.workbookAssignments || []).length}</strong>
        <div>Anzahl Zuweisungs-Status</div><strong>${(state.workbookAssignmentStatuses || []).length}</strong>
        <div>offene Kindmeldungen</div><strong>${(state.childWorkbookReports || []).filter((item) => item.reviewStatus === "wartet").length}</strong>
        <div>Anzahl Wochenpläne</div><strong>${(state.weeklyPlans || []).length}</strong>
        <div>Anzahl Wochenplan-Status</div><strong>${(state.weeklyPlanStatuses || []).length}</strong>
        <div>letzte Änderung Tests & Lernzielkontrollen</div><strong>${latestAssessmentChange ? formatDateTime(latestAssessmentChange) : "noch keine"}</strong>
        <div>assessments vorhanden</div><strong>${(state.assessments || []).length ? "ja" : "nein"}</strong>
        <div>assessmentTasks vorhanden</div><strong>${(state.assessmentTasks || []).length ? "ja" : "nein"}</strong>
        <div>assessmentResults vorhanden</div><strong>${(state.assessmentResults || []).length ? "ja" : "nein"}</strong>
        <div>letzte lokale Speicherung</div><strong>${state.lastSavedAt ? formatDateTime(state.lastSavedAt) : "noch nicht gespeichert"}</strong>
      </div>
      <div class="backup-actions">
        <button class="primary" type="button" onclick="saveCurrentData()">Daten speichern</button>
      </div>
      <p class="privacy-text">Die Daten werden lokal auf diesem iPad/in diesem Browser gespeichert. Beim Klick auf „Daten speichern“ wird keine Datei heruntergeladen. Backups werden nur bewusst im Bereich „Backup / Wiederherstellung“ erstellt.</p>
    </section>
  `;
}

async function exportActiveClassBackup() {
  try {
    const classItem = activeClass();
    const filename = `lernstand-kompass-${safeFilePart(classItem?.name)}-backup-${formatFileDate(new Date())}.json`;
    const content = JSON.stringify(makeActiveClassBackup(state, state.activeClassId), null, 2);
    const result = await writeFileWithPickerOrDownload(filename, "application/json", content);
    if (result.ok) rememberBackupSaved();
    globalMessage = result.via === "cancelled" ? "Speichern abgebrochen. Es wurde keine Datei erstellt."
      : result.via === "download" ? FILE_SAVED_MESSAGE + FILE_DOWNLOADED_HINT : FILE_SAVED_MESSAGE;
  } catch {
    globalMessage = "Die Datei konnte nicht erstellt werden.";
  }
  render();
}

async function exportFullBackup() {
  try {
    const filename = `lernstand-kompass-gesamtbackup-${formatFileDate(new Date())}.json`;
    const content = JSON.stringify(makeFullBackup(state), null, 2);
    const result = await writeFileWithPickerOrDownload(filename, "application/json", content);
    if (result.ok) rememberBackupSaved();
    globalMessage = result.via === "cancelled" ? "Speichern abgebrochen. Es wurde keine Datei erstellt."
      : result.via === "download" ? FILE_SAVED_MESSAGE + FILE_DOWNLOADED_HINT : FILE_SAVED_MESSAGE;
  } catch {
    globalMessage = "Die Datei konnte nicht erstellt werden.";
  }
  render();
}

// iPad: Gesamtbackup über den Teilen-Dialog („In Dateien sichern“), Ordner frei wählbar.
async function exportFullBackupShare() {
  try {
    const filename = `lernstand-kompass-gesamtbackup-${formatFileDate(new Date())}.json`;
    const result = await shareFileToFiles(filename, "application/json", JSON.stringify(makeFullBackup(state), null, 2));
    if (result.ok) rememberBackupSaved();
    globalMessage = result.ok ? "Backup wurde weitergegeben. Wähle „In Dateien sichern“, um den Ordner selbst zu bestimmen."
      : "Teilen abgebrochen. Es wurde keine Datei erstellt.";
  } catch {
    globalMessage = "Die Datei konnte nicht erstellt werden.";
  }
  render();
}

function renderLastBackupStatus() {
  const iso = lastBackupSavedAt();
  const ts = iso ? new Date(iso).getTime() : NaN;
  if (!Number.isFinite(ts)) {
    return `<p class="message warning">Auf diesem Gerät wurde noch keine Sicherungsdatei gespeichert. Die Daten liegen nur im Browser.</p>`;
  }
  const days = Math.floor((Date.now() - ts) / 86400000);
  const when = days <= 0 ? "heute" : days === 1 ? "gestern" : `vor ${days} Tagen`;
  const cls = days > 14 ? "warning" : "success";
  return `<p class="message ${cls}">Letzte Sicherungsdatei: ${escapeHtml(formatDateTime(iso))} (${when}).${days > 14 ? " Bitte eine neue Sicherung erstellen." : ""}</p>`;
}

async function saveCurrentData() {
  await persist(state);
  globalMessage = "Daten wurden gespeichert.";
  render();
}

async function exportActiveClassCsv() {
  try {
    const classItem = activeClass();
    const filename = `lernstand-kompass-${safeFilePart(classItem?.name)}-export-${formatFileDate(new Date())}.csv`;
    globalMessage = await saveFileWithPickerOrDownload(filename, "text/csv", makeCsvForClass(state, state.activeClassId));
  } catch {
    globalMessage = "Die Datei konnte nicht erstellt werden.";
  }
  render();
}

async function exportBeautifulExcel(mode, includeFirstNames = false) {
  try {
    const report = buildBeautifulExcelReport(mode, includeFirstNames);
    await exportBeautifulWorkbook(report);
    globalMessage = includeFirstNames ? "Interne Excel-Datei mit Vornamen wurde erstellt." : "Schöne Excel-Datei wurde erstellt.";
  } catch (error) {
    console.error(error);
    globalMessage = "Die schöne Excel-Datei konnte nicht erstellt werden. Du kannst stattdessen eine einfache CSV-Datei exportieren.";
  }
  render();
}

function buildBeautifulExcelReport(mode, includeFirstNames = false) {
  const now = new Date();
  const active = activeClass();
  const allClassIds = state.classes.map((item) => item.id);
  const classIds = mode === "active" ? [state.activeClassId] : allClassIds;
  const baseEntries = state.entries.filter((entry) => classIds.includes(entry.classId));
  const todayKey = now.toDateString();
  const entries = baseEntries.filter((entry) => {
    if (mode === "today") return new Date(entry.datumUhrzeit).toDateString() === todayKey;
    if (mode === "help") return !entry.erledigt && (entry.status === "brauche Hilfe" || entry.status === "bitte kontrollieren");
    return true;
  });
  const scopeLabel = mode === "active"
    ? active?.name || "aktive Klasse"
    : mode === "today"
      ? "Tagesliste"
      : mode === "help"
        ? "Hilfe & Kontrolle"
        : "Alle Klassen";
  const internalPart = includeFirstNames ? "-intern" : "";
  const filename = mode === "active"
    ? `lernstand-kompass${internalPart}-${safeFilePart(active?.name)}-${formatFileDate(now)}.xlsx`
    : mode === "today"
      ? `lernstand-kompass${internalPart}-heute-${formatFileDate(now)}.xlsx`
      : mode === "help"
        ? `lernstand-kompass${internalPart}-hilfe-kontrolle-${formatFileDate(now)}.xlsx`
        : `lernstand-kompass${internalPart}-alle-klassen-${formatFileDate(now)}.xlsx`;
  const animals = state.animals
    .filter((animal) => classIds.includes(animal.classId) && animal.aktiv)
    .map((animal) => ({ ...animal, exportLabel: exportAnimalLabel(animal, includeFirstNames) }));
  const materials = state.materials.filter((material) => classIds.includes(material.classId));
  const reportEntries = decorateEntries(entries, includeFirstNames).sort(sortNewest);
  const overviewRows = buildBeautifulOverviewRows(animals, baseEntries);
  const progressRows = buildBeautifulProgressRows(classIds, mode === "today" ? entries : baseEntries)
    .map((row) => ({ ...row, animal: { ...row.animal, exportLabel: exportAnimalLabel(row.animal, includeFirstNames) } }));
  const todayEntries = decorateEntries(baseEntries.filter((entry) => new Date(entry.datumUhrzeit).toDateString() === todayKey), includeFirstNames).sort(sortNewest);
  const helpEntries = decorateEntries(baseEntries.filter((entry) => !entry.erledigt && (entry.status === "brauche Hilfe" || entry.status === "bitte kontrollieren")), includeFirstNames).sort(sortNewest);
  const trailEntries = decorateEntries(entries, includeFirstNames).sort(sortEntriesByClassAnimalDate);
  const allEntries = reportEntries;
  const printRows = buildPrintRows(animals, baseEntries);
  const assessments = (state.assessments || []).filter((item) => classIds.includes(item.classId));
  const assessmentIds = new Set(assessments.map((item) => item.id));
  const assessmentTasks = (state.assessmentTasks || []).filter((item) => classIds.includes(item.classId) && assessmentIds.has(item.assessmentId));
  const assessmentResults = (state.assessmentResults || [])
    .filter((item) => classIds.includes(item.classId) && assessmentIds.has(item.assessmentId))
    .map((result) => ({ ...result, tierLabel: exportAnimalLabel(state.animals.find((animal) => animal.id === result.animalId) || result, includeFirstNames) }));
  const trainingRows = classIds.flatMap((classId) => buildTrainingRowsForClass(classId))
    .filter((row) => row.status === "bearbeitet")
    .map((row) => ({ ...row, tierLabel: exportAnimalLabel(row, includeFirstNames) }))
    .sort((a, b) => new Date(b.completedAt || 0) - new Date(a.completedAt || 0));
  return {
    filename,
    scopeLabel,
    generatedAt: now.toISOString(),
    mode,
    entries: reportEntries,
    classes: state.classes.filter((item) => classIds.includes(item.id)),
    animals,
    materials,
    overviewRows,
    progressRows,
    trailEntries,
    todayEntries,
    helpEntries,
    allEntries,
    printRows,
    assessments,
    assessmentTasks,
    assessmentResults,
    trainingRows,
    includeFirstNames,
    stats: buildDashboardStats({ entries: reportEntries, baseEntries, animals, materials, classIds, now, assessments, assessmentResults, trainingRows })
  };
}

function decorateEntries(entries, includeFirstNames = false) {
  return entries.map((entry) => ({
    ...entry,
    klasseName: getClassNameForEntry(entry),
    tierLabel: exportAnimalLabel(state.animals.find((animal) => animal.id === entry.tierID) || entry, includeFirstNames)
  }));
}

function exportAnimalLabel(animalLike, includeFirstNames = false) {
  const animal = state.animals.find((item) => item.id === animalLike.id || item.id === animalLike.animalId || item.id === animalLike.tierID) || animalLike;
  const base = `${animal.tierEmoji || animal.tierEmojiSnapshot || ""} ${animal.tierName || animal.tierNameSnapshot || ""}`.trim();
  if (includeFirstNames && animal.firstName) return `${base} · ${animal.firstName}`;
  return base;
}

function buildDashboardStats({ entries, baseEntries, animals, materials, classIds, now, assessments = [], assessmentResults = [], trainingRows = [] }) {
  const today = now.toDateString();
  const metricEntries = entries;
  const latest = [...metricEntries].sort(sortNewest)[0] || null;
  const materialCounts = new Map();
  metricEntries.forEach((entry) => materialCounts.set(entry.materialName, (materialCounts.get(entry.materialName) || 0) + 1));
  const mostMaterial = [...materialCounts.entries()].sort((a, b) => b[1] - a[1])[0];
  const latestDeutschPages = latestPagesByAnimalSubject(baseEntries, "Deutsch");
  const latestMathePages = latestPagesByAnimalSubject(baseEntries, "Mathe");
  const progressRows = buildBeautifulProgressRows(classIds, baseEntries);
  return {
    hasEntries: baseEntries.length > 0,
    activeAnimals: animals.length,
    animalsWithEntry: new Set(metricEntries.map((entry) => entry.tierID)).size,
    todayCount: baseEntries.filter((entry) => new Date(entry.datumUhrzeit).toDateString() === today).length,
    openHelp: baseEntries.filter((entry) => !entry.erledigt && entry.status === "brauche Hilfe").length,
    openCheck: baseEntries.filter((entry) => !entry.erledigt && entry.status === "bitte kontrollieren").length,
    staleAnimals: animals.filter((animal) => {
      const latestAnimalEntry = baseEntries.filter((entry) => entry.tierID === animal.id).sort(sortNewest)[0];
      return latestAnimalEntry && daysSince(latestAnimalEntry.datumUhrzeit) >= (state.progressSettings || DEFAULT_PROGRESS_SETTINGS).staleDays;
    }).length,
    latestEntry: latest ? `${formatGermanDate(latest.datumUhrzeit)} ${formatTime(latest.datumUhrzeit)} · ${latest.tierEmojiSnapshot || ""} ${latest.tierNameSnapshot || ""}`.trim() : "–",
    mostMaterial: mostMaterial ? `${mostMaterial[0]} (${mostMaterial[1]})` : "–",
    classCount: classIds.length,
    materialCount: materials.length,
    openTasks: baseEntries.filter((entry) => !entry.erledigt && entry.status !== "fertig").length,
    deutschAverage: formatAverage(latestDeutschPages),
    matheAverage: formatAverage(latestMathePages),
    aheadCount: progressRows.filter((row) => row.hints.some((hint) => hint === "Zusatzangebot möglich" || hint === "weiter voraus") || row.groupLabel === "weiter voraus").length,
    lookCount: progressRows.filter((row) => row.hints.some((hint) => hint === "Unterstützung prüfen" || hint === "braucht Blick") || row.groupLabel === "braucht Blick" || row.groupLabel === "deutlicher Abstand").length,
    exportedEntryCount: entries.length,
    assessmentCount: assessments.length,
    assessmentResultCount: assessmentResults.length,
    trainingCompletedCount: trainingRows.length
  };
}

function latestPagesByAnimalSubject(entries, subject) {
  const pages = new Map();
  entries
    .filter((entry) => entry.fach === subject && Number(entry.seite) > 0)
    .sort(sortNewest)
    .forEach((entry) => {
      if (!pages.has(entry.tierID)) pages.set(entry.tierID, Number(entry.seite));
    });
  return [...pages.values()].filter((page) => Number.isFinite(page));
}

function formatAverage(values) {
  if (!values.length) return "–";
  const average = values.reduce((sum, value) => sum + value, 0) / values.length;
  return `S. ${String(Math.round(average * 10) / 10).replace(".", ",")}`;
}

function buildBeautifulOverviewRows(animals, entries) {
  return animals
    .map((animal) => {
      const animalEntries = entries.filter((entry) => entry.tierID === animal.id).sort(sortNewest);
      const deutsch = animalEntries.find((entry) => entry.fach === "Deutsch");
      const mathe = animalEntries.find((entry) => entry.fach === "Mathe");
      const latest = animalEntries[0] || null;
      const open = animalEntries.find((entry) => !entry.erledigt && entry.status !== "fertig") || null;
      const stale = latest && daysSince(latest.datumUhrzeit) >= (state.progressSettings || DEFAULT_PROGRESS_SETTINGS).staleDays;
      return {
        animal,
        klasse: getClassNameById(animal.classId),
        deutsch: deutsch ? entryStandLabel(deutsch) : "–",
        mathe: mathe ? entryStandLabel(mathe) : "–",
        latestActivity: latest ? relativeActivity(latest.datumUhrzeit) : "–",
        status: open?.status || latest?.status || "–",
        hint: open?.status === "brauche Hilfe"
          ? "Hilfewunsch offen"
          : open?.status === "bitte kontrollieren"
            ? "Kontrolle offen"
            : stale
              ? "länger kein Eintrag"
              : latest
                ? "im Plan"
                : "kein Eintrag"
      };
    })
    .sort((a, b) => a.klasse.localeCompare(b.klasse, "de") || a.animal.tierName.localeCompare(b.animal.tierName, "de"));
}

function buildBeautifulProgressRows(classIds, entries) {
  return classIds.flatMap((classId) => buildProgressRowsForEntries(classId, entries)).sort((a, b) => (
    getClassNameById(a.classId).localeCompare(getClassNameById(b.classId), "de")
    || a.animal.tierName.localeCompare(b.animal.tierName, "de")
    || a.fach.localeCompare(b.fach, "de")
    || a.material.localeCompare(b.material, "de")
  ));
}

function buildProgressRowsForEntries(classId, entries) {
  const animals = state.animals.filter((animal) => animal.classId === classId && animal.aktiv);
  const materials = dedupeMaterials(state.materials.filter((material) => material.classId === classId && material.aktiv));
  const classEntries = entries.filter((entry) => entry.classId === classId);
  const groupAverages = calculateGroupAverages(classEntries);
  return animals.flatMap((animal) => materials.map((material) => {
    const rowEntries = classEntries
      .filter((entry) => entry.tierID === animal.id && entry.fach === material.fach && entry.materialName === material.materialName)
      .sort((a, b) => new Date(a.datumUhrzeit) - new Date(b.datumUhrzeit));
    const pages = rowEntries.map((entry) => Number(entry.seite)).filter((page) => Number.isFinite(page) && page > 0);
    const firstEntry = rowEntries[0] || null;
    const lastEntry = rowEntries[rowEntries.length - 1] || null;
    const minPage = pages.length ? Math.min(...pages) : null;
    const maxPage = pages.length ? Math.max(...pages) : null;
    const openEntry = rowEntries.find((entry) => !entry.erledigt && entry.status !== "fertig") || null;
    const groupAverage = groupAverages.get(progressKey(material.fach, material.materialName)) ?? null;
    const groupDistance = lastEntry && Number(lastEntry.seite) > 0 && groupAverage != null ? Number(lastEntry.seite) - groupAverage : null;
    const goal = currentGoal(classId, material.fach, material.materialName);
    const goalDistance = lastEntry && Number(lastEntry.seite) > 0 && goal ? Number(lastEntry.seite) - Number(goal.sollSeite) : null;
    const row = {
      classId,
      animal,
      fach: material.fach,
      material: material.materialName,
      entries: rowEntries,
      entryCount: rowEntries.length,
      firstEntry,
      lastEntry,
      minPage,
      maxPage,
      progressPages: pages.length > 1 ? maxPage - minPage : 0,
      lastActivity: lastEntry?.datumUhrzeit || null,
      openEntry,
      groupAverage,
      groupDistance,
      groupLabel: groupComparisonLabel(groupDistance),
      goal,
      goalDistance,
      goalDistanceLabel: goalComparisonLabel(goal, goalDistance)
    };
    row.hints = progressHints(row);
    return row;
  }));
}

function buildPrintRows(animals, entries) {
  return animals
    .map((animal) => {
      const animalEntries = entries.filter((entry) => entry.tierID === animal.id).sort(sortNewest);
      const deutsch = animalEntries.find((entry) => entry.fach === "Deutsch");
      const mathe = animalEntries.find((entry) => entry.fach === "Mathe");
      const latest = animalEntries[0] || null;
      const open = animalEntries.find((entry) => !entry.erledigt && entry.status !== "fertig") || null;
      return {
        tier: animal.exportLabel || `${animal.tierEmoji} ${animal.tierName}`,
        deutsch: deutsch ? entryStandLabel(deutsch) : "–",
        mathe: mathe ? entryStandLabel(mathe) : "–",
        latestActivity: latest ? relativeActivity(latest.datumUhrzeit) : "–",
        open: open ? open.status : "–",
        note: ""
      };
    })
    .sort((a, b) => a.tier.localeCompare(b.tier, "de"));
}

function sortEntriesByClassAnimalDate(a, b) {
  const classCompare = (a.klasseName || getClassNameForEntry(a)).localeCompare(b.klasseName || getClassNameForEntry(b), "de");
  if (classCompare) return classCompare;
  const animalCompare = (a.tierLabel || entryAnimal(a)).localeCompare(b.tierLabel || entryAnimal(b), "de");
  if (animalCompare) return animalCompare;
  return new Date(a.datumUhrzeit) - new Date(b.datumUhrzeit);
}

function exportExcelActiveClass(includeFirstNames = false) {
  const classItem = activeClass();
  const filename = `lernstand-kompass${includeFirstNames ? "-intern" : ""}-${safeFilePart(classItem?.name)}-${formatFileDate(new Date())}.csv`;
  finishExcelExport(entriesForActiveClass(), filename, includeFirstNames);
}

function exportExcelAllClasses(includeFirstNames = false) {
  const filename = `lernstand-kompass${includeFirstNames ? "-intern" : ""}-alle-klassen-${formatFileDate(new Date())}.csv`;
  finishExcelExport(state.entries, filename, includeFirstNames);
}

function exportExcelToday() {
  const today = new Date().toDateString();
  const entries = state.entries.filter((entry) => new Date(entry.datumUhrzeit).toDateString() === today);
  const filename = `lernstand-kompass-heute-${formatFileDate(new Date())}.csv`;
  finishExcelExport(entries, filename);
}

function exportExcelHelpControl() {
  const entries = state.entries.filter((entry) => (
    !entry.erledigt && (entry.status === "brauche Hilfe" || entry.status === "bitte kontrollieren")
  ));
  const filename = `lernstand-kompass-hilfe-kontrolle-${formatFileDate(new Date())}.csv`;
  finishExcelExport(entries, filename);
}

function finishExcelExport(entries, filename, includeFirstNames = false) {
  try {
    const decorated = decorateEntries(entries, includeFirstNames);
    const created = exportToExcelCsv(decorated, filename);
    globalMessage = created ? (includeFirstNames ? "Interne Excel-Liste mit Vornamen wurde erstellt." : "Excel-Liste wurde erstellt.") : "Für diese Auswahl gibt es noch keine Einträge.";
  } catch {
    globalMessage = "Die Excel-Liste konnte nicht erstellt werden.";
  }
  render();
}

async function importBackup(event) {
  event.preventDefault();
  const file = document.querySelector("#backupFile").files[0];
  const mode = document.querySelector("#importMode").value;
  if (!file) return;
  if (!confirm("Dadurch können vorhandene Daten überschrieben oder ergänzt werden. Fortfahren?")) return;

  try {
    const backup = JSON.parse(await file.text());
    const nextState = mode === "restoreAll" ? restoreFullBackup(backup) : importActiveClassAsNew(state, backup);
    await persist(nextState);
    globalMessage = "Backup wurde importiert.";
  } catch (error) {
    globalMessage = error.message || "Backup konnte nicht importiert werden.";
  }
  render();
}

function renderPrivacy() {
  return `
    <section class="panel privacy-panel">
      <h2>Datenschutz & Zweck</h2>
      <p>Diese App dient der datenschutzarmen Dokumentation von Lernständen zur Unterrichtsorganisation. Die Kinder arbeiten mit Tier-Pseudonymen. Optional kann die Lehrkraft im PIN-geschützten Bereich eine lokale Tier-Zuordnung mit Vornamen pflegen; im Kinderbereich, in QR-Codes und in anonymisierten Exporten erscheinen diese Vornamen nicht.</p>
      <h3>Gespeichert werden nur:</h3>
      <ul>
        <li>Klasse/Lerngruppe</li>
        <li>Tier-Pseudonym</li>
        <li>Fach</li>
        <li>Material</li>
        <li>Seite</li>
        <li>Status</li>
        <li>Datum/Uhrzeit</li>
        <li>erledigt-Status</li>
        <li>Tests/Lernzielkontrollen und zugehörige Ergebnisse zu Tier-Pseudonymen</li>
        <li>optional Vornamen in der geschützten Tier-Zuordnung</li>
      </ul>
      <h3>Nicht gespeichert werden:</h3>
      <ul>
        <li>Vornamen im Kinderbereich, in QR-Codes und in anonymisierten Exporten</li>
        <li>Fotos</li>
        <li>Handschrift</li>
        <li>freie Leistungs- oder Verhaltenskommentare</li>
        <li>KI-Auswertungen</li>
      </ul>
      <p>Die Daten werden grundsätzlich lokal auf diesem iPad/in diesem Browser gespeichert. Wenn die Lehrkraft die OneDrive-Sicherung bewusst aktiviert, kann zusätzlich ein Gesamtbackup im privaten OneDrive-Appordner gespeichert werden. Beim optionalen Klassen-Sync werden Lernspiel-Daten ohne Vornamen vor dem Versand im Browser verschlüsselt.</p>
    </section>
  `;
}

function subjectChipClass(subject) {
  if (subject === "Deutsch") return "deutsch";
  if (subject === "Mathe") return "mathe";
  return "neutral";
}

function assessmentGradingNeedsPoints(gradingType) {
  return String(gradingType || "").includes("Punkte");
}

function assessmentUsesPoints(assessment) {
  return assessmentGradingNeedsPoints(assessment?.bewertungsart);
}

function assessmentUsesNote(assessment) {
  return String(assessment?.bewertungsart || "").includes("Note");
}

function assessmentUsesSymbol(assessment) {
  return String(assessment?.bewertungsart || "").includes("Symbol");
}

function assessmentResultsFor(assessmentId) {
  return (state.assessmentResults || []).filter((item) => item.assessmentId === assessmentId);
}

function assessmentTasksFor(assessmentId) {
  return (state.assessmentTasks || [])
    .filter((item) => item.assessmentId === assessmentId)
    .sort((a, b) => String(a.number).localeCompare(String(b.number), "de", { numeric: true }));
}

function assessmentResultFor(assessmentId, animalId) {
  return (state.assessmentResults || []).find((item) => item.assessmentId === assessmentId && item.animalId === animalId) || null;
}

function assessmentAnimalLabel(result) {
  const animal = state.animals.find((item) => item.id === result?.animalId);
  const base = `${result?.tierEmojiSnapshot || animal?.tierEmoji || ""} ${result?.tierNameSnapshot || animal?.tierName || ""}`.trim() || "Tier";
  if (state.teacherShowFirstNames && animal?.firstName) return `${base} · ${animal.firstName}`;
  return base;
}

function formatAssessmentPoints(result) {
  if (!result) return "–";
  const points = result.totalPoints ?? result.punkte;
  if (points === "" || points == null) return "–";
  const max = result.maxPunkteSnapshot ? `/${result.maxPunkteSnapshot}` : "";
  return `${points}${max}`;
}

function formatAssessmentPercent(result) {
  const points = Number(result?.totalPoints ?? result?.punkte);
  const maxPoints = Number(result?.maxPunkteSnapshot);
  if (!Number.isFinite(points) || !Number.isFinite(maxPoints) || maxPoints <= 0) return "–";
  return `${Math.round((points / maxPoints) * 100)} %`;
}

function formatAssessmentMatrixValue(assessment, result) {
  if (!result) return "–";
  if (result.status && result.status !== "eingetragen") return result.status;
  const parts = [];
  if (assessmentUsesPoints(assessment)) parts.push(formatAssessmentPoints(result));
  if (result.percentage !== "" && result.percentage != null) parts.push(`${result.percentage} %`);
  if (result.finalRating || result.suggestedRating) parts.push(result.finalRating || result.suggestedRating);
  if (assessmentUsesNote(assessment) && result.note) parts.push(result.note);
  if (result.finalNote && !parts.includes(result.finalNote)) parts.push(result.finalNote);
  if (assessmentUsesSymbol(assessment) && result.symbol) parts.push(result.symbol);
  return parts.filter((part) => part && part !== "–").join(" | ") || "–";
}

function assessmentMatrixHeader(assessment) {
  const date = assessment.datum ? formatGermanDate(assessment.datum) : "";
  return `${assessment.titel}${date ? `\n${date}` : ""}`;
}

function assessmentResultCounts(results) {
  return ASSESSMENT_RESULT_STATUSES.reduce((counts, status) => {
    counts[status] = results.filter((result) => result.status === status).length;
    return counts;
  }, {});
}

function parseAssessmentTasksInput(text) {
  return String(text || "")
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line, index) => {
      const parts = line.split(";").map((part) => part.trim());
      const maxPoints = Number((parts[2] || parts[1] || "").replace(",", "."));
      return {
        number: parts[0] || String(index + 1),
        title: parts[1] || parts[0] || `Aufgabe ${index + 1}`,
        maxPoints: Number.isFinite(maxPoints) && maxPoints > 0 ? maxPoints : 0,
        competency: parts[3] || ""
      };
    })
    .filter((task) => task.maxPoints > 0);
}

function assessmentMaxPoints(assessment) {
  const taskSum = assessmentTasksFor(assessment.id).reduce((sum, task) => sum + Number(task.maxPoints || 0), 0);
  return taskSum || Number(assessment.maxPunkte || 0) || "";
}

function calculateAssessmentResultSummary(assessment, result) {
  const tasks = assessmentTasksFor(assessment.id);
  const maxPoints = Number(assessmentMaxPoints(assessment));
  if (!result) {
    return { totalPoints: "", maxPoints: maxPoints || "", percentage: "", rating: "", note: "", pointsLabel: "–", percentLabel: "–" };
  }
  if (tasks.length && !Object.keys(result.taskPoints || {}).length) {
    return { totalPoints: "", maxPoints: maxPoints || "", percentage: "", rating: "", note: "", pointsLabel: "–", percentLabel: "–" };
  }
  const points = tasks.length
    ? tasks.reduce((sum, task) => sum + (Number(result?.taskPoints?.[task.id]) || 0), 0)
    : Number(result?.punkte ?? result?.totalPoints);
  if (!Number.isFinite(points) || !Number.isFinite(maxPoints) || maxPoints <= 0) {
    return { totalPoints: "", maxPoints: maxPoints || "", percentage: "", rating: "", note: "", pointsLabel: "–", percentLabel: "–" };
  }
  const percentage = Math.round((points / maxPoints) * 100);
  const rating = ratingForPercentage(percentage);
  const note = noteForRating(rating);
  return {
    totalPoints: points,
    maxPoints,
    percentage,
    rating,
    note,
    pointsLabel: `${points}/${maxPoints}`,
    percentLabel: `${percentage} %`
  };
}

function enrichAssessmentResult(assessment, result) {
  const summary = calculateAssessmentResultSummary(assessment, result);
  // Eine Bewertung/Note, die noch dem alten Vorschlag entspricht, gilt als automatisch und wird mitgeführt.
  const ratingIsAuto = !result.finalRating || result.finalRating === (result.suggestedRating || "");
  const noteIsAuto = !result.finalNote || result.finalNote === (result.suggestedNote || "");
  return {
    ...result,
    punkte: summary.totalPoints !== "" ? summary.totalPoints : result.punkte ?? "",
    totalPoints: summary.totalPoints,
    maxPunkteSnapshot: summary.maxPoints || result.maxPunkteSnapshot || assessment.maxPunkte || "",
    percentage: summary.percentage,
    suggestedRating: summary.rating,
    suggestedNote: summary.note,
    finalRating: ratingIsAuto ? (summary.rating || "") : result.finalRating,
    finalNote: noteIsAuto ? (summary.note || result.note || "") : result.finalNote
  };
}

function withAssessmentPercentiles(assessmentId, results) {
  const relevant = results
    .filter((item) => item.assessmentId === assessmentId && Number.isFinite(Number(item.percentage)))
    .sort((a, b) => Number(a.percentage) - Number(b.percentage));
  if (relevant.length < 2) return results.map((item) => item.assessmentId === assessmentId ? { ...item, percentileRank: "" } : item);
  return results.map((item) => {
    if (item.assessmentId !== assessmentId || !Number.isFinite(Number(item.percentage))) return item;
    const belowOrEqual = relevant.filter((other) => Number(other.percentage) <= Number(item.percentage)).length;
    return { ...item, percentileRank: Math.round((belowOrEqual / relevant.length) * 100) };
  });
}

function ratingForPercentage(percentage) {
  const value = Number(percentage);
  if (!Number.isFinite(value)) return "";
  // Notenschlüssel der Lehrkraft (07.12.2026). Grundlage ist der angezeigte, auf ganze Prozent gerundete Wert.
  if (value >= 91) return "sehr gut";
  if (value >= 80) return "gut";
  if (value >= 65) return "befriedigend";
  if (value >= 50) return "ausreichend";
  if (value >= 11) return "mangelhaft";
  return "ungenügend";
}

function noteForRating(rating) {
  return {
    "sehr gut": "1",
    gut: "2",
    befriedigend: "3",
    ausreichend: "4",
    mangelhaft: "5",
    ungenügend: "6"
  }[rating] || "";
}

function latestAssessmentUpdatedAt() {
  const dates = [
    ...(state.assessments || []).map((item) => item.updatedAt || item.createdAt),
    ...(state.assessmentTasks || []).map((item) => item.updatedAt || item.createdAt),
    ...(state.assessmentResults || []).map((item) => item.updatedAt || item.createdAt)
  ].filter(Boolean).sort((a, b) => new Date(b) - new Date(a));
  return dates[0] || "";
}

function trainingTasksForArea(area) {
  return (state.trainingTasks || [])
    .filter((task) => task.area === area && task.active !== false)
    .sort((a, b) => String(a.subcategory || "").localeCompare(String(b.subcategory || ""), "de") || a.subject.localeCompare(b.subject, "de") || a.code.localeCompare(b.code, "de", { numeric: true }));
}

function latestTrainingCompletion(animalId, taskCode) {
  return (state.trainingCompletions || [])
    .filter((item) => item.classId === state.activeClassId && item.animalId === animalId && item.taskCode === taskCode)
    .sort((a, b) => new Date(b.updatedAt || b.completedAt || 0) - new Date(a.updatedAt || a.completedAt || 0))[0] || null;
}

function isAntonAppTask(task) {
  return task?.code === "TS-03" || /antonapp/i.test(`${task?.title || ""} ${task?.text || ""}`);
}

function addDays(date, days) {
  const next = new Date(date);
  next.setDate(next.getDate() + days);
  return next;
}

function trainingTaskAvailability(animalId, task) {
  const latest = latestTrainingCompletion(animalId, task.code);
  const completed = latest?.status === "bearbeitet";
  const defaultStatus = [task.code, task.subject].filter(Boolean).join(" · ");
  if (task.area === "Schule") {
    if (isAntonAppTask(task) && completed && latest.completedAt) {
      const availableAt = addDays(new Date(latest.completedAt), 28);
      if (availableAt > new Date()) {
        return {
          locked: true,
          completed: true,
          actionLabel: `wieder ab ${formatGermanDate(availableAt)}`,
          statusLabel: "1x in 4 Wochen"
        };
      }
    }
    return {
      locked: false,
      completed,
      actionLabel: completed ? "erneut üben" : "Aufgabe ansehen",
      statusLabel: isAntonAppTask(task) ? "1x in 4 Wochen" : defaultStatus
    };
  }
  return {
    locked: completed,
    completed,
    actionLabel: completed ? "bearbeitet" : "Aufgabe ansehen",
    statusLabel: defaultStatus
  };
}

function isTrainingTaskCompleted(animalId, taskCode) {
  const latest = latestTrainingCompletion(animalId, taskCode);
  return latest?.status === "bearbeitet";
}

function buildTrainingRowsForClass(classId) {
  const animals = state.animals.filter((animal) => animal.classId === classId && animal.aktiv);
  const tasks = (state.trainingTasks || []).filter((task) => task.active !== false);
  const completions = state.trainingCompletions || [];
  return animals.flatMap((animal) => tasks.map((task) => {
    const completion = completions
      .filter((item) => item.classId === classId && item.animalId === animal.id && item.taskCode === task.code)
      .sort((a, b) => new Date(b.updatedAt || b.completedAt || 0) - new Date(a.updatedAt || a.completedAt || 0))[0];
    return {
      classId,
      animalId: animal.id,
      tierName: animal.tierName,
      tierEmoji: animal.tierEmoji,
      trainingArea: task.area,
      subcategory: task.subcategory || completion?.subcategory || defaultTrainingSubcategory(task.code),
      taskCode: task.code,
      subject: task.subject,
      taskTitle: task.title || completion?.taskTitle || task.code,
      taskText: task.text || completion?.taskText || "",
      completedAt: completion?.completedAt || "",
      status: completion?.status || "offen"
    };
  }));
}

function workbookCatalogForActiveClass() {
  return workbookCatalogForClass(state.activeClassId);
}

function workbookCatalogForClass(classId) {
  return (state.workbookCatalog || []).filter((item) => item.classId === classId);
}

function workbookCatalogForPickerClass(classId, mode = "") {
  return mode === "weekly" ? expandedWorkbookCatalogForClass(classId, false) : workbookCatalogForClass(classId);
}

function workbookCatalogForWeeklyPlanClass(classId) {
  return expandedWorkbookCatalogForClass(classId, true);
}

// Die Seiten-Aufteilung des Katalogs (über 1300 Hefte, tausende Einzelseiten) ist
// teuer und wurde bisher bei jedem Aufruf neu berechnet - in der Klassenübersicht
// tausendfach. Ergebnis wird zwischengespeichert, solange sich das Katalog-Array
// nicht ändert (Änderungen am Katalog erzeugen immer ein neues Array).
function expandedWorkbookCatalogForClass(classId, includeRangeParents = false) {
  return expandedWorkbookCatalogShared(classId, includeRangeParents).slice();
}

function expandedWorkbookCatalogShared(classId, includeRangeParents = false) {
  const source = state && state.workbookCatalog;
  const cache = expandedWorkbookCatalogShared.cache || (expandedWorkbookCatalogShared.cache = { source: null, byKey: new Map(), indexByKey: new Map() });
  if (cache.source !== source) {
    cache.source = source;
    cache.byKey = new Map();
    cache.indexByKey = new Map();
  }
  const key = `${classId}|${includeRangeParents ? 1 : 0}`;
  let result = cache.byKey.get(key);
  if (!result) {
    result = workbookCatalogForClass(classId).flatMap((item) => {
      const pages = workbookCatalogItemPages(item);
      if (pages.length <= 1) return [item];
      const pageItems = pages.map((page) => workbookCatalogPageItem(item, page));
      return includeRangeParents ? [item, ...pageItems] : pageItems;
    });
    cache.byKey.set(key, result);
  }
  return result;
}

// Schneller Einzelzugriff (Katalog-ID -> Heft/Seite) auf dieselbe Zwischenablage.
function weeklyPlanCatalogItemById(classId, id) {
  const rows = expandedWorkbookCatalogShared(classId, true);
  const cache = expandedWorkbookCatalogShared.cache;
  const key = `${classId}|1`;
  let index = cache.indexByKey.get(key);
  if (!index) {
    index = new Map();
    rows.forEach((entry) => {
      const entryId = String(entry.id);
      if (!index.has(entryId)) index.set(entryId, entry);
    });
    cache.indexByKey.set(key, index);
  }
  return index.get(String(id)) || null;
}

function workbookCatalogItemPages(item) {
  const listedPages = pageNumbersFromText(item?.pageLabel || item?.displayPages || "");
  if (listedPages.length) return [...new Set(listedPages)].sort((a, b) => a - b);
  const start = Number(item?.page || item?.startPage || 0);
  const end = Number(item?.pageEnd || item?.endPage || start || 0);
  if (!start) return [];
  const last = end && end > start ? end : start;
  return Array.from({ length: last - start + 1 }, (_, index) => start + index);
}

function workbookCatalogPageItem(item, page) {
  return {
    ...item,
    id: `${item.id}__page_${page}`,
    sourceCatalogId: item.id,
    page,
    startPage: page,
    pageEnd: "",
    endPage: page,
    pageLabel: String(page),
    displayPages: `S. ${page}`,
    pageRangeMode: "single",
    catalogKey: `${item.catalogKey || item.id}|page:${page}`
  };
}

function weeklyInputPrefix(scope, animalId = "") {
  return scope === "override" && animalId ? `weeklyOverride_${animalId}_` : "weekly";
}

function normalizeIdArray(value) {
  if (Array.isArray(value)) return value.filter(Boolean);
  if (typeof value === "string") return value.split(",").map((item) => item.trim()).filter(Boolean);
  return value ? [String(value)] : [];
}

function pageRangeLabel(item) {
  if (!item || !Number(item.page)) return "";
  if (item.displayPages) return String(item.displayPages).startsWith("S.") ? item.displayPages : `S. ${item.displayPages}`;
  if (item.pageLabel) return formatCatalogDisplayPages(item.pageLabel);
  const start = Number(item.page);
  const end = Number(item.pageEnd);
  return end && end > start ? `S. ${start}–${end}` : `S. ${start}`;
}

function abc1CatalogBookType(item) {
  if (!item || item.workbook !== "ABC der Tiere 1") return "";
  return item.bookType
    || (String(item.part || "").includes("Schreiblehrgang") || String(item.area || "").includes("Schreiblehrgang") ? "Schreiblehrgang" : "")
    || (String(item.part || "").includes("Arbeitsheft") || String(item.area || "").includes("Arbeitsheft") ? "Arbeitsheft" : "")
    || item.area
    || item.category
    || "";
}

function abc1CatalogPartLabel(item) {
  if (!item) return "";
  const part = String(item.part || "").trim();
  const bookType = abc1CatalogBookType(item);
  if (!part) return bookType;
  if (bookType && part.startsWith(bookType)) return part;
  return [bookType, part].filter(Boolean).join(" ");
}

function abc1CatalogFocus(item) {
  if (!item || item.workbook !== "ABC der Tiere 1") return "";
  if (item.focus) return item.focus;
  if (abc1CatalogBookType(item) === "Schreiblehrgang") return item.title || item.topicTitle || "";
  return "";
}

function abc1CatalogAnchorImage(item) {
  if (!item || item.workbook !== "ABC der Tiere 1") return "";
  if (item.anchorImage) return item.anchorImage;
  return extractLabeledText(item.competence, "Ankerbild");
}

function abc1CatalogFibelPages(item) {
  if (!item || item.workbook !== "ABC der Tiere 1") return "";
  if (item.fibelPages) return item.fibelPages;
  return extractLabeledText(item.competence, "zu Fibelseite");
}

function abc1CatalogFibelLabel(item) {
  const pages = abc1CatalogFibelPages(item);
  return pages ? `zu Fibelseite: ${pages}` : "";
}

function abc1CatalogDisplayTitle(item) {
  if (!item || item.workbook !== "ABC der Tiere 1") return "";
  if (item.displayTitle) return item.displayTitle;
  const bookType = abc1CatalogBookType(item);
  const topicTitle = item.topicTitle || item.title || "";
  const focus = abc1CatalogFocus(item);
  const anchorImage = abc1CatalogAnchorImage(item);
  if (bookType === "Schreiblehrgang") return [focus || topicTitle, anchorImage].filter(Boolean).join(" – ");
  return focus && focus !== topicTitle ? `${topicTitle} – ${focus}` : topicTitle;
}

function abc1CatalogBookLine(item) {
  return abc1CatalogPartLabel(item);
}

function extractLabeledText(text, label) {
  const source = String(text || "");
  if (!source || !label) return "";
  const escaped = label.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const match = source.match(new RegExp(`${escaped}:\\s*([^·]+)`, "i"));
  return match ? match[1].trim() : "";
}

function workbookCatalogShortLabel(item) {
  if (!item) return "";
  const pageLabel = pageRangeLabel(item);
  if (item.workbook === "ABC der Tiere 1") {
    return [
      item.workbook,
      abc1CatalogBookLine(item),
      abc1CatalogDisplayTitle(item),
      pageLabel
    ].filter(Boolean).join(" · ");
  }
  if (item.subject === "Mathe") {
    return [item.workbook, item.part, pageLabel].filter(Boolean).join(" · ");
  }
  return [item.workbook, item.part, pageLabel].filter(Boolean).join(" · ");
}

function workbookCatalogFullLabel(item) {
  if (!item) return "";
  const pageLabel = pageRangeLabel(item);
  if (item.workbook === "ABC der Tiere 1") {
    const bookType = abc1CatalogBookType(item);
    const isWorkbook = bookType === "Arbeitsheft";
    return [
      [item.workbook, abc1CatalogBookLine(item)].filter(Boolean).join(" · "),
      isWorkbook ? item.topicTitle || item.title : abc1CatalogDisplayTitle(item),
      isWorkbook && abc1CatalogFocus(item) ? `Einführung: ${abc1CatalogFocus(item)}` : "",
      pageLabel,
      abc1CatalogFibelLabel(item)
    ].filter(Boolean).join(" – ");
  }
  if (item.subject === "Mathe") {
    return [
      [item.workbook, item.part].filter(Boolean).join(" · "),
      item.area || item.title,
      pageLabel,
      item.competence
    ].filter(Boolean).join(" – ");
  }
  return [
    [item.workbook, item.part].filter(Boolean).join(" · "),
    item.area,
    pageLabel,
    item.title || item.competence
  ].filter(Boolean).join(" – ");
}

function workbookCssClass(workbook) {
  return String(workbook || "")
    .toLowerCase()
    .replace(/ä/g, "ae")
    .replace(/ö/g, "oe")
    .replace(/ü/g, "ue")
    .replace(/ß/g, "ss")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function workbookCatalogLabel(item) {
  return workbookCatalogFullLabel(item);
}

function weeklyPlansForActiveClass() {
  return (state.weeklyPlans || []).filter((plan) => plan.classId === state.activeClassId && plan.active !== false);
}

function weeklyPlansForAnimal(animalId) {
  return weeklyPlansForActiveClass()
    .filter((plan) => weeklyPlanAppliesToAnimal(plan, animalId))
    .sort(sortChildWeeklyPlans);
}

function weeklyPlanDateKey(plan) {
  return String(plan?.validTo || plan?.validFrom || plan?.updatedAt || plan?.createdAt || "");
}

function weeklyPlanAudiencePriority(plan, animalId = "") {
  if (!animalId || !plan) return 0;
  if (plan.assignmentMode === "selected" && Array.isArray(plan.animalIds) && plan.animalIds.includes(animalId)) return 2;
  if (plan.assignmentMode === "all") return 1;
  return 0;
}

function selectRelevantWeeklyPlan(plans = [], today = formatFileDate(new Date()), animalId = "") {
  const candidates = (plans || []).filter((plan) => plan && plan.active !== false);
  if (!candidates.length) return null;

  // Undatierte Entwürfe dürfen einen sauber terminierten Wochenplan weder in der
  // Kinderansicht noch in der Lernübersicht verdrängen.
  const dated = candidates.filter((plan) => plan.validFrom || plan.validTo);
  const current = dated
    .filter((plan) => (!plan.validFrom || today >= plan.validFrom) && (!plan.validTo || today <= plan.validTo))
    .sort((a, b) => {
      const audience = weeklyPlanAudiencePriority(b, animalId) - weeklyPlanAudiencePriority(a, animalId);
      if (audience) return audience;
      const period = weeklyPlanDateKey(b).localeCompare(weeklyPlanDateKey(a));
      if (period) return period;
      return String(b.updatedAt || b.createdAt || "").localeCompare(String(a.updatedAt || a.createdAt || ""));
    });
  if (current.length) return current[0];

  // Am Wochenende bzw. bevor der nächste Plan beginnt, bleibt der zuletzt
  // begonnene datierte Plan maßgeblich. Erst innerhalb desselben relevanten
  // Zeitraums gewinnt ein individueller/Gruppenplan vor dem Klassenplan.
  const past = dated
    .filter((plan) => !plan.validFrom || plan.validFrom <= today)
    .sort((a, b) => {
      const period = weeklyPlanDateKey(b).localeCompare(weeklyPlanDateKey(a));
      if (period) return period;
      const audience = weeklyPlanAudiencePriority(b, animalId) - weeklyPlanAudiencePriority(a, animalId);
      if (audience) return audience;
      return String(b.updatedAt || b.createdAt || "").localeCompare(String(a.updatedAt || a.createdAt || ""));
    });
  if (past.length) return past[0];

  // Nur wenn es noch keinen begonnenen Plan gibt, darf der nächste zukünftige
  // Plan angezeigt werden. Bei gleichem Beginn gilt wieder der spezifischere Plan.
  const future = dated
    .slice()
    .sort((a, b) => {
      const period = weeklyPlanDateKey(a).localeCompare(weeklyPlanDateKey(b));
      if (period) return period;
      const audience = weeklyPlanAudiencePriority(b, animalId) - weeklyPlanAudiencePriority(a, animalId);
      if (audience) return audience;
      return String(b.updatedAt || b.createdAt || "").localeCompare(String(a.updatedAt || a.createdAt || ""));
    });
  if (future.length) return future[0];

  // Undatierte Pläne sind lediglich Fallback, wenn überhaupt kein datierter Plan
  // existiert. Für ein Kind hat dabei ein gezielt zugeordneter Plan Vorrang.
  return candidates
    .slice()
    .sort((a, b) => {
      const audience = weeklyPlanAudiencePriority(b, animalId) - weeklyPlanAudiencePriority(a, animalId);
      if (audience) return audience;
      return String(b.updatedAt || b.createdAt || "").localeCompare(String(a.updatedAt || a.createdAt || ""));
    })[0] || null;
}

function relevantWeeklyPlanForAnimal(animalId) {
  return selectRelevantWeeklyPlan(weeklyPlansForAnimal(animalId), formatFileDate(new Date()), animalId);
}

function sortChildWeeklyPlans(a, b) {
  const currentDiff = Number(weeklyPlanIsCurrent(b)) - Number(weeklyPlanIsCurrent(a));
  if (currentDiff) return currentDiff;
  const datedDiff = Number(Boolean(b.validFrom || b.validTo)) - Number(Boolean(a.validFrom || a.validTo));
  if (datedDiff) return datedDiff;
  return weeklyPlanDateKey(b).localeCompare(weeklyPlanDateKey(a));
}

function weeklyPlanAppliesToAnimal(plan, animalId) {
  if (plan.assignmentMode === "all") return true;
  return Array.isArray(plan.animalIds) && plan.animalIds.includes(animalId);
}

function weeklyPlanIsCurrent(plan) {
  if (!plan || (!plan.validFrom && !plan.validTo)) return false;
  const today = formatFileDate(new Date());
  if (plan.validFrom && today < plan.validFrom) return false;
  if (plan.validTo && today > plan.validTo) return false;
  return true;
}

function weeklyPlanChildVisibility(plan) {
  if (!plan) return { visible: false, label: "Noch nicht gespeichert", detail: "Speichere den Wochenplan, damit er für Kinder erscheinen kann." };
  if (!childViewSettings().showWeek) {
    return { visible: false, label: "Nicht sichtbar", detail: "„Meine Woche“ ist in der Kinderansicht ausgeschaltet." };
  }
  const animals = animalsForClass(plan.classId || state.activeClassId).filter((animal) => animal.aktiv && weeklyPlanAppliesToAnimal(plan, animal.id));
  if (!animals.length) {
    return { visible: false, label: "Nicht sichtbar", detail: "Der Plan ist keinem aktiven Tier zugeordnet." };
  }
  return {
    visible: true,
    label: `${weeklyPlanIsCurrent(plan) ? "Aktuell" : "Veröffentlicht"} · für Kinder sichtbar (${animals.length})`,
    detail: weeklyPlanIsCurrent(plan) ? "" : "Dieser Plan ist nicht der aktuelle Zeitraum, wird Kindern aber weiterhin angezeigt."
  };
}

function weeklyPlanPeriodLabel(plan) {
  const parts = [];
  if (plan.weekLabel) parts.push(plan.weekLabel);
  if (plan.validFrom || plan.validTo) parts.push(`${plan.validFrom ? formatGermanDate(plan.validFrom) : "offen"} bis ${plan.validTo ? formatGermanDate(plan.validTo) : "offen"}`);
  return parts.join(" · ") || "ohne Zeitraum";
}

function effectiveWeeklyDayData(plan, day, animalId = "") {
  const base = plan.days?.[day] || {};
  const animalOverride = animalId ? plan.overrides?.[animalId] || null : null;
  const override = animalOverride?.days?.[day] || {};
  const fullOverride = animalOverride?.fullOverride === true;
  const baseDeutschIds = normalizeIdArray(base.deutschIds || base.deutschId);
  const baseMatheIds = normalizeIdArray(base.matheIds || base.matheId);
  const overrideDeutschIds = normalizeIdArray(override.deutschIds || override.deutschId);
  const overrideMatheIds = normalizeIdArray(override.matheIds || override.matheId);
  return {
    deutschIds: fullOverride ? overrideDeutschIds : (overrideDeutschIds.length ? overrideDeutschIds : baseDeutschIds),
    matheIds: fullOverride ? overrideMatheIds : (overrideMatheIds.length ? overrideMatheIds : baseMatheIds),
    deutschTaskNumber: normalizeTaskNumberText(fullOverride ? (override.deutschTaskNumber || "") : (override.deutschTaskNumber || base.deutschTaskNumber || "")),
    matheTaskNumber: normalizeTaskNumberText(fullOverride ? (override.matheTaskNumber || "") : (override.matheTaskNumber || base.matheTaskNumber || "")),
    freeText: fullOverride ? (override.freeText || "") : (override.freeText || base.freeText || "")
  };
}

function weeklyPlanItemsForDay(plan, day, animalId = "") {
  const dayData = effectiveWeeklyDayData(plan, day, animalId);
  const deutschItems = normalizeIdArray(dayData.deutschIds).map((id) => weeklyPlanCatalogItemById(plan.classId, id)).filter(Boolean);
  const matheItems = normalizeIdArray(dayData.matheIds).map((id) => weeklyPlanCatalogItemById(plan.classId, id)).filter(Boolean);
  return [
    ...deutschItems.map((deutsch) => ({
      field: `Deutsch:${deutsch.id}`,
      label: "Deutsch",
      workbookCatalogId: deutsch.id,
      catalogItem: deutsch,
      taskNumber: dayData.deutschTaskNumber || "",
      text: weeklyWorkbookPlanLabel(deutsch, dayData.deutschTaskNumber),
      detail: workbookCatalogFullLabel(deutsch)
    })),
    ...matheItems.map((mathe) => ({
      field: `Mathe:${mathe.id}`,
      label: "Mathe",
      workbookCatalogId: mathe.id,
      catalogItem: mathe,
      taskNumber: dayData.matheTaskNumber || "",
      text: weeklyWorkbookPlanLabel(mathe, dayData.matheTaskNumber),
      detail: workbookCatalogFullLabel(mathe)
    })),
    dayData.freeText ? {
      field: "Freie Aufgabe",
      label: "Extra",
      freeText: dayData.freeText,
      text: dayData.freeText,
      detail: ""
    } : null
  ].filter(Boolean);
}

function weeklyPlanStatusStableId(planId, animalId, day, field) {
  const raw = [planId || "", animalId || "", day || "", field || ""].join("|");
  let hash = 2166136261;
  for (let i = 0; i < raw.length; i += 1) {
    hash ^= raw.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return `wps-${(hash >>> 0).toString(16).padStart(8, "0")}-${String(planId || "").slice(0, 8)}-${String(animalId || "").slice(0, 8)}`;
}

function weeklyPlanItemStatus(planId, animalId, day, field) {
  return normalizeSimpleWorkStatus(weeklyPlanStatusRecord(planId, animalId, day, field)?.status || "offen");
}

// Index der Status-Einträge (jüngster zuerst), gültig solange sich das Array nicht
// ändert. Änderungen erzeugen immer ein neues Array.
function weeklyPlanStatusRecord(planId, animalId, day, field) {
  const source = state.weeklyPlanStatuses || [];
  const cache = weeklyPlanStatusRecord.cache || (weeklyPlanStatusRecord.cache = { source: null, map: null });
  if (cache.source !== source) {
    const map = new Map();
    const stamp = (item) => new Date(item.updatedAt || item.createdAt || 0).getTime() || 0;
    source.forEach((item) => {
      const key = `${item.planId}\u0001${item.animalId}\u0001${item.day}\u0001${item.field}`;
      const best = map.get(key);
      if (!best || stamp(item) > stamp(best)) map.set(key, item);
    });
    cache.source = source;
    cache.map = map;
  }
  return cache.map.get(`${planId}\u0001${animalId}\u0001${day}\u0001${field}`);
}

function weeklyStatusBadge(status) {
  return simpleWorkStatusBadge(status);
}

function weeklyPlanProgressMode(plan) {
  return plan?.progressMode || (plan?.autoCreateEntries ? "auto" : "confirm");
}

function weeklyCatalogPages(item) {
  const listedPages = pageNumbersFromText(item?.pageLabel || item?.displayPages || "");
  if (listedPages.length) return [...new Set(listedPages)].sort((a, b) => a - b);
  const start = Number(item?.page || 0);
  const end = Number(item?.pageEnd || 0);
  if (!start) return [];
  const last = end && end > start ? end : start;
  return Array.from({ length: last - start + 1 }, (_, index) => start + index);
}

function weeklyItemPageSummary(item) {
  if (!item?.catalogItem) return "–";
  return weeklyPageNumberLabel(item.catalogItem, item.taskNumber);
}

function weeklyWorkbookPlanLabel(catalogItem, taskNumber = "") {
  if (!catalogItem) return "";
  const material = catalogItem.workbook || (catalogItem.subject === "Deutsch" ? "ABC der Tiere" : catalogItem.subject === "Mathe" ? "MiniMax" : "Material");
  const topic = weeklyCatalogTopicLabel(catalogItem);
  const title = [material, topic].filter(Boolean).join(" – ");
  return [title, weeklyPageNumberLabel(catalogItem, taskNumber)].filter(Boolean).join(", ");
}

function weeklyPageNumberLabel(catalogItem, taskNumber = "") {
  const pageLabel = pageRangeLabel(catalogItem);
  const normalizedTaskNumber = normalizeTaskNumberText(taskNumber);
  return [pageLabel, normalizedTaskNumber ? `Nr. ${normalizedTaskNumber}` : ""].filter(Boolean).join(" ");
}

function weeklyCatalogTopicLabel(catalogItem) {
  if (!catalogItem) return "";
  if (catalogItem.workbook === "ABC der Tiere 1") return abc1CatalogDisplayTitle(catalogItem) || catalogItem.title || catalogItem.area || "";
  if (catalogItem.subject === "Deutsch") return catalogItem.title || catalogItem.area || "";
  return catalogItem.area || catalogItem.title || "";
}

function workbookCoverForCatalogItem(catalogItem) {
  const workbook = String(catalogItem?.workbook || "");
  const part = String(catalogItem?.part || "");
  const bookType = String(catalogItem?.bookType || catalogItem?.category || catalogItem?.part || "");

  if (workbook === "ABC der Tiere 1") {
    if (/Arbeitsheft/i.test(bookType)) {
      return { src: "./materials/cover-abc-der-tiere-1-arbeitsheft.png", alt: "ABC der Tiere 1 – Arbeitsheft Druckschrift" };
    }
    const isPartB = /Teil\s*B/i.test(part);
    return { src: isPartB ? "./materials/cover-abc-der-tiere-1-schreiblehrgang-teil-b.png" : "./materials/cover-abc-der-tiere-1-schreiblehrgang-teil-a.png", alt: bookType ? `ABC der Tiere 1 – ${bookType}` : "ABC der Tiere 1" };
  }
  if (workbook === "ABC der Tiere 2") {
    const isPartB = /Teil\s*B/i.test(part);
    return { src: isPartB ? "./materials/cover-abc-der-tiere-2-spracharbeitsheft-teil-b.png" : "./materials/cover-abc-der-tiere-2-spracharbeitsheft-teil-a.png", alt: `ABC der Tiere 2 – Spracharbeitsheft ${isPartB ? "Teil B" : "Teil A"}` };
  }
  if (workbook === "ABC der Tiere 2 - Lernstandsheft" || workbook === "ABC der Tiere 2 - Lesebuch") {
    return { src: "./materials/cover-abc-der-tiere-2.png", alt: workbook === "ABC der Tiere 2 - Lesebuch" ? "ABC der Tiere 2 – Lesebuch" : "ABC der Tiere 2 – Lernstandsheft" };
  }
  if (workbook === "MiniMax 1") return { src: "./materials/cover-minimax-1-neu.png", alt: "MiniMax 1" };
  if (workbook === "MiniMax 2" || workbook === "MiniMax") return { src: "./materials/cover-minimax-2-neu.png", alt: "MiniMax 2" };
  if (workbook === "MiniMax 2 – Größen und Sachrechnen" || workbook === "MiniMax 2 - Größen und Sachrechnen") return { src: "./materials/cover-minimax-2-groessen-sachrechnen.png", alt: "MiniMax 2 – Größen und Sachrechnen" };
  if (workbook === "MiniMax 2 – Geometrie" || workbook === "MiniMax 2 - Geometrie") return { src: "./materials/cover-minimax-2-geometrie.png", alt: "MiniMax 2 – Geometrie" };
  if (workbook === "Rico Schnabel 2 – Rechtschreiben" || workbook === "Rico Schnabel 2 - Rechtschreiben") return { src: "./materials/cover-rico-schnabel-2.png", alt: "Rico Schnabel 2 – Rechtschreiben" };

  if (workbook === "Flex und Flora A") {
    if (/Buchstabenheft 1/i.test(part)) return { src: "./materials/cover-flex-a-bh1.jpg", alt: part };
    if (/Buchstabenheft 2/i.test(part)) return { src: "./materials/cover-flex-a-bh2.jpg", alt: part };
    if (/Buchstabenheft 3/i.test(part)) return { src: "./materials/cover-flex-a-bh3.jpg", alt: part };
    if (/Gut-starten/i.test(part)) return { src: "./materials/cover-flex-a-gut-starten.jpg", alt: part };
  }
  if (workbook === "Flex und Flora B") {
    if (/Buchstabenheft 4/i.test(part)) return { src: "./materials/cover-flex-b-bh4.jpg", alt: part };
    if (/Buchstabenheft 5/i.test(part)) return { src: "./materials/cover-flex-b-bh5.jpg", alt: part };
    if (/Buchstabenheft 6/i.test(part)) return { src: "./materials/cover-flex-b-bh6.jpg", alt: part };
    if (/Buchstabenheft 7/i.test(part)) return { src: "./materials/cover-flex-b-bh7.jpg", alt: part };
  }
  if (workbook === "Flex und Flora C") {
    if (/^Lesen$/i.test(part)) return { src: "./materials/cover-flex-c-lesen.jpg", alt: part };
    if (/Texte schreiben/i.test(part)) return { src: "./materials/cover-flex-c-texte.jpg", alt: part };
    if (/Richtig schreiben/i.test(part)) return { src: "./materials/cover-flex-c-richtig.jpg", alt: part };
    if (/Sprache untersuchen/i.test(part)) return { src: "./materials/cover-flex-c-sprache.jpg", alt: part };
  }

  const wdz = workbook.match(/^Welt der Zahl inklusiv ([ABCDEF])$/i);
  if (wdz) {
    const pack = wdz[1].toLowerCase();
    const match = part.match(/^([ABCD])(\d)\s*[–-]/i) || part.match(/^([ABCD])(\d)\b/i);
    if (match) {
      const unit = match[2];
      return { src: `./materials/cover-wdz-${pack}${unit}.jpg`, alt: `${workbook} ${match[1].toUpperCase()}${unit}` };
    }
  }
  return null;
}

function renderWorkbookCoverImage(catalogItem, className = "") {
  const cover = workbookCoverForCatalogItem(catalogItem);
  if (!cover) return "";
  const classes = ["workbook-cover", className].filter(Boolean).join(" ");
  return `<img class="${escapeAttribute(classes)}" src="${escapeAttribute(cover.src)}" alt="${escapeAttribute(cover.alt)}">`;
}

function weeklyStatusFilterMatches(row, filter) {
  if (!filter || filter === "all") return true;
  if (filter === "linked") return row.statusRecord?.progressLinked === true;
  return normalizeSimpleWorkStatus(row.status) === filter;
}

function weeklyProgressLinkBadge(statusRecord) {
  if (statusRecord?.progressLinked) return `<span class="badge done">übernommen</span>`;
  if (normalizeSimpleWorkStatus(statusRecord?.status) === "fertig") return `<span class="badge help">noch nicht übernommen</span>`;
  if (normalizeSimpleWorkStatus(statusRecord?.status) === "teilweise") return `<span class="badge help">teilweise</span>`;
  return `<span class="badge stale">nicht übernommen</span>`;
}

function weeklyStatusActions(row) {
  const statusId = row.statusRecord?.id || "";
  const canConfirm = row.item.catalogItem && normalizeSimpleWorkStatus(row.status) !== "offen" && !row.statusRecord?.progressLinked;
  const buttons = [];
  if (canConfirm) buttons.push(`<button class="small-button" type="button" onclick="confirmWeeklyPlanProgress('${statusId}')">in Fortschritt übernehmen</button>`);
  if (row.status !== "offen") buttons.push(`<button class="small-button" type="button" onclick="setWeeklyPlanStatusFromTeacher('${escapeAttribute(row.plan.id)}','${escapeAttribute(row.animal.id)}','${escapeAttribute(row.day)}','${escapeAttribute(row.item.field)}','offen')">auf offen setzen</button>`);
  if (row.statusRecord?.progressLinked) buttons.push(`<button class="small-button" type="button" onclick="unlinkWeeklyPlanProgress('${statusId}')">Zuordnung entfernen</button>`);
  return buttons.join(" ") || "–";
}

function setWeeklyStatusFilter(value) {
  weeklyStatusFilter = value || "all";
  render();
}

async function confirmWeeklyPlanProgress(statusId) {
  const nextState = linkWeeklyStatusToProgress(state, statusId, { confirmed: true });
  await persist(nextState);
  render();
}

async function setWeeklyPlanStatusFromTeacher(planId, animalId, day, field, status) {
  if (!WEEKLY_PLAN_STATUSES.includes(status)) return;
  const timestamp = nowIso();
  const existing = weeklyPlanStatusRecord(planId, animalId, day, field);
  const nextStatus = {
    ...(existing || {}),
    id: existing?.id || weeklyPlanStatusStableId(planId, animalId, day, field),
    classId: state.activeClassId,
    planId,
    animalId,
    day,
    field,
    status,
    progressLinked: existing?.progressLinked === true,
    progressEntryId: existing?.progressEntryId || "",
    updatedAt: timestamp,
    createdAt: existing?.createdAt || timestamp
  };
  let nextState = {
    ...state,
    weeklyPlanStatuses: existing
      ? (state.weeklyPlanStatuses || []).map((item) => item.id === existing.id ? nextStatus : item)
      : [...(state.weeklyPlanStatuses || []), nextStatus]
  };
  if (status === "offen" && existing?.progressLinked) {
    nextState = removeWeeklyProgressLink(nextState, existing.id);
  }
  await persist(nextState);
  render();
}

async function unlinkWeeklyPlanProgress(statusId) {
  const nextState = removeWeeklyProgressLink(state, statusId);
  await persist(nextState);
  render();
}

function linkWeeklyStatusToProgress(currentState, statusId, options = {}) {
  const timestamp = nowIso();
  const status = (currentState.weeklyPlanStatuses || []).find((item) => item.id === statusId);
  if (!status) return currentState;
  const plan = (currentState.weeklyPlans || []).find((item) => item.id === status.planId);
  const animal = (currentState.animals || []).find((item) => item.id === status.animalId);
  const item = plan && animal ? weeklyPlanItemsForDay(plan, status.day, animal.id).find((entry) => entry.field === status.field) : null;
  if (!plan || !animal || !item?.catalogItem) return currentState;
  const catalog = item.catalogItem;
  const pages = weeklyCatalogPages(catalog);
  const completedPages = normalizeSimpleWorkStatus(status.status) === "fertig"
    ? pages.map(String)
    : (status.completedPages || []).map(String);
  let nextState = upsertWorkbookProgressEntry(currentState, {
    classId: status.classId,
    animal,
    catalog,
    status: status.status,
    source: "Wochenplan",
    weeklyPlan: plan,
    weeklyStatus: status,
    completedPages
  });
  const progressEntry = findWorkbookProgressDuplicate(nextState.entries || [], status.classId, animal.id, catalog);
  const weeklyPlanStatuses = (nextState.weeklyPlanStatuses || []).map((item) => item.id === status.id ? {
    ...item,
    status: normalizeSimpleWorkStatus(item.status) === "offen" ? "fertig" : normalizeSimpleWorkStatus(item.status),
    progressLinked: true,
    progressEntryId: progressEntry?.id || "",
    reviewStatus: "bestätigt",
    completedPages,
    openPages: normalizeSimpleWorkStatus(item.status) === "teilweise" ? pages.map(String).filter((page) => !(status.completedPages || []).includes(page)) : [],
    confirmedAt: options.confirmed ? timestamp : item.confirmedAt || "",
    updatedAt: timestamp
  } : item);
  return { ...nextState, weeklyPlanStatuses };
}

function removeWeeklyProgressLink(currentState, statusId) {
  const status = (currentState.weeklyPlanStatuses || []).find((item) => item.id === statusId);
  if (!status) return currentState;
  const entries = (currentState.entries || []).flatMap((entry) => {
    if (entry.id !== status.progressEntryId) return [entry];
    const sources = String(entry.source || "").split(/[,+]/).map((item) => item.trim()).filter((item) => item && item !== "Wochenplan");
    // Ein ausschließlich über den Wochenplan erzeugter Fortschritt darf beim
    // Zurücksetzen nicht als erledigte Aufgabe im unteren Bereich stehen bleiben.
    if (!sources.length) return [];
    return [{
      ...entry,
      weeklyPlanId: "",
      weeklyPlanDay: "",
      weeklyPlanField: "",
      weeklyPlanSource: "",
      source: sources.join(" + "),
      updatedAt: nowIso()
    }];
  });
  const weeklyPlanStatuses = (currentState.weeklyPlanStatuses || []).map((item) => item.id === statusId ? {
    ...item,
    status: normalizeSimpleWorkStatus(item.status),
    progressLinked: false,
    progressEntryId: "",
    confirmedAt: "",
    updatedAt: nowIso()
  } : item);
  return { ...currentState, entries, weeklyPlanStatuses };
}

function activeClass() {
  return state.classes.find((item) => item.id === state.activeClassId);
}

function selectedAnimal() {
  return state.animals.find((item) => item.id === childDraft.animalId && item.classId === state.activeClassId);
}

function childViewSettings() {
  return {
    ...DEFAULT_CHILD_VIEW_SETTINGS,
    ...(state.childViewSettings || {}),
    showTraining: false,
    allowedSelfReportMaterials: {
      ...DEFAULT_CHILD_VIEW_SETTINGS.allowedSelfReportMaterials,
      ...((state.childViewSettings || {}).allowedSelfReportMaterials || {})
    }
  };
}

function allowedSelfReportMaterials() {
  const allowed = childViewSettings().allowedSelfReportMaterials;
  return [
    allowed.abc ? { value: "abc", label: "ABC der Tiere", subject: "Deutsch" } : null,
    allowed.minimax ? { value: "minimax", label: "MiniMax", subject: "Mathe" } : null,
    allowed.other ? { value: "other-deutsch", label: "Anderes Deutsch-Material", subject: "Deutsch" } : null,
    allowed.other ? { value: "other-mathe", label: "Anderes Mathe-Material", subject: "Mathe" } : null
  ].filter(Boolean);
}

function childMaterialFamilyAllowed(materialFamily) {
  return allowedSelfReportMaterials().some((item) => item.value === materialFamily);
}

function workbookAssignmentsForChild(animalId, subject) {
  return (state.workbookAssignments || [])
    .filter((assignment) => assignment.classId === state.activeClassId && assignment.subject === subject && assignment.active !== false)
    .filter((assignment) => assignment.assignmentMode === "all" || !assignment.animalIds?.length || assignment.animalIds.includes(animalId))
    .map((assignment) => {
      const catalog = workbookCatalogForActiveClass().find((item) => item.id === assignment.workbookCatalogId);
      const status = (state.workbookAssignmentStatuses || [])
        .filter((item) => item.assignmentId === assignment.id && item.animalId === animalId)
        .sort((a, b) => new Date(b.updatedAt || b.createdAt || 0) - new Date(a.updatedAt || a.createdAt || 0))[0];
      return catalog ? { assignment, catalog, status: normalizeSimpleWorkStatus(status?.status || "offen"), statusRecord: status || null } : null;
    })
    .filter(Boolean)
    .sort((a, b) => a.catalog.workbook.localeCompare(b.catalog.workbook, "de", { numeric: true }) || Number(a.catalog.page) - Number(b.catalog.page));
}

function normalizePageText(value) {
  return String(value || "")
    .trim()
    .replace(/–/g, "-")
    .replace(/\s+/g, "")
    .replace(/[^0-9,\-]/g, "");
}

function pageNumbersFromText(value) {
  const text = normalizePageText(value);
  if (!text) return [];
  return text.split(",").flatMap((part) => {
    const [start, end] = part.split("-").map((item) => Number(item)).filter(Boolean);
    if (!start) return [];
    if (!end || end <= start) return [start];
    return Array.from({ length: end - start + 1 }, (_, index) => start + index);
  });
}

function findWorkbookCatalogMatchForChildReport(subject, materialFamily, pageText, animalId = "") {
  const pages = pageNumbersFromText(pageText);
  if (!pages.length) return null;
  const first = Math.min(...pages);
  const last = Math.max(...pages);
  const familyNeedle = materialFamily === "abc" ? "ABC der Tiere" : materialFamily === "minimax" ? "MiniMax" : "";
  const candidates = workbookCatalogForActiveClass()
    .filter((item) => item.subject === subject && item.active !== false)
    .filter((item) => !familyNeedle || item.workbook.includes(familyNeedle))
    .filter((item) => {
      const itemStart = Number(item.page || 0);
      const itemEnd = Number(item.pageEnd || item.page || 0);
      return itemStart <= first && itemEnd >= last;
    })
    .sort((a, b) => {
      const spanA = Number(a.pageEnd || a.page || 0) - Number(a.page || 0);
      const spanB = Number(b.pageEnd || b.page || 0) - Number(b.page || 0);
      return spanA - spanB || a.workbook.localeCompare(b.workbook, "de", { numeric: true });
    });
  if (!candidates.length) return null;

  const contextIds = workbookCatalogContextIdsForAnimal(animalId, subject);
  const contextualCandidates = candidates.filter((item) => contextIds.has(item.id));
  if (contextualCandidates.length) return contextualCandidates[0];

  const latest = animalId ? latestWorkbookEntry(state.activeClassId, animalId, subject) : null;
  if (latest) {
    const recentCandidates = candidates.filter((item) => (
      item.workbook === latest.materialName
      && (!latest.workbookPart || item.part === latest.workbookPart)
    ));
    if (recentCandidates.length) return recentCandidates[0];
  }

  const locations = new Set(candidates.map((item) => `${item.workbook}|${item.part || ""}`));
  return locations.size === 1 ? candidates[0] : null;
}

function workbookCatalogContextIdsForAnimal(animalId, subject) {
  const ids = new Set();
  if (!animalId) return ids;
  activeWorkbookCatalogIdSet(subject, { animalId, classId: state.activeClassId }).forEach((id) => ids.add(id));
  (state.workbookAssignments || [])
    .filter((assignment) => (
      assignment.classId === state.activeClassId
      && assignment.subject === subject
      && assignment.active !== false
      && (assignment.assignmentMode === "all" || !assignment.animalIds?.length || assignment.animalIds.includes(animalId))
    ))
    .forEach((assignment) => ids.add(assignment.workbookCatalogId));
  weeklyPlansForAnimal(animalId).forEach((plan) => {
    WEEK_DAYS.forEach((day) => {
      weeklyPlanItemsForDay(plan, day, animalId)
        .filter((item) => item.catalogItem?.subject === subject)
        .forEach((item) => ids.add(item.workbookCatalogId));
    });
  });
  return ids;
}

function childReportMaterialLabel(materialFamily) {
  if (materialFamily === "abc") return "ABC der Tiere";
  if (materialFamily === "minimax") return "MiniMax";
  if (materialFamily === "other-deutsch") return "weiteres Deutsch-Material";
  if (materialFamily === "other-mathe") return "weiteres Mathe-Material";
  return materialFamily || "Material";
}

function workbookCatalogOptionsForChildReport(report) {
  const familyNeedle = report.materialFamily === "abc" ? "ABC der Tiere" : report.materialFamily === "minimax" ? "MiniMax" : "";
  const pages = pageNumbersFromText(report.pageText);
  const first = pages.length ? Math.min(...pages) : 0;
  const last = pages.length ? Math.max(...pages) : 0;
  const items = workbookCatalogForClass(report.classId || state.activeClassId)
    .filter((item) => item.active !== false && item.subject === report.subject)
    .filter((item) => !familyNeedle || item.workbook.includes(familyNeedle))
    .sort((a, b) => {
      const aContains = first && Number(a.page || 0) <= first && Number(a.pageEnd || a.page || 0) >= last ? 0 : 1;
      const bContains = first && Number(b.page || 0) <= first && Number(b.pageEnd || b.page || 0) >= last ? 0 : 1;
      return aContains - bContains
        || a.workbook.localeCompare(b.workbook, "de", { numeric: true })
        || Number(a.page || 0) - Number(b.page || 0);
    });
  if ((report.suggestedWorkbookCatalogId || report.selectedWorkbookCatalogId) && !items.some((item) => item.id === (report.selectedWorkbookCatalogId || report.suggestedWorkbookCatalogId))) {
    const suggested = workbookCatalogForClass(report.classId || state.activeClassId).find((item) => item.id === (report.selectedWorkbookCatalogId || report.suggestedWorkbookCatalogId));
    return suggested ? [suggested, ...items] : items;
  }
  return items;
}

function animalsForActiveClass() {
  return state.animals.filter((item) => item.classId === state.activeClassId);
}

function teacherAnimalLabel(animalLike) {
  const animal = state.animals.find((item) => item.id === animalLike.id || item.id === animalLike.animalId || item.id === animalLike.tierID) || animalLike;
  const base = `${escapeHtml(animal.tierEmoji || animal.tierEmojiSnapshot || "")} ${escapeHtml(animal.tierName || animal.tierNameSnapshot || "")}`.trim();
  if (state.teacherShowFirstNames && animal.firstName) {
    return `${base} <span class="private-name">· ${escapeHtml(animal.firstName)}</span>`;
  }
  return base;
}

function materialsForActiveClass() {
  return state.materials.filter((item) => item.classId === state.activeClassId);
}

function entriesForActiveClass() {
  return state.entries.filter((item) => item.classId === state.activeClassId);
}

function assessmentsForActiveClass() {
  return (state.assessments || []).filter((item) => item.classId === state.activeClassId);
}

function goalsForActiveClass() {
  return state.goals.filter((item) => item.classId === state.activeClassId);
}

function animalsForClass(classId) {
  return state.animals.filter((item) => item.classId === classId);
}

function materialsForClass(classId) {
  return state.materials.filter((item) => item.classId === classId);
}

function getClassNameForEntry(entry) {
  return state.classes.find((item) => item.id === entry.classId)?.name || "";
}

function getClassNameById(classId) {
  return state.classes.find((item) => item.id === classId)?.name || "";
}

function getProgressClassId() {
  return progressFilters.classId && state.classes.some((item) => item.id === progressFilters.classId)
    ? progressFilters.classId
    : state.activeClassId;
}

function progressMaterialOptions(classId, subject) {
  return [...new Set(materialsForClass(classId)
    .filter((material) => !subject || material.fach === subject)
    .map((material) => material.materialName))]
    .sort((a, b) => a.localeCompare(b, "de"));
}

function progressPeriodOptions() {
  return [
    ["today", "heute"],
    ["week", "diese Woche"],
    ["last7", "letzte 7 Tage"],
    ["month", "dieser Monat"],
    ["all", "alle"]
  ].map(([value, label]) => `<option value="${value}" ${progressFilters.period === value ? "selected" : ""}>${label}</option>`).join("");
}

function setProgressFilter(field, value) {
  progressFilters = { ...progressFilters, [field]: value };
  if (field === "classId") {
    progressFilters = { ...progressFilters, animalId: "", material: "" };
    progressDetailAnimalId = "";
  }
  if (field === "fach") {
    progressFilters = { ...progressFilters, material: "" };
  }
  render();
}

function setProgressAnimalTab(tab) {
  progressAnimalTab = tab || "overview";
  render();
}

function normalizeSimpleWorkStatus(status) {
  if (status === "bearbeitet" || status === "von Lehrkraft bestätigt") return "fertig";
  if (status === "begonnen") return "teilweise";
  return ["offen", "teilweise", "fertig"].includes(status) ? status : "offen";
}

function simpleWorkStatusLabel(status) {
  return normalizeSimpleWorkStatus(status);
}

function simpleWorkStatusBadge(status) {
  const normalized = normalizeSimpleWorkStatus(status);
  const className = normalized === "fertig" ? "done" : normalized === "teilweise" ? "help" : "stale";
  return `<span class="badge ${className}">${escapeHtml(normalized)}</span>`;
}

function entriesForAnimalProgress(classId, animalId) {
  return (state.entries || [])
    .filter((entry) => entry.classId === classId && entry.tierID === animalId && (entry.fach === "Deutsch" || entry.fach === "Mathe"))
    .sort(sortNewest);
}

function latestWorkbookEntry(classId, animalId, subject) {
  return entriesForAnimalProgress(classId, animalId)
    .filter((entry) => entry.fach === subject)
    .sort(sortNewest)[0] || null;
}

// Hefte, die bei einem Kind eingetragen sind (gruppiert nach Heft und Teil).
// Wurde aus Versehen ein falsches Heft gewählt, kann es hier wieder entfernt werden.
function childWorkbookEntryGroupKey(entry) {
  return encodeURIComponent([entry?.fach || "", entry?.materialName || "", entry?.workbookPart || ""].join("|||"));
}

function childWorkbookEntryGroups(classId, animalId, subject = "") {
  const groups = new Map();
  entriesForAnimalProgress(classId, animalId)
    .filter((entry) => !subject || entry.fach === subject)
    .forEach((entry) => {
      const key = childWorkbookEntryGroupKey(entry);
      if (!groups.has(key)) groups.set(key, { key, subject: entry.fach, materialName: entry.materialName || "Material", part: entry.workbookPart || "", entries: [] });
      groups.get(key).entries.push(entry);
    });
  return [...groups.values()].map((group) => {
    const pages = group.entries.map((entry) => Number(entry.seite)).filter((page) => page > 0);
    return { ...group, latest: group.entries[0], maxPage: pages.length ? Math.max(...pages) : 0 };
  });
}

function renderChildWorkbookEntriesManager(animal, subject = "") {
  if (!animal) return "";
  const classId = animal.classId || state.activeClassId;
  const groups = childWorkbookEntryGroups(classId, animal.id, subject);
  const subjectText = subject ? ` (${escapeHtml(subject)})` : "";
  return `
    <section class="panel lk-child-workbooks">
      <h2>Eingetragene Hefte bei ${teacherAnimalLabel(animal)}${subjectText}</h2>
      <p class="message">Falsches Heft gewählt? Mit „Entfernen“ löschst du dieses Heft mit allen eingetragenen Seiten nur bei diesem Kind. Das Heft selbst bleibt in der Heftliste.</p>
      ${groups.length ? `<div class="table-scroll">
        <table>
          <thead><tr>${subject ? "" : "<th>Fach</th>"}<th>Heft</th><th>Stand</th><th></th></tr></thead>
          <tbody>
            ${groups.map((group) => `
              <tr>
                ${subject ? "" : `<td>${escapeHtml(group.subject)}</td>`}
                <td><strong>${escapeHtml(group.materialName)}</strong>${group.part ? ` · ${escapeHtml(group.part)}` : ""}</td>
                <td>${group.maxPage ? `bis S. ${escapeHtml(group.maxPage)}` : escapeHtml(entryWorkLabel(group.latest))}</td>
                <td style="white-space:nowrap"><button class="danger small-button" type="button" onclick="deleteChildWorkbookEntries('${escapeAttribute(animal.id)}','${escapeAttribute(group.key)}')">🗑 Entfernen</button></td>
              </tr>
            `).join("")}
          </tbody>
        </table>
      </div>` : `<div class="empty">Bei diesem Kind ist${subject ? ` für ${escapeHtml(subject)}` : ""} noch kein Heft eingetragen.</div>`}
    </section>
  `;
}

async function deleteChildWorkbookEntries(animalId, groupKey) {
  const animal = (state.animals || []).find((item) => item.id === animalId);
  if (!animal) return;
  const classId = animal.classId || state.activeClassId;
  const group = childWorkbookEntryGroups(classId, animalId).find((item) => item.key === groupKey);
  if (!group) return;
  const label = `${group.materialName}${group.part ? ` · ${group.part}` : ""}`;
  const animalName = `${animal.tierEmoji || ""} ${animal.tierName || "dieses Kind"}`.trim();
  if (!confirm(`Heft „${label}“ bei ${animalName} entfernen?\n\nAlle ${group.entries.length} eingetragenen Seiten dieses Heftes werden bei diesem Kind gelöscht. Andere Kinder sind nicht betroffen.`)) return;
  const entryIds = new Set(group.entries.map((entry) => entry.id));
  const timestamp = nowIso();
  // Verknüpfte Wochenplan-Häkchen bleiben erhalten, zeigen aber nicht mehr auf
  // den gelöschten Eintrag.
  const weeklyPlanStatuses = (state.weeklyPlanStatuses || []).map((item) => entryIds.has(item.progressEntryId)
    ? { ...item, progressLinked: false, progressEntryId: "", updatedAt: timestamp }
    : item);
  const workbookAssignmentStatuses = (state.workbookAssignmentStatuses || []).map((item) => entryIds.has(item.progressEntryId)
    ? { ...item, progressEntryId: "", updatedAt: timestamp }
    : item);
  globalMessage = `Heft „${label}“ wurde bei ${animalName} entfernt.`;
  await persistAndRender({
    ...state,
    deletedRecords: withDeletedRecords(state, "entries", [...entryIds]),
    entries: (state.entries || []).filter((entry) => !entryIds.has(entry.id)),
    weeklyPlanStatuses,
    workbookAssignmentStatuses
  });
}

function progressEntrySummary(entry) {
  if (!entry) return "noch kein Stand";
  const part = entry.workbookPart ? ` ${entry.workbookPart}` : "";
  const status = entry.workStatus && entry.workStatus !== "fertig" ? ` (${normalizeSimpleWorkStatus(entry.workStatus)})` : "";
  return `${entry.materialName}${part}: bis ${entryWorkLabel(entry)}${status}`;
}

function progressEntryTopicLabel(entry) {
  if (!entry) return "–";
  if (entry.materialName === "ABC der Tiere 1") {
    const bookType = entry.bookType || (String(entry.workbookPart || "").includes("Schreiblehrgang") ? "Schreiblehrgang" : String(entry.workbookPart || "").includes("Arbeitsheft") ? "Arbeitsheft" : "");
    const title = entry.displayTitle
      || (bookType === "Schreiblehrgang"
        ? [entry.focus || entry.topic || entry.zusatzText, entry.anchorImage].filter(Boolean).join(" – ")
        : entry.focus && entry.focus !== (entry.topicTitle || entry.topic || entry.zusatzText)
          ? `${entry.topicTitle || entry.topic || entry.zusatzText} – ${entry.focus}`
          : entry.topicTitle || entry.topic || entry.zusatzText);
    const fibel = entry.fibelPages ? `zu Fibelseite: ${entry.fibelPages}` : "";
    return [title, fibel].filter(Boolean).join(" · ") || "–";
  }
  return entry.topic || entry.zusatzText || "–";
}

async function saveAnimalProgressNote(event, animalId) {
  event.preventDefault();
  const note = document.querySelector("#animalProgressNote")?.value.trim() || "";
  const animals = (state.animals || []).map((animal) => animal.id === animalId ? {
    ...animal,
    progressNote: note,
    updatedAt: nowIso()
  } : animal);
  globalMessage = "Notiz wurde gespeichert.";
  await persistAndRender({ ...state, animals });
}

async function saveChildViewSettings(event) {
  event.preventDefault();
  const nextSettings = {
    ...childViewSettings(),
    showWeek: document.querySelector("#childSettingShowWeek")?.checked === true,
    abcVisibility: document.querySelector("#childSettingAbcVisibility")?.value || "assigned",
    minimaxVisibility: document.querySelector("#childSettingMinimaxVisibility")?.value || "assigned",
    showSelfReports: document.querySelector("#childSettingShowReports")?.checked === true,
    showTraining: false,
    showLearningGames: document.querySelector("#childSettingShowLearningGames")?.checked === true,
    allowSelfReports: document.querySelector("#childSettingAllowReports")?.checked === true,
    allowedSelfReportMaterials: {
      abc: document.querySelector("#childAllowedAbc")?.checked === true,
      minimax: document.querySelector("#childAllowedMinimax")?.checked === true,
      other: document.querySelector("#childAllowedOther")?.checked === true
    }
  };
  globalMessage = "Kinderansicht wurde gespeichert.";
  await persistAndRender({ ...state, childViewSettings: nextSettings });
}

async function saveWorkbookAssignment(event) {
  event.preventDefault();
  const catalogId = document.querySelector("#assignmentCatalogId")?.value || "";
  const catalog = workbookCatalogForActiveClass().find((item) => item.id === catalogId);
  if (!catalog) return;
  const timestamp = nowIso();
  const mode = document.querySelector("#assignmentMode")?.value === "selected" ? "selected" : "all";
  const animalIds = mode === "selected"
    ? Array.from(document.querySelectorAll("input[name='assignmentAnimal']:checked")).map((input) => input.value)
    : [];
  if (mode === "selected" && !animalIds.length) {
    globalMessage = "Bitte wähle mindestens ein Tier aus oder nutze „für alle Tiere“. ";
    render();
    return;
  }
  const assignment = {
    id: makeId(),
    classId: state.activeClassId,
    subject: catalog.subject,
    workbookCatalogId: catalog.id,
    assignmentMode: mode,
    animalIds,
    title: document.querySelector("#assignmentTitle")?.value.trim() || "",
    note: "",
    autoConfirm: document.querySelector("#assignmentAutoConfirm")?.checked === true,
    active: true,
    createdAt: timestamp,
    updatedAt: timestamp
  };
  globalMessage = "Zuweisung wurde gespeichert.";
  await persistAndRender({ ...state, workbookAssignments: [...(state.workbookAssignments || []), assignment] });
}

async function deleteWorkbookAssignment(assignmentId) {
  if (!confirm("Diese Zuweisung aus der Kinderansicht entfernen? Bereits gespeicherte Status bleiben im Verlauf erhalten.")) return;
  const timestamp = nowIso();
  const assignments = (state.workbookAssignments || []).map((item) => item.id === assignmentId ? {
    ...item,
    active: false,
    updatedAt: timestamp
  } : item);
  globalMessage = "Zuweisung wurde entfernt.";
  await persistAndRender({ ...state, workbookAssignments: assignments });
}

async function confirmChildWorkbookReport(reportId, forcedStatus = "", pageMode = "reported") {
  const report = (state.childWorkbookReports || []).find((item) => item.id === reportId);
  if (!report || report.reviewStatus !== "wartet") return;
  const selectedId = document.getElementById(`childReportCatalog_${reportId}`)?.value || report.selectedWorkbookCatalogId || report.suggestedWorkbookCatalogId;
  const catalog = workbookCatalogForClass(report.classId || state.activeClassId).find((item) => item.id === selectedId);
  const animal = state.animals.find((item) => item.id === report.animalId && item.classId === (report.classId || state.activeClassId));
  if (!catalog || !animal) {
    globalMessage = "Bitte wähle zuerst eine passende Zuordnung aus.";
    render();
    return;
  }
  const requestedStatus = normalizeSimpleWorkStatus(forcedStatus || report.status || "fertig");
  const reportedPages = pageNumbersFromText(report.pageText);
  const catalogPages = weeklyCatalogPages(catalog);
  const completedPages = pageMode === "catalog"
    ? catalogPages.map(String)
    : (reportedPages.length ? reportedPages.map(String) : catalogPages.map(String));
  const coversWholeCatalog = catalogPages.length > 0
    && catalogPages.every((page) => completedPages.includes(String(page)));
  const status = requestedStatus === "fertig" && !coversWholeCatalog ? "teilweise" : requestedStatus;
  let nextState = upsertWorkbookProgressEntry(state, {
    classId: report.classId || state.activeClassId,
    animal,
    catalog,
    status,
    source: "Kind gemeldet",
    completedPages,
    note: report.note || ""
  });
  const linked = findWorkbookProgressDuplicate(nextState.entries || [], report.classId || state.activeClassId, animal.id, catalog);
  const timestamp = nowIso();
  nextState = {
    ...nextState,
    entries: (nextState.entries || []).map((entry) => entry.id === linked?.id ? {
      ...entry,
      confirmationStatus: "von Lehrkraft bestätigt",
      confirmedAt: timestamp,
      updatedAt: timestamp
    } : entry),
    childWorkbookReports: (nextState.childWorkbookReports || []).map((item) => item.id === report.id ? {
      ...item,
      status,
      selectedWorkbookCatalogId: catalog.id,
      reviewStatus: "bestätigt",
      reviewedAt: timestamp,
      confirmedPages: completedPages,
      progressEntryId: linked?.id || "",
      updatedAt: timestamp
    } : item)
  };
  globalMessage = "Kindmeldung wurde bestätigt und in den Fortschritt übernommen.";
  await persistAndRender(nextState);
}

async function rejectChildWorkbookReport(reportId) {
  if (!confirm("Diese Kindmeldung ablehnen? Sie wird nicht in den Fortschritt übernommen.")) return;
  const timestamp = nowIso();
  const reports = (state.childWorkbookReports || []).map((item) => item.id === reportId ? {
    ...item,
    reviewStatus: "abgelehnt",
    reviewedAt: timestamp,
    updatedAt: timestamp
  } : item);
  globalMessage = "Kindmeldung wurde abgelehnt.";
  await persistAndRender({ ...state, childWorkbookReports: reports });
}

async function editChildWorkbookReport(reportId) {
  const report = (state.childWorkbookReports || []).find((item) => item.id === reportId);
  if (!report || report.reviewStatus !== "wartet") return;
  const pageText = window.prompt("Seite oder Seitenbereich korrigieren:", report.pageText || "");
  if (pageText == null) return;
  const normalizedPages = normalizePageText(pageText);
  if (!normalizedPages) {
    globalMessage = "Bitte gib eine gültige Seite oder einen Seitenbereich ein.";
    render();
    return;
  }
  const note = window.prompt("Kurze sachliche Bemerkung ergänzen:", report.note || "");
  if (note == null) return;
  const suggested = findWorkbookCatalogMatchForChildReport(report.subject, report.materialFamily, normalizedPages, report.animalId);
  const reports = (state.childWorkbookReports || []).map((item) => item.id === reportId ? {
    ...item,
    pageText: normalizedPages,
    note: note.trim(),
    suggestedWorkbookCatalogId: suggested?.id || "",
    selectedWorkbookCatalogId: suggested?.id || "",
    updatedAt: nowIso()
  } : item);
  globalMessage = "Kindmeldung wurde angepasst und wartet weiter auf Bestätigung.";
  await persistAndRender({ ...state, childWorkbookReports: reports });
}

async function saveDirectWorkbookProgress(event, subject, animalId) {
  event.preventDefault();
  const formId = subject === "Deutsch" ? "directDeutschProgress" : "directMatheProgress";
  const catalogId = document.querySelector(`#${formId}Catalog`)?.value || "";
  const status = normalizeSimpleWorkStatus(document.querySelector(`#${formId}Status`)?.value || "offen");
  const pageText = document.querySelector(`#${formId}Pages`)?.value.trim() || "";
  const note = document.querySelector(`#${formId}Note`)?.value.trim() || "";
  const catalog = workbookCatalogForActiveClass().find((item) => item.id === catalogId);
  const animal = animalsForActiveClass().find((item) => item.id === animalId);
  if (!catalog || !animal) return;
  const nextState = upsertWorkbookProgressEntry(state, {
    classId: state.activeClassId,
    animal,
    catalog,
    status,
    source: "Direkteingabe",
    note,
    completedPages: parsePageSelection(pageText, catalog)
  });
  globalMessage = "Fortschritt wurde gespeichert.";
  await persistAndRender(nextState);
}

async function setWeeklyPlanPageStatus(planId, animalId, day, field, page, status) {
  const normalized = normalizeSimpleWorkStatus(status);
  const plan = (state.weeklyPlans || []).find((item) => item.id === planId);
  const animal = animalsForActiveClass().find((item) => item.id === animalId);
  const item = plan && animal ? weeklyPlanItemsForDay(plan, day, animal.id).find((entry) => entry.field === field) : null;
  if (!plan || !animal || !item || !item.catalogItem || !WEEKLY_PLAN_STATUSES.includes(normalized)) return;

  const pages = weeklyCatalogPages(item.catalogItem).map(String);
  const pageKey = String(page);
  if (!pages.includes(pageKey)) return;

  const timestamp = nowIso();
  const existing = weeklyPlanStatusRecord(planId, animalId, day, field);
  const pageStatuses = { ...(existing?.pageStatuses || {}) };
  const pageUpdatedAt = { ...(existing?.pageUpdatedAt || {}) };

  // Alte Datensätze ohne Seitenstatus in die neue Seitenlogik übernehmen.
  if (!Object.keys(pageStatuses).length) {
    const completed = new Set((existing?.completedPages || []).map(String));
    const overall = normalizeSimpleWorkStatus(existing?.status || "offen");
    pages.forEach((p) => {
      if (completed.has(p)) pageStatuses[p] = "fertig";
      else if (overall === "fertig" && !completed.size) pageStatuses[p] = "fertig";
      else if (overall === "teilweise" && pages.length === 1) pageStatuses[p] = "teilweise";
      else pageStatuses[p] = "offen";
    });
  }

  pageStatuses[pageKey] = normalized;
  pageUpdatedAt[pageKey] = timestamp;
  const values = pages.map((p) => normalizeSimpleWorkStatus(pageStatuses[p] || "offen"));
  const overallStatus = values.every((value) => value === "fertig")
    ? "fertig"
    : values.some((value) => value !== "offen")
      ? "teilweise"
      : "offen";
  const completedPages = pages.filter((p) => normalizeSimpleWorkStatus(pageStatuses[p]) === "fertig");
  const openPages = pages.filter((p) => normalizeSimpleWorkStatus(pageStatuses[p]) !== "fertig");

  const nextStatus = {
    ...(existing || {}),
    id: existing?.id || weeklyPlanStatusStableId(planId, animalId, day, field),
    classId: state.activeClassId,
    planId,
    animalId,
    day,
    field,
    workbookCatalogId: item.workbookCatalogId || "",
    freeText: item.freeText || "",
    status: overallStatus,
    pageStatuses,
    pageUpdatedAt,
    completedPages,
    openPages,
    completedAt: overallStatus === "fertig" ? timestamp : (existing?.completedAt || ""),
    updatedAt: timestamp,
    createdAt: existing?.createdAt || timestamp
  };

  let nextState = {
    ...state,
    weeklyPlanStatuses: existing
      ? (state.weeklyPlanStatuses || []).map((entry) => entry.id === existing.id ? nextStatus : entry)
      : [...(state.weeklyPlanStatuses || []), nextStatus]
  };

  if (overallStatus === "offen" && existing?.progressLinked) {
    nextState = removeWeeklyProgressLink(nextState, existing.id);
  }

  if (overallStatus !== "offen") {
    nextState = upsertWorkbookProgressEntry(nextState, {
      classId: state.activeClassId,
      animal,
      catalog: item.catalogItem,
      status: overallStatus,
      source: "Wochenplan",
      weeklyPlan: plan,
      weeklyStatus: nextStatus,
      completedPages
    });
    const linkedEntry = findWorkbookProgressDuplicate(nextState.entries || [], state.activeClassId, animal.id, item.catalogItem);
    nextState = {
      ...nextState,
      weeklyPlanStatuses: (nextState.weeklyPlanStatuses || []).map((entry) => entry.id === nextStatus.id ? {
        ...entry,
        progressLinked: true,
        progressEntryId: linkedEntry?.id || entry.progressEntryId || ""
      } : entry)
    };
  }

  await persist(nextState);
  render();
}

async function setWeeklyPlanSimpleStatus(planId, animalId, day, field, status) {
  const normalized = normalizeSimpleWorkStatus(status);
  const plan = (state.weeklyPlans || []).find((item) => item.id === planId);
  const animal = animalsForActiveClass().find((item) => item.id === animalId);
  const item = plan && animal ? weeklyPlanItemsForDay(plan, day, animal.id).find((entry) => entry.field === field) : null;
  if (!plan || !animal || !item || !WEEKLY_PLAN_STATUSES.includes(normalized)) return;
  const timestamp = nowIso();
  const pages = item.catalogItem ? weeklyCatalogPages(item.catalogItem) : [];
  const completedPages = normalized === "fertig"
    ? pages.map(String)
    : normalized === "teilweise" && pages.length > 1
      ? promptCompletedPages(pages)
      : normalized === "teilweise" && pages.length === 1
        ? [String(pages[0])]
        : [];
  const openPages = pages.map(String).filter((page) => !completedPages.includes(page));
  const existing = weeklyPlanStatusRecord(planId, animalId, day, field);
  const pageStatuses = Object.fromEntries(pages.map((page) => [String(page), normalized === "fertig" ? "fertig" : (normalized === "teilweise" && completedPages.includes(String(page)) ? "fertig" : normalized)]));
  const pageUpdatedAt = Object.fromEntries(pages.map((page) => [String(page), timestamp]));
  const nextStatus = {
    ...(existing || {}),
    id: existing?.id || weeklyPlanStatusStableId(planId, animalId, day, field),
    classId: state.activeClassId,
    planId,
    animalId,
    day,
    field,
    workbookCatalogId: item.workbookCatalogId || "",
    freeText: item.freeText || "",
    status: normalized,
    pageStatuses,
    pageUpdatedAt,
    completedPages,
    openPages,
    completedAt: normalized === "fertig" ? timestamp : existing?.completedAt || "",
    updatedAt: timestamp,
    createdAt: existing?.createdAt || timestamp
  };
  let nextState = {
    ...state,
    weeklyPlanStatuses: existing
      ? (state.weeklyPlanStatuses || []).map((entry) => entry.id === existing.id ? nextStatus : entry)
      : [...(state.weeklyPlanStatuses || []), nextStatus]
  };
  if (normalized === "offen" && existing?.progressLinked) {
    nextState = removeWeeklyProgressLink(nextState, existing.id);
  }
  if (item.catalogItem && (normalized === "teilweise" || normalized === "fertig")) {
    nextState = upsertWorkbookProgressEntry(nextState, {
      classId: state.activeClassId,
      animal,
      catalog: item.catalogItem,
      status: normalized,
      source: "Wochenplan",
      weeklyPlan: plan,
      weeklyStatus: nextStatus,
      completedPages
    });
    const linkedEntry = findWorkbookProgressDuplicate(nextState.entries || [], state.activeClassId, animal.id, item.catalogItem);
    nextState = {
      ...nextState,
      weeklyPlanStatuses: (nextState.weeklyPlanStatuses || []).map((entry) => entry.id === nextStatus.id ? {
        ...entry,
        progressLinked: true,
        progressEntryId: linkedEntry?.id || entry.progressEntryId || "",
        updatedAt: timestamp
      } : entry)
    };
  }
  await persist(nextState);
  render();
}

function promptCompletedPages(pages) {
  const answer = window.prompt(`Welche Seiten wurden bearbeitet?\nMöglich: ${pages.map((page) => `S. ${page}`).join(", ")}\nBitte Seitenzahlen mit Komma trennen.`, pages[0] ? String(pages[0]) : "");
  if (answer == null) return [];
  return parsePageSelection(answer, { page: pages[0], pageEnd: pages[pages.length - 1] });
}

function parsePageSelection(text, catalog) {
  const allowed = new Set(weeklyCatalogPages(catalog).map(String));
  return pageNumbersFromText(text)
    .map(String)
    .filter((page) => !allowed.size || allowed.has(page));
}

function findWorkbookProgressDuplicate(entries, classId, animalId, catalog) {
  const targetPage = Number(catalog?.pageEnd || catalog?.page || 0);
  const byCatalogId = (entries || []).find((entry) => (
    entry.classId === classId
    && entry.tierID === animalId
    && entry.fach === catalog.subject
    && entry.materialName === catalog.workbook
    && entry.workbookCatalogId === catalog.id
  ));
  if (byCatalogId) return byCatalogId;
  return (entries || []).find((entry) => (
    entry.classId === classId
    && entry.tierID === animalId
    && entry.fach === catalog.subject
    && entry.materialName === catalog.workbook
    && (!entry.workbookPart || !catalog.part || entry.workbookPart === catalog.part)
    && (!entry.workbookArea || !catalog.area || entry.workbookArea === catalog.area)
    && Number(entry.seite) === targetPage
  ));
}

function upsertWorkbookProgressEntry(currentState, { classId, animal, catalog, status, source, weeklyPlan = null, weeklyStatus = null, completedPages = [], note = "" }) {
  const timestamp = nowIso();
  const pages = weeklyCatalogPages(catalog);
  const requestedStatus = normalizeSimpleWorkStatus(status);
  const incomingCompletedPages = requestedStatus === "fertig" && !(completedPages || []).length
    ? pages.map(String)
    : (completedPages || []).map(String);
  const existing = findWorkbookProgressDuplicate(currentState.entries || [], classId, animal.id, catalog);
  const sameWeeklySource = source === "Wochenplan" && weeklyStatus && existing?.weeklyPlanId === weeklyPlan?.id &&
    existing?.weeklyPlanDay === weeklyStatus.day && existing?.weeklyPlanField === weeklyStatus.field &&
    String(existing?.source || "").split(/[,+]/).map((part) => part.trim()).filter(Boolean).every((part) => part === "Wochenplan");
  const mergedCompletedPages = [...new Set([
    ...(sameWeeklySource ? [] : (existing?.completedPages || []).map(String)),
    ...incomingCompletedPages
  ])]
    .filter((page) => pages.includes(Number(page)))
    .sort((a, b) => Number(a) - Number(b));
  const completedNumbers = mergedCompletedPages.map((page) => Number(page)).filter(Boolean);
  const targetPage = completedNumbers.length
    ? Math.max(...completedNumbers)
    : Number(catalog.pageEnd || catalog.page || pages[pages.length - 1] || 0);
  if (!targetPage) return currentState;
  const duplicate = existing;
  const sourceLabel = source || "Direkteingabe";
  const sourceSet = new Set(String(duplicate?.source || "").split(/[,+]/).map((item) => item.trim()).filter(Boolean));
  sourceSet.add(sourceLabel);
  const normalizedStatus = requestedStatus === "fertig" && pages.some((page) => !mergedCompletedPages.includes(String(page)))
    ? "teilweise"
    : requestedStatus;
  const pageLabel = catalog.pageLabel || (Number(catalog.pageEnd) > Number(catalog.page) ? `${catalog.page}-${catalog.pageEnd}` : String(catalog.page || targetPage));
  const progressEntry = {
    ...(duplicate || {}),
    id: duplicate?.id || makeId(),
    classId,
    tierID: animal.id,
    tierNameSnapshot: animal.tierName,
    tierEmojiSnapshot: animal.tierEmoji,
    fach: catalog.subject,
    materialName: catalog.workbook,
    workbookCatalogId: catalog.id,
    workbookPart: catalog.part || "",
    workbookArea: catalog.area || "",
    workbookCategory: catalog.category || "",
    bookType: catalog.bookType || "",
    topicTitle: catalog.topicTitle || catalog.title || "",
    focus: catalog.focus || "",
    anchorImage: catalog.anchorImage || "",
    fibelPages: catalog.fibelPages || "",
    displayTitle: catalog.displayTitle || catalog.title || "",
    seite: targetPage,
    seiteVon: Number(catalog.page || targetPage),
    seiteBis: Number(catalog.pageEnd || targetPage),
    catalogStartPage: Number(catalog.startPage || catalog.page || targetPage),
    catalogEndPage: Number(catalog.endPage || catalog.pageEnd || catalog.page || targetPage),
    catalogPages: pageLabel,
    pages: pageLabel,
    topic: catalog.displayTitle || catalog.title || catalog.area || "",
    progressNote: note || duplicate?.progressNote || "",
    zusatzText: note || duplicate?.zusatzText || catalog.displayTitle || catalog.title || catalog.area || "",
    status: "fertig",
    workStatus: normalizedStatus,
    completedPages: mergedCompletedPages,
    pageStatuses: Object.fromEntries(pages.map((page) => [String(page), mergedCompletedPages.includes(String(page)) ? "fertig" : "offen"])),
    openPages: pages.map(String).filter((page) => !mergedCompletedPages.includes(page)),
    erledigt: false,
    datumUhrzeit: timestamp,
    source: [...sourceSet].join(" + "),
    confirmationStatus: sourceLabel === "Kind gemeldet" ? "von Lehrkraft bestätigt" : "von Lehrkraft erfasst",
    confirmedAt: sourceLabel === "Kind gemeldet" ? timestamp : duplicate?.confirmedAt || "",
    weeklyPlanId: weeklyPlan?.id || duplicate?.weeklyPlanId || "",
    weeklyPlanDay: weeklyStatus?.day || duplicate?.weeklyPlanDay || "",
    weeklyPlanField: weeklyStatus?.field || duplicate?.weeklyPlanField || "",
    weeklyPlanSource: weeklyPlan ? weeklyPlanPeriodLabel(weeklyPlan) : duplicate?.weeklyPlanSource || "",
    createdAt: duplicate?.createdAt || timestamp,
    updatedAt: timestamp
  };
  const entries = duplicate
    ? (currentState.entries || []).map((entry) => entry.id === duplicate.id ? progressEntry : entry)
    : [...(currentState.entries || []), progressEntry];
  return { ...currentState, entries };
}

function openProgressDetail(animalId) {
  progressDetailAnimalId = animalId;
  render();
}

function closeProgressDetail() {
  progressDetailAnimalId = "";
  render();
}

function buildProgressRows(filters) {
  const classId = filters.classId;
  const activeAnimals = animalsForClass(classId).filter((animal) => animal.aktiv && (!filters.animalId || animal.id === filters.animalId));
  const materials = materialsForClass(classId)
    .filter((material) => material.aktiv)
    .filter((material) => !filters.fach || material.fach === filters.fach)
    .filter((material) => !filters.material || material.materialName === filters.material);
  const uniqueMaterials = dedupeMaterials(materials);
  const periodEntries = filterEntriesForProgress(state.entries.filter((entry) => entry.classId === classId), filters);
  const groupAverages = calculateGroupAverages(periodEntries);

  return activeAnimals.flatMap((animal) => uniqueMaterials.map((material) => {
    const entries = periodEntries
      .filter((entry) => entry.tierID === animal.id && entry.fach === material.fach && entry.materialName === material.materialName)
      .sort((a, b) => new Date(a.datumUhrzeit) - new Date(b.datumUhrzeit));
    const pages = entries.map((entry) => Number(entry.seite)).filter((page) => Number.isFinite(page) && page > 0);
    const firstEntry = entries[0] || null;
    const lastEntry = entries[entries.length - 1] || null;
    const minPage = pages.length ? Math.min(...pages) : null;
    const maxPage = pages.length ? Math.max(...pages) : null;
    const allMatchingEntries = state.entries
      .filter((entry) => entry.classId === classId && entry.tierID === animal.id && entry.fach === material.fach && entry.materialName === material.materialName)
      .sort(sortNewest);
    const openEntry = allMatchingEntries.find((entry) => !entry.erledigt && entry.status !== "fertig") || null;
    const lastActivity = allMatchingEntries[0]?.datumUhrzeit || null;
    const groupAverage = groupAverages.get(progressKey(material.fach, material.materialName)) ?? null;
    const groupDistance = lastEntry && Number(lastEntry.seite) > 0 && groupAverage != null ? Number(lastEntry.seite) - groupAverage : null;
    const goal = currentGoal(classId, material.fach, material.materialName);
    const goalDistance = lastEntry && Number(lastEntry.seite) > 0 && goal ? Number(lastEntry.seite) - Number(goal.sollSeite) : null;
    const groupLabel = groupComparisonLabel(groupDistance);
    const goalDistanceLabel = goalComparisonLabel(goal, goalDistance);
    const row = {
      classId,
      animal,
      fach: material.fach,
      material: material.materialName,
      entries,
      entryCount: entries.length,
      firstEntry,
      lastEntry,
      minPage,
      maxPage,
      progressPages: pages.length > 1 ? maxPage - minPage : 0,
      lastActivity,
      openEntry,
      groupAverage,
      groupDistance,
      groupLabel,
      goal,
      goalDistance,
      goalDistanceLabel
    };
    row.hints = progressHints(row);
    return row;
  }));
}

function dedupeMaterials(materials) {
  const seen = new Set();
  return materials.filter((material) => {
    const key = progressKey(material.fach, material.materialName);
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

function filterEntriesForProgress(entries, filters) {
  const range = progressDateRange(filters.period);
  return entries.filter((entry) => {
    const date = new Date(entry.datumUhrzeit);
    if (filters.fach && entry.fach !== filters.fach) return false;
    if (filters.material && entry.materialName !== filters.material) return false;
    if (filters.animalId && entry.tierID !== filters.animalId) return false;
    if (range.start && date < range.start) return false;
    if (range.end && date >= range.end) return false;
    return true;
  });
}

function progressDateRange(period) {
  const now = new Date();
  const start = new Date(now);
  start.setHours(0, 0, 0, 0);
  if (period === "today") return { start, end: addDays(start, 1) };
  if (period === "week") return { start: startOfWeek(now), end: addDays(startOfWeek(now), 7) };
  if (period === "last7") return { start: addDays(now, -7), end: null };
  if (period === "month") return { start: new Date(now.getFullYear(), now.getMonth(), 1), end: new Date(now.getFullYear(), now.getMonth() + 1, 1) };
  return { start: null, end: null };
}

function addDays(date, days) {
  const copy = new Date(date);
  copy.setDate(copy.getDate() + days);
  return copy;
}

function calculateGroupAverages(entries) {
  const highestByAnimal = new Map();
  entries.forEach((entry) => {
    const page = Number(entry.seite);
    if (page <= 0) return;
    if (!Number.isFinite(page)) return;
    const key = `${progressKey(entry.fach, entry.materialName)}|${entry.tierID}`;
    highestByAnimal.set(key, Math.max(highestByAnimal.get(key) || 0, page));
  });
  const grouped = new Map();
  highestByAnimal.forEach((page, key) => {
    const materialKey = key.split("|")[0];
    const list = grouped.get(materialKey) || [];
    list.push(page);
    grouped.set(materialKey, list);
  });
  const averages = new Map();
  grouped.forEach((pages, key) => {
    averages.set(key, pages.reduce((sum, page) => sum + page, 0) / pages.length);
  });
  return averages;
}

function progressKey(subject, material) {
  return `${subject}::${material}`;
}

function currentGoal(classId, subject, material) {
  const today = formatFileDate(new Date());
  return state.goals
    .filter((goal) => goal.classId === classId && goal.fach === subject && goal.material === material)
    .filter((goal) => !goal.gueltigAbDatum || goal.gueltigAbDatum <= today)
    .sort((a, b) => String(b.gueltigAbDatum || "").localeCompare(String(a.gueltigAbDatum || "")))[0] || null;
}

function groupComparisonLabel(distance) {
  if (distance == null || Number.isNaN(distance)) return "kein Vergleich möglich";
  const settings = state.progressSettings || DEFAULT_PROGRESS_SETTINGS;
  if (distance >= settings.aheadThreshold) return "weiter voraus";
  if (distance <= -settings.groupFarThreshold) return "deutlicher Abstand";
  if (distance <= -settings.groupLookThreshold) return "braucht Blick";
  return "im Bereich der Gruppe";
}

function goalComparisonLabel(goal, distance) {
  if (!goal || distance == null || Number.isNaN(distance)) return "kein Soll festgelegt";
  if (distance >= 0) return "im Plan";
  if (distance >= -3) return "leicht darunter";
  if (distance >= -7) return "braucht Blick";
  return "Unterstützung prüfen";
}

function progressHints(row) {
  const hints = [];
  const settings = state.progressSettings || DEFAULT_PROGRESS_SETTINGS;
  if (row.openEntry?.status === "brauche Hilfe") hints.push("Hilfewunsch offen");
  if (row.openEntry?.status === "bitte kontrollieren") hints.push("Kontrolle offen");
  if (row.lastActivity && daysSince(row.lastActivity) >= settings.staleDays) hints.push("länger kein Eintrag");
  if (row.goalDistance != null && row.goalDistance < -7) hints.push("Unterstützung prüfen");
  if (row.groupLabel === "deutlicher Abstand") hints.push("Unterstützung prüfen");
  if (row.goalDistance != null && row.goalDistance >= settings.aheadThreshold) hints.push("Zusatzangebot möglich");
  if (!hints.length && row.entryCount) hints.push("im Plan");
  if (!hints.length) hints.push("kein Eintrag");
  return [...new Set(hints)];
}

function daysSince(value) {
  const start = new Date(value);
  const now = new Date();
  return Math.floor((now - start) / 86400000);
}

function relativeActivity(value) {
  const days = daysSince(value);
  if (days <= 0) return "heute";
  if (days === 1) return "gestern";
  return `vor ${days} Tagen`;
}

function sortProgressRows(rows, sortKey) {
  const byAnimal = (a, b) => a.animal.tierName.localeCompare(b.animal.tierName, "de") || a.fach.localeCompare(b.fach, "de") || a.material.localeCompare(b.material, "de");
  const sorted = [...rows];
  if (sortKey === "page") return sorted.sort((a, b) => (b.maxPage ?? -1) - (a.maxPage ?? -1) || byAnimal(a, b));
  if (sortKey === "progress") return sorted.sort((a, b) => b.progressPages - a.progressPages || byAnimal(a, b));
  if (sortKey === "activity") return sorted.sort((a, b) => new Date(b.lastActivity || 0) - new Date(a.lastActivity || 0) || byAnimal(a, b));
  if (sortKey === "status") return sorted.sort((a, b) => progressStatusRank(a) - progressStatusRank(b) || byAnimal(a, b));
  return sorted.sort(byAnimal);
}

function progressStatusRank(row) {
  if (row.openEntry?.status === "brauche Hilfe") return 0;
  if (row.openEntry?.status === "bitte kontrollieren") return 1;
  if (row.lastActivity && daysSince(row.lastActivity) >= (state.progressSettings || DEFAULT_PROGRESS_SETTINGS).staleDays) return 2;
  return 3;
}

function progressStatusBadge(row) {
  if (row.openEntry) return statusBadge(row.openEntry.status, false);
  if (row.lastActivity && daysSince(row.lastActivity) >= (state.progressSettings || DEFAULT_PROGRESS_SETTINGS).staleDays) {
    return `<span class="badge stale">länger kein Eintrag</span>`;
  }
  if (row.lastEntry) return statusBadge(row.lastEntry.status, row.lastEntry.erledigt);
  return "kein Eintrag";
}

function renderHintBadges(hints) {
  return hints.map((hint) => `<span class="hint-badge ${hintClass(hint)}">${escapeHtml(hint)}</span>`).join(" ");
}

function hintClass(hint) {
  if (hint.includes("offen") || hint.includes("Blick") || hint.includes("Unterstützung")) return "attention";
  if (hint.includes("länger")) return "stale";
  if (hint.includes("Zusatz")) return "ahead";
  return "ok";
}

function shouldShowGroupComparison() {
  const settings = state.progressSettings || DEFAULT_PROGRESS_SETTINGS;
  return settings.showGroupComparison && progressFilters.comparison !== "goal";
}

function shouldShowGoalComparison() {
  const settings = state.progressSettings || DEFAULT_PROGRESS_SETTINGS;
  return settings.showGoalComparison && progressFilters.comparison !== "group";
}

function latestEntryForAnimalClass(classId, animalId, subject) {
  return state.entries
    .filter((entry) => entry.classId === classId && entry.tierID === animalId && entry.fach === subject)
    .sort(sortNewest)[0] || null;
}

function latestEntry(animalId, subject) {
  return entriesForActiveClass()
    .filter((entry) => entry.tierID === animalId && (!subject || entry.fach === subject))
    .sort(sortNewest)[0];
}

function statusBadge(status, finished) {
  if (finished) return `<span class="badge finished">erledigt</span>`;
  const meta = STATUS_META[status] || STATUS_META.fertig;
  return `<span class="badge ${meta.className}">${escapeHtml(meta.label)}</span>`;
}

function entryAnimal(entry) {
  const animal = state.animals.find((item) => item.id === entry.tierID || item.id === entry.animalId);
  if (animal) return teacherAnimalLabel(animal);
  return `${escapeHtml(entry.tierEmojiSnapshot)} ${escapeHtml(entry.tierNameSnapshot)}`;
}

function isExtraMaterialName(materialName) {
  const normalized = String(materialName || "").toLowerCase();
  return normalized.includes("zusatz") || normalized.includes("notiz") || normalized.includes("frei");
}

function entryWorkLabel(entry) {
  const page = Number(entry?.seite);
  if (page > 0 && !isExtraMaterialName(entry?.materialName)) return `S. ${page}`;
  if (entry?.zusatzText) return entry.zusatzText;
  return page > 0 ? `S. ${page}` : "–";
}

function entryStandLabel(entry) {
  if (!entry) return "–";
  return `${entry.materialName} ${entryWorkLabel(entry)}`;
}

function sortNewest(a, b) {
  return new Date(b.datumUhrzeit) - new Date(a.datumUhrzeit);
}

function sameWeek(date, now) {
  const first = startOfWeek(now);
  const last = new Date(first);
  last.setDate(first.getDate() + 7);
  return date >= first && date < last;
}

function startOfWeek(date) {
  const copy = new Date(date);
  const day = (copy.getDay() + 6) % 7;
  copy.setHours(0, 0, 0, 0);
  copy.setDate(copy.getDate() - day);
  return copy;
}

function formatDateTime(value) {
  return new Intl.DateTimeFormat("de-DE", { dateStyle: "short", timeStyle: "short" }).format(new Date(value));
}

function formatSmartDate(value) {
  const date = new Date(value);
  const today = new Date().toDateString();
  const label = date.toDateString() === today ? "heute" : new Intl.DateTimeFormat("de-DE", { dateStyle: "short" }).format(date);
  return `${label} ${formatTime(value)}`;
}

function formatTime(value) {
  return new Intl.DateTimeFormat("de-DE", { hour: "2-digit", minute: "2-digit" }).format(new Date(value));
}

function formatFileDate(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function escapeAttribute(value) {
  return escapeHtml(value).replaceAll("\n", " ");
}

function jsString(value) {
  return escapeAttribute(JSON.stringify(String(value ?? "")));
}
