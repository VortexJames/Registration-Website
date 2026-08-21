// ============================================================
//  Event Registration & QR Check-In — Google Apps Script
//  (apps-script/Code.gs)
//
//  SETUP INSTRUCTIONS:
//  1. Open a new Google Sheet (this will be your event database).
//  2. In the Sheet, open Extensions → Apps Script.
//  3. Paste the entire contents of this file, replacing any default code.
//  4. Click Deploy → New deployment → Web App.
//     • Execute as: Me
//     • Who has access: Anyone
//  5. Copy the Web App URL and paste it into your .env.local as:
//     NEXT_PUBLIC_APPS_SCRIPT_URL=<your-url>
//
//  The script automatically creates the "Attendees" and "Staff" tabs
//  with the correct headers on first run — no manual setup needed.
// ============================================================

// ── Configuration ─────────────────────────────────────────────────────────────
// Must match eventConfig.ticketPrefix in config/event.config.ts
var TICKET_PREFIX = "TKT";

// ── Sheet tab names ───────────────────────────────────────────────────────────
var ATTENDEES_SHEET = "Attendees";
var STAFF_SHEET     = "Staff";

// ── Column indices in "Attendees" tab (1-based) ───────────────────────────────
var COL_TIMESTAMP    = 1;   // A – Timestamp
var COL_TICKET_ID    = 2;   // B – Ticket ID
var COL_NAME         = 3;   // C – Name
var COL_EMAIL        = 4;   // D – Email
var COL_CHECKED_IN   = 5;   // E – Checked In (YES / NO)
var COL_CHECKIN_TIME = 6;   // F – Check-in Time
var COL_STAFF_EMAIL  = 7;   // G – Staff Email (who scanned)

// ── Column indices in "Staff" tab (1-based) ───────────────────────────────────
var COL_S_EMAIL = 1;  // A – Staff Email
var COL_S_NAME  = 2;  // B – Staff Name
var COL_S_ROLE  = 3;  // C – Role

// ── CORS helper ────────────────────────────────────────────────────────────────
function buildResponse(payload) {
  return ContentService
    .createTextOutput(JSON.stringify(payload))
    .setMimeType(ContentService.MimeType.JSON);
}

// ── Email normalizer ───────────────────────────────────────────────────────────
// Handles Gmail dot-blindness: john.doe@gmail.com === johndoe@gmail.com
function normalizeEmail(raw) {
  var email = (raw || "").trim().toLowerCase();
  var atIndex = email.indexOf("@");
  if (atIndex === -1) return email;
  var user   = email.substring(0, atIndex);
  var domain = email.substring(atIndex); // includes the @
  if (domain === "@gmail.com" || domain === "@googlemail.com") {
    user = user.replace(/\./g, "");
  }
  return user + domain;
}

// =============================================================
//  initDatabase()
//  Creates the "Attendees" and "Staff" tabs with correct headers
//  if they do not already exist. Safe to call repeatedly.
// =============================================================
function initDatabase() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();

  // ── Attendees tab ──
  var attendeesSheet = ss.getSheetByName(ATTENDEES_SHEET);
  if (!attendeesSheet) {
    attendeesSheet = ss.insertSheet(ATTENDEES_SHEET);
    var attendeesHeaders = [
      "Timestamp",
      "Ticket ID",
      "Name",
      "Email",
      "Checked In",
      "Check-in Time",
      "Staff Email"
    ];
    attendeesSheet.appendRow(attendeesHeaders);
    // Style the header row
    var headerRange = attendeesSheet.getRange(1, 1, 1, attendeesHeaders.length);
    headerRange.setFontWeight("bold");
    headerRange.setBackground("#4a0e8f");
    headerRange.setFontColor("#ffffff");
    attendeesSheet.setFrozenRows(1);
    // Set column widths for readability
    attendeesSheet.setColumnWidth(1, 180); // Timestamp
    attendeesSheet.setColumnWidth(2, 130); // Ticket ID
    attendeesSheet.setColumnWidth(3, 180); // Name
    attendeesSheet.setColumnWidth(4, 220); // Email
    attendeesSheet.setColumnWidth(5, 100); // Checked In
    attendeesSheet.setColumnWidth(6, 180); // Check-in Time
    attendeesSheet.setColumnWidth(7, 220); // Staff Email
  }

  // ── Staff tab ──
  var staffSheet = ss.getSheetByName(STAFF_SHEET);
  if (!staffSheet) {
    staffSheet = ss.insertSheet(STAFF_SHEET);
    var staffHeaders = ["Staff Email", "Staff Name", "Role"];
    staffSheet.appendRow(staffHeaders);
    // Style the header row
    var staffHeaderRange = staffSheet.getRange(1, 1, 1, staffHeaders.length);
    staffHeaderRange.setFontWeight("bold");
    staffHeaderRange.setBackground("#4a0e8f");
    staffHeaderRange.setFontColor("#ffffff");
    staffSheet.setFrozenRows(1);
    // Add placeholder row so deployers know the format
    staffSheet.appendRow(["staff@yourdomain.com", "Example Staff Member", "Scanner"]);
    staffSheet.setColumnWidth(1, 240); // Staff Email
    staffSheet.setColumnWidth(2, 200); // Staff Name
    staffSheet.setColumnWidth(3, 140); // Role
  }
}

// ── Main entry point ──────────────────────────────────────────────────────────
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

