<p align="center">
  <img src="docs/readme/readme-banner.svg" alt="Banner Farming Simulator 2.0, game pertanian top-down di browser" width="100%" />
</p>

<h1 align="center">Farming Simulator 2.0</h1>

<p align="center">
  <strong>Game pertanian top-down yang langsung dimainkan di browser.</strong><br>
  <em>Tanam, siram, panen, jual di pasar, beli benih dan alat di toko, lalu kembangkan ladangmu dari hari ke hari tanpa install.</em>
</p>

<p align="center">
  <a href="https://game-farm-2-0.vercel.app/"><strong>Main Sekarang</strong></a> •
  <a href="#cara-bermain">Cara Bermain</a> •
  <a href="#sistem-pertanian">Sistem Pertanian</a> •
  <a href="#menjalankan-lokal">Menjalankan Lokal</a> •
  <a href="#status-dan-batasan">Status dan Batasan</a>
</p>

## Tentang

Farming Simulator 2.0 adalah game simulasi pertanian berbasis web dengan HTML5 Canvas, CSS, dan JavaScript tanpa framework. Pemain mengelola ladang, menanam lima jenis tanaman, berdagang di pasar, membeli benih dan alat, mengikuti quest, dan membuka skill sambil menghadapi siklus hari, cuaca, dan musim.

