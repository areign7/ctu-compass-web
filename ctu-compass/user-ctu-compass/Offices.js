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
 * Every office record is normalized (see normalizeOfficeRecord_) BEFORE
 * being cached, so the cached value — and therefore every page that
 * reads it — is already consistent. This is the single source of
 * truth every part of the site (cards, Office.html, OfficeDetails.html,
 * the Open/Closed calculation) reads from.
 */
function getCachedOffices() {
  var cached = getFromCache_(OFFICES_CACHE_KEY);
  if (cached) return cached;

  var offices = readSheetAsObjects_('Offices').map(normalizeOfficeRecord_);
  putInCache_(OFFICES_CACHE_KEY, offices);
  return offices;
}

/**
 * Normalizes a single office record immediately after it's read from
 * Sheets — before it's cached or sent to the frontend. Whatever
 * format the admin's cell is in (plain text or a Sheets Date/time
 * object), this makes openingTime/closingTime one consistent
 * "h:mm AM/PM" string, once, so nothing downstream has to guess.
 */
function normalizeOfficeRecord_(office) {
  office.openingTime = formatTimeValue_(office.openingTime);
  office.closingTime = formatTimeValue_(office.closingTime);
  office.daysOpen = String(office.daysOpen || '').trim();
  return office;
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