/**
 * CTU COMPASS — Organizations.gs
 * ----------------------------------------------------
 * Read access to the Organizations sheet, backed by CacheService.
 * Mirrors the pattern used in Offices.gs.
 */

var ORGANIZATIONS_CACHE_KEY = 'organizations_data';

function getOrganizations() {
  return getCachedOrganizations();
}

function getCachedOrganizations() {
  var cached = getFromCache_(ORGANIZATIONS_CACHE_KEY);
  if (cached) return cached;

  var organizations = readSheetAsObjects_('Organizations');
  putInCache_(ORGANIZATIONS_CACHE_KEY, organizations);
  return organizations;
}

function getOrganizationById(id) {
  var organizations = getCachedOrganizations();
  var match = organizations.filter(function (org) {
    return String(org.id) === String(id);
  });
  return match.length ? match[0] : null;
}

/**
 * Returns organizations filtered by category (e.g. "Academic").
 * Filters the already-cached list — no extra Sheets read.
 */
function getOrganizationsByCategory(category) {
  var organizations = getCachedOrganizations();
  if (!category) return organizations;
  return organizations.filter(function (org) {
    return String(org.category).toLowerCase() === String(category).toLowerCase();
  });
}

function clearOrganizationsCache() {
  removeFromCache_(ORGANIZATIONS_CACHE_KEY);
}

function testOrganizations() {
  var organizations = getOrganizations();
  Logger.log('Organizations loaded: ' + organizations.length);
  Logger.log(JSON.stringify(organizations[0], null, 2));

  var single = getOrganizationById('1');
  Logger.log('Organization #1: ' + (single ? single.name : 'not found'));
}