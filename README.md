<p align="center">
  <img src="./android/app/src/main/res/playstore-icon.png" width="200" height="200" alt="Logo NestaGo">
</p>

<h1 align="center">NestaGo</h1>

<p align="center">
  Aplikasi streaming anime, film, dan baca komik untuk Android.
</p>

## Fitur

- Tonton anime dan film
- Baca komik dan novel
- Favorit untuk menyimpan judul yang ingin ditonton nanti
- Riwayat tontonan
- Tema gelap dengan Material You

## Build APK Release

Build dijalankan manual lewat GitHub Actions:

1. Buka tab **Actions** di repository ini.
2. Pilih workflow **Build Release APK**.
3. Klik **Run workflow**.
4. Setelah selesai, unduh artifact **nestago-release** yang berisi `nestago-release.apk`.

Build lokal:

```bash
yarn install
cd android
./gradlew assembleRelease
```

APK hasil build ada di `android/app/build/outputs/apk/release/nestago-release.apk`.

## Kontak

- Telegram: [t.me/hanzdevoffc](https://t.me/hanzdevoffc)
- Dukung developer: [saweria.co/hanzreally](https://saweria.co/hanzreally)

## Developer

Hanz Dev Official
