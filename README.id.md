# LokaLens untuk penerjemah

[Coba demo online](https://lokalens-json.teddyf-9719.chatgpt.site) dan klik **Try fixed example** untuk melihat contoh yang sudah diperbaiki. [Unduh aplikasi offline](https://lokalens-json.teddyf-9719.chatgpt.site/LokaLens.html).

Periksa berkas terjemahan JSON tanpa mengirim isinya ke server. Semua pemeriksaan berjalan di perangkat Anda.

1. Ekstrak arsip dan buka **index.html**. Biarkan **core.js** di folder yang sama.
2. Klik **Open source file** untuk memilih bahasa sumber dan **Open target file** untuk terjemahannya.
3. Masukkan kode bahasa tujuan, misalnya **id** untuk bahasa Indonesia. Matikan **Adapt plural suffixes** jika akhiran seperti `_one` merupakan nama biasa.
4. Klik **Run checks**. Gunakan **Save JSON report** untuk menyimpan hasil. Laporan memuat nama kunci dan variabel.
5. Perbaiki berkas asli di editor Anda. Muat ulang berkas dan jalankan pemeriksaan lagi.

| Kode | Tindakan |
|---|---|
| missing | Cek apakah kunci perlu diterjemahkan atau sengaja memakai bahasa cadangan. |
| empty | Periksa teks yang kosong atau hanya berisi spasi. |
| lost-token | Kembalikan variabel yang hilang, misalnya `{{name}}`. |
| new-token | Pastikan aplikasi memasok variabel tersebut. |
| type | Samakan bentuk objek atau teks dengan sumber. |
| extra | Periksa pemakaian kunci sebelum menghapusnya. |

Contoh latihan tersedia di folder **examples**. Bandingkan **en.json** dengan **broken.json**, lalu coba **id.json**. Pemeriksaan ini tidak menilai makna, gaya bahasa, atau format ICU kompleks. Baca [batasan dan panduan CI](README.md).

## Instalasi untuk developer

Gunakan Node.js 20 atau lebih baru. Perintah berikut memasang versi 0.2.0 langsung dari GitHub. Sesuaikan lokasi berkas terjemahan dengan proyek Anda.

```sh
npm install --save-dev https://codeload.github.com/sunaliagus/lokalens-json/tar.gz/736973fab0bb8c0d377018e5c009ea34fe1070e8
npx lokalens locales/en.json locales/id.json --locale id
```