// ── Handle GET (health check + auto-init) ─────────────────────────────────────
// Visiting the Web App URL in a browser will trigger this, creating the sheets.
function doGet() {
  initDatabase();
  return buildResponse({ result: "ok", message: "Event Registration API is live. Database initialized." });
}

// =============================================================
//  ACTION: register
//  Payload: { action?, name, email, ticketPrefix? }
//  ticketPrefix is forwarded by the Next.js frontend from eventConfig.ticketPrefix.
//  If absent (e.g. direct API call) the script-level TICKET_PREFIX constant is used.
// =============================================================
function handleRegister(payload) {
  var name  = (payload.name  || "").trim();
  var email = normalizeEmail(payload.email);
  // ── Dynamic prefix: prefer payload value, fall back to script constant ────
  var prefix = (payload.ticketPrefix || "").toString().trim().toUpperCase() || TICKET_PREFIX;

  if (!name || !email) {
    return buildResponse({ result: "error", message: "Name and email are required." });
  }

  var ss            = SpreadsheetApp.getActiveSpreadsheet();
  var attendeeSheet = ss.getSheetByName(ATTENDEES_SHEET);

  // Auto-create sheets if this is the very first registration
  if (!attendeeSheet) {
    initDatabase();
    attendeeSheet = ss.getSheetByName(ATTENDEES_SHEET);
  }

  var lastRow = attendeeSheet.getLastRow();

  // Unique email check — normalize stored emails before comparing
  if (lastRow >= 2) {
    var emails = attendeeSheet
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

  // Generate Ticket ID using the dynamic prefix resolved above
  var ticketId = prefix + "-" + generateTicketSuffix();

  // Append row (columns must match COL_* constants above)
  attendeeSheet.appendRow([
    new Date(),  // A – Timestamp
    ticketId,    // B – Ticket ID
    name,        // C – Name
    email,       // D – Email
    "NO",        // E – Checked In
    "",          // F – Check-in Time
    ""           // G – Staff Email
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
  var staffEmail = normalizeEmail(payload.staffEmail);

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
  var staffEmail = normalizeEmail(payload.staffEmail);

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

  var ss            = SpreadsheetApp.getActiveSpreadsheet();
  var attendeeSheet = ss.getSheetByName(ATTENDEES_SHEET);
  var lastRow       = attendeeSheet ? attendeeSheet.getLastRow() : 0;

  if (!attendeeSheet || lastRow < 2) {
    return buildResponse({ result: "error", message: "Invalid Ticket ID." });
  }

  // Read cols B–G in one range call: ticketId, name, email, checkedIn, checkInTime, staffEmail
  // Range starts at COL_TICKET_ID (2), width = 6 columns
  var data = attendeeSheet.getRange(2, COL_TICKET_ID, lastRow - 1, 6).getValues();

  for (var i = 0; i < data.length; i++) {
    // Normalize both sides: trim whitespace + uppercase for case-insensitive match.
    // This is resilient to prefix changes (TKT→HCK) and manual sheet edits.
    var rowTicket    = (data[i][0] || "").toString().trim().toUpperCase(); // col B – Ticket ID
    var attendeeName = (data[i][1] || "").toString().trim();               // col C – Name
    // data[i][2] = Email (col D) — not needed here
    var checkedIn    = (data[i][3] || "").toString().trim().toUpperCase(); // col E – Checked In
    var checkInTime  = data[i][4];                                         // col F – Check-in Time

    // Incoming ticketId is already .trim().toUpperCase() from line 236.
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
      attendeeSheet.getRange(sheetRow, COL_CHECKED_IN).setValue("YES");
      attendeeSheet.getRange(sheetRow, COL_CHECKIN_TIME).setValue(now);
      attendeeSheet.getRange(sheetRow, COL_STAFF_EMAIL).setValue(staffEmail);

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
    // Auto-create on first access rather than throwing
    initDatabase();
    staffSheet = ss.getSheetByName(STAFF_SHEET);
  }
  var lastRow = staffSheet.getLastRow();
  if (lastRow < 2) return null;

  var rows = staffSheet.getRange(2, COL_S_EMAIL, lastRow - 1, 3).getValues();

  for (var i = 0; i < rows.length; i++) {
    var rowEmail = normalizeEmail(rows[i][0]);
    if (rowEmail === normalizedLookup) {
      return {
        name: (rows[i][1] || "").toString().trim(),
        role: (rows[i][2] || "").toString().trim()
      };
    }
  }
  return null;
}

/** Generates a 6-character alphanumeric ticket suffix (unambiguous charset) */
function generateTicketSuffix() {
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

/** Sends a styled HTML confirmation email with an embedded QR code image.
 *  QR code encodes the raw ticket ID (e.g. "HCK-AB1234") as plain text.
 *  The scanner reads this back verbatim and passes it to extractTicketId(). */
function sendConfirmationEmail(name, email, ticketId) {
  // quickchart.io encodes the ticketId as plain text — no extra URL wrapping.
  // This means the scanner receives exactly "HCK-AB1234", not a URL.
  var qrUrl   = "https://quickchart.io/qr?text=" + encodeURIComponent(ticketId) + "&size=250&margin=2";
  var subject = "Your Registration is Confirmed! 🎟️";

  var htmlBody =
    "<div style='font-family:Inter,Arial,sans-serif;background:#08080f;color:#f1f0ff;" +
    "padding:40px;border-radius:16px;max-width:520px;margin:auto'>" +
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
        "We look forward to seeing you there!" +
      "</p>" +
    "</div>";

  MailApp.sendEmail({ to: email, subject: subject, htmlBody: htmlBody, noReply: true });
}
