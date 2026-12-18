/**
 * =========================================================
 * CTU COMPASS — ADMIN.GS
 * =========================================================
 * Secure admin backend.
 *
 * PUBLIC:
 *   - Directory read functions remain available.
 *
 * ADMIN:
 *   - All write operations require a valid temporary
 *     authenticated admin session token.
 * =========================================================
 */


/* =========================================================
   ADMIN CONFIGURATION
   ========================================================= */

var ADMIN_EMAIL =
  'deguzmanayeeshareign@gmail.com';


/*
 * DO NOT store the administrator's actual password here.
 *
 * The first-time password is created through
 * initializeAdminCredentials().
 *
 * Before deploying the secured version, run
 * setupAdminSecurity() once from the Apps Script editor.
 */

var ADMIN_SESSION_DURATION_SECONDS = 1800; // 30 minutes

var ADMIN_SESSION_PREFIX = 'CTU_ADMIN_SESSION_';

var ADMIN_RATE_PREFIX = 'CTU_ADMIN_RATE_';

var ADMIN_MAX_LOGIN_ATTEMPTS = 5;

var ADMIN_RATE_WINDOW_SECONDS = 300; // 5 minutes


/* =========================================================
   WEB APP ENTRY POINT
   ========================================================= */

function doGet(e) {

  /*
   * If your project already has another doGet() for the
   * public Compass, keep that public routing logic there.
   *
   * This admin deployment serves admin.html.
   */

  return HtmlService
    .createTemplateFromFile('admin')
    .evaluate()
    .setTitle('CTU Compass — Admin Dashboard')
    .setXFrameOptionsMode(
      HtmlService.XFrameOptionsMode.ALLOWALL
    );
}


function include(filename) {
  return HtmlService
    .createHtmlOutputFromFile(filename)
    .getContent();
}


/* =========================================================
   SPREADSHEET
   ========================================================= */

function getAdminSpreadsheet_() {
  return getSpreadsheet();
}


/* =========================================================
   ALLOWED SHEETS
   ========================================================= */

function getAllowedAdminSheets_() {
  return [
    'Offices',
    'Organizations',
    'Services',
    'FAQs'
  ];
}


function validateAdminSheet_(sheetName) {

  if (
    getAllowedAdminSheets_().indexOf(sheetName) === -1
  ) {
    throw new Error('Unauthorized sheet operation.');
  }

  return true;
}


/* =========================================================
   PASSWORD HASHING
   ========================================================= */

function hashPassword_(password) {

  var digest = Utilities.computeDigest(
    Utilities.DigestAlgorithm.SHA_256,
    String(password),
    Utilities.Charset.UTF_8
  );

  return digest
    .map(function (byte) {

      var value =
        byte < 0 ? byte + 256 : byte;

      return value
        .toString(16)
        .padStart(2, '0');

    })
    .join('');
}


/* =========================================================
   SECURITY SECRET
   ========================================================= */

/**
 * Creates or retrieves the server-side secret used
 * to sign administrator sessions.
 */
function getAdminSecuritySecret_() {

  var properties =
    PropertiesService.getScriptProperties();

  var secret =
    properties.getProperty(
      'ADMIN_SESSION_SECRET'
    );

  if (!secret) {

    secret =
      Utilities.getUuid() +
      Utilities.getUuid() +
      Utilities.getUuid();

    properties.setProperty(
      'ADMIN_SESSION_SECRET',
      secret
    );
  }

  return secret;
}


/* =========================================================
   INITIAL ADMIN CREDENTIALS
   ========================================================= */

/**
 * Run setupAdminSecurity() ONCE manually from Apps Script.
 *
 * It asks you to create the initial password instead of
 * keeping a password inside source code.
 *
 * IMPORTANT:
 * For the very first setup, use setInitialAdminPassword()
 * from the Apps Script editor.
 */
function setupAdminSecurity() {

  var properties =
    PropertiesService.getScriptProperties();

  properties.setProperty(
    'ADMIN_EMAIL',
    ADMIN_EMAIL
  );

  getAdminSecuritySecret_();

  return {
    success: true,
    email: ADMIN_EMAIL,
    message:
      'Admin security initialized. ' +
      'Run setInitialAdminPassword(password) once.'
  };
}


