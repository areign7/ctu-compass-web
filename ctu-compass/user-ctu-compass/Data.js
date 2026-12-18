/**
 * CTU COMPASS — Data.gs
 * ----------------------------------------------------
 * Defines the Google Sheets database schema and provides
 * setupDatabase(), which creates every sheet, writes the
 * headers, formats them, and inserts the initial dataset.
 *
 * Safe to run more than once — it will NOT duplicate data.
 *
 * IMPORTANT: Replace the value below with YOUR Google Sheet's
 * Spreadsheet ID. Instructions for finding it are in the chat
 * reply, in the "Step 2" section.
 */
var SPREADSHEET_ID = '1ltfLQFRqoCwL2Tx_ec6osC3QslWelY_lUeuZ4xqPMo0';

/**
 * Central schema definition. Every sheet CTU Compass needs, its
 * column headers (in order), and — where applicable — its initial
 * dataset. Backend files in later phases (Offices.gs, Search.gs, etc.)
 * will read this same structure, so it only needs to be defined once.
 */
var DATABASE_SHEETS = {

  Offices: {
    headers: [
  'id',
  'name',
  'building',
  'floor',
  'openingTime',
  'closingTime',
  'daysOpen',
  'status',
  'contact',
  'description',
  'directions',
  'map',
  'services',
  'faqs'
],
    data: [
  ['1', 'Office of the University President', 'TBA', 'TBA', 'TBA', 'TBA', 'TBA', 'Open', 'TBA', 'Placeholder – update in Google Sheets', 'TBA', 'TBA', 'TBA', 'TBA'],
  ['2', "Campus Director's Office", 'TBA', 'TBA', 'TBA', 'TBA', 'TBA', 'Open', 'TBA', 'Placeholder – update in Google Sheets', 'TBA', 'TBA', 'TBA', 'TBA'],
  ['3', 'Office of the Registrar', 'TBA', 'TBA', 'TBA', 'TBA', 'TBA', 'Open', 'TBA', 'Placeholder – update in Google Sheets', 'TBA', 'TBA', 'TBA', 'TBA'],
  ['4', 'Scholarship Office', 'TBA', 'TBA', 'TBA', 'TBA', 'TBA', 'Open', 'TBA', 'Placeholder – update in Google Sheets', 'TBA', 'TBA', 'TBA', 'TBA'],
  ['5', 'Student Affairs Office', 'TBA', 'TBA', 'TBA', 'TBA', 'TBA', 'Open', 'TBA', 'Placeholder – update in Google Sheets', 'TBA', 'TBA', 'TBA', 'TBA'],
  ['6', 'Medical Clinic', 'TBA', 'TBA', 'TBA', 'TBA', 'TBA', 'Open', 'TBA', 'Placeholder – update in Google Sheets', 'TBA', 'TBA', 'TBA', 'TBA'],
  ['7', 'Dental Clinic', 'TBA', 'TBA', 'TBA', 'TBA', 'TBA', 'Open', 'TBA', 'Placeholder – update in Google Sheets', 'TBA', 'TBA', 'TBA', 'TBA'],
  ['8', 'Library', 'TBA', 'TBA', 'TBA', 'TBA', 'TBA', 'Open', 'TBA', 'Placeholder – update in Google Sheets', 'TBA', 'TBA', 'TBA', 'TBA'],
  ['9', "Cashier's Office", 'TBA', 'TBA', 'TBA', 'TBA', 'TBA', 'Open', 'TBA', 'Placeholder – update in Google Sheets', 'TBA', 'TBA', 'TBA', 'TBA'],
  ['10', 'Accounting Office', 'TBA', 'TBA', 'TBA', 'TBA', 'TBA', 'Open', 'TBA', 'Placeholder – update in Google Sheets', 'TBA', 'TBA', 'TBA', 'TBA'],
  ['11', 'Human Resource Management Office', 'TBA', 'TBA', 'TBA', 'TBA', 'TBA', 'Open', 'TBA', 'Placeholder – update in Google Sheets', 'TBA', 'TBA', 'TBA', 'TBA'],
  ['12', 'Guidance Development Office', 'TBA', 'TBA', 'TBA', 'TBA', 'TBA', 'Open', 'TBA', 'Placeholder – update in Google Sheets', 'TBA', 'TBA', 'TBA', 'TBA'],
  ['13', 'College of Arts and Sciences', 'TBA', 'TBA', 'TBA', 'TBA', 'TBA', 'Open', 'TBA', 'Placeholder – update in Google Sheets', 'TBA', 'TBA', 'TBA', 'TBA'],
  ['14', 'College of Engineering', 'TBA', 'TBA', 'TBA', 'TBA', 'TBA', 'Open', 'TBA', 'Placeholder – update in Google Sheets', 'TBA', 'TBA', 'TBA', 'TBA'],
  ['15', 'College of Education', 'TBA', 'TBA', 'TBA', 'TBA', 'TBA', 'Open', 'TBA', 'Placeholder – update in Google Sheets', 'TBA', 'TBA', 'TBA', 'TBA'],
  ['16', 'College of Technology', 'TBA', 'TBA', 'TBA', 'TBA', 'TBA', 'Open', 'TBA', 'Placeholder – update in Google Sheets', 'TBA', 'TBA', 'TBA', 'TBA'],
  ['17', 'CCICT', 'TBA', 'TBA', 'TBA', 'TBA', 'TBA', 'Open', 'TBA', 'Placeholder – update in Google Sheets', 'TBA', 'TBA', 'TBA', 'TBA'],
  ['18', 'Graduate School Office', 'TBA', 'TBA', 'TBA', 'TBA', 'TBA', 'Open', 'TBA', 'Placeholder – update in Google Sheets', 'TBA', 'TBA', 'TBA', 'TBA'],
  ['19', 'EDPO', 'TBA', 'TBA', 'TBA', 'TBA', 'TBA', 'Open', 'TBA', 'Placeholder – update in Google Sheets', 'TBA', 'TBA', 'TBA', 'TBA'],
  ['20', 'Quality Assurance Office', 'TBA', 'TBA', 'TBA', 'TBA', 'TBA', 'Open', 'TBA', 'Placeholder – update in Google Sheets', 'TBA', 'TBA', 'TBA', 'TBA'],
  ['21', 'Public Assistance and Information Desk', 'TBA', 'TBA', 'TBA', 'TBA', 'TBA', 'Open', 'TBA', 'Placeholder – update in Google Sheets', 'TBA', 'TBA', 'TBA', 'TBA'],
  ['22', 'Records and Archives Office', 'TBA', 'TBA', 'TBA', 'TBA', 'TBA', 'Open', 'TBA', 'Placeholder – update in Google Sheets', 'TBA', 'TBA', 'TBA', 'TBA'],
  ['23', 'Maintenance Department', 'TBA', 'TBA', 'TBA', 'TBA', 'TBA', 'Open', 'TBA', 'Placeholder – update in Google Sheets', 'TBA', 'TBA', 'TBA', 'TBA'],
  ['24', 'Office of the Civil Security', 'TBA', 'TBA', 'TBA', 'TBA', 'TBA', 'Open', 'TBA', 'Placeholder – update in Google Sheets', 'TBA', 'TBA', 'TBA', 'TBA']
]
  },

  Organizations: {
    headers: ['id', 'name', 'acronym', 'category', 'advocacy', 'contact',
      'description', 'history', 'whoCanJoin', 'college', 'facebook', 'logo'],
    data: [
      ['1', 'Supreme Student Government', 'SSG', 'Student Government', 'TBA', 'TBA', 'Placeholder – update in Google Sheets', 'TBA', 'TBA', 'TBA', 'TBA', 'TBA'],
      ['2', "CebuTech Premier Leaders Academy", 'CPLA', 'Leadership', 'TBA', 'TBA', 'Placeholder – update in Google Sheets', 'TBA', 'TBA', 'TBA', 'TBA', 'TBA'],
      ['3', 'Philippine Society of Information Technology Students', 'PSITS', 'Academic', 'TBA', 'TBA', 'Placeholder – update in Google Sheets', 'TBA', 'TBA', 'TBA', 'TBA', 'TBA'],
      ['4', 'Institute of Computer Engineers of the Philippines', 'ICpEP', 'Academic', 'TBA', 'TBA', 'Placeholder – update in Google Sheets', 'TBA', 'TBA', 'TBA', 'TBA', 'TBA'],
      ['5', 'Philippine Institute of Civil Engineers', 'PICE', 'Academic', 'TBA', 'TBA', 'Placeholder – update in Google Sheets', 'TBA', 'TBA', 'TBA', 'TBA', 'TBA'],
      ['6', 'Junior Philippine Society of Mechanical Engineering', 'JPSME', 'Academic', 'TBA', 'TBA', 'Placeholder – update in Google Sheets', 'TBA', 'TBA', 'TBA', 'TBA', 'TBA'],
      ['7', 'Institute of Electronics Engineers of the Philippines', 'IECEP', 'Academic', 'TBA', 'TBA', 'Placeholder – update in Google Sheets', 'TBA', 'TBA', 'TBA', 'TBA', 'TBA'],
      ['8', "Young Entrepreneur's Society", 'YES', 'Entrepreneurship', 'TBA', 'TBA', 'Placeholder – update in Google Sheets', 'TBA', 'TBA', 'TBA', 'TBA', 'TBA'],
      ['9', 'CTU Chorister', 'TBA', 'Arts & Culture', 'TBA', 'TBA', 'Placeholder – update in Google Sheets', 'TBA', 'TBA', 'TBA', 'TBA', 'TBA'],
      ['10', 'Indayog Cultural Dance Troupe', 'TBA', 'Arts & Culture', 'TBA', 'TBA', 'Placeholder – update in Google Sheets', 'TBA', 'TBA', 'TBA', 'TBA', 'TBA'],
      ['11', 'Google Developer Student Clubs', 'GDSC', 'Academic', 'TBA', 'TBA', 'Placeholder – update in Google Sheets', 'TBA', 'TBA', 'TBA', 'TBA', 'TBA'],
      ['12', 'DOST Scholars Association', 'TBA', 'Academic', 'TBA', 'TBA', 'Placeholder – update in Google Sheets', 'TBA', 'TBA', 'TBA', 'TBA', 'TBA'],
      ['13', 'Red Cross Youth Council', 'RCYC', 'Service', 'TBA', 'TBA', 'Placeholder – update in Google Sheets', 'TBA', 'TBA', 'TBA', 'TBA', 'TBA'],
      ['14', "CebuTech Peer Facilitators' Guild", 'TBA', 'Service', 'TBA', 'TBA', 'Placeholder – update in Google Sheets', 'TBA', 'TBA', 'TBA', 'TBA', 'TBA'],
      ['15', 'Society of Young Tourism Executives', 'SOYTE', 'Academic', 'TBA', 'TBA', 'Placeholder – update in Google Sheets', 'TBA', 'TBA', 'TBA', 'TBA', 'TBA'],
      ['16', "Architects' Club", 'TBA', 'Academic', 'TBA', 'TBA', 'Placeholder – update in Google Sheets', 'TBA', 'TBA', 'TBA', 'TBA', 'TBA'],
      ['17', "Junior Public Administrators' Society", 'TBA', 'Academic', 'TBA', 'TBA', 'Placeholder – update in Google Sheets', 'TBA', 'TBA', 'TBA', 'TBA', 'TBA'],
      ['18', 'Mathematics and Statistics Student Society', 'TBA', 'Academic', 'TBA', 'TBA', 'Placeholder – update in Google Sheets', 'TBA', 'TBA', 'TBA', 'TBA', 'TBA'],
      ['19', 'CebuTech Alpha Designers', 'TBA', 'Arts & Culture', 'TBA', 'TBA', 'Placeholder – update in Google Sheets', 'TBA', 'TBA', 'TBA', 'TBA', 'TBA'],
      ['20', 'Pandamonium Esports', 'TBA', 'Recreation', 'TBA', 'TBA', 'Placeholder – update in Google Sheets', 'TBA', 'TBA', 'TBA', 'TBA', 'TBA']
    ]
  },

  Services: {
    headers: ['id', 'name', 'type', 'office', 'fee', 'requirements', 'description'],
    data: [
      ['1', 'Certificate of Registration', 'Document Request', 'Office of the Registrar', 'TBA', 'TBA', 'Placeholder – update in Google Sheets'],
      ['2', 'Transcript of Records', 'Document Request', 'Office of the Registrar', 'TBA', 'TBA', 'Placeholder – update in Google Sheets'],
      ['3', 'Student ID Replacement', 'Document Request', 'Office of the Registrar', 'TBA', 'TBA', 'Placeholder – update in Google Sheets'],
      ['4', 'Scholarship Application', 'Application', 'Scholarship Office', 'TBA', 'TBA', 'Placeholder – update in Google Sheets'],
      ['5', 'Medical Certificate', 'Document Request', 'Medical Clinic', 'TBA', 'TBA', 'Placeholder – update in Google Sheets'],
      ['6', 'Dental Check-up', 'Health Service', 'Dental Clinic', 'TBA', 'TBA', 'Placeholder – update in Google Sheets'],
      ['7', 'Library Services', 'General Service', 'Library', 'TBA', 'TBA', 'Placeholder – update in Google Sheets'],
      ['8', 'Counseling Services', 'General Service', 'Guidance Development Office', 'TBA', 'TBA', 'Placeholder – update in Google Sheets'],
      ['9', 'Graduation Clearance', 'Document Request', 'Office of the Registrar', 'TBA', 'TBA', 'Placeholder – update in Google Sheets'],
      ['10', 'Good Moral Certificate', 'Document Request', 'Office of the Registrar', 'TBA', 'TBA', 'Placeholder – update in Google Sheets']
    ]
  },

  FAQs: {
    headers: ['id', 'question', 'answer', 'category', 'relatedOffice'],
    data: [
      ['1', 'How do I request my Transcript of Records?', 'Placeholder – update in Google Sheets', 'Registrar', 'Office of the Registrar'],
      ['2', 'How do I apply for a scholarship?', 'Placeholder – update in Google Sheets', 'Scholarship', 'Scholarship Office'],
      ['3', 'What do I need for a medical certificate?', 'Placeholder – update in Google Sheets', 'Health', 'Medical Clinic'],
      ['4', 'How do I replace a lost student ID?', 'Placeholder – update in Google Sheets', 'Registrar', 'Office of the Registrar'],
      ['5', 'Where can I borrow library books?', 'Placeholder – update in Google Sheets', 'Library', 'Library']
    ]
  },

  Settings: {
    headers: ['siteName', 'campusName', 'maintenanceMode', 'lastUpdated'],
    data: [
      ['CTU Compass', 'Cebu Technological University – Main Campus', 'FALSE', 'TBA']
    ]
  }
};

