/**
 * CTU COMPASS — Offices.gs
 * ----------------------------------------------------
 * Read access to the Offices sheet, backed by CacheService so
 * repeated page loads don't repeatedly hit Google Sheets.
 */

var OFFICES_CACHE_KEY = 'offices_data';

/**
 * Returns all offices, using the cache when possible.
 * This is the function the frontend calls via google.script.run.
 */
function getOffices() {
  return getCachedOffices();
}

/**
 * Returns cached office data, reading from Sheets only on a cache miss.
 */
function getCachedOffices() {
  var cached = getFromCache_(OFFICES_CACHE_KEY);
  if (cached) return cached;

  var offices = readSheetAsObjects_('Offices');
  putInCache_(OFFICES_CACHE_KEY, offices);
  return offices;
}

/**
 * Returns a single office by ID, or null if not found.
 * Reuses the cached full list instead of a separate Sheets read.
 */
function getOfficeById(id) {
  var offices = getCachedOffices();
  var match = offices.filter(function (office) {
    return String(office.id) === String(id);
  });
  return match.length ? match[0] : null;
}

/**
 * Clears the Offices cache. Call this after any admin write to
 * the Offices sheet so the next read reflects the change.
 */
function clearOfficesCache() {
  removeFromCache_(OFFICES_CACHE_KEY);
}

/**
 * Manual test you can run from the Apps Script editor: select
 * testOffices in the function dropdown and click Run. Check the
 * execution log (View > Logs, or Ctrl+Enter).
 */
function testOffices() {
  var offices = getOffices();
  Logger.log('Offices loaded: ' + offices.length);
  Logger.log(JSON.stringify(offices[0], null, 2));

  var single = getOfficeById('3');
  Logger.log('Office #3: ' + (single ? single.name : 'not found'));
}