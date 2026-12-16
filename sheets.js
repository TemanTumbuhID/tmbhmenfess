const { google } = require('googleapis');

const HEADER = ['Waktu (WIB)', 'ID Pesan', 'Penerima', 'ID Penerima', 'Pesan', 'Status DM', 'Pengirim', 'ID Pengirim'];

const auth = new google.auth.GoogleAuth({
  keyFile: process.env.GOOGLE_KEY_FILE,
  scopes: ['https://www.googleapis.com/auth/spreadsheets'],
});
const sheets = google.sheets({ version: 'v4', auth });
const spreadsheetId = process.env.SPREADSHEET_ID;
const tab = `'${process.env.SHEET_NAME || 'Pesan'}'`;

// Isi header otomatis jika baris pertama masih kosong
async function siapkanHeader() {
  const res = await sheets.spreadsheets.values.get({ spreadsheetId, range: `${tab}!A1:H1` });
  if (res.data.values) return;
  await sheets.spreadsheets.values.update({
    spreadsheetId, range: `${tab}!A1:H1`, valueInputOption: 'RAW',
    requestBody: { values: [HEADER] },
  });
}

// Tambah satu baris, kembalikan nomor barisnya
async function tambahBaris(row) {
  // RAW: teks seperti "=IMPORTXML(...)" tidak dijalankan sebagai rumus
  const res = await sheets.spreadsheets.values.append({
    spreadsheetId, range: `${tab}!A:H`, valueInputOption: 'RAW', insertDataOption: 'INSERT_ROWS',
    requestBody: { values: [row] },
  });
  return Number(res.data.updates.updatedRange.match(/![A-Z]+(\d+)/)[1]);
}

async function ubahStatus(baris, status) {
  await sheets.spreadsheets.values.update({
    spreadsheetId, range: `${tab}!F${baris}`, valueInputOption: 'RAW',
    requestBody: { values: [[status]] },
  });
}

module.exports = { siapkanHeader, tambahBaris, ubahStatus };