/**
 * Creates the initial administrator password.
 *
 * RUN THIS MANUALLY FROM THE APPS SCRIPT EDITOR:
 *
 * setInitialAdminPassword
 *
 * Then enter your password when prompted.
 */
function setInitialAdminPassword() {

  var ui = SpreadsheetApp.getUi();

  var response = ui.prompt(
    'Create Admin Password',
    'Enter the new administrator password:',
    ui.ButtonSet.OK_CANCEL
  );

  if (
    response.getSelectedButton() !==
    ui.Button.OK
  ) {
    return {
      success: false,
      message: 'Password setup cancelled.'
    };
  }

  var password =
    String(response.getResponseText() || '');

  if (password.length < 8) {

    throw new Error(
      'Password must contain at least 8 characters.'
    );
  }

  var properties =
    PropertiesService.getScriptProperties();

  properties.setProperty(
    'ADMIN_EMAIL',
    ADMIN_EMAIL
  );

  properties.setProperty(
    'ADMIN_PASSWORD_HASH',
    hashPassword_(password)
  );

  getAdminSecuritySecret_();

  return {
    success: true,
    message:
      'Administrator password created successfully.'
  };
}


/**
 * Ensures admin credentials exist.
 */
function initializeAdminCredentials() {

  var properties =
    PropertiesService.getScriptProperties();

  if (
    !properties.getProperty('ADMIN_EMAIL')
  ) {
    properties.setProperty(
      'ADMIN_EMAIL',
      ADMIN_EMAIL
    );
  }

  getAdminSecuritySecret_();

  return {
    success: true,
    email:
      properties.getProperty('ADMIN_EMAIL')
  };
}


/* =========================================================
   LOGIN RATE LIMITING
   ========================================================= */

function getLoginRateKey_(email) {

  return ADMIN_RATE_PREFIX +
    hashPassword_(
      String(email || '')
        .trim()
        .toLowerCase()
    );
}


function checkLoginRateLimit_(email) {

  var cache =
    CacheService.getScriptCache();

  var key =
    getLoginRateKey_(email);

  var attempts =
    Number(cache.get(key) || 0);

  if (
    attempts >= ADMIN_MAX_LOGIN_ATTEMPTS
  ) {

    throw new Error(
      'Too many login attempts. ' +
      'Please wait a few minutes and try again.'
    );
  }

  cache.put(
    key,
    String(attempts + 1),
    ADMIN_RATE_WINDOW_SECONDS
  );
}


function clearLoginRateLimit_(email) {

  CacheService
    .getScriptCache()
    .remove(
      getLoginRateKey_(email)
    );
}


/* =========================================================
   ADMIN LOGIN
   ========================================================= */

function adminLogin(email, password) {

  initializeAdminCredentials();

  var properties =
    PropertiesService.getScriptProperties();

  var savedEmail =
    properties.getProperty(
      'ADMIN_EMAIL'
    );

  var savedHash =
    properties.getProperty(
      'ADMIN_PASSWORD_HASH'
    );

  var submittedEmail =
    String(email || '')
      .trim()
      .toLowerCase();

  var submittedPassword =
    String(password || '');

  if (
    !savedHash
  ) {

    throw new Error(
      'Admin password has not been configured. ' +
      'Run setInitialAdminPassword() from Apps Script.'
    );
  }

  checkLoginRateLimit_(submittedEmail);

  var submittedHash =
    hashPassword_(
      submittedPassword
    );

  if (
    submittedEmail !==
    String(savedEmail || '')
      .trim()
      .toLowerCase()
  ) {

    return {
      success: false,
      message:
        'Invalid email or password.'
    };
  }

  if (
    submittedHash !== savedHash
  ) {

    return {
      success: false,
      message:
        'Invalid email or password.'
    };
  }

  /*
   * Correct credentials.
   * Reset the failed-login counter.
   */
  clearLoginRateLimit_(
    submittedEmail
  );

  var token =
    createAdminSession_(savedEmail);

  return {
    success: true,
    email: savedEmail,
    token: token,
    expiresIn:
      ADMIN_SESSION_DURATION_SECONDS
  };
}


/* =========================================================
   SESSION TOKEN
   ========================================================= */

