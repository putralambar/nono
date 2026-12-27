---
title: "Pengantar Big Data dan pipeline analitik"
description: "Karakteristik data, ingestion, storage, processing, dan evaluasi kualitas."
category: Big Data
---
## Konsep utama

Big Data menggambarkan masalah pengelolaan data yang menuntut pendekatan berbeda karena skala, kecepatan, keragaman, atau kompleksitas. Ukuran data semata bukan satu-satunya penentu.

## Pipeline

1. Ingestion dari sumber yang sah dan terdokumentasi.
2. Pemeriksaan format, nilai hilang, data duplikat, dan provenance.
3. Penyimpanan raw data yang dipisahkan dari processed data.
4. Transformasi yang dapat diulang dengan kode dan konfigurasi.
5. Analisis, visualisasi, serta monitoring kualitas.

## Praktikum Python

```python
import pandas as pd

df = pd.read_csv("dataset.csv")
print(df.shape)
print(df.isna().sum())
print(df.duplicated().sum())
print(df.dtypes)
```

Jangan langsung menghapus semua nilai hilang atau duplikat. Tinjau definisi observasi dan proses pengumpulan terlebih dahulu.

## Latihan

Rancang pipeline untuk transaksi harian. Jelaskan bagaimana menangani duplikasi, perubahan schema, dan keterlambatan data tanpa merusak integritas tabel analitik.
