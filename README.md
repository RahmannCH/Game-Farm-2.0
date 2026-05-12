# Palm Oil Plantation Sim 2.0 (Web Edition)

Migrasi 100% dari Godot Engine ke Pure Web (HTML5, CSS3, JavaScript ES6).

## 🚀 Fitur Utama
- **Modular Game Loop:** Menggunakan `requestAnimationFrame` untuk simulasi waktu yang akurat.
- **Event-Driven Architecture:** Komunikasi antar-modul menggunakan `SignalBus` (Observer Pattern).
- **Professional UI/UX:** HUD dinamis, sistem notifikasi toast, dan pop-up pasar yang responsif.
- **Dynamic Growth System:** Pohon sawit memiliki 4 tahap pertumbuhan (Seedling, Young, Mature, Harvestable).
- **Economy Engine:** Perhitungan harga HTBS berdasarkan Indeks K dan rendemen CPO/PK.
- **Immersive Audio:** Integrasi efek suara panen, tanam, dan UI click.

## 📂 Struktur Proyek
- `/index.html`: Entry point & DOM Structure.
- `/style.css`: UI Styling & Entity Visuals.
- `/js/core/`: SignalBus & TimeManager.
- `/js/managers/`: Economy & Audio Logic.
- `/js/entities/`: Player & PalmTree Logic.

## 🛠️ Cara Menjalankan
1. Pastikan seluruh file berada dalam folder `Game 2.0`.
2. Buka `index.html` menggunakan **Live Server** (disarankan) atau langsung di browser modern.
3. Gunakan tombol **WASD** atau **Panah** untuk bergerak.
4. Gunakan Hotbar di bawah untuk menanam, panen, atau membuka toko.

## 🏗️ Deployment
Game ini 100% Client-Side. Anda bisa langsung men-deploy folder ini ke:
- GitHub Pages
- Vercel / Netlify
- Hosting static apa pun.

---
*Developed by Gemini CLI Senior Game Engineer.*