function createAdminSession_(email) {

  var token =
    Utilities.getUuid() +
    '-' +
    Utilities.getUuid();

  var session = {
    email: String(email),
    created:
      Date.now(),
    expires:
      Date.now() +
      (
        ADMIN_SESSION_DURATION_SECONDS *
        1000
      )
  };

  var signature =
    signAdminSession_(
      token,
      session
    );

  var payload = {
    session: session,
    signature: signature
  };

  CacheService
    .getScriptCache()
    .put(
      ADMIN_SESSION_PREFIX + token,
      JSON.stringify(payload),
      ADMIN_SESSION_DURATION_SECONDS
    );

  return token;
}


/**
 * Creates a server-side signature for a session.
 */
function signAdminSession_(token, session) {

  var secret =
    getAdminSecuritySecret_();

  var raw =
    token +
    '|' +
    session.email +
    '|' +
    session.created +
    '|' +
    session.expires;

  var signature =
    Utilities.computeHmacSha256Signature(
      raw,
      secret
    );

  return Utilities.base64Encode(
    signature
  );
}


/**
 * Validates an admin token.
 *
 * ALL admin write operations must call this function.
 */
function requireAdminSession_(token) {

  if (
    !token ||
    typeof token !== 'string'
  ) {

    throw new Error(
      'Administrator authentication required.'
    );
  }

  var cached =
    CacheService
      .getScriptCache()
      .get(
        ADMIN_SESSION_PREFIX + token
      );

  if (!cached) {

    throw new Error(
      'Administrator session expired. Please log in again.'
    );
  }

  var payload;

  try {

    payload =
      JSON.parse(cached);

  } catch (error) {

    throw new Error(
      'Invalid administrator session.'
    );
  }

  if (
    !payload ||
    !payload.session ||
    !payload.signature
  ) {

    throw new Error(
      'Invalid administrator session.'
    );
  }

  var session =
    payload.session;

  if (
    Date.now() >=
    Number(session.expires)
  ) {

    CacheService
      .getScriptCache()
      .remove(
        ADMIN_SESSION_PREFIX + token
      );

    throw new Error(
      'Administrator session expired. Please log in again.'
    );
  }

  var expectedSignature =
    signAdminSession_(
      token,
      session
    );

  if (
    expectedSignature !==
    payload.signature
  ) {

    throw new Error(
      'Invalid administrator session.'
    );
  }

  return session;
}


/**
 * Explicit logout.
 */
function adminLogout(token) {

  if (token) {

    CacheService
      .getScriptCache()
      .remove(
        ADMIN_SESSION_PREFIX + token
      );
  }

  return {
    success: true
  };
}


/* =========================================================
   CHANGE PASSWORD
   ========================================================= */

function changeAdminPassword(
  token,
  currentPassword,
  newPassword
) {

  requireAdminSession_(token);

  initializeAdminCredentials();

  var properties =
    PropertiesService.getScriptProperties();

  var currentHash =
    properties.getProperty(
      'ADMIN_PASSWORD_HASH'
    );

  if (
    hashPassword_(
      String(currentPassword || '')
    ) !== currentHash
  ) {

    throw new Error(
      'Current password is incorrect.'
    );
  }

  if (
    String(newPassword || '').length < 8
  ) {

    throw new Error(
      'New password must contain at least 8 characters.'
    );
  }

  properties.setProperty(
    'ADMIN_PASSWORD_HASH',
    hashPassword_(
      String(newPassword)
    )
  );

  /*
   * Changing the password invalidates the current
   * session so the administrator must authenticate again.
   */
  adminLogout(token);

  return {
    success: true,
    message:
      'Password changed successfully. Please log in again.'
  };
}


function getAdminEmail() {

  initializeAdminCredentials();

  return PropertiesService
    .getScriptProperties()
    .getProperty('ADMIN_EMAIL');
}


/* =========================================================
   DASHBOARD DATA
   ========================================================= */

/**
 * Dashboard reads are protected too.
 *
 * This prevents someone from directly calling the
 * admin dashboard endpoint without authenticating.
 */
function getAdminDashboardData(token) {

  requireAdminSession_(token);

  var ss =
    getAdminSpreadsheet_();

  var offices =
    getSheetRecords_(
      ss,
      'Offices'
    );

  var organizations =
    getSheetRecords_(
      ss,
      'Organizations'
    );

  var services =
    getSheetRecords_(
      ss,
      'Services'
    );

  var faqs =
    getSheetRecords_(
      ss,
      'FAQs'
    );

  return {
    offices: offices,
    organizations: organizations,
    services: services,
    faqs: faqs,
    dropdowns:
      getAdminDropdownData_(
        offices,
        organizations,
        faqs,
        services
      )
  };
}


