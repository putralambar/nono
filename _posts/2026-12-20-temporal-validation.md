---
title: "Temporal validation untuk prediksi pasar keuangan"
description: "Mengapa evaluasi model financial time series harus mengikuti urutan informasi yang benar."
category: Research methodology
---
Model prediksi pasar keuangan tidak cukup dinilai dari besarnya akurasi atau nilai R². Satu pertanyaan yang lebih mendasar ialah apakah model memperoleh informasi yang memang telah tersedia pada saat prediksi dibuat.

## Definisi waktu prediksi

Misalkan harga penutupan pada hari t adalah P(t). Log return harian dapat dihitung sebagai log(P(t)/P(t−1)). Jika target penelitian adalah return hari berikutnya, semua fitur harus dibentuk hanya dari observasi sampai hari t.

Rolling statistics yang berpusat pada periode pengamatan, normalisasi atas keseluruhan dataset, atau pemilihan fitur setelah melihat test set dapat mendatangkan data leakage. Performa tinggi dari rancangan semacam itu tidak mencerminkan kemampuan prediksi yang sesungguhnya.

## Rancangan evaluasi

1. Pisahkan sampel menurut tanggal, bukan dengan pengacakan.
2. Gunakan expanding-window atau rolling-window validation untuk pemilihan hiperparameter.
3. Lakukan preprocessing di dalam setiap training fold.
4. Sisakan periode test yang tidak terlibat dalam keputusan model.
5. Bandingkan dengan baseline yang masuk akal, seperti persistence atau historical mean.

Jika target dibentuk dari horizon yang saling tumpang tindih, beri jarak antar fold yang memadai agar label training tidak menggunakan observasi dari periode validasi.

## Interpretasi hasil

MAE dan RMSE memberi informasi yang berbeda, terutama saat residual memiliki ekor tebal. Hasil sebaiknya dilaporkan menurut periode dan model, disertai keterbatasan dan definisi target yang eksplisit. Model machine learning tidak otomatis lebih baik daripada model ekonometrik.

Bacaan terkait: [Machine Learning-Based Volatility Forecasting and Systemic Risk Dynamics in Indonesian State-Owned Banks](https://doi.org/10.19139/soic-2310-5070-3546).