/**
 * Returns the Spreadsheet object CTU Compass reads/writes to.
 * Every backend file should call this instead of using
 * SpreadsheetApp.openById() directly, so there's only one
 * place to fix if the ID ever changes.
 */
function getSpreadsheet() {
  if (!SPREADSHEET_ID || SPREADSHEET_ID === 'PASTE_YOUR_SPREADSHEET_ID_HERE') {
    throw new Error('SPREADSHEET_ID has not been set in Data.gs. ' +
      'Paste your Google Sheet ID into the SPREADSHEET_ID variable first.');
  }
  return SpreadsheetApp.openById(SPREADSHEET_ID);
}

/**
 * Creates every required sheet (Offices, Organizations, Services,
 * FAQs, Settings), writes and formats the header row, and inserts
 * the initial CTU Compass dataset.
 *
 * SAFE TO RUN MULTIPLE TIMES:
 *   - If a sheet already exists, it is reused (not recreated).
 *   - If a sheet already has data rows, initial data is NOT
 *     re-inserted, so nothing gets duplicated.
 *
 * Run this function from the Apps Script editor after setting
 * SPREADSHEET_ID above.
 */
function setupDatabase() {
  var ss = getSpreadsheet();
  var summary = [];

  Object.keys(DATABASE_SHEETS).forEach(function (sheetName) {
    var config = DATABASE_SHEETS[sheetName];
    var sheet = ss.getSheetByName(sheetName);
    var createdNew = false;

    if (!sheet) {
      sheet = ss.insertSheet(sheetName);
      createdNew = true;
    }

    ensureHeaders_(sheet, config.headers);
    formatHeaderRow_(sheet, config.headers.length);

    var rowsInserted = insertInitialDataIfEmpty_(sheet, config.headers, config.data);

    summary.push(sheetName + ': ' +
      (createdNew ? 'sheet created, ' : 'sheet already existed, ') +
      (rowsInserted > 0
        ? rowsInserted + ' initial rows inserted.'
        : 'data already present, nothing inserted.'));
  });

  // Remove the default "Sheet1" that new spreadsheets start with, if
  // it's still empty and unused, so the sheet list stays clean.
  removeUnusedDefaultSheet_(ss);

  Logger.log(summary.join('\n'));
  return summary;
}

