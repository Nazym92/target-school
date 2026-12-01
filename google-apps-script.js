// =====================================================
// Заявки с сайта → Google Таблица
// Этот код вставляется в Google Таблице: Расширения → Apps Script
// Столбцы в таблице: Дата | Имя и фамилия | Почта | Телефон (WhatsApp)
// =====================================================

function doPost(e) {
  var lock = LockService.getScriptLock();
  lock.waitLock(10000); // чтобы две заявки одновременно не перепутались
  try {
    var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0]; // первый лист таблицы
    var p = e.parameter;
    sheet.appendRow([
      new Date(),             // Дата
      p.name || '',           // Имя и фамилия
      p.email || '',          // Почта
      "'" + (p.phone || '')   // Телефон (WhatsApp); апостроф — чтобы Google не съел знак +
    ]);
    return ContentService.createTextOutput('ok');
  } finally {
    lock.releaseLock();
  }
}
