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
  const plan = miniMax2PageMigrationPlan();
  out.collisions = mm.filter((i) => plan.has(i.catalogKey)).length;
  out.planSize = plan.size;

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
  return out;
})()`, context);
console.log(JSON.stringify(result));
assert.equal(result.neu.join(' '), '2-7 8-13 81-87 62-70 2-5 78-79 76-77');
assert.equal(result.count.join(), '13,12');
assert(result.collisions <= 2, 'Nur Wiederholung (Teil 1) und Königsaufgaben (Teil 2) beginnen bei 2 wie vorher');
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
console.log('MiniMax-2-Seitenkorrektur erfolgreich: neue Seiten, gleiche IDs, Lernstände umgerechnet, zweiter Lauf ohne Änderung.');