/**
 * Writes the header row only if it's missing or doesn't match —
 * never overwrites a header row that's already correct.
 */
function ensureHeaders_(sheet, headers) {
  var existingHeaderRange = sheet.getRange(1, 1, 1, headers.length);
  var existingValues = existingHeaderRange.getValues()[0];
  var headersMatch = headers.every(function (h, i) {
    return existingValues[i] === h;
  });

  if (!headersMatch) {
    sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
  }
}

/**
 * Bolds the header row, gives it a background color, and freezes it
 * so it stays visible while scrolling. Safe to call every run.
 */
function formatHeaderRow_(sheet, columnCount) {
  var headerRange = sheet.getRange(1, 1, 1, columnCount);
  headerRange
    .setFontWeight('bold')
    .setBackground('#1a3d7c')
    .setFontColor('#ffffff')
    .setVerticalAlignment('middle');
  sheet.setFrozenRows(1);
  sheet.autoResizeColumns(1, columnCount);
}

/**
 * Inserts the initial dataset ONLY if the sheet currently has no
 * data rows below the header (i.e. getLastRow() === 1 or 0).
 * Returns the number of rows inserted (0 if skipped).
 */
function insertInitialDataIfEmpty_(sheet, headers, data) {
  if (!data || data.length === 0) return 0;

  var lastRow = sheet.getLastRow();
  var hasExistingData = lastRow > 1; // row 1 is the header

  if (hasExistingData) {
    return 0; // Duplicate protection: never re-insert.
  }

  sheet.getRange(2, 1, data.length, headers.length).setValues(data);
  return data.length;
}

