// ============================================================
//  Summit 2026 — Google Apps Script Backend  (Code.gs)
//  Deploy as: Web App → Execute as Me → Anyone can access
// ============================================================

// ── Sheet tab names ──────────────────────────────────────────
var REGISTRATIONS_SHEET = "Registrations";
var STAFF_SHEET         = "Staff";

// ── Column indices in "Registrations" tab (1-based) ─────────
var COL_TIMESTAMP    = 1;   // A – Timestamp
var COL_NAME         = 2;   // B – Name
var COL_EMAIL        = 3;   // C – Email
var COL_TICKET_ID    = 4;   // D – Ticket ID
var COL_CHECKED_IN   = 5;   // E – Checked In (YES / NO)
var COL_CHECKIN_TIME = 6;   // F – Check-in Time
var COL_SCANNED_BY   = 7;   // G – Scanned By (staff email)

// ── Column indices in "Staff" tab (1-based) ──────────────────
var COL_STAFF_EMAIL = 1;  // A – Staff Email
var COL_STAFF_NAME  = 2;  // B – Staff Name
var COL_STAFF_ROLE  = 3;  // C – Role

// ── CORS helper ───────────────────────────────────────────────
function buildResponse(payload) {
  return ContentService
    .createTextOutput(JSON.stringify(payload))
    .setMimeType(ContentService.MimeType.JSON);
}

// ── Email normalizer ──────────────────────────────────────────
// Handles Gmail dot-blindness: john.doe@gmail.com === johndoe@gmail.com
function normalizeEmail(raw) {
  var email = (raw || "").trim().toLowerCase();
  var atIndex = email.indexOf("@");
  if (atIndex === -1) return email;
  var user   = email.substring(0, atIndex);
  var domain = email.substring(atIndex);        // includes the @
  if (domain === "@gmail.com" || domain === "@googlemail.com") {
    user = user.replace(/\./g, "");
  }
  return user + domain;
}

// ── Main entry point ─────────────────────────────────────────
function doPost(e) {
  try {
    var payload = JSON.parse(e.postData.contents);
    var action  = payload.action || "register";

    if (action === "register")    return handleRegister(payload);
    if (action === "verifyStaff") return handleVerifyStaff(payload);
    if (action === "checkIn")     return handleCheckIn(payload);

    return buildResponse({ result: "error", message: "Unknown action: " + action });
  } catch (err) {
    return buildResponse({ result: "error", message: err.toString() });
  }
}

// ── Handle GET (health check) ─────────────────────────────────
function doGet() {
  return buildResponse({ result: "ok", message: "Summit 2026 API is live." });
}

// =============================================================
//  ACTION: register
//  Payload: { action?, name, email }
// =============================================================
function handleRegister(payload) {
  var name  = (payload.name  || "").trim();
  var email = normalizeEmail(payload.email);   // dot-normalized

  if (!name || !email) {
    return buildResponse({ result: "error", message: "Name and email are required." });
  }

  var ss       = SpreadsheetApp.getActiveSpreadsheet();
  var regSheet = ss.getSheetByName(REGISTRATIONS_SHEET);
  var lastRow  = regSheet.getLastRow();

  // Unique email check — normalize stored emails before comparing
  if (lastRow >= 2) {
    var emails = regSheet
      .getRange(2, COL_EMAIL, lastRow - 1, 1)
      .getValues()
      .map(function(r) { return normalizeEmail(r[0]); });

    if (emails.indexOf(email) !== -1) {
      return buildResponse({
        result:  "error",
        message: "This email address is already registered."
      });
    }
  }

  // Generate Ticket ID
  var ticketId = "TKT-" + generateTicketId();

  // Append row
  regSheet.appendRow([
    new Date(), // A – Timestamp
    name,       // B – Name
    email,      // C – Email
    ticketId,   // D – Ticket ID
    "NO",       // E – Checked In
    "",         // F – Check-in Time
    ""          // G – Scanned By
  ]);

  // Send confirmation email with embedded QR code
  sendConfirmationEmail(name, email, ticketId);

  return buildResponse({ result: "success", ticketId: ticketId });
}

// =============================================================
//  ACTION: verifyStaff
//  Payload: { action, staffEmail }
// =============================================================
function handleVerifyStaff(payload) {
  var staffEmail = normalizeEmail(payload.staffEmail);   // dot-normalized

  if (!staffEmail) {
    return buildResponse({ result: "error", message: "staffEmail is required." });
  }

  var staffInfo = findStaff(staffEmail);

  if (!staffInfo) {
    // Use "not_authorized" so the frontend can distinguish a whitelist miss
    // from a real script/spreadsheet error (which returns "error").
    return buildResponse({
      result:  "not_authorized",
      message: "Unauthorized: Email not on staff whitelist."
    });
  }

  return buildResponse({
    result:     "success",
    authorized: true,
    name:       staffInfo.name,
    role:       staffInfo.role
  });
}

