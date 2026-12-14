# Mock lokal di balik kontrak API pelanggan

**Status** Diterapkan pada preview M01.

Saat M01 mulai, repositori tim hanya memiliki README dan endpoint bersama belum tersedia. M01 memakai fixture fiktif di route handler preview dengan path, bentuk payload, dan status HTTP yang sama dengan kontrak publik. Klien form selalu memakai endpoint HTTP tersebut, sehingga backend M03 dapat mengganti route handler preview tanpa menambah jalur data kedua di UI.

Fixture langsung di komponen akan mempercepat rendering demo awal, tetapi alur itu melewati kode jaringan yang harus bekerja saat integrasi. Mock HTTP memungkinkan QA menguji respons error, koneksi terputus, payload, klik ganda, dan retry melalui jalur klien yang sama. Penyimpanan mock per proses cukup untuk menguji perilaku lokal dan hilang saat proses berhenti.

Mock hanya aktif dengan `TAPREVIEW_MOCK=1`. Saat integrasi, gunakan endpoint M03 untuk penyimpanan atomik, isolasi tenant, dan rate limit. [Cara menjalankan preview dan pengujian](../../README.md)
