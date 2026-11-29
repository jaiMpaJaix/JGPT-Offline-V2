# J-GPT v3.0.0

[![Version: 3.0.0](https://img.shields.io/badge/Version-3.0.0-2563eb.svg)](https://github.com/jaiMpaJaix/JGPT-Offline-V2/releases)
[![License: Apache-2.0](https://img.shields.io/badge/License-Apache_2.0-blue.svg)](LICENSE)
[![Platform](https://img.shields.io/badge/Platform-Windows%20%7C%20macOS%20%7C%20Linux%20%7C%20Android%20%7C%20iOS-10b981)](https://github.com/jaiMpaJaix/JGPT-Offline-V2)
[![Status: 100% Offline](https://img.shields.io/badge/Engine-100%25%20Offline%20(Local)-059669)](https://github.com/jaiMpaJaix/JGPT-Offline-V2)

> **J-GPT v3.0.0** adalah asisten kecerdasan buatan (AI) open-source yang berjalan 100% offline di komputer dan smartphone Anda. Dirancang dengan tampilan antarmuka **Liquid Glass** serta katalog model AI pilihan yang fasih berbahasa Indonesia.

---

## Website Resmi & Unduhan

Akses halaman resmi, simulator interaktif Liquid Glass, dan pusat unduhan multi-platform di:  
🔗 **[https://jaimpajaix.github.io/JGPT-Offline-V2/](https://jaimpajaix.github.io/JGPT-Offline-V2/)**

---

## Pembaruan Besar v3.0.0

1. **Antarmuka Aplikasi Liquid Glass**: Tampilan ruang kerja aplikasi kaca translusen yang jernih dengan dukungan native macOS vibrancy di Electron.
2. **Penambahan Model AI Fasih Bahasa Indonesia**: Menambahkan **Sahabat-AI v1 (9B)**, **Gemma 3 (4B/12B)**, **SeaLLMs v3 (7B)**, dan **DeepSeek-R1 Distill Qwen (7B/14B)** melengkapi Qwen 2.5 dan Qwen 2.5 Coder.
3. **Penghapusan Model yang Lemah Bahasa Indonesia**: Menghapus `SmolLM2`, `Phi-3 Mini`, `Llama 3.2 1B`, dan `Mistral 7B klasik` agar kualitas jawaban Bahasa Indonesia selalu natural.
4. **Rebranding Penuh ke J-GPT**: Identitas nama, ikon vektor resmi, nama berkas installer, dan dokumentasi kini seragam menggunakan **J-GPT**.
5. **Perbaikan Bug & Tata Letak Web**: Perbaikan streaming HTML simulator, pemilih model mobile, deteksi Mac Intel vs Apple Silicon, aksesibilitas keyboard tab, dan grid unduhan simetris.

---

## Panduan Spesifikasi & Rekomendasi RAM (Model Bahasa Indonesia)

| Kapasitas RAM | Model Bahasa Indonesia yang Disarankan | Karakteristik Performa |
|---|---|---|
| **4 GB** | Qwen 2.5 (1.5B Q4), Qwen 2.5 (0.5B) | Sangat ringan, tetap fasih Bahasa Indonesia pada laptop lawas atau HP. |
| **8 GB** | Gemma 3 (4B Q4), Qwen 2.5 (3B), SeaLLMs v3 (7B Q3) | Responsif, hemat baterai, asisten percakapan harian. |
| **16 GB** | Sahabat-AI v1 (9B), SeaLLMs v3 (7B), Qwen 2.5 Coder (7B) | Paling natural berbahasa Indonesia, analisis PDF panjang, dan coding. |
| **32 GB+** | DeepSeek-R1 Qwen (14B), Gemma 3 (12B), Qwen 2.5 Coder (14B) | Penalaran mendalam dan pemrosesan multi-dokumen presisi tinggi. |

---

## Menjalankan Aplikasi Desktop J-GPT

```bash
git clone https://github.com/jaiMpaJaix/JGPT-Offline-V2.git
cd JGPT-Offline-V2
npm start
```

---

## Lisensi & Penghargaan

* **Lisensi**: Proyek ini dilisensikan di bawah Apache License 2.0.
* **Fondasi Open Source**: Memanfaatkan ekosistem mesin inferensi open-source Jan AI ([janhq/jan](https://github.com/janhq/jan)) dan `llama.cpp`.

Dikembangkan oleh **[jaiMpaJaix](https://github.com/jaiMpaJaix)**.
