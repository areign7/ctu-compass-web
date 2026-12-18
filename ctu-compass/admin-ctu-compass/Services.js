/**
 * CTU COMPASS — Services.gs
 * ----------------------------------------------------
 * Read access to the Services sheet, backed by CacheService.
 */

var SERVICES_CACHE_KEY = 'services_data';

function getServices() {
  return getCachedServices();
}

function getCachedServices() {
  var cached = getFromCache_(SERVICES_CACHE_KEY);
  if (cached) return cached;

  var services = readSheetAsObjects_('Services');
  putInCache_(SERVICES_CACHE_KEY, services);
  return services;
}

function getServiceById(id) {
  var services = getCachedServices();
  var match = services.filter(function (service) {
    return String(service.id) === String(id);
  });
  return match.length ? match[0] : null;
}

/**
 * Returns services offered by a specific office name, so an office
 * detail page can list "Services available here" without a new
 * Sheets read.
 */
function getServicesByOffice(officeName) {
  var services = getCachedServices();
  if (!officeName) return [];
  return services.filter(function (service) {
    return String(service.office).toLowerCase() === String(officeName).toLowerCase();
  });
}

function clearServicesCache() {
  removeFromCache_(SERVICES_CACHE_KEY);
}

function testServices() {
  var services = getServices();
  Logger.log('Services loaded: ' + services.length);
  Logger.log(JSON.stringify(services[0], null, 2));

  var byOffice = getServicesByOffice('Office of the Registrar');
  Logger.log('Registrar services: ' + byOffice.length);
}