function getAdminDropdownData_(
  offices,
  organizations,
  faqs,
  services
) {

  var buildings = [];
  var floors = [];
  var officeNames = [];
  var colleges = [];
  var categories = [];
  var faqCategories = [];
  var serviceNames = [];
  var faqQuestions = [];

  (offices || []).forEach(
    function (office) {

      if (
        office.building &&
        office.building !== 'TBA'
      ) {
        addUnique_(
          buildings,
          office.building
        );
      }

      if (
        office.floor &&
        office.floor !== 'TBA'
      ) {
        addUnique_(
          floors,
          office.floor
        );
      }

      if (office.name) {
        addUnique_(
          officeNames,
          office.name
        );
      }
    }
  );

  (organizations || []).forEach(
    function (org) {

      if (
        org.college &&
        org.college !== 'TBA'
      ) {
        addUnique_(
          colleges,
          org.college
        );
      }

      if (
        org.category &&
        org.category !== 'TBA'
      ) {
        addUnique_(
          categories,
          org.category
        );
      }
    }
  );

  (faqs || []).forEach(
    function (faq) {

      if (
        faq.category &&
        faq.category !== 'TBA'
      ) {
        addUnique_(
          faqCategories,
          faq.category
        );
      }

      if (faq.question) {
        addUnique_(
          faqQuestions,
          faq.question
        );
      }
    }
  );

  (services || []).forEach(
    function (service) {

      if (service.name) {
        addUnique_(
          serviceNames,
          service.name
        );
      }
    }
  );

  return {
    buildings: buildings.sort(),
    floors: floors.sort(),
    offices: officeNames.sort(),
    colleges: colleges.sort(),
    categories: categories.sort(),
    faqCategories: faqCategories.sort(),
    serviceNames: serviceNames.sort(),
    faqQuestions: faqQuestions.sort()
  };
}


function addUnique_(array, value) {

  var text =
    String(value).trim();

  if (
    text &&
    array.indexOf(text) === -1
  ) {
    array.push(text);
  }
}


/* =========================================================
   GET SHEET RECORDS
   ========================================================= */

function getSheetRecords_(
  ss,
  sheetName
) {

  validateAdminSheet_(
    sheetName
  );

  var sheet =
    ss.getSheetByName(sheetName);

  if (!sheet) {

    throw new Error(
      'Sheet "' +
      sheetName +
      '" was not found.'
    );
  }

  var lastRow =
    sheet.getLastRow();

  var lastColumn =
    sheet.getLastColumn();

  if (
    lastRow < 2 ||
    lastColumn < 1
  ) {
    return [];
  }

  var values =
    sheet
      .getRange(
        1,
        1,
        lastRow,
        lastColumn
      )
      .getDisplayValues();

  var headers =
    values[0].map(
      function (header) {
        return String(
          header || ''
        ).trim();
      }
    );

  var records = [];

  for (
    var i = 1;
    i < values.length;
    i++
  ) {

    var row =
      values[i];

    var hasData =
      row.some(
        function (cell) {
          return String(
            cell || ''
          ).trim() !== '';
        }
      );

    if (!hasData) continue;

    var record = {
      _row: i + 1
    };

    headers.forEach(
      function (
        header,
        columnIndex
      ) {

        if (header) {
          record[header] =
            row[columnIndex];
        }
      }
    );

    if (
      sheetName === 'Offices'
    ) {
      record.status =
        calculateOfficeStatus_(
          record
        );
    }

    records.push(record);
  }

  return records;
}


/* =========================================================
   GET HEADERS
   ========================================================= */

function getAdminHeaders(
  token,
  sheetName
) {

  requireAdminSession_(token);

  validateAdminSheet_(
    sheetName
  );

  var ss =
    getAdminSpreadsheet_();

  var sheet =
    ss.getSheetByName(sheetName);

  if (!sheet) {

    throw new Error(
      'Sheet "' +
      sheetName +
      '" was not found.'
    );
  }

  var lastColumn =
    sheet.getLastColumn();

  if (lastColumn < 1) {
    return [];
  }

  return sheet
    .getRange(
      1,
      1,
      1,
      lastColumn
    )
    .getDisplayValues()[0]
    .map(
      function (header) {
        return String(
          header || ''
        ).trim();
      }
    );
}


