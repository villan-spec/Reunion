import type { FormData, Submissions } from '../types';

// 1. IMPORTANT: PASTE YOUR DEPLOYED WEB APP URL HERE
const SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbxl3x98tEiHr9MwXRN2FxGvUePxeJ8R6NQK2ysHqYf1VmQdYLtwlBAl2PSdcKBe46wFIg/exec';

// ==============================================================================
// HOW TO SET UP GOOGLE SHEETS INTEGRATION (SIMPLIFIED)
// ==============================================================================
//
// 1. Create a new Google Sheet.
//
// 2. Go to "Extensions" > "Apps Script". This opens a new tab for the script editor.
//
// 3. In the `Code.gs` file, delete any existing code and paste the ENTIRE script below.
//
//    // --- Start of Google Apps Script Code ---
//    const SHEET_NAME = 'Form Responses 1'; // The name of the tab in your sheet
//    
//    /**
//     * Helper function to get the sheet. It creates the sheet with headers
//     * if it doesn't exist. This script must be bound to a spreadsheet.
//     */
//    function getSheet() {
//      const spreadsheet = SpreadsheetApp.getActiveSpreadsheet();
//      if (!spreadsheet) {
//        throw new Error("This script is not bound to a spreadsheet. Please create this script via Extensions > Apps Script in a Google Sheet.");
//      }
//      
//      let sheet = spreadsheet.getSheetByName(SHEET_NAME);
//      if (!sheet) {
//        sheet = spreadsheet.insertSheet(SHEET_NAME);
//        // Set up headers for the new sheet.
//        sheet.appendRow(['Timestamp', 'Name', 'Availability', 'Place', 'Suggestion']);
//      }
//      return sheet;
//    }
//    
//    function doGet(e) {
//      try {
//        const sheet = getSheet();
//        const lastRow = sheet.getLastRow();
//        const submissionCount = Math.max(0, lastRow - 1); // -1 for the header row
//        let names = [];
//        if (submissionCount > 0) {
//          // Get all names from column B (index 2), starting from row 2.
//          names = sheet.getRange(2, 2, submissionCount, 1).getValues().flat().filter(String);
//        }
//        const result = { success: true, count: submissionCount, names: names };
//        return ContentService
//          .createTextOutput(JSON.stringify(result))
//          .setMimeType(ContentService.MimeType.JSON);
//      } catch (error) {
//        const errorResult = { success: false, message: `Error in doGet: ${error.message}` };
//        return ContentService
//          .createTextOutput(JSON.stringify(errorResult))
//          .setMimeType(ContentService.MimeType.JSON);
//      }
//    }
//    
//    function doPost(e) {
//      try {
//        const sheet = getSheet();
//        const data = JSON.parse(e.postData.contents);
//    
//        sheet.appendRow([
//          new Date(),
//          data.name,
//          data.availability,
//          data.place,
//          data.suggestion
//        ]);
//    
//        const result = { success: true, message: "Form submitted successfully." };
//        return ContentService
//          .createTextOutput(JSON.stringify(result))
//          .setMimeType(ContentService.MimeType.JSON);
//      } catch (error) {
//        const errorResult = { success: false, message: `Error in doPost: ${error.message}` };
//        return ContentService
//          .createTextOutput(JSON.stringify(errorResult))
//          .setMimeType(ContentService.MimeType.JSON);
//      }
//    }
//    // --- End of Google Apps Script Code ---
//
// 4. Save the script (File > Save).
//
// 5. DEPLOY A NEW VERSION for changes to take effect.
//    - Click "Deploy" > "New deployment".
//    - Click the gear icon next to "Select type" and choose "Web app".
//    - In the dialog:
//      - For "Who has access", select "Anyone".
//      - Click "Deploy".
//
// 6. Grant the necessary permissions when prompted.
//
// 7. Copy the "Web app URL" and paste it into the `SCRIPT_URL` constant
//    at the top of this file, replacing the placeholder.
//
// ==============================================================================

const CONFIG_ERROR = "Google Apps Script URL is not configured. Please follow the setup instructions in services/sheetService.ts to deploy your script and paste the URL.";

const checkScriptUrl = () => {
    if (!SCRIPT_URL || SCRIPT_URL.includes('PASTE_YOUR_GOOGLE_APPS_SCRIPT_WEB_APP_URL_HERE')) {
        throw new Error(CONFIG_ERROR);
    }
};

export const getSubmissions = async (): Promise<Submissions> => {
  try {
    checkScriptUrl();
    const response = await fetch(SCRIPT_URL);
    if (!response.ok) {
      throw new Error(`Network response was not ok: ${response.statusText}`);
    }
    const result = await response.json();
    if (result.success) {
      return { count: result.count, names: result.names || [] };
    } else {
      // The script returned an error, e.g., permissions issue.
      throw new Error(result.message || 'Failed to fetch submissions from Google Sheet.');
    }
  } catch (error) {
    console.error('Error fetching submissions:', error);
    // Re-throw the error so the UI layer can handle it.
    throw error;
  }
};

export const submitForm = async (data: FormData): Promise<{ success: true }> => {
  try {
    checkScriptUrl();
    const response = await fetch(SCRIPT_URL, {
      method: 'POST',
      mode: 'cors',
      body: JSON.stringify(data),
      // Using text/plain is a common workaround to avoid a CORS preflight OPTIONS request
      // that Google Apps Script web apps sometimes don't handle well.
      headers: {
        'Content-Type': 'text/plain;charset=utf-8',
      },
    });

    const result = await response.json();
    if (result.success) {
      return { success: true };
    } else {
      // The script returned success:false, propagate the error message.
      throw new Error(result.message || 'The script reported an error.');
    }
  } catch (error) {
    console.error('Error submitting form:', error);
    // Re-throw so the component can handle it and show an alert.
    if (error instanceof Error && error.message === CONFIG_ERROR) {
        throw error;
    }
    throw new Error('Failed to submit form data to Google Sheets.');
  }
};