Demo publik berjalan di [game-farm-2-0.vercel.app](https://game-farm-2-0.vercel.app/).

## Visualisasi

![Gameplay Garden Farming Simulator 2.0 pada siang hari](docs/readme/01-gameplay-garden-day.svg)

*Gameplay Garden pada siang hari segera sesudah masuk slot baru, dengan dunia, HUD, hotbar, dan minimap dalam satu layar.*

![Layar judul dan pilihan slot Farming Simulator 2.0](docs/readme/02-title-slots.svg)

*Mulai dari pilihan slot simpanan. Ketiga slot pada gambar ini masih kosong.*

![Area Shop dan prompt Quest Board Farming Simulator 2.0 pada siang hari](docs/readme/03-shop-quest-board.svg)

*Prompt Quest Board di depan bangunan Shop pada siang hari. Isi quest dan transaksi toko belum ditampilkan pada gambar ini.*

![Area Market dan prompt interaksi Farming Simulator 2.0 pada siang hari](docs/readme/04-market-harvest-box.svg)

*Prompt Market di depan bangunan pasar pada siang hari, titik interaksi untuk menjual hasil panen. Transaksi penjualan belum ditampilkan pada gambar ini.*

![Panel Skill Tree Farming Simulator 2.0](docs/readme/05-skill-tree.svg)

*Tiga skill pada Skill Tree dibuka dengan skill point. Save baru pada gambar ini belum punya skill point.*

![Field Journal Farming Simulator 2.0 pada save baru](docs/readme/06-journal.svg)

*Statistik progres tercatat di Field Journal, ditampilkan dari save baru yang masih bersih.*

## Cara Bermain

1. Buka [game-farm-2-0.vercel.app](https://game-farm-2-0.vercel.app/) dan pilih slot simpanan.
2. Bergerak dengan W, A, S, D atau tombol panah.
3. Pilih benih atau alat pada hotbar dengan tombol 1 sampai 9 atau scroll.
4. Tekan Space pada plot untuk menanam, menyiram, memanen, atau berinteraksi dengan titik penting.
5. Jual hasil panen di Market, beli benih dan alat di Shop, lalu periksa quest pada Quest Board.
6. Tekan P untuk Skill Tree dan J untuk Field Journal. Tekan Escape untuk menutup menu.

| Tombol | Aksi |
|---|---|
| W, A, S, D atau panah | Bergerak |
| Space | Aksi utama dan interaksi |
| 1 sampai 9 atau scroll | Memilih slot hotbar |
| Q | Membuang item terpilih |
| G | Teleport ke Garden |
| F | Teleport ke Shop |
| H | Teleport ke Market |
| P | Membuka Skill Tree |
| J | Membuka Field Journal |
| Escape | Menutup menu |

Kontrol di atas mengikuti README dan source yang diaudit. Sebagian alur lanjutan, seperti transaksi penuh dan panen sampai selesai, belum terverifikasi ujung ke ujung pada scouting demo.

## Sistem Pertanian

Lima tanaman pada data aktif `js/data/Constants.js`:

| Tanaman | Harga beli | Harga jual dasar | Waktu tumbuh | Musim terbaik |
|---|---:|---:|---:|---|
| Tomato | 10g | 25g | 15 detik | Summer |
| Rose | 50g | 120g | 35 detik | Spring |
| Carrot | 5g | 12g | 10 detik | Winter |
| Wheat | 20g | 55g | 25 detik | Summer |
| Pumpkin | 100g | 300g | 50 detik | Autumn |

- Kualitas panen bertingkat Bronze, Silver, dan Gold dengan pengali harga berbeda. Penyiraman memengaruhi peluang kualitas yang lebih baik.
- Tanaman yang ditanam pada musim terbaiknya tumbuh lebih cepat, dan sebaliknya di luar musim.
- Hasil panen bisa diolah menjadi produk artisan, misalnya Tomato Paste, Rose Perfume, Carrot Cake, Artisan Bread, dan Pumpkin Soup.
- Data resep masakan juga ada pada source, dari Tomato Soup sampai Pumpkin Pie, dengan efek stamina dan buff.

## Dunia dan Sistem Game

### Peta dan Zona

- Tiga zona utama, Garden untuk ladang, Shop untuk benih dan alat, serta Market untuk menjual hasil panen.
- Titik penting yang terlihat pada demo meliputi Quest Board, prompt Market, HUD, hotbar, minimap, dan prompt interaksi Space.
- Sumur, NPC Agus si capybara, Ujang si kucing, dan pedagang keliling Bang Toyib dirancang sebagai bagian dunia dan ekonominya.

### Waktu, Cuaca, dan Musim

- Siklus terang dan gelap terlihat berjalan pada demo, dan jam game bergerak cepat.
- Empat musim berurutan Spring, Summer, Autumn, Winter pada data source.
- Cuaca harian dan delapan event harian pada data source, dari Tomato Boom sampai Drought Warning, memengaruhi harga, tanah, dan peluang panen.

### Alat, Skill, dan Progres

- Alat dasar meliputi water can, hoe, dan flashlight. Alat lanjutan pada data source meliputi fertilizer, sprinkler, preserve jar, dan composter.
- Tiga skill pada Skill Tree, Green Thumb, Sprinter, dan Haggler, dibuka dengan skill point dari naik level.
- Field Journal mencatat statistik seperti uang, panen, level, dan skill yang dibuka.
- Formasi tanaman sejenis 3x3 dirancang memicu Giant Crop. Mekanik lanjutan seperti ini ada pada rancangan dan source, tetapi belum terverifikasi penuh lewat permainan sampai selesai.

### Simpanan

- Progres disimpan otomatis ke `localStorage` browser per slot, dengan kunci berbentuk `ufs_save_slot_` diikuti nomor slot.
- Membersihkan data browser akan menghapus progres. Tidak ada akun dan tidak ada simpanan server.

## Teknologi

| Bagian | Teknologi | Kegunaan |
|---|---|---|
| Rendering | HTML5 Canvas 2D | Dunia top-down, HUD, pencahayaan siang malam |
| Logika | JavaScript | Engine, entitas, ekonomi, waktu, cuaca, UI |
| Gaya | CSS | Antarmuka dan animasi menu |
| Audio | Web Audio API dan file wav | Efek suara prosedural dan aset audio |
| Penyimpanan | localStorage | Slot simpanan progres |
| Deployment | Vercel | Hosting demo publik |

## Arsitektur

```text
index.html dan css/style.css
  -> js/main.js memulai game
  -> js/core/ untuk engine, input, waktu, cuaca, audio, dan event bus
  -> js/data/Constants.js untuk tanaman, artisan, resep, event, dan simpanan
  -> js/entities/ untuk pemain, tanaman, dan dekorasi
  -> js/scenes/ untuk boot, farm, shop, dan market
  -> js/ui/ dan js/world/ untuk HUD, menu, dan peta
  -> localStorage untuk progres per slot
```

Repo juga memuat beberapa file data dan manajer lama di akar `js/` serta `js/data/GameData.js` dan `js/data/SeedData.js` dengan nilai tanaman yang berbeda dari Constants. File itu dicatat sebagai sisa migrasi pada bagian status, bukan sumber angka README ini.

## Struktur Direktori

```text
Game-Farm-2.0/
├── index.html              # Titik masuk dan struktur DOM
├── style.css               # Gaya tambahan di root
├── css/                    # Gaya antarmuka game
├── js/
│   ├── main.js             # Bootstrap game
│   ├── core/               # Engine, audio, input, waktu, cuaca
│   ├── data/               # Constants, GameData, SeedData
│   ├── entities/           # Pemain, tanaman, pohon
│   ├── managers/           # Manajer ekonomi dan audio
│   ├── scenes/             # Boot, farm, shop, market
│   ├── ui/                 # HUD dan menu
│   └── world/              # Peta dunia
├── player_spritesheet.png.png
├── *.wav                   # Aset audio
└── README.md
```

## Menjalankan Lokal

Game ini client-side dan tidak membutuhkan backend, database, atau environment variable.

```bash
git clone https://github.com/RahmannCH/Game-Farm-2.0.git
cd Game-Farm-2.0
python -m http.server 8000
```

Lalu buka `http://localhost:8000/`. Membuka `index.html` langsung dari file juga bisa dicoba, tetapi server statis lebih konsisten untuk aset dan audio. Gunakan browser modern dan keyboard untuk pengalaman penuh.

Belum ada script test atau build pada repo yang diaudit.

## Status dan Batasan

- Demo publik berjalan di Vercel pada domain game-farm-2-0.vercel.app.
- Lokasi Garden, Shop, Market, HUD, hotbar, minimap, prompt Space, Skill Tree, Journal, dan siklus terang gelap terbukti terlihat pada scouting demo.
- Transaksi shop, penjualan market, isi quest, dialog NPC, panen sampai selesai, musim lain, Giant Crop, dan level lanjutan belum terverifikasi ujung ke ujung pada audit ini.
- Angka tanaman, artisan, resep, dan event mengikuti `js/data/Constants.js`. File data lama dengan nilai berbeda masih ada di repo dan perlu dibersihkan atau ditandai agar tidak membingungkan kontributor.
- Klaim dukungan GitHub Pages dan Netlify pada README lama tidak dipertahankan. Deployment yang terverifikasi untuk README ini adalah Vercel.
- Target frame rate tidak diklaim sebagai hasil ukur. Performa bergantung pada perangkat dan browser pemain.
- Asal usul aset sprite dan audio perlu dipastikan pemiliknya sebelum lisensi repo dianggap mencakup seluruh aset.

## Lisensi

Kode Game-Farm-2.0 dirilis dengan [Lisensi MIT](LICENSE). Aset sprite dan audio pihak ketiga, bila ada, tidak tercakup lisensi tersebut.

## Penutup

Dibuat oleh [Rahman CH](https://github.com/RahmannCH).