/* =========================================================
   OFFICE STATUS
   ========================================================= */

function calculateOfficeStatus_(
  office
) {

  if (
    !office ||
    !office.daysOpen ||
    !office.openingTime ||
    !office.closingTime
  ) {
    return 'Closed';
  }

  var now =
    new Date();

  var day =
    Utilities.formatDate(
      now,
      Session.getScriptTimeZone(),
      'EEEE'
    );

  var currentTime =
    Utilities.formatDate(
      now,
      Session.getScriptTimeZone(),
      'HH:mm'
    );

  var days =
    String(
      office.daysOpen
    )
      .toLowerCase()
      .replace(/–/g, '-')
      .replace(/—/g, '-');

  if (
    !isDayIncluded_(
      days,
      day.toLowerCase()
    )
  ) {
    return 'Closed';
  }

  var opening =
    normalizeTime_(
      office.openingTime
    );

  var closing =
    normalizeTime_(
      office.closingTime
    );

  if (!opening || !closing) {
    return 'Closed';
  }

  return (
    currentTime >= opening &&
    currentTime < closing
  )
    ? 'Open'
    : 'Closed';
}


function isDayIncluded_(
  days,
  currentDay
) {

  var shortNames = {
    sun: 'sunday',
    mon: 'monday',
    tue: 'tuesday',
    wed: 'wednesday',
    thu: 'thursday',
    fri: 'friday',
    sat: 'saturday'
  };

  var fullDays = [
    'sunday',
    'monday',
    'tuesday',
    'wednesday',
    'thursday',
    'friday',
    'saturday'
  ];

  if (
    days.indexOf('daily') !== -1
  ) {
    return true;
  }

  if (
    days.indexOf('monday-friday') !== -1
  ) {

    return [
      'monday',
      'tuesday',
      'wednesday',
      'thursday',
      'friday'
    ].indexOf(currentDay) !== -1;
  }

  if (
    days.indexOf('monday-saturday') !== -1
  ) {

    return fullDays
      .slice(1, 6)
      .indexOf(currentDay) !== -1;
  }

  var pieces =
    days
      .replace(/\s+/g, '')
      .split(',');

  return pieces.some(
    function (piece) {

      if (
        piece === currentDay
      ) {
        return true;
      }

      return (
        shortNames[piece] ===
        currentDay
      );
    }
  );
}


function normalizeTime_(value) {

  if (
    value === null ||
    value === undefined
  ) {
    return '';
  }

  var text =
    String(value)
      .trim()
      .toLowerCase();

  if (!text) {
    return '';
  }

  var ampm =
    text.match(
      /^(\d{1,2}):(\d{2})\s*(am|pm)$/
    );

  if (ampm) {

    var hour =
      Number(ampm[1]);

    var minute =
      Number(ampm[2]);

    if (
      ampm[3] === 'pm' &&
      hour !== 12
    ) {
      hour += 12;
    }

    if (
      ampm[3] === 'am' &&
      hour === 12
    ) {
      hour = 0;
    }

    return (
      String(hour).padStart(2, '0') +
      ':' +
      String(minute).padStart(2, '0')
    );
  }

  var normal =
    text.match(
      /^(\d{1,2}):(\d{2})$/
    );

  if (normal) {

    return (
      String(
        Number(normal[1])
      ).padStart(2, '0') +
      ':' +
      normal[2]
    );
  }

  return '';
}


/* =========================================================
   ADD RECORD
   ========================================================= */

