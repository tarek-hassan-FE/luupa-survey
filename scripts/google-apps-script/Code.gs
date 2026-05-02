/**
 * Luupa Batch 01 waitlist survey — Google Sheets webhook
 *
 * Setup:
 * 1. Create a new Google Sheet (or open an existing one).
 * 2. Extensions → Apps Script → paste this file (replace default Code.gs).
 * 3. Save, then Deploy → New deployment → Type: Web app.
 *    - Execute as: Me
 *    - Who has access: Anyone (required for browser fetch from your site)
 * 4. Copy the Web app URL into NEXT_PUBLIC_GOOGLE_APPS_SCRIPT_URL in .env.local
 *
 * The first successful POST will write the header row if the active sheet is empty.
 *
 * If you already have rows from an older survey, add a new sheet tab or insert
 * matching columns — header order must match appendRow below.
 */

var HEADER_ROW = [
  "receivedAt",
  "source",
  "reapplyVibe",
  "lipLanguage",
  "lipSpendMonthly",
  "bagDigScale",
  "fingerHygienePublic",
  "clipOutsideScale",
  "luupaInitialThoughts",
  "luupaLogicAppeal",
  "readyVsDiy",
  "emptyCharmBuy",
  "firstDropVibe",
  "biggestConcern",
  "priceStealEgp",
  "priceTooCheapEgp",
  "priceThinkTwiceEgp",
  "waitlistLikely",
  "city",
  "cityOther",
  "ageRange",
];

function doGet() {
  return ContentService.createTextOutput(
    JSON.stringify({ result: "ok", message: "Luupa survey webhook (use POST)" })
  ).setMimeType(ContentService.MimeType.JSON);
}

function doPost(e) {
  try {
    if (!e.postData || !e.postData.contents) {
      throw new Error("Missing POST body");
    }

    var data = JSON.parse(e.postData.contents);
    var sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();

    if (sheet.getLastRow() === 0) {
      sheet.appendRow(HEADER_ROW);
    }

    var submittedAt = data.submittedAt || new Date().toISOString();
    var source = data.source || "";

    sheet.appendRow([
      submittedAt,
      source,
      safe(data.reapplyVibe),
      safe(data.lipLanguage),
      safe(data.lipSpendMonthly),
      safe(data.bagDigScale),
      safe(data.fingerHygienePublic),
      safe(data.clipOutsideScale),
      safe(data.luupaInitialThoughts),
      safe(data.luupaLogicAppeal),
      safe(data.readyVsDiy),
      safe(data.emptyCharmBuy),
      safe(data.firstDropVibe),
      safe(data.biggestConcern),
      safe(data.priceStealEgp),
      safe(data.priceTooCheapEgp),
      safe(data.priceThinkTwiceEgp),
      safe(data.waitlistLikely),
      safe(data.city),
      safe(data.cityOther),
      safe(data.ageRange),
    ]);

    return ContentService.createTextOutput(
      JSON.stringify({ result: "success" })
    ).setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService.createTextOutput(
      JSON.stringify({
        result: "error",
        error: err && err.message ? err.message : String(err),
      })
    ).setMimeType(ContentService.MimeType.JSON);
  }
}

/** Avoid undefined/null blowing up appendRow */
function safe(v) {
  return v === undefined || v === null ? "" : String(v);
}
