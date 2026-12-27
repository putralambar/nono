---
title: "Jaringan komputer: OSI, TCP/IP, dan pengalamatan"
description: "Dasar komunikasi jaringan, pengalamatan IP, subnetting, dan diagnosis konektivitas."
category: Computer Networks
---
## Tujuan pembelajaran

- Menjelaskan fungsi tiap lapisan protokol.
- Membedakan switching dan routing.
- Menghitung network address, broadcast address, dan rentang host.

## Konsep

Model OSI membagi komunikasi menjadi tujuh lapisan. TCP/IP menggunakan pengelompokan yang lebih praktis: link, internet, transport, dan application.

| Protokol | Fungsi |
|---|---|
| Ethernet | Pengiriman frame pada jaringan lokal |
| IP | Pengalamatan dan penerusan paket |
| TCP | Transport andal berbasis koneksi |
| UDP | Transport tanpa koneksi |
| DNS | Resolusi nama |

## Subnetting

Jaringan 192.168.10.0/26 memiliki 64 alamat. Network address adalah 192.168.10.0, broadcast 192.168.10.63, dan host lazimnya 192.168.10.1 sampai 192.168.10.62.

## Praktikum

Gunakan lingkungan lokal yang diizinkan. Identifikasi alamat sendiri, default gateway, dan hasil resolusi DNS. Bandingkan ping ke alamat gateway dengan nama domain.

## Latihan

1. Bagi blok 192.168.20.0/24 menjadi empat subnet dengan ukuran sama.
2. Jelaskan mengapa ping yang gagal tidak selalu membuktikan bahwa host mati.
3. Bedakan fungsi alamat MAC dan alamat IP.
