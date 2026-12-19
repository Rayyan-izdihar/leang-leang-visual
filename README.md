<h1 align="center">
  <img src="assets/images/logo.svg" alt="" width="56" align="absmiddle">&nbsp;Leang-Leang
</h1>

---

<p align="center">
  <img alt="HTML5" src="https://img.shields.io/badge/HTML5-E34F26?logo=html5&logoColor=white&style=flat">
  <img alt="JavaScript" src="https://img.shields.io/badge/JavaScript-F7DF1E?logo=javascript&logoColor=black&style=flat">
  <img alt="Tailwind CSS" src="https://img.shields.io/badge/Tailwind_CSS-06B6D4?logo=tailwindcss&logoColor=white&style=flat">
  <img alt="daisyUI" src="https://img.shields.io/badge/daisyUI-5A0EF8?logo=daisyui&logoColor=white&style=flat">
  <img alt="GSAP" src="https://img.shields.io/badge/GSAP-88CE02?logo=greensock&logoColor=black&style=flat">
  <img alt="Lenis" src="https://img.shields.io/badge/Lenis-111111?style=flat">
</p>

<p align="center">
  <a href="#tentang">Tentang</a> ·
  <a href="#teknologi">Teknologi</a> ·
  <a href="#teknik-ui">Teknik UI</a> ·
  <a href="#struktur-folder">Struktur</a> ·
  <a href="#cara-menjalankan">Menjalankan</a> ·
  <a href="#tujuan-dan-disclaimer">Tujuan</a>
</p>

---

## Tentang

**Referensi teknik UI bertema Taman Purbakala Leang-Leang (Maros, Sulawesi Selatan).** Website satu halaman yang fokusnya ada di **visual dan animasi**, bukan di fungsi atau data.

## Teknologi

| Teknologi | Fungsi |
|---|---|
| HTML, CSS, JavaScript biasa | Tanpa framework dan tanpa build, cukup buka `index.html` |
| [Tailwind CSS](https://tailwindcss.com) 4 (`@tailwindcss/browser`) | Seluruh styling lewat class langsung di HTML |
| [daisyUI](https://daisyui.com) 5 | Komponen (`btn`, `modal`, dll.) dan sistem tema `siang` dan `gua` |
| [GSAP](https://gsap.com) 3 + ScrollTrigger | Animasi dan animasi berbasis scroll |
| [Lenis](https://lenis.darkroom.engineering) | Smooth scroll |
| Web API | View Transitions, IntersectionObserver, `<dialog>`, `Intl.DateTimeFormat` |
| Google Fonts | Bricolage Grotesque (judul) dan Literata (teks) |
| Hugeicons | Ikon (sprite SVG di dalam HTML) |

Semua library dimuat lewat CDN. `css/theme.css` hanya berisi token warna tema daisyUI, aturan wajib Lenis, dan aturan View Transition.

## Teknik & Efek UI/UX

| Teknik | Section | Keterangan |
|---|---|---|
| Preloader dengan Circular Mask Reveal | Layar loading (sebelum Beranda) | Cap tangan dicap, lalu lubang cahaya melebar membuka halaman (`mask-image` radial-gradient). Bisa dilewati lewat tombol, klik, atau Esc |
| Cursor-following Spotlight | Beranda | Cahaya obor mengikuti kursor lewat radial-gradient dan CSS custom properties |
| SVG Filter Effects (Spray Stencil) dan Click-to-Stamp | Beranda | `feTurbulence` dan `feDisplacementMap` membuat efek semprot, cap tangan muncul di titik klik |
| Split Text Reveal (Staggered Word Reveal) | Beranda dan judul tiap section | Setiap kata naik bergantian dari balik garis |
| Parallax Scrolling | Beranda, Tentang, Video | Gambar dan cap tangan melayang bergerak dengan kecepatan berbeda |
| Infinite Marquee | Beranda (bagian bawah) | Teks miring yang berjalan terus tanpa putus |
| Magnetic Button | Navbar, Beranda, Lokasi, Ulasan | Tombol sedikit mengikuti arah kursor |
| Floating Navbar (Hide-on-Scroll) dengan Sliding Active Indicator | Navbar | Sembunyi saat scroll turun, indikator menu geser mengikuti section aktif (scroll spy dengan IntersectionObserver) |
| Theme Toggle dengan View Transitions API | Navbar | Tema baru muncul sebagai lingkaran melebar dari tombol toggle |
| Scroll-linked Text Highlight (Scrub) | Tentang | Kata-kata menyala bertahap sesuai posisi scroll |
| Count-up Animation | Lokasi | Angka naik dari nol saat terlihat |
| Pinned Horizontal Scroll | Galeri | Scroll vertikal diubah jadi geser samping selagi bagian ini dikunci (pin) |
| Lightbox (Modal Dialog) | Galeri | Foto terbuka dalam `<dialog>` daisyUI `modal` |
| Sticky Card Stacking | Aktivitas | Kartu mengecil dan meredup saat tertimpa kartu berikutnya |
| Device Mockup dan Auto-pause Video | Video | Video 9:16 dalam bingkai ponsel, berhenti otomatis saat keluar layar |
| Interactive Widgets | Lokasi, Tiket dan jam, Ulasan | Pemilih titik berangkat, kalkulator biaya, status buka/tutup (WITA), dan tampilan sukses form |
| Scroll Progress Bar | Atas halaman | Garis tipis yang terisi sesuai posisi scroll |
| Smooth Scrolling | Seluruh halaman | Scroll halus lewat Lenis |
| Light dan Dark Theming | Seluruh halaman | Tema `siang` dan `gua`, pilihan tersimpan di `localStorage` |
| Accessibility (`prefers-reduced-motion`, Skip Link, ARIA) | Seluruh halaman | Animasi dikurangi bila diminta, ada skip link, label ARIA, dan fokus keyboard |

## Struktur Folder

```
leang-leang/
├── index.html      ← seluruh markup dan class Tailwind + daisyUI
├── css/theme.css   ← token tema daisyUI, aturan Lenis, View Transition
├── js/main.js      ← semua animasi dan interaksi
└── assets/         ← logo, gambar, dan video
```

## Cara Menjalankan

Buka `index.html` di browser. Butuh koneksi internet untuk memuat library dan font dari CDN. Gunakan browser modern: View Transition butuh browser yang mendukungnya, di browser lain tema langsung berganti tanpa animasi.

## Tujuan dan Disclaimer

- **Tujuan:** proyek pembelajaran dan referensi desain untuk menerapkan teknik UI (animasi, scroll, tema, micro-interaction) pada tema budaya Indonesia. Tidak untuk promosi, penjualan, atau menggantikan situs resmi.
- **Bukan situs resmi.** Seluruh nama tempat, deskripsi, jam buka, harga tiket, dan data lain di halaman ini bersifat **contoh** dan bisa tidak akurat
- **Hak cipta.** Nama "Leang-Leang", situs, lukisan gua, dan cagar budayanya tetap milik pihak yang berwenang. Foto dan video di folder `assets/` bukan karya proyek ini. Ilustrasi cap tangan dibuat ulang sebagai stensil SVG, bukan salinan lukisan asli.
- **Tidak ada pengumpulan data.** Form ulasan hanya demo tampilan, tidak mengirim apa pun.