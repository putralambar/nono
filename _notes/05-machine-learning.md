---
title: "Machine learning: baseline dan validasi model"
description: "Alur pemodelan, train-test split, evaluasi klasifikasi, serta data leakage."
category: Data Science
---
## Tujuan

Memahami tahapan pemodelan dan pemilihan metrik evaluasi sesuai masalah.

## Prinsip evaluasi

Pisahkan data test sebelum preprocessing yang mempelajari parameter dari data. Untuk klasifikasi dengan kelas tidak seimbang, accuracy dapat memberikan gambaran yang tidak lengkap. Laporkan confusion matrix, precision, recall, F1-score, serta metrik sesuai konteks biaya kesalahan.

## Contoh pipeline

```python
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import train_test_split
from sklearn.metrics import classification_report

# X, y berasal dari dataset yang telah diperiksa.
Xtr, Xte, ytr, yte = train_test_split(
    X, y, test_size=0.2, random_state=42, stratify=y
)
model = make_pipeline(StandardScaler(), LogisticRegression(max_iter=1000))
model.fit(Xtr, ytr)
print(classification_report(yte, model.predict(Xte)))
```

Contoh ini ditujukan untuk observasi independen. Pada data temporal, gunakan pemisahan berdasarkan waktu.

## Latihan

Dari confusion matrix dengan TP=35, FP=10, FN=15, TN=140, hitung precision, recall, F1-score, dan accuracy. Jelaskan keterbatasan masing-masing metrik.
