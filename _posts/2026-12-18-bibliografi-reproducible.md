---
title: "Membangun bibliografi penelitian yang reproducible"
description: "Praktik mengelola BibTeX, DOI, dan identitas publikasi secara konsisten."
category: Scientific writing
---
Bibliografi merupakan bagian dari jejak penelitian. Sitasi yang salah tidak hanya mengganggu proses penelaahan, tetapi juga menyulitkan pembaca menelusuri bukti.

## Alur kerja yang disarankan

- Impor metadata dari laman penerbit atau basis bibliografis resmi.
- Periksa judul, urutan penulis, tahun, nama jurnal, volume, dan halaman.
- Gunakan DOI seperti tercatat di sumber penerbit; jangan menebak identifier.
- Simpan satu file BibTeX sebagai sumber tunggal, kemudian lakukan deduplikasi berdasarkan DOI dan judul.
- Cocokkan seluruh sitasi dalam artikel dengan entri bibliografi.

## Entri BibTeX

Contoh dari publikasi yang dapat ditelusuri:

```bibtex
@article{heryana2026systemic,
  author = {Heryana, Nono and Nugraha, Nugraha and
            Sari, Maya and Disman, Disman and
            Heryana, Toni and Mayasari, Rini},
  title = {Machine Learning-Based Volatility Forecasting
           and Systemic Risk Dynamics in Indonesian
           State-Owned Banks},
  journal = {Statistics, Optimization & Information Computing},
  year = {2026},
  doi = {10.19139/soic-2310-5070-3546}
}
```

Pisahkan bibliografi dari teks artikel. Perubahan metadata pada satu tempat akan memudahkan pemeliharaan halaman publikasi, naskah ilmiah, dan dokumentasi penelitian.

## Checklist akhir

Pastikan tidak ada entri duplikat, semua DOI mengarah ke artikel yang tepat, dan semua kutipan benar-benar mendukung proposisi yang dinyatakan.
