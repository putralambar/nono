---
title: "Financial analytics: return, volatilitas, dan risiko"
description: "Dasar analisis deret waktu finansial dan pengukuran risiko."
category: Computational Finance
---
## Return dan volatilitas

Simple return adalah P(t)/P(t−1)−1. Log return adalah ln(P(t)/P(t−1)). Volatilitas historis dapat dihitung dengan standard deviation return pada jendela tertentu.

## Value at Risk

Value at Risk mendeskripsikan kuantil distribusi kerugian pada horizon dan tingkat keyakinan yang ditetapkan. Expected Shortfall melengkapi VaR dengan mengukur rerata kerugian pada ekor yang melewati kuantil tersebut, sesuai definisi dan asumsi yang digunakan.

## Praktikum

```python
import numpy as np
import pandas as pd

df = pd.read_csv("prices.csv", parse_dates=["Date"])
df = df.sort_values("Date")
df["log_return"] = np.log(df["Close"]).diff()
df["rolling_vol_20"] = df["log_return"].rolling(20).std()
```

Periksa penyesuaian corporate action, hari libur pasar, missing values, dan keselarasan tanggal.

## Latihan

Bandingkan volatilitas dengan jendela 20 dan 60 hari. Diskusikan mengapa estimator jendela pendek lebih sensitif terhadap perubahan mendadak.
