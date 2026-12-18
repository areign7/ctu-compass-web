/**
 * =========================================================
 * CTU COMPASS — DATA.GS
 * =========================================================
 */

var SPREADSHEET_ID =
  '1ltfLQFRqoCwL2Tx_ec6osC3QslWelY_lUeuZ4xqPMo0';


/* =========================================================
   DATABASE SCHEMA
   ========================================================= */

var DATABASE_SHEETS = {

  /* =======================================================
     OFFICES
     ======================================================= */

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
    'related',
    'faqs'
  ],

    data: [

      [
        '1',
        'Office of the University President',
        'TBA',
        'TBA',
        '08:00',
        '17:00',
        'Monday-Friday',
        'TBA',
        'Open',
        'Placeholder – update in Google Sheets',
        'TBA',
        'TBA',
        'TBA',
        'TBA',
        'TBA'
      ],

      [
        '2',
        "Campus Director's Office",
        'TBA',
        'TBA',
        '08:00',
        '17:00',
        'Monday-Friday',
        'TBA',
        'Open',
        'Placeholder – update in Google Sheets',
        'TBA',
        'TBA',
        'TBA',
        'TBA',
        'TBA'
      ],

      [
        '3',
        'Office of the Registrar',
        'TBA',
        'TBA',
        '08:00',
        '17:00',
        'Monday-Friday',
        'TBA',
        'Open',
        'Placeholder – update in Google Sheets',
        'TBA',
        'TBA',
        'TBA',
        'TBA',
        'TBA'
      ],

      [
        '4',
        'Scholarship Office',
        'TBA',
        'TBA',
        '08:00',
        '17:00',
        'Monday-Friday',
        'TBA',
        'Open',
        'Placeholder – update in Google Sheets',
        'TBA',
        'TBA',
        'TBA',
        'TBA',
        'TBA'
      ],

      [
        '5',
        'Student Affairs Office',
        'TBA',
        'TBA',
        '08:00',
        '17:00',
        'Monday-Friday',
        'TBA',
        'Open',
        'Placeholder – update in Google Sheets',
        'TBA',
        'TBA',
        'TBA',
        'TBA',
        'TBA'
      ],

      [
        '6',
        'Medical Clinic',
        'TBA',
        'TBA',
        '08:00',
        '17:00',
        'Monday-Friday',
        'TBA',
        'Open',
        'Placeholder – update in Google Sheets',
        'TBA',
        'TBA',
        'TBA',
        'TBA',
        'TBA'
      ],

      [
        '7',
        'Dental Clinic',
        'TBA',
        'TBA',
        '08:00',
        '17:00',
        'Monday-Friday',
        'TBA',
        'Open',
        'Placeholder – update in Google Sheets',
        'TBA',
        'TBA',
        'TBA',
        'TBA',
        'TBA'
      ],

      [
        '8',
        'Library',
        'TBA',
        'TBA',
        '08:00',
        '17:00',
        'Monday-Friday',
        'TBA',
        'Open',
        'Placeholder – update in Google Sheets',
        'TBA',
        'TBA',
        'TBA',
        'TBA',
        'TBA'
      ],

      [
        '9',
        "Cashier's Office",
        'TBA',
        'TBA',
        '08:00',
        '17:00',
        'Monday-Friday',
        'TBA',
        'Open',
        'Placeholder – update in Google Sheets',
        'TBA',
        'TBA',
        'TBA',
        'TBA',
        'TBA'
      ],

      [
        '10',
        'Accounting Office',
        'TBA',
        'TBA',
        '08:00',
        '17:00',
        'Monday-Friday',
        'TBA',
        'Open',
        'Placeholder – update in Google Sheets',
        'TBA',
        'TBA',
        'TBA',
        'TBA',
        'TBA'
      ]

    ]

  },


  /* =======================================================
     ORGANIZATIONS
     ======================================================= */

  Organizations: {

    headers: [
      'id',
      'name',
      'acronym',
      'category',
      'advocacy',
      'contact',
      'description',
      'history',
      'whoCanJoin',
      'college',
      'facebook',
      'logo'
    ],

    data: []

  },


  /* =======================================================
     SERVICES
     ======================================================= */

  Services: {

    headers: [
      'id',
      'name',
      'type',
      'office',
      'fee',
      'requirements',
      'description'
    ],

    data: []

  },


  /* =======================================================
     FAQS
     ======================================================= */

  FAQs: {

    headers: [
      'id',
      'question',
      'answer',
      'category',
      'relatedOffice'
    ],

    data: []

  },


  /* =======================================================
     SETTINGS
     ======================================================= */

  Settings: {

    headers: [
      'siteName',
      'campusName',
      'maintenanceMode',
      'lastUpdated'
    ],

    data: [

      [
        'CTU Compass',
        'Cebu Technological University – Main Campus',
        'FALSE',
        'TBA'
      ]

    ]

  }

};


/* =========================================================
   GET SPREADSHEET
   ========================================================= */

function getSpreadsheet() {

  if (
    !SPREADSHEET_ID ||
    SPREADSHEET_ID ===
      'PASTE_YOUR_SPREADSHEET_ID_HERE'
  ) {

    throw new Error(
      'SPREADSHEET_ID is not configured in Data.gs.'
    );

  }

  return SpreadsheetApp
    .openById(
      SPREADSHEET_ID
    );

}


/* =========================================================
   SETUP DATABASE
   ========================================================= */

