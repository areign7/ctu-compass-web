/**
 * CTU COMPASS — FAQs.gs
 * ----------------------------------------------------
 * Read access to the FAQs sheet, backed by CacheService.
 */

var FAQS_CACHE_KEY = 'faqs_data';

function getFAQs() {
  return getCachedFAQs();
}

function getCachedFAQs() {
  var cached = getFromCache_(FAQS_CACHE_KEY);
  if (cached) return cached;

  var faqs = readSheetAsObjects_('FAQs');
  putInCache_(FAQS_CACHE_KEY, faqs);
  return faqs;
}

function getFAQById(id) {
  var faqs = getCachedFAQs();
  var match = faqs.filter(function (faq) {
    return String(faq.id) === String(id);
  });
  return match.length ? match[0] : null;
}

/**
 * Returns FAQs linked to a specific office, so an office detail page
 * can show "Frequently asked questions about this office" without a
 * new Sheets read.
 */
function getFAQsByOffice(officeName) {
  var faqs = getCachedFAQs();
  if (!officeName) return [];
  return faqs.filter(function (faq) {
    return String(faq.relatedOffice).toLowerCase() === String(officeName).toLowerCase();
  });
}

function clearFAQsCache() {
  removeFromCache_(FAQS_CACHE_KEY);
}

function testFAQs() {
  var faqs = getFAQs();
  Logger.log('FAQs loaded: ' + faqs.length);
  Logger.log(JSON.stringify(faqs[0], null, 2));

  var byOffice = getFAQsByOffice('Office of the Registrar');
  Logger.log('Registrar FAQs: ' + byOffice.length);
}