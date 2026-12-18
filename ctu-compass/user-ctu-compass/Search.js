/**
 * CTU COMPASS — Search.gs
 * ----------------------------------------------------
 * The frontend does NOT search Apps Script on every keystroke.
 * Instead, it calls getDirectoryData() ONCE when a page loads,
 * caches the result in browser memory, and searches locally in
 * JavaScript (built in Phase 3, including the alias list from
 * the spec — TOR, COR, SSG, PSITS, etc.).
 *
 * This file's only job is to hand over all searchable data in
 * a single google.script.run round trip.
 */

/**
 * Returns every office, organization, service, and FAQ in one
 * response. Each dataset is already cached individually (see
 * Offices.gs, Organizations.gs, Services.gs, FAQs.gs), so this
 * function costs at most 4 cache reads — never 4 fresh Sheets reads.
 */
function getDirectoryData() {
  return {
    offices: getCachedOffices(),
    organizations: getCachedOrganizations(),
    services: getCachedServices(),
    faqs: getCachedFAQs()
  };
}

/**
 * Clears every dataset's cache at once. Call this after any admin
 * write so the next getDirectoryData() call picks up fresh data.
 * (Admin.gs will call this automatically once it's built in Phase 4 —
 * it's also safe to run manually from the editor.)
 */
function clearDataCache() {
  clearOfficesCache();
  clearOrganizationsCache();
  clearServicesCache();
  clearFAQsCache();
  Logger.log('All directory caches cleared.');
}

/**
 * Manual test: run this from the editor to confirm every dataset
 * loads correctly in a single combined call.
 */
function testDirectoryData() {
  var data = getDirectoryData();
  Logger.log('Offices: ' + data.offices.length);
  Logger.log('Organizations: ' + data.organizations.length);
  Logger.log('Services: ' + data.services.length);
  Logger.log('FAQs: ' + data.faqs.length);
}