function adminAddRecord(
  token,
  sheetName,
  data
) {

  requireAdminSession_(token);

  validateAdminSheet_(
    sheetName
  );

  if (
    !data ||
    typeof data !== 'object'
  ) {
    throw new Error(
      'Invalid record data.'
    );
  }

  var ss =
    getAdminSpreadsheet_();

  var sheet =
    ss.getSheetByName(sheetName);

  if (!sheet) {

    throw new Error(
      'Sheet "' +
      sheetName +
      '" was not found.'
    );
  }

  var headers =
    getAdminHeaders(
      token,
      sheetName
    );

  if (
    headers.indexOf('id') !== -1 &&
    (
      !data.id ||
      String(data.id).trim() === ''
    )
  ) {

    data.id =
      generateNextId_(
        sheet,
        headers.indexOf('id') + 1
      );
  }

  if (
    sheetName === 'Offices' &&
    headers.indexOf('status') !== -1
  ) {

    data.status =
      calculateOfficeStatus_(
        data
      );
  }

  var row =
    headers.map(
      function (header) {

        if (
          data[header] === undefined ||
          data[header] === null
        ) {
          return '';
        }

        return String(
          data[header]
        );
      }
    );

  sheet.appendRow(row);

  SpreadsheetApp.flush();

  clearAdminCaches_(
    sheetName
  );

  return {
    success: true,
    message:
      'Record added successfully.'
  };
}


function generateNextId_(
  sheet,
  idColumn
) {

  var lastRow =
    sheet.getLastRow();

  if (lastRow < 2) {
    return '1';
  }

  var values =
    sheet
      .getRange(
        2,
        idColumn,
        lastRow - 1,
        1
      )
      .getValues();

  var maxId = 0;

  values.forEach(
    function (row) {

      var number =
        Number(row[0]);

      if (
        !isNaN(number) &&
        number > maxId
      ) {
        maxId = number;
      }
    }
  );

  return String(
    maxId + 1
  );
}


/* =========================================================
   UPDATE RECORD
   ========================================================= */

function adminUpdateRecord(
  token,
  sheetName,
  rowNumber,
  data
) {

  requireAdminSession_(token);

  validateAdminSheet_(
    sheetName
  );

  rowNumber =
    Number(rowNumber);

  if (
    !Number.isInteger(rowNumber) ||
    rowNumber < 2
  ) {
    throw new Error(
      'Invalid row number.'
    );
  }

  if (
    !data ||
    typeof data !== 'object'
  ) {
    throw new Error(
      'Invalid record data.'
    );
  }

  var ss =
    getAdminSpreadsheet_();

  var sheet =
    ss.getSheetByName(sheetName);

  if (!sheet) {

    throw new Error(
      'Sheet "' +
      sheetName +
      '" was not found.'
    );
  }

  if (
    rowNumber >
    sheet.getLastRow()
  ) {

    throw new Error(
      'The requested record does not exist.'
    );
  }

  var headers =
    getAdminHeaders(
      token,
      sheetName
    );

  var existingRow =
    sheet
      .getRange(
        rowNumber,
        1,
        1,
        headers.length
      )
      .getValues()[0];

  headers.forEach(
    function (
      header,
      index
    ) {

      if (
        Object.prototype
          .hasOwnProperty
          .call(data, header)
      ) {

        existingRow[index] =
          (
            data[header] === null ||
            data[header] === undefined
          )
            ? ''
            : data[header];
      }
    }
  );

  if (
    sheetName === 'Offices' &&
    headers.indexOf('status') !== -1
  ) {

    var office = {};

    headers.forEach(
      function (
        header,
        index
      ) {
        office[header] =
          existingRow[index];
      }
    );

    existingRow[
      headers.indexOf('status')
    ] =
      calculateOfficeStatus_(
        office
      );
  }

  sheet
    .getRange(
      rowNumber,
      1,
      1,
      headers.length
    )
    .setValues([
      existingRow
    ]);

  SpreadsheetApp.flush();

  clearAdminCaches_(
    sheetName
  );

  return {
    success: true,
    message:
      'Record updated successfully.'
  };
}


/* =========================================================
   DELETE RECORD
   ========================================================= */

function adminDeleteRecord(
  token,
  sheetName,
  rowNumber
) {

  requireAdminSession_(token);

  validateAdminSheet_(
    sheetName
  );

  rowNumber =
    Number(rowNumber);

  if (
    !Number.isInteger(rowNumber) ||
    rowNumber < 2
  ) {
    throw new Error(
      'Invalid row number.'
    );
  }

  var ss =
    getAdminSpreadsheet_();

  var sheet =
    ss.getSheetByName(sheetName);

  if (!sheet) {

    throw new Error(
      'Sheet "' +
      sheetName +
      '" was not found.'
    );
  }

  if (
    rowNumber >
    sheet.getLastRow()
  ) {

    throw new Error(
      'The requested record does not exist.'
    );
  }

  sheet.deleteRow(
    rowNumber
  );

  SpreadsheetApp.flush();

  clearAdminCaches_(
    sheetName
  );

  return {
    success: true,
    message:
      'Record deleted successfully.'
  };
}


