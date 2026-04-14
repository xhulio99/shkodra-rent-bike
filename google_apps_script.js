// ======================================================================
// Google Apps Script Web App Logic - EXACT IMPLEMENTATION
// ======================================================================
// 
// HOW TO SET UP YOUR DEPLOYMENT:
// 1. Open your Google Sheet
// 2. Add columns: Timestamp | Service | First Name | Last Name | Email | Phone | Quantity | Date | Time | Status
// 3. Name your Sheet specifically "Sheet1" at the bottom tab.
// 4. Click Extensions > Apps Script
// 5. Delete any existing code, and paste the code below perfectly.
// 6. Look at the URL of your Google Sheet, and copy the long Spreadsheet ID 
//    (it looks like this: docs.google.com/spreadsheets/d/YOUR_SHEET_ID_IS_HERE/edit)
// 7. Insert that ID over "YOUR_SHEET_ID" dynamically below.
// 8. Click the "Save" icon.
// 9. Go to "Deploy" (top right) > "New deployment"
// 10. Click the Gear Icon -> Select "Web app"
// 11. Execute as: "Me"
// 12. Who has access: "Anyone"
// 13. Click "Deploy". When asked to Authorize, click Advanced > Go to project.
// 14. Copy the unique "Web app URL" ending in "exec".
// 15. Paste that URL into script.js where it says "YOUR_GOOGLE_SCRIPT_URL".
// ======================================================================

function doPost(e) {
  try {
    // Standard Apps Script definition via strict ID parameter.
    const sheet = SpreadsheetApp.openById("YOUR_SHEET_ID").getSheetByName("Sheet1");
  
    const data = JSON.parse(e.postData.contents);
  
    // Dynamically appends raw strings directly per specifications
    sheet.appendRow([
      new Date(),
      data.service,
      data.firstName,
      data.lastName,
      data.email,
      data.phone,
      data.quantity,
      data.date,
      data.time,
      data.status
    ]);
  
    // Content Service format wrapper
    return ContentService
      .createTextOutput(JSON.stringify({ result: "success" }))
      .setMimeType(ContentService.MimeType.JSON);
      
  } catch (err) {
    return ContentService
      .createTextOutput(JSON.stringify({ result: "error", message: err.toString() }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

// Handling CORS Pre-flight 
function doOptions(e) {
  return ContentService.createTextOutput("")
    .setMimeType(ContentService.MimeType.TEXT);
}
