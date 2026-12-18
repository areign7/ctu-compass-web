/**
 * CTU COMPASS — Utils.gs
 * ----------------------------------------------------
 * Shared helper functions used across every backend file.
 * Nothing here talks to the frontend directly — these are
 * internal building blocks for Offices.gs, Organizations.gs,
 * Services.gs, FAQs.gs, and Search.gs.
 */

// How long cached data stays valid before being re-read from Sheets.
// 21600 seconds = 6 hours. CacheService's own hard limit is 6 hours max.
var CACHE_DURATION_SECONDS = 21600;

/**
 * Reads an ENTIRE sheet in a single call (one read, not one per row)
 * and converts it into an array of plain objects keyed by the header
 * row. This is the only place that should call getDataRange() for
 * a given sheet — everything else should go through the cache
 * functions in each file (getCachedOffices(), etc.).
 *
 * Example return value for the Offices sheet:
 *   [{ id: '1', name: 'Office of the University President', ... }, ...]
 */
function readSheetAsObjects_(sheetName) {
  var ss = getSpreadsheet();
  var sheet = ss.getSheetByName(sheetName);

  if (!sheet) {
    throw new Error('Sheet "' + sheetName + '" was not found. ' +
      'Run setupDatabase() in Data.gs first.');
  }

  var lastRow = sheet.getLastRow();
  var lastCol = sheet.getLastColumn();

  // Only a header row (or nothing) — no data to return.
  if (lastRow < 2) return [];

  // ONE batched read for the whole sheet.
  var values = sheet.getRange(1, 1, lastRow, lastCol).getValues();
  var headers = values[0];
  var rows = values.slice(1);

  return rows
    .filter(function (row) {
      // Skip fully blank rows (e.g. leftover empty rows at the bottom).
      return row.some(function (cell) { return cell !== '' && cell !== null; });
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
 * Reads a value from CacheService and JSON-parses it.
 * Returns null on a cache miss (nothing cached, or it expired).
 */
function getFromCache_(key) {
  var cached = CacheService.getScriptCache().get(key);
  if (!cached) return null;
  try {
    return JSON.parse(cached);
  } catch (err) {
    return null; // Corrupted cache entry — treat as a miss.
  }
}

/**
 * JSON-stringifies a value and stores it in CacheService.
 * Silently skips caching if the value is too large for a single
 * cache entry (CacheService's limit is 100KB per key) rather than
 * throwing — the caller will just read from Sheets again next time.
 */
function putInCache_(key, value) {
  var json = JSON.stringify(value);
  if (json.length > 100000) {
    Logger.log('Skipped caching "' + key + '" — payload too large (' +
      json.length + ' bytes).');
    return;
  }
  CacheService.getScriptCache().put(key, json, CACHE_DURATION_SECONDS);
}

/**
 * Removes one or more keys from the cache. Pass a single string or
 * an array of strings.
 */
function removeFromCache_(keys) {
  var list = Array.isArray(keys) ? keys : [keys];
  CacheService.getScriptCache().removeAll(list);
}

/**
 * Escapes HTML special characters so data pulled from Sheets can be
 * safely inserted into HTML templates later without risking XSS.
 * Use this in Phase 3 whenever office/org/service/FAQ text is
 * rendered into the page.
 */
function escapeHtml_(value) {
  if (value === null || value === undefined) return '';
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Centralized error logging so backend errors are recorded consistently
 * and never leaked to the frontend in raw form. Call this from a
 * catch block, then show the user a friendly message instead.
 */
function logError_(context, err) {
  Logger.log('[' + context + '] ' + (err && err.message ? err.message : err));
}