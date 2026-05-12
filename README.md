# 🌾 Farming Simulator 2.0 — Web Edition

> **🚀 Play Now (Live Demo):** [https://game-farm-2-0.vercel.app/](https://game-farm-2-0.vercel.app/)

**Farming Simulator 2.0** adalah game simulasi pertanian berbasis web yang dibangun sepenuhnya menggunakan **HTML5 Canvas**, **CSS3**, dan **JavaScript ES6** tanpa framework atau library eksternal. Game ini merupakan migrasi total dari Godot Engine ke platform web murni, menghadirkan pengalaman bermain yang imersif langsung di browser.

---

## 📸 Overview

Kamu berperan sebagai seorang petani yang mengelola ladang, bercocok tanam, berdagang di pasar, dan membangun kerajaan pertanian. Game ini menggabungkan mekanisme **RPG ringan** (level, skill, quest) dengan **simulasi pertanian real-time** yang memiliki sistem waktu, cuaca, dan musim.

---

## 🎮 Cara Bermain

### Kontrol Dasar

| Tombol | Aksi |
|---|---|
| `W / A / S / D` atau `Arrow Keys` | Gerakkan karakter |
| `SPACE` | Aksi utama (tanam, panen, interaksi) |
| `ESC` | Tutup semua menu |
| `Q` | Buang item yang dipilih |
| `1–9` | Pilih slot hotbar |
| `Scroll Wheel` | Ganti item di hotbar |

### Tombol Navigasi Cepat

| Tombol | Tujuan |
|---|---|
| `G` | Teleport ke Garden (Ladang) |
| `F` | Teleport ke Shop (Toko) |
| `H` | Teleport ke Market (Pasar) |
| `P` | Buka Skill Tree |
| `J` | Buka Field Journal |

---

## 🌱 Sistem Pertanian

### Jenis Tanaman (Crops)

| Tanaman | Harga Beli | Harga Jual | Waktu Tumbuh | Musim Terbaik |
|---|---|---|---|---|
| 🍅 Tomato | 10g | 25g | 15s | ☀️ Summer |
| 🌹 Rose | 50g | 120g | 35s | 🌸 Spring |
| 🥕 Carrot | 5g | 12g | 10s | ❄️ Winter |
| 🌾 Wheat | 20g | 55g | 25s | ☀️ Summer |
| 🎃 Pumpkin | 100g | 300g | 50s | 🍂 Autumn |

### Kualitas Panen
Setiap hasil panen memiliki **3 tingkat kualitas** dengan multiplier harga:
- ⬜ **Bronze (×1)** — Panen biasa
- 🥈 **Silver (×2)** — Tanaman disiram cukup (`≥1 kali`)
- 🥇 **Gold (×3)** — Tanaman disiram optimal (`≥3 kali`) + RNG

**Tips:** Gunakan skill **Green Thumb** untuk meningkatkan peluang Gold crop hingga 45%.

### Siklus Pertumbuhan
```
[Seedling] → [Young] → [Mature] → [Harvestable]
   0%            33%         66%          100%
```
Tanaman tumbuh **2× lebih cepat** jika ditanam di musim yang sesuai.

---

## 🗺️ Peta Dunia

Peta game berukuran **4000×4000 pixel** dengan tiga zona utama:

```
┌────────────────────────────────────┐
│  🏡 GARDEN AREA    │ Jalan Utama  │  🏪 SHOP
│  (Ladang 6×5 plot) │──────────────│  (Beli benih & alat)
│  Sumur, NPC Agus   │              │
│                    │──────────────│  ⚖️ MARKET
│                    │              │  (Jual hasil panen)
└────────────────────────────────────┘
```

### Titik Penting di Peta
- **💧 Sumur (Well)** — Pulihkan +15 Stamina sekali per hari
- **📋 Quest Board** — Terima & setor quest harian
- **🏪 Shop** — Beli benih, alat, dan upgrade hoe
- **⚖️ Market** — Jual semua hasil panen & produk artisan
- **🦛 Agus (Capybara)** — NPC helper di area garden
- **🐱 Ujang (Cat)** — NPC pemberi buff Lucky Day di area toko

---

## ⚙️ Sistem & Mekanik

### 🕐 Sistem Waktu
- Setiap hari game berlangsung selama **120 detik real-time** (2 menit)
- Waktu ditampilkan format 24 jam (00:00 – 24:00)
- Hari berakhir otomatis saat jam mencapai batas, memunculkan **Daily Summary**
- **Sprinkler** aktif otomatis setiap jam 06:00 game time

### 🌤️ Sistem Cuaca
Cuaca berubah setiap hari dan memengaruhi gameplay:
| Cuaca | Efek |
|---|---|
| ☀️ Clear | Normal |
| 🌧️ Rain | Tanaman tersiram otomatis |
| ⛈️ Storm | Air mengisi plot, efek petir, cahaya lebih gelap |

### 🍂 Sistem Musim
Terdapat **4 musim** yang berganti setiap hari:
`Spring 🌸 → Summer ☀️ → Autumn 🍂 → Winter ❄️`

Menanam di luar musim yang sesuai akan membuat tanaman tumbuh **2× lebih lambat**.

### ⚡ Stamina
- Stamina berkurang saat berjalan dan beraktivitas
- Pulihkan stamina di **Sumur** (15 poin/hari) atau **makan hasil panen**
- Saat stamina < 15: karakter melambat, muncul efek heartbeat & detak jantung

---

## 🛠️ Alat & Mesin

### Alat Utama (selalu tersedia)
| Alat | Fungsi |
|---|---|
| 💧 Water Can | Siram tanaman (hemat stamina) |
| ⛏️ Hoe | Panen tanaman |
| 🔦 Flashlight | Perluas jangkauan cahaya di malam hari |

### Alat Tambahan (beli di Shop)
| Alat | Harga | Fungsi |
|---|---|---|
| 🧪 Fertilizer | 5g | Pulihkan kesehatan tanah ke 100%, hapus rotation penalty |
| 🚿 Sprinkler | 200g | Siram otomatis setiap pagi semua plot dalam radius |
| 🏺 Preserve Jar | 300g | Ubah hasil panen jadi produk artisan (×2-3 harga) |
| ♻️ Composter | 400g | Ubah 3 tanaman Bronze jadi 1 Fertilizer |

### ⚒️ Iron Hoe Upgrade
Beli di Shop seharga **500g** untuk membuka fitur **AoE Harvest 3×1** — panen sambil menahan `SPACE` untuk charge, lalu lepas di waktu yang tepat untuk **Perfect Harvest** (×2 yield).

---

## 🏭 Sistem Artisan

Gunakan **Preserve Jar** untuk memproses hasil panen menjadi produk artisan dengan nilai jual lebih tinggi:

| Produk | Bahan | Multiplier |
|---|---|---|
| 🥫 Tomato Paste | 🍅 Tomato | ×2.5 |
| 🧪 Rose Perfume | 🌹 Rose | ×3.0 |
| 🍰 Carrot Cake | 🥕 Carrot | ×2.0 |
| 🍞 Artisan Bread | 🌾 Wheat | ×2.5 |
| 🍲 Pumpkin Soup | 🎃 Pumpkin | ×2.0 |

---

## 🌟 Sistem Skill Tree

Dapatkan **Skill Point (SP)** dengan naik level. Gunakan SP untuk membuka skill:

| Skill | Efek |
|---|---|
| 🌿 **Green Thumb** | +15% peluang Gold Crop |
| 🏃 **Sprinter** | +10% kecepatan, -20% penggunaan stamina |
| 💰 **Haggler** | +10% harga jual semua barang |

---

## 📅 Event Harian

Setiap hari baru memiliki **random event** yang memengaruhi ekonomi dan gameplay:

| Event | Efek |
|---|---|
| 🍅 Tomato Boom | Harga Tomato ×2 |
| 🌹 Rose Rush | Harga Rose ×2 |
| 🌾 Bumper Harvest | +20% harga jual semua tanaman |
| 🦠 Soil Blight | Semua kesehatan tanah berkurang |
| 🍀 Lucky Day | +15% peluang Gold Crop hari ini |
| 🛒 Merchant Arrival | Bang Toyib datang lebih awal |
| 💨 Windfall | +50g ditemukan di jalan |
| 🏜️ Drought Warning | Tanaman kehilangan air 2× lebih cepat |

---

## 🤝 NPC & Karakter

### 🦛 Agus (Capybara) — Pet Helper
- Tinggal di area Garden
- Aktifkan dengan memberinya 1 hasil panen Bronze
- Saat aktif: otomatis mengambil item yang dijatuhkan dan menjualnya
- Agus memiliki **level sendiri** (naik per 5 item dijual), multiplier harga naik seiring level

### 🐱 Ujang (Cat) — Lucky Blesser
- Tinggal di dekat area Shop
- Interaksi sekali per hari untuk mendapat buff **Lucky Day** (+10% peluang Gold)

### 🧕 Bang Toyib — Wandering Trader
- Muncul secara acak antara pukul 10:00–14:00 game time
- Membeli **semua** tanaman tertentu dengan harga **1.5×** harga pasar
- Bangun kepercayaan (**Trust Level**): setelah 5 transaksi, dapatkan **diskon 20%** di Shop

---

## 🌟 Sistem Giant Crop

Tanam **9 tanaman sejenis** dalam formasi **3×3** di area garden. Jika semua tumbuh mature bersamaan, akan muncul **GIANT CROP** — satu entitas raksasa yang memberikan **+10 hasil Gold** sekaligus saat dipanen!

---

## 📖 Field Journal

Tekan `J` untuk membuka jurnal yang mencatat:
- 💰 Total uang yang pernah diperoleh
- 🌾 Total tanaman yang dipanen
- 🦛 Level & EXP Agus
- ⛏️ Hoe Proficiency (LV1–5)
- 🤝 Trust level dengan Bang Toyib
- 📊 Level & EXP pemain
- 🌟 Skill yang sudah dibuka

---

## 📂 Struktur Proyek

```
Game 2.0/
├── index.html              # Entry point & DOM structure
├── css/
│   └── style.css           # Seluruh styling UI & animasi
├── js/
│   ├── main.js             # Bootstrap game
│   ├── core/
│   │   ├── GameEngine.js   # Engine utama (canvas rendering, game loop, input)
│   │   ├── AudioEngine.js  # Web Audio API synthesizer
│   │   ├── AudioSynth.js   # Efek suara prosedural
│   │   ├── SignalBus.js    # Event bus (Observer Pattern)
│   │   ├── TimeManager.js  # Manajemen waktu & hari
│   │   ├── Weather.js      # Sistem cuaca
│   │   ├── Input.js        # Input handler keyboard & mouse
│   │   └── Engine.js       # Abstraksi engine dasar
│   ├── data/
│   │   ├── Constants.js    # Data tanaman, event, inventori, save/load
│   │   ├── GameData.js     # Data tambahan gameplay
│   │   └── SeedData.js     # Data benih & definisi tanaman
│   ├── entities/
│   │   ├── Player.js       # Karakter pemain & movement
│   │   ├── Crop.js         # Logika pertumbuhan tanaman
│   │   ├── Plant.js        # Abstraksi entitas tanaman
│   │   └── PalmTree.js     # Entitas pohon dekorasi
│   ├── managers/
│   │   ├── EconomyManager.js # Sistem harga & transaksi
│   │   └── AudioManager.js   # Manajemen audio
│   ├── scenes/
│   │   ├── BootScene.js    # Layar loading & inisialisasi
│   │   ├── FarmScene.js    # Scene utama pertanian
│   │   ├── ShopScene.js    # UI toko
│   │   └── MarketScene.js  # UI pasar
│   ├── ui/
│   │   └── UIManager.js    # Manajemen HUD, modal, toast
│   └── world/
│       └── Map.js          # Generasi & rendering peta dunia
└── assets/
    ├── images/             # Sprite sheet (player, crops, tileset)
    └── audio/              # File audio pendukung
```

---

## 💾 Sistem Save

Game menggunakan **`localStorage`** untuk menyimpan progres secara otomatis. Data yang disimpan meliputi:
- Uang & stamina
- Inventori benih, hasil panen, dan alat
- Level, EXP, dan skill yang dibuka
- Quest aktif & cuaca esok hari
- Progress NPC (Agus level, Trust Toyib, Hoe Proficiency)
- Event harian aktif

> **Note:** Data tersimpan di browser. Membersihkan cache/localStorage akan mereset progres.

---

## 🏗️ Arsitektur Teknis

| Aspek | Detail |
|---|---|
| **Rendering** | HTML5 Canvas 2D dengan `requestAnimationFrame` |
| **Game Loop** | Delta-time based, target 60 FPS |
| **Audio** | Web Audio API (procedural synthesizer, tidak butuh file audio eksternal) |
| **Komunikasi Modul** | Observer Pattern via `SignalBus` |
| **Persistensi** | `localStorage` dengan serialisasi JSON |
| **Pencahayaan** | Dual-canvas compositing untuk efek siang/malam dinamis |
| **Collision** | AABB (Axis-Aligned Bounding Box) |
| **Sortasi Render** | Y-sorting untuk depth illusion (isometric feel) |

---

## 🚀 Menjalankan Lokal

### Cara 1: Live Server (Direkomendasikan)
1. Install ekstensi **Live Server** di VS Code
2. Klik kanan `index.html` → **Open with Live Server**

### Cara 2: Langsung di Browser
1. Buka folder `Game 2.0`
2. Double-click `index.html`

> ⚠️ Beberapa fitur audio memerlukan browser modern (Chrome, Firefox, Edge).

---

## 🌐 Deployment

Game ini **100% client-side** — tidak butuh backend atau database.

| Platform | Status |
|---|---|
| ✅ **Vercel** | [https://game-farm-2-0.vercel.app/](https://game-farm-2-0.vercel.app/) |
| ✅ GitHub Pages | Fully supported |
| ✅ Netlify | Fully supported |
| ✅ Static Hosting | Semua hosting statis |

---

## 🔧 Teknologi yang Digunakan

- **HTML5** — Struktur & Canvas
- **CSS3** — Styling, animasi UI, efek glassmorphism
- **JavaScript ES6** — Game logic, OOP, module pattern
- **Web Audio API** — Synthesizer audio prosedural
- **localStorage API** — Persistensi data
- **requestAnimationFrame** — Game loop yang halus

---

## 👨‍💻 Author

**Rahman CH** | Game 2.0 — Web Farming Simulator  
*Migrasi penuh dari Godot Engine ke Pure Web Stack*

---

*"From engine to browser — no framework, no limits."*
