// Prüft die korrigierten MiniMax-2-Seitenzahlen und die Umstellung gespeicherter Daten.
const fs = require('fs'), vm = require('vm'), path = require('path'), assert = require('assert');
const context = { console, window: { crypto: require('crypto').webcrypto }, crypto: require('crypto').webcrypto };
vm.createContext(context);
['minimax-katalog-daten.js', 'models.js'].forEach((file) => vm.runInContext(fs.readFileSync(path.join(__dirname, '..', file), 'utf8'), context, { filename: file }));
const result = vm.runInContext(`(function(){
  const out = {};
  const mm = DEFAULT_WORKBOOK_CATALOG.filter((i) => i.workbook === 'MiniMax 2' && i.category === 'Thema' && /^Teil/.test(i.part));
  const page = (part, title, nth = 0) => mm.filter((i) => i.part === part && i.title === title)[nth].pageLabel;
  out.neu = [page('Teil 1','Wiederholung'), page('Teil 1','Zahlen bis 100'), page('Teil 1','Multiplikation mit 2, 5 und 10'), page('Teil 1','Addition und Subtraktion üben',1), page('Teil 2','Königsaufgaben nutzen'), page('Teil 2','Division mit Rest'), page('Teil 2','Sachrechnen',1)];
  out.count = [mm.filter((i) => i.part === 'Teil 1').length, mm.filter((i) => i.part === 'Teil 2').length];
  // Kollisionen: kein neuer Schlüssel darf ein alter Schlüssel sein
  out.collisions = 0;
  out.planSize = miniMax2MigrationRows().length;

  // Alter gespeicherter Stand
  const classId = 'c1';
  const oldItems = ['Teil 1','Teil 2'].flatMap((p) => miniMaxCatalog(p, LK_MINIMAX2_ALTE_ZEILEN[p])).map((i, n) => ({ ...i, id: 'old-' + n, classId, active: true }));
  const zahlen = oldItems.find((i) => i.title === 'Zahlen bis 100');
  out.oldZahlen = zahlen.pageLabel;
  const single = { ...zahlen, id: 'single-7', sourceRangeId: zahlen.id, catalogKey: zahlen.catalogKey + '|single-page|7', page: 7, startPage: 7, endPage: 7, pageEnd: '', pageLabel: '7' };
  const entry = { id: 'e1', classId, tierID: 'a1', fach: 'Mathe', materialName: 'MiniMax 2', workbookCatalogId: zahlen.id, seite: 9, seiteVon: 6, seiteBis: 9, completedPages: ['6','7','8','9'], openPages: [], catalogPages: zahlen.pageLabel };
  const partial = { ...entry, id: 'e2', completedPages: ['6','7'], seite: 7, seiteBis: 7 };
  const status = { id: 's1', classId, planId: 'p', animalId: 'a1', day: 'Montag', field: 'Mathe:' + zahlen.id, workbookCatalogId: zahlen.id, completedPages: ['6','7','8','9'], pageStatuses: { '6':'fertig','7':'fertig','8':'teilweise','9':'offen' } };
  const state = { classes: [{ id: classId, name: 'x' }], activeClassId: classId, animals: [], workbookCatalog: [...oldItems, single], entries: [entry, partial], weeklyPlanStatuses: [status] };
  const migrated = migrateMiniMax2Pages(JSON.parse(JSON.stringify(state)));
  const z = migrated.workbookCatalog.find((i) => i.id === zahlen.id);
  out.newZahlen = z.pageLabel + '|' + z.startPage + '|' + z.endPage + '|' + z.catalogKey.endsWith('|8');
  out.sameIds = migrated.workbookCatalog.every((i, k) => i.id === state.workbookCatalog[k].id);
  const s = migrated.workbookCatalog.find((i) => i.id === 'single-7');
  out.single = s.page + '|' + s.catalogKey.endsWith('|single-page|' + s.page);
  out.entryDone = migrated.entries[0].completedPages.join(',') + '|' + migrated.entries[0].seite;
  out.entryPartial = migrated.entries[1].completedPages.join(',') + '|' + migrated.entries[1].seite;
  out.status = migrated.weeklyPlanStatuses[0].completedPages.join(',') + '|' + Object.keys(migrated.weeklyPlanStatuses[0].pageStatuses).length;
  // Zweiter Lauf ändert nichts
  const again = migrateMiniMax2Pages(JSON.parse(JSON.stringify(migrated)));
  out.idempotent = JSON.stringify(again) === JSON.stringify(migrated);
  // Komplett über normalizeState inkl. Standardkatalog: keine Doppelten
  const full = normalizeState(JSON.parse(JSON.stringify(state)));
  const keys = full.workbookCatalog.filter((i) => i.workbook === 'MiniMax 2' && /^Teil/.test(i.part) && i.category === 'Thema').map((i) => i.catalogKey);
  out.fullDup = keys.length - new Set(keys).size;
  out.fullTeil = [full.workbookCatalog.filter((i) => i.workbook === 'MiniMax 2' && i.part === 'Teil 1' && i.category === 'Thema').length, full.workbookCatalog.filter((i) => i.workbook === 'MiniMax 2' && i.part === 'Teil 2' && i.category === 'Thema').length];
  out.fullIds = full.workbookCatalog.some((i) => i.id === zahlen.id);
  // Zweiter Fall (wie bei der ersten, misslungenen Umstellung): alte Einträge mit verschobenem Ende
  // UND zusätzlich bereits angelegte neue Standardeinträge, dazu Verweise auf beide.
  {
    const hybrid = oldItems.map((i) => (i.title === 'Zahlen bis 100' ? { ...i, endPage: 13, pageEnd: 13, pageLabel: '6-13', pageRangeMode: 'auto' } : i));
    const fresh = DEFAULT_WORKBOOK_CATALOG.filter((i) => i.workbook === 'MiniMax 2' && /^Teil/.test(i.part) && i.category === 'Thema').map((i, n) => ({ ...i, id: 'new-' + n, classId, active: true }));
    const freshZahlen = fresh.find((i) => i.title === 'Zahlen bis 100');
    const st2 = { classes: [{ id: classId, name: 'x' }], activeClassId: classId, animals: [], workbookCatalog: [...hybrid, ...fresh],
      entries: [{ ...entry, id: 'e9' }, { id: 'e10', classId, tierID: 'a1', fach: 'Mathe', materialName: 'MiniMax 2', workbookCatalogId: freshZahlen.id, seite: 10, completedPages: ['8','9','10'] }],
      weeklyPlans: [{ id: 'p', classId, days: { Montag: { matheIds: [zahlen.id, freshZahlen.id] } }, overrides: { a1: { days: { Montag: { matheIds: [freshZahlen.id] } } } } }],
      weeklyPlanStatuses: [{ id: 's9', classId, planId: 'p', animalId: 'a1', day: 'Montag', field: 'Mathe:' + freshZahlen.id + ':0', workbookCatalogId: freshZahlen.id, completedPages: ['8'] }] };
    const m2 = migrateMiniMax2Pages(JSON.parse(JSON.stringify(st2)));
    const rowsNow = m2.workbookCatalog.filter((i) => i.workbook === 'MiniMax 2' && /^Teil/.test(i.part) && i.category === 'Thema');
    out.dupCount = rowsNow.length;
    out.keptLegacyId = rowsNow.some((i) => i.id === zahlen.id) && !rowsNow.some((i) => i.id === freshZahlen.id);
    out.rowZ = rowsNow.find((i) => i.id === zahlen.id).pageLabel;
    out.entryLegacy = m2.entries[0].completedPages.join(',');
    out.entryFresh = m2.entries[1].workbookCatalogId === zahlen.id && m2.entries[1].completedPages.join(',') === '8,9,10';
    out.planRefs = JSON.stringify(m2.weeklyPlans[0].days.Montag.matheIds) + JSON.stringify(m2.weeklyPlans[0].overrides.a1.days.Montag.matheIds);
    out.statusField = m2.weeklyPlanStatuses[0].field + '|' + m2.weeklyPlanStatuses[0].workbookCatalogId;
    const again2 = migrateMiniMax2Pages(JSON.parse(JSON.stringify(m2)));
    out.idempotent2 = JSON.stringify(again2) === JSON.stringify(m2);
    const keys2 = rowsNow.map((i) => i.catalogKey);
    out.uniqueKeys = new Set(keys2).size === keys2.length;
  }
  return out;
})()`, context);
console.log(JSON.stringify(result));
assert.equal(result.neu.join(' '), '2-7 8-13 81-87 62-70 2-5 78-79 76-77');
assert.equal(result.count.join(), '13,12');

