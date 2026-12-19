# muse2gate

[Bahasa Indonesia](README.md) | [English](README.en.md)

Gateway self-hosted untuk menyambungkan akun Muse ke platform chat, API yang kompatibel dengan OpenAI dan Anthropic, konsol web dwibahasa, dan IDE melalui ACP v1.

![MIT](https://img.shields.io/badge/License-MIT-6E1F2A.svg?style=flat-square)
![Python 3.11+](https://img.shields.io/badge/Python-3.11%2B-6E1F2A.svg?style=flat-square)
![Docker Compose](https://img.shields.io/badge/Docker-Compose-687A3A.svg?style=flat-square)

> [!WARNING]
> muse2gate bukan produk resmi Meta atau Muse dan tidak berafiliasi dengan Meta. Proyek ini memakai sesi akun pengguna melalui jalur tidak resmi, dapat berhenti bekerja saat protokol berubah, dan penggunaan akun sepenuhnya menjadi tanggung jawab pemilik akun. Gunakan hanya untuk akun milik sendiri dan penyebaran pribadi.

## Apa itu muse2gate

muse2gate menjalankan satu layanan lokal yang menghubungkan akun Muse yang sudah masuk dengan beberapa permukaan lain:

```text
Akun Muse -> muse2gate -> platform chat / API kompatibel / IDE ACP
```

Konsol web dipakai untuk masuk ke akun Muse, mengatur alokasi akun, melihat aktivitas dan persetujuan, mengelola kanal, mengakses API, mengatur proksi, serta memperbarui layanan. Bahasa bawaan konsol dan sistem adalah Bahasa Indonesia. Bahasa Inggris dapat dipilih dengan tombol `ID | EN` di bilah atas dan layar masuk.

muse2gate bukan API resmi Muse, bukan layanan publik multi-tenant, dan bukan pengganti pengamanan akun. Token admin, cookie sesi, database, dan cadangan sesi harus diperlakukan sebagai kredensial login.

## Fitur

- Banyak akun Muse dengan alokasi berdasarkan kanal atau kunci API.
- Konsol web Bahasa Indonesia dan Inggris, tema terang, gelap, dan mengikuti sistem.
- Percakapan web dan grup multi-Muse dengan penyebutan `@`, relay berurutan, mode paralel, banyak putaran, dan ringkasan moderator.
- 11 platform chat: QQ OneBot v11, QQ Bot resmi, Telegram, Feishu/Lark, DingTalk, Discord, WeCom, Slack, Matrix, WhatsApp, dan LINE.
- API kompatibel OpenAI Chat Completions dan Responses, API kompatibel Anthropic Messages, sesi logis, unggahan berkas teks, dan alat yang dieksekusi klien.
- Jembatan ACP v1 untuk IDE yang mendukungnya, termasuk koneksi lokal dan Docker jarak jauh.
- Media, transkripsi suara, dan text-to-speech dengan beberapa penyedia.
- Persetujuan, aktivitas, push proaktif, pencarian informasi, dan ekspor log yang disamarkan.
- Proksi keluar per layanan dan mode `PROXY_ONLY` untuk memblokir permintaan eksternal tanpa proksi yang valid.
- Pembaruan online dari konsol bila overlay updater diaktifkan, dengan cadangan sebelum penggantian.

Ketersediaan tiap kanal tetap bergantung pada kredensial, izin platform, dan keadaan layanan upstream masing-masing.

## Persyaratan

Pilih salah satu cara menjalankan:

- Docker dan Docker Compose v2, atau
- Python 3.11+, Node.js 22+, `uv`, dan Chrome atau Edge untuk login browser lokal.

Kamu juga memerlukan akun Muse milik sendiri. Domain dan HTTPS diperlukan bila konsol atau webhook dibuka ke internet.

## Mulai cepat dengan Docker

Repo ini pada awalnya bersifat private. Clone dengan akun GitHub yang mempunyai akses:

```bash
git clone https://github.com/h4rcakedv/muse2gate.git
cd muse2gate
cp .env.example .env
```

Ubah `ADMIN_TOKEN` di `.env` menjadi token acak yang kuat. Nilai bawaan bahasa sudah Indonesia:

```dotenv
MUSE2GATE_LANGUAGE=id
```

Bangun dan jalankan dari source lokal:

```bash
docker compose up -d --build
```

Buka `http://127.0.0.1:8080/cookie`, masuk dengan token admin, lalu hubungkan akun Muse. Untuk transkode suara/video FFmpeg, atur `INSTALL_FFMPEG=true` sebelum build atau gunakan tag image `-ffmpeg` bila image muse2gate sudah diterbitkan.

Di Linux, skrip instalasi lokal juga tersedia setelah repo di-clone:

```bash
bash install.sh --dir /opt/muse2gate --port 8080 --yes
```

Jangan menjalankan skrip instalasi dari URL yang tidak kamu periksa. Karena repo awalnya private, cara clone lalu menjalankan skrip lokal lebih aman dan dapat diaudit.

## Menjalankan dari source

```bash
(cd web && npm ci && npm run build)
uv run --locked muse2gate run --host 127.0.0.1
```

Perintah lama `muse-connect` tetap tersedia sebagai alias kompatibilitas. Untuk pengembangan tanpa akun Muse asli:

```bash
(cd web && npm ci && npm run build)
uv run --locked muse2gate run --mock --host 127.0.0.1 --port 8080
```

Di Windows, `start-browser.cmd` membangun konsol lalu menjalankan layanan lokal.

## Konfigurasi

Semua variabel contoh ada di [`.env.example`](.env.example). Yang paling penting:

| Variabel | Fungsi |
| --- | --- |
| `ADMIN_TOKEN` | Token masuk konsol dan API manajemen. Wajib kuat bila layanan dapat diakses dari jaringan lain. |
| `MUSE2GATE_LANGUAGE` | Bahasa sistem default, `id` atau `en`. |
| `API_KEYS` | Kunci klien untuk API `/v1`, dipisahkan koma, spasi, atau baris baru. |
| `MUSE_CONNECT_HOST` / `MUSE_CONNECT_PORT` | Alamat dan port dengar backend. Nama lama dipertahankan untuk kompatibilitas. |
| `MUSE_CONNECT_DATA_DIR` | Direktori data, database, dan sesi. Default `./data`. |
| `MUSE_BROWSER_LOGIN` | Mode login browser: `auto`, `cdp`, `embedded`, `chrome`, `edge`, `docker`, atau `off`. |
| `PROXY_ENABLED` / `PROXY_ONLY` | Mengaktifkan proksi keluar dan memblokir permintaan eksternal tanpa proksi valid. |
| `UPDATE_CHECK_REPO` | Repo rilis untuk pemeriksaan pembaruan, default `h4rcakedv/muse2gate`. |

Jangan commit `.env`, cookie, token, database sesi, atau cadangan sesi. Berkas-berkas itu setara kredensial login.

## Menggunakan API

Base URL kompatibel OpenAI adalah `http://127.0.0.1:8080/v1`. Base URL kompatibel Anthropic adalah `http://127.0.0.1:8080` dengan endpoint Messages di bawah `/v1`. Model yang tersedia antara lain `muse-side`, `muse-main`, dan `muse-ephemeral`.

```bash
curl http://127.0.0.1:8080/v1/chat/completions \
  -H "Authorization: Bearer $MUSE_API_KEY" \
  -H "Content-Type: application/json" \
  -H "Accept-Language: id-ID" \
  -d '{"model":"muse-side","messages":[{"role":"user","content":"Halo"}]}'
```

Bahasa pesan error API mengikuti `X-Muse2Gate-Language`, lalu `Accept-Language`, lalu bahasa sistem. Kode error, tipe error, parameter, dan ID model tidak berubah karena bahasa. Panduan lengkap ada di [`docs/API.md`](docs/API.md) dan [`docs/API.en.md`](docs/API.en.md).

## Bahasa dan tampilan

- Bahasa default sistem dan konsol adalah Indonesia.
- Tombol ikon bahasa `ID | EN` tersedia sebelum dan sesudah login. Pilihan browser disimpan di `localStorage` dengan kunci `muse2gate_language`.
- Mengganti bahasa memuat ulang halaman agar label navigasi, pengaturan, toast, validasi, format tanggal, dan format angka konsisten. Draft chat dan perubahan pengaturan yang belum disimpan dapat hilang saat bahasa diganti.
- Bahasa sistem untuk bot, kanal, CLI, dan permintaan tanpa header dapat diatur dengan `MUSE2GATE_LANGUAGE` atau pengaturan runtime `general.language`.
- Identitas visual memakai palet Arsip: marun `#6E1F2A`, kertas `#FAF6EF`, olive `#687A3A`, kuningan `#B98A2F`, dan mode gelap `#1D1214`. Tipografi UI Plus Jakarta Sans dan teks teknis JetBrains Mono.

## Keamanan

- Jalankan sebagai layanan pribadi self-hosted. Jangan membuka konsol ke internet tanpa `ADMIN_TOKEN` kuat dan HTTPS/WSS.
- Cookie sesi Muse setara kredensial login. Jangan membagikan cookie, database `data/`, profil browser, atau cadangan sesi.
- Batasi akses jaringan ke konsol, webhook, ACP jarak jauh, dan socket Docker updater.
- Periksa izin bot dan kanal. Token platform chat juga merupakan rahasia.
- Gunakan proksi keluar yang tepercaya bila diperlukan. Aktifkan `PROXY_ONLY=true` hanya setelah rute proksi diuji.
- Putar token yang pernah ditempel di chat, log, issue, atau tempat publik.

## Backup, restore, dan pembaruan

Cadangkan direktori data secara utuh saat layanan berhenti, terutama database SQLite dan folder sesi Muse CLI di dalamnya. Simpan cadangan terenkripsi di tempat private. Untuk restore, hentikan layanan, kembalikan direktori data ke lokasi yang sama, periksa izin berkas, lalu jalankan lagi dan verifikasi akun di konsol.

Pembaruan dari source:

```bash
git pull
docker compose up -d --build
```

Overlay `docker-compose.updater.yml` mengaktifkan pembaruan satu klik dari konsol melalui Watchtower. Overlay itu memberi kontainer updater akses socket Docker, jadi aktifkan hanya bila kamu memahami risikonya dan `UPDATE_WEBHOOK_SECRET` sudah diisi token acak kuat. Simpan cadangan data dan image/tag sebelumnya agar rollback dapat dilakukan dengan mengembalikan tag lalu menjalankan ulang Compose.

## Pemecahan masalah

- **Login browser gagal:** periksa mode `MUSE_BROWSER_LOGIN`, ketersediaan Chrome/Edge atau kontainer `muse-browser`, dan apakah akses jarak jauh memerlukan HTTPS.
- **Akun terputus:** masuk ulang akun yang bersangkutan dari konsol. Jangan menghapus direktori data sebelum cadangan dibuat.
- **API 401/403:** periksa `API_KEYS`, header `Authorization` atau `x-api-key`, dan alokasi akun untuk kunci tersebut.
- **Proksi gagal:** uji URL proksi, periksa `NO_PROXY`, dan nonaktifkan sementara `PROXY_ONLY` hanya di lingkungan lokal untuk membedakan masalah rute dari masalah upstream.
- **Port sudah dipakai:** ubah `MUSE_CONNECT_HOST_PORT` untuk Docker atau `--port` untuk CLI.
- **Melihat log:** gunakan `docker compose logs -f muse-connect`. Samarkan token, cookie, dan kunci sebelum membagikan log.

## Pengembangan

Struktur utama:

```text
src/muse_connect/   backend Python, kanal, API, ACP, i18n
web/                konsol React, Vite, TypeScript
tests/              tes backend
docs/               panduan API dan catatan desain
```

Package internal Python masih bernama `muse_connect` dan path data lama dipertahankan agar sesi serta database yang sudah ada tetap terbaca. Nama tampilan, CLI utama, dan repo memakai muse2gate.

```bash
uv run --locked pytest
uv run --locked ruff check src tests
(cd web && npm test && npm run typecheck && npm run build)
```

Kontribusi terjemahan harus menjaga paritas kunci dan placeholder Bahasa Indonesia dan Inggris. Jangan menerjemahkan ID model, nama perintah protokol, nama izin platform, atau identifier teknis. Alias perintah lama boleh dipertahankan hanya untuk kompatibilitas masukan.

## Kredit dan asal proyek

muse2gate adalah fork dan adaptasi dari [znc15/MuseConnect](https://github.com/znc15/MuseConnect). Terima kasih kepada znc15 dan kontributor upstream, [nikships/muse-cli](https://github.com/nikships/muse-cli), [ana52070/museai-acp](https://github.com/ana52070/museai-acp), serta pustaka pihak ketiga yang tercantum di [`web/THIRD_PARTY.md`](web/THIRD_PARTY.md).

Identitas visual, bahasa, susunan konsol, dan dokumentasi muse2gate dikembangkan terpisah dari upstream. Kredit asal proyek dan pemberitahuan lisensi tetap dipertahankan.

## Lisensi

[MIT License](LICENSE). Copyright upstream znc15 tetap dipertahankan di berkas `LICENSE` sesuai syarat lisensi.