function setupDatabase() {

  var ss =
    getSpreadsheet();

  var summary = [];

  Object.keys(
    DATABASE_SHEETS
  ).forEach(
    function(sheetName) {

      var config =
        DATABASE_SHEETS[
          sheetName
        ];

      var sheet =
        ss.getSheetByName(
          sheetName
        );

      var created =
        false;

      if (!sheet) {

        sheet =
          ss.insertSheet(
            sheetName
          );

        created =
          true;

      }

      ensureHeaders_(
        sheet,
        config.headers
      );

      formatHeaderRow_(
        sheet,
        config.headers.length
      );

      var inserted =
        insertInitialDataIfEmpty_(
          sheet,
          config.headers,
          config.data
        );

      summary.push(
        sheetName +
        ': ' +
        (
          created
            ? 'created'
            : 'already exists'
        ) +
        ', ' +
        (
          inserted > 0
            ? inserted +
              ' rows inserted'
            : 'existing data preserved'
        )
      );

    }
  );

  removeUnusedDefaultSheet_(
    ss
  );

  Logger.log(
    summary.join('\n')
  );

  return summary;

}


/* =========================================================
   ENSURE HEADERS
   ========================================================= */

function ensureHeaders_(
  sheet,
  headers
) {

  if (
    sheet.getMaxColumns() <
    headers.length
  ) {

    sheet.insertColumnsAfter(
      sheet.getMaxColumns(),
      headers.length -
      sheet.getMaxColumns()
    );

  }

  var range =
    sheet.getRange(
      1,
      1,
      1,
      headers.length
    );

  var existing =
    range.getValues()[0];

  var matches =
    headers.every(
      function(
        header,
        index
      ) {

        return (
          existing[index] ===
          header
        );

      }
    );

  if (!matches) {

    range.setValues([
      headers
    ]);

  }

}


/* =========================================================
   FORMAT HEADER
   ========================================================= */

function formatHeaderRow_(
  sheet,
  columnCount
) {

  var range =
    sheet.getRange(
      1,
      1,
      1,
      columnCount
    );

  range
    .setFontWeight('bold')
    .setBackground('#1a3d7c')
    .setFontColor('#ffffff')
    .setVerticalAlignment(
      'middle'
    );

  sheet.setFrozenRows(
    1
  );

  sheet.autoResizeColumns(
    1,
    columnCount
  );

}


/* =========================================================
   INSERT INITIAL DATA
   ========================================================= */

function insertInitialDataIfEmpty_(
  sheet,
  headers,
  data
) {

  if (
    !data ||
    data.length === 0
  ) {

    return 0;

  }

  var lastRow =
    sheet.getLastRow();

  var hasRealData =
    false;

  if (
    lastRow > 1
  ) {

    var existingRows =
      sheet
        .getRange(
          2,
          1,
          lastRow - 1,
          headers.length
        )
        .getDisplayValues();

    hasRealData =
      existingRows.some(
        function(row) {

          return row.some(
            function(cell) {

              return (
                String(cell)
                  .trim() !== ''
              );

            }
          );

        }
      );

  }

  if (hasRealData) {

    return 0;

  }

  sheet
    .getRange(
      2,
      1,
      data.length,
      headers.length
    )
    .setValues(
      data
    );

  return data.length;

}


/* =========================================================
   REMOVE DEFAULT SHEET
   ========================================================= */

function removeUnusedDefaultSheet_(
  ss
) {

  var sheet =
    ss.getSheetByName(
      'Sheet1'
    );

  if (!sheet) {
    return;
  }

  if (
    Object.keys(
      DATABASE_SHEETS
    ).indexOf(
      'Sheet1'
    ) !== -1
  ) {

    return;

  }

  var empty =
    sheet.getLastRow() === 0 &&
    sheet.getLastColumn() === 0;

  if (
    empty &&
    ss.getSheets().length > 1
  ) {

    ss.deleteSheet(
      sheet
    );

  }

}


/* =========================================================
   TEST DATABASE CONNECTION
   ========================================================= */

function testDatabaseConnection() {

  var ss =
    getSpreadsheet();

  Logger.log(
    'Spreadsheet name: ' +
    ss.getName()
  );

  Logger.log(
    'Spreadsheet ID: ' +
    ss.getId()
  );

  ss.getSheets()
    .forEach(
      function(sheet) {

        Logger.log(
          sheet.getName() +
          ' | rows: ' +
          sheet.getLastRow() +
          ' | columns: ' +
          sheet.getLastColumn()
        );

      }
    );

}


/* =========================================================
   TEST RECORD COUNTS
   ========================================================= */

function testDatabaseRecords() {

  var ss =
    getSpreadsheet();

  Object.keys(
    DATABASE_SHEETS
  ).forEach(
    function(sheetName) {

      var sheet =
        ss.getSheetByName(
          sheetName
        );

      if (!sheet) {

        Logger.log(
          sheetName +
          ': SHEET NOT FOUND'
        );

        return;

      }

      var lastRow =
        sheet.getLastRow();

      var recordCount =
        Math.max(
          0,
          lastRow - 1
        );

      Logger.log(
        sheetName +
        ': ' +
        recordCount +
        ' record(s)'
      );

    }
  );

}


/* =========================================================
   DEVELOPMENT RESET
   ========================================================= */

function resetDatabase_devOnly() {

  var ss =
    getSpreadsheet();

  Object.keys(
    DATABASE_SHEETS
  ).forEach(
    function(sheetName) {

      var sheet =
        ss.getSheetByName(
          sheetName
        );

      if (!sheet) {
        return;
      }

      var lastRow =
        sheet.getLastRow();

      var lastColumn =
        sheet.getLastColumn();

      if (
        lastRow > 1
      ) {

        sheet
          .getRange(
            2,
            1,
            lastRow - 1,
            lastColumn
          )
          .clearContent();

      }

    }
  );

  Logger.log(
    'CTU Compass database cleared. Headers preserved.'
  );

}