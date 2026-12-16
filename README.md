# Bot Pesan Anonim Discord

`/anonim akun:@nama pesan:teks` → tercatat satu baris di Google Sheets → dikirim ke DM penerima.

## 1. Buat bot Discord
1. Buka https://discord.com/developers/applications → New Application.
2. Salin **Application ID** (CLIENT_ID).
3. Menu **Bot** → Reset Token → salin (DISCORD_TOKEN). Jangan dibagikan.
4. Menu **OAuth2 → URL Generator**: centang scope `bot` dan `applications.commands`, buka URL-nya, undang ke server.
5. Di Discord aktifkan Developer Mode, klik kanan server → Copy Server ID (GUILD_ID).

## 2. Siapkan Google Sheets
1. Buka https://console.cloud.google.com → buat project.
2. Aktifkan **Google Sheets API**.
3. IAM & Admin → Service Accounts → buat akun → tab Keys → Add key → JSON.
4. Simpan file itu sebagai `service-account.json` di folder bot.
5. Buat spreadsheet, ganti nama tab menjadi `Pesan`.
6. **Share** spreadsheet ke email service account (`...iam.gserviceaccount.com`) sebagai **Editor**.
7. Salin ID dari URL: `docs.google.com/spreadsheets/d/<ID>/edit` (SPREADSHEET_ID).

## 3. Jalankan (Node.js 20+)
    npm install
    cp .env.example .env    # lalu isi nilainya
    npm run deploy          # sekali saja, mendaftarkan /anonim
    npm start

Bot hanya aktif selama proses berjalan. Untuk 24 jam, taruh di VPS atau layanan hosting.

## Catatan
- `CATAT_PENGIRIM=true` (bawaan): admin bisa menelusuri pelaku jika ada perundungan. Batasi akses spreadsheet ke admin saja.
- Jika diubah ke `false`, beri tahu anggota dan siapkan cara lain untuk menangani penyalahgunaan.
- Cooldown bawaan 60 detik per pengirim.

## Masalah umum
- `The caller does not have permission`: spreadsheet belum di-share ke service account.
- `Unable to parse range`: nama tab tidak sama dengan SHEET_NAME.
- DM gagal: penerima menonaktifkan DM dari anggota server.
