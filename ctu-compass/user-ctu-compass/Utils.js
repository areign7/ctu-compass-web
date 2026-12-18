/**
 * =========================================================
 * CTU COMPASS — Utils.gs
 * =========================================================
 * Shared helper functions used across the backend.
 * =========================================================
 */

var CACHE_DURATION_SECONDS = 600;


/**
 * Reads an entire sheet in one batched call and converts
 * rows into plain objects keyed by the header row.
 */
function readSheetAsObjects_(sheetName) {
  var ss = getSpreadsheet();
  var sheet = ss.getSheetByName(sheetName);

  if (!sheet) {
    throw new Error(
      'Sheet "' + sheetName + '" was not found. ' +
      'Run setupDatabase() in Data.gs first.'
    );
  }

  var lastRow = sheet.getLastRow();
  var lastCol = sheet.getLastColumn();

  if (lastRow < 2 || lastCol < 1) return [];

  var values = sheet.getRange(1, 1, lastRow, lastCol).getValues();
  var headers = values[0];
  var rows = values.slice(1);

  return rows
    .filter(function (row) {
      return row.some(function (cell) {
        return cell !== '' && cell !== null;
      });
    })
    .map(function (row) {
      var obj = {};

      headers.forEach(function (header, i) {
        obj[header] = row[i];
      });

      return obj;
    });
}


/**
 * Reads JSON data from Script Cache.
 */
function getFromCache_(key) {
  var cached = CacheService.getScriptCache().get(key);

  if (!cached) return null;

  try {
    return JSON.parse(cached);
  } catch (err) {
    return null;
  }
}


/**
 * Stores JSON data in Script Cache.
 */
function putInCache_(key, value) {
  var json = JSON.stringify(value);

  if (json.length > 100000) {
    Logger.log(
      'Skipped caching "' +
      key +
      '" — payload too large (' +
      json.length +
      ' bytes).'
    );

    return;
  }

  CacheService
    .getScriptCache()
    .put(key, json, CACHE_DURATION_SECONDS);
}


/**
 * Removes one or more cache keys.
 */
function removeFromCache_(keys) {
  var list = Array.isArray(keys) ? keys : [keys];

  CacheService
    .getScriptCache()
    .removeAll(list);
}


/**
 * Safely escapes HTML special characters.
 *
 * IMPORTANT:
 * This is intentionally done server-side before data
 * is ever treated as HTML.
 */
function escapeHtml_(value) {
  if (value === null || value === undefined) {
    return '';
  }

  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}


/**
 * Centralized error logging.
 */
function logError_(context, err) {
  Logger.log(
    '[' +
    context +
    '] ' +
    (err && err.message ? err.message : err)
  );
}


/**
 * Converts a Google Sheets Date/time object or text
 * into a consistent h:mm AM/PM string.
 */
function formatTimeValue_(value) {
  if (
    value === null ||
    value === undefined ||
    value === ''
  ) {
    return '';
  }

  if (
    Object.prototype.toString.call(value) ===
    '[object Date]'
  ) {
    if (isNaN(value.getTime())) return '';

    return Utilities.formatDate(
      value,
      Session.getScriptTimeZone(),
      'h:mm a'
    );
  }

  return String(value).trim();
}