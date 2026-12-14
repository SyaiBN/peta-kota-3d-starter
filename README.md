# Peta Kota 3D Starter

Starter untuk bikin blok kota 3D interaktif di browser. Contohnya **Blok Kenari**, kawasan fiktif dengan delapan bangunan, satu taman, dan rute kamera setinggi mata. Tidak perlu akun, server, atau paket tambahan untuk mencoba demo yang sudah dibangun.

## Coba demo

**[Buka Blok Kenari online](https://syaibn.github.io/peta-kota-3d-starter/)** · [Laporkan masalah](https://github.com/SyaiBN/peta-kota-3d-starter/issues).

Versi offline:

1. Unduh repo sebagai ZIP lewat **Code → Download ZIP**, lalu ekstrak.
2. Buka [dist/Blok-Kenari.html](dist/Blok-Kenari.html) di browser dengan WebGL. Buka file yang sudah diunduh, bukan halaman kode GitHub.
3. **Orbit** untuk memutar kamera, **Jalan** untuk menelusuri rute, dan **Malam** atau **Hujan** untuk mengubah suasana.

## Bikin blok sendiri

Edit [src/block.json](src/block.json). Untuk percobaan pertama, ubah `floors` Kedai Kenari dari 2 ke 3, lalu jalankan:

```sh
python build.py
node tests/config.test.cjs
```

Python 3 membangun ulang demo; di Windows bisa pakai `py -3 build.py`. Node.js hanya diperlukan untuk tes, bukan untuk membuka demo. Buka ulang HTML untuk melihat gedungnya berubah. Posisi bangunan dan titik rute adalah pasangan `[x, z]` dalam meter relatif terhadap pusat blok. Data yang tumpang tindih, keluar batas, atau membuat rute melintas bangunan ditolak.

| Bagian | Fungsi |
| --- | --- |
| `src/block.json` | Tapak, warna, jumlah lantai, taman, dan rute |
| `src/engine.js` | Renderer Three.js, cahaya, material, dan bayangan |
| `src/scene.js` | Bangun blok dari konfigurasi |
| `src/camera.js` | Kontrol orbit dan rute jalan kaki |
| `src/weather.js` | Hujan, malam, dan aspal basah |
| `tests/` | Validasi data dan tes WebGL opsional |

Proyek ini ditujukan sebagai fondasi untuk satu blok, bukan GIS atau model kota yang diukur. Nama, tapak, dan tekstur contoh dibuat untuk demo; tidak ada foto satelit, data geografis nyata, atau permintaan ke layanan eksternal saat demo berjalan.

## Kontribusi

Kalau menemukan masalah, sertakan langkah reproduksi, browser, perangkat, dan bagian konfigurasi yang relevan. Jangan sertakan data pribadi. Perubahan dari kontributor sebaiknya menyertakan hasil tes dan gambar sebelum/sesudah bila memengaruhi tampilan.

## Lisensi

Kode starter: [MIT](LICENSE). Three.js r160 memiliki pemberitahuan MIT tersendiri di [THIRD-PARTY-NOTICES.md](THIRD-PARTY-NOTICES.md).
