# J-GPT v3.2 (Liquid Glass iOS 27 Edition)

[![Version: 3.2.0](https://img.shields.io/badge/Version-3.2.0-007aff.svg)](https://github.com/jaiMpaJaix/JGPT-Offline-V2/releases)
[![License: Apache-2.0](https://img.shields.io/badge/License-Apache_2.0-blue.svg)](LICENSE)
[![Platform](https://img.shields.io/badge/Platform-Windows%20%7C%20macOS%20%7C%20Linux%20%7C%20Android%20%7C%20iOS-10b981)](https://github.com/jaiMpaJaix/JGPT-Offline-V2)
[![Status: 100% Offline](https://img.shields.io/badge/Engine-100%25%20Offline%20(Local)-059669)](https://github.com/jaiMpaJaix/JGPT-Offline-V2)

> **J-GPT v3.0** adalah asisten kecerdasan buatan (AI) open-source yang berjalan 100% offline dengan antarmuka penuh **Liquid Glass** (pulau kaca translusen mengambang, pembiasan scroll-behind-glass, 3 tema optik hidup, dan slider intensitas blur) serta katalog 6 model AI yang fasih berbahasa Indonesia.

---

## Akses Langsung Aplikasi Liquid Glass & Website

* **Aplikasi Penuh Liquid Glass (PWA / Langsung Pakai):** [https://jaimpajaix.github.io/JGPT-Offline-V2/app.html](https://jaimpajaix.github.io/JGPT-Offline-V2/app.html)
* **Website Resmi & Panduan Unduhan:** [https://jaimpajaix.github.io/JGPT-Offline-V2/](https://jaimpajaix.github.io/JGPT-Offline-V2/)

---

## Pembaruan Besar v3.0 Liquid Glass

1. **Aplikasi Penuh J-GPT Liquid Glass (`app.html` + Electron Native)**:
   * Pulau kaca mengambang terpisah di atas latar optik aurora dengan specular bevel, efek pembiasan *scroll-behind-glass*, dan kilau mengikuti kursor.
   * 3 tema optik langsung ganti (**Ocean**, **Sunset**, **Frost**) serta slider intensitas blur kaca (`12px` hingga `44px`) di menu Pengaturan.
   * Terhubung langsung ke server AI lokal OpenAI-compatible (`http://127.0.0.1:1337/v1`, Ollama `:11434`, atau `llama-server` `:8080`) serta menyimpan riwayat obrolan lokal di perangkat.
2. **Penambahan Model AI Fasih Bahasa Indonesia**: Menambahkan **Sahabat-AI v1 (9B)**, **Gemma 3 (4B/12B)**, **SeaLLMs v3 (7B)**, dan **DeepSeek-R1 Distill Qwen (7B/14B)** melengkapi **Qwen 2.5 Instruct** dan **Qwen 2.5 Coder**.
3. **Penghapusan Model yang Lemah Bahasa Indonesia**: Menghapus `SmolLM2`, `Phi-3 Mini`, `Llama 3.2 1B / 3B`, dan `Mistral 7B klasik`.
4. **Rebranding Penuh ke J-GPT**: Identitas aplikasi, ikon vektor resmi, PWA manifest, Electron native window, dan workflow auto-build GitHub Releases memakai identitas **J-GPT**.
5. **Auto-Build Installer Native (`.dmg`, `.exe`, `.AppImage`)**: Workflow `.github/workflows/build-release.yml` secara otomatis mengemas aplikasi desktop **J-GPT Liquid Glass** ke GitHub Releases saat tag versi dirilis.

---

## Menjalankan Aplikasi Desktop J-GPT Liquid Glass Secara Lokal

```bash
git clone https://github.com/jaiMpaJaix/JGPT-Offline-V2.git
cd JGPT-Offline-V2
npm install
npm start
```

---

## Lisensi & Penghargaan

* **Lisensi**: Proyek ini dilisensikan di bawah Apache License 2.0.
* **Fondasi Open Source**: Kompatibel dengan ekosistem server AI lokal `llama.cpp`, Jan Local Server, dan Ollama.

Dikembangkan oleh **[jaiMpaJaix](https://github.com/jaiMpaJaix)**.