/* =========================================================
   DELETE MULTIPLE RECORDS
   ========================================================= */

function adminDeleteMultipleRecords(
  token,
  sheetName,
  rowNumbers
) {

  requireAdminSession_(token);

  validateAdminSheet_(
    sheetName
  );

  if (
    !Array.isArray(rowNumbers)
  ) {

    throw new Error(
      'Invalid row list.'
    );
  }

  var ss =
    getAdminSpreadsheet_();

  var sheet =
    ss.getSheetByName(sheetName);

  if (!sheet) {

    throw new Error(
      'Sheet "' +
      sheetName +
      '" not found.'
    );
  }

  var rows =
    rowNumbers
      .map(Number)
      .filter(
        function (r) {
          return r > 1;
        }
      )
      .filter(
        function (r, index, arr) {
          return arr.indexOf(r) === index;
        }
      )
      .sort(
        function (a, b) {
          return b - a;
        }
      );

  rows.forEach(
    function (rowNumber) {

      if (
        rowNumber <=
        sheet.getLastRow()
      ) {
        sheet.deleteRow(
          rowNumber
        );
      }
    }
  );

  SpreadsheetApp.flush();

  clearAdminCaches_(
    sheetName
  );

  return {
    success: true,
    message:
      rows.length +
      ' record(s) deleted successfully.'
  };
}


/* =========================================================
   RENUMBER IDS
   ========================================================= */

function adminRenumberIds(
  token,
  sheetName
) {

  requireAdminSession_(token);

  validateAdminSheet_(
    sheetName
  );

  var ss =
    getAdminSpreadsheet_();

  var sheet =
    ss.getSheetByName(sheetName);

  if (!sheet) {

    return {
      success: false,
      message:
        'Sheet not found.'
    };
  }

  var lastRow =
    sheet.getLastRow();

  for (
    var i = 2;
    i <= lastRow;
    i++
  ) {

    sheet
      .getRange(i, 1)
      .setValue(i - 1);
  }

  SpreadsheetApp.flush();

  clearAdminCaches_(
    sheetName
  );

  return {
    success: true,
    message:
      'IDs renumbered successfully.'
  };
}


/* =========================================================
   GET ONE ADMIN RECORD
   ========================================================= */

function getAdminRecord(
  token,
  sheetName,
  rowNumber
) {

  requireAdminSession_(token);

  validateAdminSheet_(
    sheetName
  );

  rowNumber =
    Number(rowNumber);

  if (
    !Number.isInteger(rowNumber) ||
    rowNumber < 2
  ) {

    throw new Error(
      'Invalid row number.'
    );
  }

  var ss =
    getAdminSpreadsheet_();

  var sheet =
    ss.getSheetByName(sheetName);

  if (!sheet) {

    throw new Error(
      'Sheet "' +
      sheetName +
      '" was not found.'
    );
  }

  if (
    rowNumber >
    sheet.getLastRow()
  ) {

    throw new Error(
      'The requested record does not exist.'
    );
  }

  var headers =
    getAdminHeaders(
      token,
      sheetName
    );

  var values =
    sheet
      .getRange(
        rowNumber,
        1,
        1,
        headers.length
      )
      .getDisplayValues()[0];

  var record = {
    _row: rowNumber
  };

  headers.forEach(
    function (
      header,
      index
    ) {

      if (header) {
        record[header] =
          values[index];
      }
    }
  );

  if (
    sheetName === 'Offices'
  ) {

    record.status =
      calculateOfficeStatus_(
        record
      );
  }

  return record;
}


/* =========================================================
   CACHE INVALIDATION
   ========================================================= */

function clearAdminCaches_(
  sheetName
) {

  try {

    if (
      sheetName === 'Offices' &&
      typeof clearOfficesCache ===
      'function'
    ) {
      clearOfficesCache();
    }

    if (
      sheetName === 'Organizations' &&
      typeof clearOrganizationsCache ===
      'function'
    ) {
      clearOrganizationsCache();
    }

    if (
      sheetName === 'Services' &&
      typeof clearServicesCache ===
      'function'
    ) {
      clearServicesCache();
    }

    if (
      sheetName === 'FAQs' &&
      typeof clearFAQsCache ===
      'function'
    ) {
      clearFAQsCache();
    }

  } catch (error) {

    Logger.log(
      'Cache clear warning: ' +
      error.message
    );
  }
}


