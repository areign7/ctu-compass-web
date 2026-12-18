/**
 * CTU COMPASS — Code.gs
 * ----------------------------------------------------
 * Handles all incoming web requests (doGet) and routes
 * them to the correct HTML page. This is the ONLY entry
 * point for the deployed Web App URL.
 *
 * Routes supported (via ?page=... query parameter):
 *   ?page=home
 *   ?page=offices
 *   ?page=office-details&id=3
 *   ?page=organizations
 *   ?page=organization-details&id=1
 *   ?page=faqs
 *   ?page=campus-map
 *   ?page=about
 *   ?page=admin
 *
 * NOTE: In Phase 1, only Code.gs and Data.gs exist.
 * The HTML pages referenced below (Index.html, etc.) are
 * built in Phase 3. Until then, doGet() will show a
 * simple placeholder so you can confirm deployment works.
 */

// Maps a "page" query parameter to the HTML file that should be served.
// Keys are lowercase route names, values are the HTML file names
// (without the .html extension, as required by HtmlService).
var ROUTES = {
  'home': 'Index',
  'offices': 'Office',
  'office-details': 'OfficeDetails',
  'organizations': 'Organization',
  'organization-details': 'OrganizationDetails',
  'faqs': 'FAQs',
  'campus-map': 'CampusMap',
  'about': 'About',
  'admin': 'admin'
};

// The default route shown when no ?page= parameter is provided.
var DEFAULT_ROUTE = 'home';

/**
 * Main entry point for all GET requests to the Web App URL.
 * Google Apps Script calls this automatically — you never call it yourself.
 */
function doGet(e) {
  try {
    var params = (e && e.parameter) ? e.parameter : {};
    var page = (params.page || DEFAULT_ROUTE).toString().toLowerCase();
    var fileName = ROUTES[page];

    // Unknown route -> fall back to home instead of crashing.
    if (!fileName) {
      fileName = ROUTES[DEFAULT_ROUTE];
    }

    // PHASE 1 ONLY: the HTML files below don't exist yet, so instead of
    // trying to load them (which would throw an error), we show a
    // temporary confirmation page. This will be replaced automatically
    // once we build the real HTML files in Phase 3 — you will NOT need
    // to edit this function again.
    if (!htmlFileExists_(fileName)) {
      return HtmlService.createHtmlOutput(placeholderPage_(page, fileName))
        .setTitle('CTU Compass — Setup in Progress')
        .addMetaTag('viewport', 'width=device-width, initial-scale=1');
    }

    var template = HtmlService.createTemplateFromFile(fileName);

    // Pass useful request data into the template so pages like
    // OfficeDetails.html can read ?id=3 once they're built.
    template.params = params;
    template.page = page;
    template.baseUrl = ScriptApp.getService().getUrl();

    return template.evaluate()
      .setTitle('CTU Compass — CTU Main Campus Directory')
      .addMetaTag('viewport', 'width=device-width, initial-scale=1')
      .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);

  } catch (err) {
    // Never show a raw stack trace to a student using the site.
    Logger.log('doGet error: ' + err.message);
    return HtmlService.createHtmlOutput(
      '<p style="font-family:sans-serif;padding:2rem;">' +
      'Unable to load CTU Compass right now. Please try again shortly.' +
      '</p>'
    );
  }
}

/**
 * Utility used by templates (added in Phase 3) to include partial
 * HTML files such as Styles.html and JavaScript.html, e.g.:
 *   <?!= include('Styles'); ?>
 */
function include(filename) {
  return HtmlService.createHtmlOutputFromFile(filename).getContent();
}

/**
 * Checks whether a given HTML file has already been created in this
 * Apps Script project. Used only so Phase 1 doesn't crash before the
 * HTML files exist. Safe to leave in the project permanently.
 */
function htmlFileExists_(fileName) {
  try {
    HtmlService.createHtmlOutputFromFile(fileName);
    return true;
  } catch (err) {
    return false;
  }
}

/**
 * Temporary Phase 1 placeholder page. Once Phase 3 adds the real HTML
 * files, htmlFileExists_() will return true and this will stop being used.
 */
function placeholderPage_(page, missingFile) {
  return '<!DOCTYPE html><html><head>' +
    '<meta name="viewport" content="width=device-width, initial-scale=1">' +
    '<style>body{font-family:Arial,sans-serif;max-width:640px;margin:60px auto;' +
    'padding:0 20px;color:#1a2b4c;} h1{color:#1a3d7c;} code{background:#eef2f8;' +
    'padding:2px 6px;border-radius:4px;}</style></head><body>' +
    '<h1>CTU Compass</h1>' +
    '<p>The web app is deployed and routing is working correctly.</p>' +
    '<p>You requested page: <code>' + page + '</code></p>' +
    '<p>Its HTML file (<code>' + missingFile + '.html</code>) hasn\'t been ' +
    'created yet — that happens in Phase 3.</p>' +
    '<p>For now, run <code>setupDatabase()</code> from <code>Data.gs</code> ' +
    'in the Apps Script editor to build the Google Sheets database.</p>' +
    '</body></html>';
}