// =============================================================
//  ACTION: checkIn
//  Payload: { action, ticketId, staffEmail }
// =============================================================
function handleCheckIn(payload) {
  var ticketId   = (payload.ticketId   || "").trim().toUpperCase();
  var staffEmail = normalizeEmail(payload.staffEmail);   // dot-normalized

  if (!ticketId || !staffEmail) {
    return buildResponse({ result: "error", message: "ticketId and staffEmail are required." });
  }

  // Re-verify staff on every check-in (security hardening)
  if (!findStaff(staffEmail)) {
    return buildResponse({
      result:  "error",
      message: "Unauthorized: Email not on staff whitelist."
    });
  }

  var ss       = SpreadsheetApp.getActiveSpreadsheet();
  var regSheet = ss.getSheetByName(REGISTRATIONS_SHEET);
  var lastRow  = regSheet.getLastRow();

  if (lastRow < 2) {
    return buildResponse({ result: "error", message: "Invalid Ticket ID." });
  }

  // Read cols D–G in one range call: ticketId, name, checkedIn, checkInTime
  var data = regSheet.getRange(2, COL_TICKET_ID, lastRow - 1, 4).getValues();

  for (var i = 0; i < data.length; i++) {
    var rowTicket    = (data[i][0] || "").toString().trim().toUpperCase();
    var attendeeName = (data[i][1] || "").toString().trim();
    var checkedIn    = (data[i][2] || "").toString().trim().toUpperCase();
    var checkInTime  = data[i][3];

    if (rowTicket === ticketId) {
      if (checkedIn === "YES") {
        return buildResponse({
          result:  "already_checked_in",
          name:    attendeeName,
          time:    formatTime(checkInTime),
          message: "Already checked in."
        });
      }

      // Mark checked in
      var sheetRow = i + 2;
      var now      = new Date();
      regSheet.getRange(sheetRow, COL_CHECKED_IN).setValue("YES");
      regSheet.getRange(sheetRow, COL_CHECKIN_TIME).setValue(now);
      regSheet.getRange(sheetRow, COL_SCANNED_BY).setValue(staffEmail);

      return buildResponse({ result: "success", name: attendeeName });
    }
  }

  return buildResponse({ result: "error", message: "Invalid Ticket ID." });
}

// =============================================================
//  HELPERS
// =============================================================

/** Returns { name, role } if staffEmail is whitelisted, else null.
 *  Both the lookup email and the stored emails are dot-normalized
 *  so john.doe@gmail.com matches johndoe@gmail.com in the sheet. */
function findStaff(staffEmail) {
  var normalizedLookup = normalizeEmail(staffEmail);
  var ss         = SpreadsheetApp.getActiveSpreadsheet();
  var staffSheet = ss.getSheetByName(STAFF_SHEET);
  if (!staffSheet) {
    throw new Error('Sheet tab "Staff" not found. Please create it with headers: Staff Email | Staff Name | Role');
  }
  var lastRow = staffSheet.getLastRow();

  if (lastRow < 2) return null;

  var rows = staffSheet.getRange(2, COL_STAFF_EMAIL, lastRow - 1, 3).getValues();

  for (var i = 0; i < rows.length; i++) {
    var rowEmail = normalizeEmail(rows[i][0]);  // normalize stored email too
    if (rowEmail === normalizedLookup) {
      return {
        name: (rows[i][1] || "").toString().trim(),
        role: (rows[i][2] || "").toString().trim()
      };
    }
  }
  return null;
}

/** Generates a 6-character alphanumeric ticket suffix */
function generateTicketId() {
  var chars  = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  var result = "";
  for (var i = 0; i < 6; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

/** Formats a Date to a human-readable string using the script's timezone */
function formatTime(dateValue) {
  if (!dateValue || !(dateValue instanceof Date)) return String(dateValue);
  return Utilities.formatDate(
    dateValue,
    Session.getScriptTimeZone(),
    "d MMM yyyy, h:mm a"
  );
}

/** Sends a styled HTML email with embedded QR code image */
function sendConfirmationEmail(name, email, ticketId) {
  var qrUrl   = "https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=" +
                encodeURIComponent(ticketId);
  var subject = "Summit 2026 — Your Access Pass is Confirmed! 🎟️";

  var htmlBody =
    "<div style='font-family:Inter,Arial,sans-serif;background:#08080f;color:#f1f0ff;" +
    "padding:40px;border-radius:16px;max-width:520px;margin:auto'>" +
      "<div style='text-align:center;margin-bottom:32px'>" +
        "<h1 style='color:#a78bfa;font-size:28px;margin:0'>Summit 2026</h1>" +
      "</div>" +
      "<p style='font-size:16px;line-height:1.6'>Hi <strong>" + name + "</strong>,</p>" +
      "<p style='font-size:15px;color:#a09ec0;line-height:1.7'>" +
        "You're officially registered! Present the QR code below at the check-in desk." +
      "</p>" +
      "<div style='text-align:center;background:rgba(167,139,250,0.08);border:1px solid " +
      "rgba(167,139,250,0.25);border-radius:12px;padding:24px;margin:28px 0'>" +
        "<p style='font-size:12px;letter-spacing:0.1em;text-transform:uppercase;" +
        "color:#a78bfa;margin:0 0 12px'>Your Ticket ID</p>" +
        "<p style='font-size:24px;font-weight:700;letter-spacing:0.15em;color:#fff;" +
        "margin:0 0 20px'>" + ticketId + "</p>" +
        "<img src='" + qrUrl + "' alt='QR Code' width='220' style='border-radius:8px;" +
        "background:#fff;padding:8px'/>" +
      "</div>" +
      "<p style='font-size:13px;color:#6d6a8a;text-align:center'>" +
        "12–14 September 2026 · San Francisco, CA" +
      "</p>" +
    "</div>";

  MailApp.sendEmail({ to: email, subject: subject, htmlBody: htmlBody, noReply: true });
}