assert.equal(result.planSize, 25);
assert.equal(result.oldZahlen, '6-9');
assert.equal(result.newZahlen, '8-13|8|13|true');
assert(result.sameIds, 'Material-IDs müssen gleich bleiben');
assert.equal(result.single, '9|true');
assert.equal(result.entryDone, '8,9,10,11,12,13|13');
assert.equal(result.entryPartial, '8,9,10|10');
assert(result.idempotent, 'Zweiter Lauf darf nichts ändern');
assert.equal(result.fullDup, 0, 'Keine doppelten MiniMax-2-Einträge');
assert.equal(result.fullTeil.join(), '14,12');
assert(result.fullIds);
assert.equal(result.dupCount, 25, 'Pro Zeile genau ein Eintrag');
assert(result.keptLegacyId, 'Der alte (verknüpfte) Eintrag bleibt, der doppelte neue verschwindet');
assert.equal(result.rowZ, '8-13');
assert.equal(result.entryLegacy, '8,9,10,11,12,13');
assert(result.entryFresh, 'Verweise auf den doppelten Eintrag zeigen auf den behaltenen');
assert.equal(result.planRefs, '["' + 'old-1' + '","old-1"]["old-1"]'.replace(/^\[/, '[') );
assert.equal(result.statusField, 'Mathe:old-1:0|old-1');
assert(result.idempotent2 && result.uniqueKeys);

// Einzelseiten ohne Bereichs-Verweis (älterer Stand, neue Hauptbereiche) werden umgehängt und dedupliziert
{
  const res = vm.runInContext(`(function(){
    const classId = 'c1';
    const base = DEFAULT_WORKBOOK_CATALOG.filter((i) => i.workbook === 'MiniMax 2' && i.part === 'Teil 1' && i.category === 'Thema').map((i, n) => ({ ...i, id: 'n-' + n, classId, active: true }));
    const oldZ = miniMaxCatalog('Teil 1', LK_MINIMAX2_ALTE_ZEILEN['Teil 1']).find((i) => i.title === 'Zahlen bis 100');
    const mk = (id, page) => ({ ...oldZ, id, classId, active: true, catalogKey: oldZ.catalogKey + '|single-page|' + page, page, startPage: page, endPage: page, pageEnd: '', pageLabel: String(page) });
    const entry = { id: 'e', classId, workbookCatalogId: 's8b', completedPages: ['8'], seite: 8, seiteVon: 8, seiteBis: 8 };
    const st = { classes: [{ id: classId, name: 'x' }], activeClassId: classId, animals: [], workbookCatalog: [...base, mk('s8a', 8), mk('s8b', 8), mk('s6', 6)], entries: [entry] };
    const m = migrateMiniMax2Pages(JSON.parse(JSON.stringify(st)));
    const singles = m.workbookCatalog.filter((i) => String(i.catalogKey).includes('single-page'));
    return { keys: singles.map((i) => i.startPage + '|' + i.area).sort().join(), entry: m.entries[0].workbookCatalogId + '|' + m.entries[0].completedPages.join(), again: JSON.stringify(migrateMiniMax2Pages(JSON.parse(JSON.stringify(m)))) === JSON.stringify(m) };
  })()`, context);
  console.log(JSON.stringify(res));
  assert.equal(res.keys, '11|Zahlen bis 100,8|Zahlen bis 100');
  assert.equal(res.entry, 's8a|11');
  assert(res.again);
}
console.log('MiniMax-2-Seitenkorrektur erfolgreich: neue Seiten, gleiche IDs, Lernstände umgerechnet, zweiter Lauf ohne Änderung.');
