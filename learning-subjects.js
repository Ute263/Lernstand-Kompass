/* Fachstruktur für Lernübersicht: Deutsch und Mathematik */
(() => {
  if (typeof TEACHER_GROUPS === "undefined" || typeof renderTeacherSection !== "function") return;

  const learning = TEACHER_GROUPS.find((g) => g.id === "learning");
  if (learning) {
    learning.sections.splice(0, learning.sections.length,
      ["overview", "Klassenübersicht"],
      ["progress", "Kindübersicht"],
      ["learningGerman", "Deutsch"],
      ["learningMath", "Mathematik"],
      ["abcLearningWorkbook", "__ABC-Lernstandsheft"],
      ["assessmentsGerman", "__Deutsch-Lernzielkontrollen"],
      ["lernwoerter", "__Lernwörter"],
      ["minimaxTests", "__MiniMax-Teste-dich"],
      ["assessmentsMath", "__Mathe-Lernzielkontrollen"],
      ["workbookCatalog", "__Arbeitshefte"]
    );
  }

  // Die allgemeine Lernzielkontrolle verschwindet aus der Hauptnavigation.
  // Sie bleibt technisch erhalten und wird fachbezogen aus Deutsch/Mathematik geöffnet.
  const assessmentIndex = TEACHER_GROUPS.findIndex((g) => g.id === "assessmentGroup");
  if (assessmentIndex >= 0) TEACHER_GROUPS.splice(assessmentIndex, 1);

  function subjectCard(title, text, action, icon) {
    return `<button class="teacher-home-card lk-subject-card" type="button" onclick="${action}">
      <span>${icon}</span><strong>${escapeHtml(title)}</strong><small>${escapeHtml(text)}</small>
    </button>`;
  }

  function renderGermanHub() {
    return `<section class="panel lk-subject-hub">
      <div class="teacher-home-welcome"><span>Lernübersicht</span><h2>Deutsch</h2><p>Lernstände und Lernzielkontrollen im Fach Deutsch.</p></div>
      <div class="teacher-home-grid">
        ${subjectCard("Lernstandsheft ABC der Tiere", "Das Lernstandsheft bleibt bei den Arbeitsheften. Eine Punkteauswertung wird hier ergänzt, sobald sie genutzt werden soll.", "setTeacherTab('abcLearningWorkbook')", "📘")}
        ${subjectCard("Lernzielkontrollen", "Deutsch-Lernzielkontrollen anlegen, Punkte erfassen und Ergebnisse auswerten.", "setTeacherTab('assessmentsGerman')", "📝")}
        ${subjectCard("Lernwörter", "Lernwörter-Überprüfung anlegen: Anzahl der Wörter frei wählbar, jedes richtige Wort = 1 Punkt.", "setTeacherTab('lernwoerter')", "🔤")}
      </div>
    </section>`;
  }

  function renderMathHub() {
    return `<section class="panel lk-subject-hub">
      <div class="teacher-home-welcome"><span>Lernübersicht</span><h2>Mathematik</h2><p>MiniMax „Teste dich“ und weitere Lernzielkontrollen.</p></div>
      <div class="teacher-home-grid">
        ${subjectCard("MiniMax 2 · Teste dich", "Teste dich 1–16 · Größen und Sachrechnen 17–20 · Geometrie 21–24. Punkte, Kompetenzstände, Noten und AFB-Auswertung.", "setTeacherTab('minimaxTests')", "📊")}
        ${subjectCard("Lernzielkontrollen", "Mathematik-Lernzielkontrollen anlegen, Punkte erfassen und Ergebnisse auswerten.", "setTeacherTab('assessmentsMath')", "✅")}
      </div>
    </section>`;
  }

  function renderAbcLearningWorkbook() {
    return `<section class="panel">
      <div class="backup-actions"><button class="secondary" type="button" onclick="setTeacherTab('learningGerman')">← Deutsch</button></div>
      <h2>Lernstandsheft · ABC der Tiere</h2>
      <p class="message">Das Lernstandsheft bleibt wie bisher im Bereich der Arbeitshefte hinterlegt. Dadurch gibt es keine doppelte Heftverwaltung.</p>
      <p class="message"><strong>Auswertung:</strong> Wenn für das Lernstandsheft später Punkte hinterlegt werden, werden Punkt- und Kompetenzauswertungen an dieser Stelle ergänzt.</p>
      <div class="backup-actions">
        <button class="primary" type="button" onclick="setTeacherTab('workbookCatalog')">Zu den Arbeitsheften</button>
        <button class="secondary" type="button" onclick="setTeacherTab('progress')">Zur Kindübersicht</button>
      </div>
    </section>`;
  }

  function renderSubjectAssessments(subject) {
    assessmentSubjectFilter = subject;
    return `<section class="panel lk-subject-back"><button class="secondary" type="button" onclick="setTeacherTab('${subject === 'Deutsch' ? 'learningGerman' : 'learningMath'}')">← ${escapeHtml(subject)}</button></section>${renderAssessments(subject, { excludeTypes: [LERNWOERTER_TYPE] })}`;
  }

  /* Lernwörter: technisch eine Deutsch-Lernzielkontrolle mit Typ „Lernwörter“.
   * Anzahl der Wörter = maximale Punktzahl, jedes richtige Wort = 1 Punkt.
   * Prozent, Bewertungsvorschlag und Note kommen aus derselben Berechnung wie bei den LZK. */
  const LERNWOERTER_TYPE = "Lernwörter";
  let lernwoerterFormOpen = false;

  function isLernwoerter(item) {
    return String(item?.typ || "") === LERNWOERTER_TYPE;
  }
  window.lkIsLernwoerterAssessment = isLernwoerter;

  function lernwoerterItems() {
    return assessmentsForActiveClass()
      .filter(isLernwoerter)
      .sort((a, b) => String(b.datum || "").localeCompare(String(a.datum || "")));
  }

  function renderLernwoerterForm() {
    return `<section class="panel">
      <h2>Neue Lernwörter-Überprüfung</h2>
      <form class="assessment-form" onsubmit="lkAddLernwoerter(event)">
        <label class="field">Titel
          <input class="text-input" id="lkLwTitle" placeholder="Lernwörter Woche 12" autocomplete="off">
        </label>
        <label class="field">Datum
          <input class="text-input" id="lkLwDate" type="date" value="${formatFileDate(new Date())}">
        </label>
        <label class="field">Anzahl Lernwörter
          <input class="text-input" id="lkLwCount" type="number" min="1" step="1" inputmode="numeric" placeholder="10">
        </label>
        <label class="field">Thema (optional)
          <input class="text-input" id="lkLwArea" placeholder="Wörter mit ie" autocomplete="off">
        </label>
        <p class="field-help assessment-wide">Jedes richtig geschriebene Wort zählt 1 Punkt. Prozent und Note werden wie bei den Lernzielkontrollen berechnet.</p>
        <div class="backup-actions assessment-wide">
          <button class="primary" type="submit">Speichern und Ergebnisse eintragen</button>
          <button class="secondary" type="button" onclick="lkCloseLernwoerterForm()">Abbrechen</button>
        </div>
      </form>
    </section>`;
  }

  window.lkOpenLernwoerterForm = function () { lernwoerterFormOpen = true; assessmentEditorId = ""; render(); };
  window.lkCloseLernwoerterForm = function () { lernwoerterFormOpen = false; render(); };

  window.lkAddLernwoerter = async function (event) {
    event.preventDefault();
    const count = Math.round(Number(document.querySelector("#lkLwCount")?.value || 0));
    if (!(count > 0)) { alert("Bitte die Anzahl der Lernwörter eintragen."); return; }
    const datum = document.querySelector("#lkLwDate")?.value || formatFileDate(new Date());
    const titel = document.querySelector("#lkLwTitle")?.value.trim() || `Lernwörter ${formatGermanDate(datum)}`;
    const bereich = document.querySelector("#lkLwArea")?.value.trim() || "";
    const timestamp = nowIso();
    const item = {
      id: makeId(),
      classId: state.activeClassId,
      titel,
      fach: "Deutsch",
      bereich,
      datum,
      typ: LERNWOERTER_TYPE,
      bewertungsart: "Punkte",
      maxPunkte: count,
      notizKurz: `${count} Lernwörter`,
      createdAt: timestamp,
      updatedAt: timestamp
    };
    lernwoerterFormOpen = false;
    assessmentEditorId = item.id;
    await persistAndRender({ ...state, assessments: [...(state.assessments || []), item] });
  };

  function renderLernwoerter() {
    assessmentSubjectFilter = "Deutsch";
    const items = lernwoerterItems();
    const selected = items.find((item) => item.id === assessmentEditorId) || null;
    return `<section class="panel lk-subject-back"><button class="secondary" type="button" onclick="setTeacherTab('learningGerman')">← Deutsch</button></section>
    <section class="panel">
      <h2>Lernwörter</h2>
      <p class="message">Anzahl der Lernwörter frei wählen. Jedes richtige Wort = 1 Punkt. Prozent, Bewertungsvorschlag und Note werden mit denselben Stufen wie bei den Lernzielkontrollen berechnet.</p>
      <div class="backup-actions">
        <button class="primary" type="button" onclick="lkOpenLernwoerterForm()">Neue Lernwörter-Überprüfung</button>
      </div>
    </section>
    ${lernwoerterFormOpen ? renderLernwoerterForm() : ""}
    ${selected ? renderAssessmentResultsEditor(selected) : ""}
    <section class="panel">
      <h2>Alle Lernwörter-Überprüfungen</h2>
      ${items.length ? items.map((item) => `
        <article class="assessment-card">
          <div class="assessment-head">
            <strong>${escapeHtml(item.titel)}</strong>
            <span class="subject-chip ${subjectChipClass(item.fach)}">${escapeHtml(item.fach)}</span>
            <span>${item.datum ? formatGermanDate(item.datum) : "ohne Datum"}</span>
          </div>
          <p class="message">${assessmentMaxPoints(item) ? `${escapeHtml(assessmentMaxPoints(item))} Lernwörter` : "Anzahl fehlt"}${item.bereich ? ` · ${escapeHtml(item.bereich)}` : ""} · Eingetragen: <strong>${assessmentResultsFor(item.id).filter((result) => result.status === "eingetragen").length}</strong></p>
          <div class="backup-actions">
            <button class="primary" type="button" onclick="openAssessmentResults('${item.id}')">Ergebnisse bearbeiten</button>
            <button class="secondary" type="button" onclick="renderAssessmentPrintView('${item.id}')">PDF erstellen</button>
            <button class="danger" type="button" onclick="deleteAssessment('${item.id}')">Löschen</button>
          </div>
        </article>
      `).join("") : `<div class="empty">Noch keine Lernwörter-Überprüfung angelegt.</div>`}
    </section>`;
  }

  const baseRender = renderTeacherSection;
  renderTeacherSection = function learningSubjectsRender(tab) {
    if (tab === "learningGerman") return renderGermanHub();
    if (tab === "learningMath") return renderMathHub();
    if (tab === "abcLearningWorkbook") return renderAbcLearningWorkbook();
    if (tab === "assessmentsGerman") return renderSubjectAssessments("Deutsch");
    if (tab === "assessmentsMath") return renderSubjectAssessments("Mathe");
    if (tab === "lernwoerter") return renderLernwoerter();
    if (tab !== "assessments") assessmentSubjectFilter = "";
    return baseRender(tab);
  };
})();
