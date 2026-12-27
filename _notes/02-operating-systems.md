---
title: "Sistem operasi: proses, memori, dan penyimpanan"
description: "Ringkasan arsitektur OS dan pengelolaan sumber daya komputasi."
category: Operating Systems
---
## Tujuan

Memahami proses dan thread, penjadwalan CPU, virtual memory, serta sistem berkas.

## Proses dan thread

Proses memiliki ruang alamat dan sumber daya sendiri. Thread di dalam proses dapat berbagi ruang alamat, sehingga sinkronisasi diperlukan untuk mencegah race condition.

## Penjadwalan

First Come First Served mudah diterapkan, tetapi dapat membuat pekerjaan pendek menunggu proses panjang. Round Robin menggunakan time quantum untuk bergantian memberikan CPU kepada proses yang siap.

## Virtual memory

Paging membagi memori virtual menjadi halaman dan memori fisik menjadi frame. Jika halaman belum berada di memori fisik, page fault terjadi dan sistem operasi dapat memuat halaman dari penyimpanan.

## Praktikum Linux

```bash
ps aux
free -h
df -h
top
```

Catat perbedaan penggunaan CPU, memori, dan penyimpanan. Gunakan perintah pengamatan pada mesin praktikum yang berwenang.

## Latihan

Bandingkan FCFS dan Round Robin untuk tiga proses dengan burst time 6, 4, dan 2 unit, menggunakan quantum 2. Hitung waiting time berdasarkan asumsi seluruh proses tiba pada waktu 0.