/**
 * Deletes the default "Sheet1" Google creates automatically when a
 * new spreadsheet is made, but only if it's empty and not one of
 * our named sheets (so we never delete real data by accident).
 */
function removeUnusedDefaultSheet_(ss) {
  var defaultSheet = ss.getSheetByName('Sheet1');
  if (!defaultSheet) return;
  if (Object.keys(DATABASE_SHEETS).indexOf('Sheet1') !== -1) return;

  var isEmpty = defaultSheet.getLastRow() === 0 && defaultSheet.getLastColumn() === 0;
  // Never delete the only sheet left in a spreadsheet — Sheets won't allow it anyway.
  if (isEmpty && ss.getSheets().length > 1) {
    ss.deleteSheet(defaultSheet);
  }
}

/**
 * Clears ALL data (but not headers) from every CTU Compass sheet.
 * Useful during development if you want to re-test setupDatabase()
 * from scratch. NOT called automatically — run manually if needed.
 */
function resetDatabase_devOnly() {
  var ss = getSpreadsheet();
  Object.keys(DATABASE_SHEETS).forEach(function (sheetName) {
    var sheet = ss.getSheetByName(sheetName);
    if (!sheet) return;
    var lastRow = sheet.getLastRow();
    var lastCol = sheet.getLastColumn();
    if (lastRow > 1) {
      sheet.getRange(2, 1, lastRow - 1, lastCol).clearContent();
    }
  });
  Logger.log('All CTU Compass sheets cleared (headers kept).');
}
 


/* =========================================================
   AUTOMATIC CACHE INVALIDATION
   ========================================================= */

/**
 * Automatically clears the appropriate cache whenever
 * a CTU Compass database sheet is edited directly.
 *
 * IMPORTANT:
 * Create an INSTALLABLE "On edit" trigger for this function.
 */
function onDatabaseEdit(e) {

  if (!e || !e.range) {
    return;
  }

  var sheetName = e.range.getSheet().getName();

  if (sheetName === 'Offices') {
    clearOfficesCache();
  }

  if (sheetName === 'Organizations') {
    clearOrganizationsCache();
  }

  if (sheetName === 'Services') {
    clearServicesCache();
  }

  if (sheetName === 'FAQs') {
    clearFAQsCache();
  }
}