/* =========================================================
   ADD DROPDOWN VALUE
   ========================================================= */

function adminAddDropdownValue(
  token,
  sheetName,
  field,
  value
) {

  requireAdminSession_(token);

  validateAdminSheet_(
    sheetName
  );

  value =
    String(value || '').trim();

  if (!value) {

    throw new Error(
      'The value cannot be empty.'
    );
  }

  var ss =
    getAdminSpreadsheet_();

  var fieldMap = {

    building: {
      sheet: 'Offices',
      column: 'building'
    },

    floor: {
      sheet: 'Offices',
      column: 'floor'
    },

    office: {
      sheet: 'Offices',
      column: 'name'
    },

    relatedOffice: {
      sheet: 'Offices',
      column: 'name'
    },

    college: {
      sheet: 'Organizations',
      column: 'college'
    },

    category: {
      sheet: sheetName,
      column: 'category'
    },

    services: {
      sheet: 'Services',
      column: 'name'
    },

    service: {
      sheet: 'Services',
      column: 'name'
    },

    serviceName: {
      sheet: 'Services',
      column: 'name'
    },

    faqs: {
      sheet: 'FAQs',
      column: 'question'
    },

    faq: {
      sheet: 'FAQs',
      column: 'question'
    },

    faqQuestion: {
      sheet: 'FAQs',
      column: 'question'
    }
  };

  var mapping =
    fieldMap[field];

  var targetSheetName =
    mapping &&
    mapping.sheet
      ? mapping.sheet
      : sheetName;

  var targetColumn =
    mapping &&
    mapping.column
      ? mapping.column
      : field;

  validateAdminSheet_(
    targetSheetName
  );

  var targetSheet =
    ss.getSheetByName(
      targetSheetName
    );

  if (!targetSheet) {

    throw new Error(
      'Sheet "' +
      targetSheetName +
      '" not found.'
    );
  }

  var targetHeaders =
    getAdminHeaders(
      token,
      targetSheetName
    );

  var columnIndex =
    targetHeaders.indexOf(
      targetColumn
    );

  if (columnIndex === -1) {

    throw new Error(
      'Column "' +
      targetColumn +
      '" was not found in the "' +
      targetSheetName +
      '" sheet. Available columns: ' +
      targetHeaders.join(', ')
    );
  }

  var lastRow =
    targetSheet.getLastRow();

  if (lastRow >= 2) {

    var existingValues =
      targetSheet
        .getRange(
          2,
          columnIndex + 1,
          lastRow - 1,
          1
        )
        .getDisplayValues();

    var duplicate =
      existingValues.some(
        function (row) {

          return String(
            row[0] || ''
          )
            .trim()
            .toLowerCase() ===
            value.toLowerCase();
        }
      );

    if (duplicate) {

      return {
        success: true,
        alreadyExists: true,
        value: value,
        message:
          '"' +
          value +
          '" already exists.'
      };
    }
  }

  var newRow =
    new Array(
      targetHeaders.length
    ).fill('');

  newRow[columnIndex] =
    value;

  targetSheet.appendRow(
    newRow
  );

  SpreadsheetApp.flush();

  clearAdminCaches_(
    targetSheetName
  );

  return {
    success: true,
    alreadyExists: false,
    value: value,
    sheet: targetSheetName,
    column: targetColumn,
    message:
      '"' +
      value +
      '" was saved successfully.'
  };
}


/* =========================================================
   TESTS
   ========================================================= */

function testAdminConnection() {

  var ss =
    getAdminSpreadsheet_();

  var result = {
    spreadsheetName:
      ss.getName(),

    spreadsheetId:
      ss.getId(),

    sheets: []
  };

  ss.getSheets().forEach(
    function (sheet) {

      result.sheets.push({
        name:
          sheet.getName(),

        rows:
          sheet.getLastRow(),

        columns:
          sheet.getLastColumn()
      });
    }
  );

  Logger.log(
    JSON.stringify(
      result,
      null,
      2
    )
  );

  return result;
}