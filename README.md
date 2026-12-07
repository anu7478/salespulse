<p align="center"><img src="assets/cover.svg" alt="SalesPulse" width="100%"></p>

<p align="center">
  <a href="https://anu7478.github.io/salespulse/"><b>🔴 Live demo</b></a> ·
  <a href="#features">Features</a> ·
  <a href="#how-it-works">How it works</a> ·
  <a href="#run-locally">Run locally</a>
</p>

# SalesPulse: Sales Analytics Dashboard

Small businesses keep sales in Excel or export CSVs from their POS, Shopify or WooCommerce, but rarely get a clear picture from them. **SalesPulse turns any sales CSV into a dashboard in seconds**, with no login, no server and no data upload: everything runs in the browser.

## Features

- 📈 **KPIs**: revenue, orders, units sold, average order value, growth vs the previous period
- 📊 **Weekly revenue trend** and **revenue by region** (Chart.js)
- 🏆 **Top products** with revenue share
- 💡 **Auto insights** in plain English (top region, best week, weekend share, growth)
- 🔎 **Filters** by region and date range (30 / 90 days / all)
- 📂 **Drag-and-drop CSV upload** with column validation
- 📝 **Export summary** as a text report for WhatsApp or email
- 🔒 **Private by design**: your file never leaves your computer

## CSV format

```csv
date,region,product,units,revenue
2026-11-02,Kolkata,Smart Watch,3,7497
```

Try it with [sample-sales.csv](sample-sales.csv). With no file, the demo loads 6 months of generated sample data.

## How it works

| Step | Code |
|---|---|
| Parse and validate the CSV | `parseCSV()` checks the required columns and skips bad rows |
| Filter | `filtered()` applies region and date range |
| Aggregate | `groupBy()` builds weekly, regional and product totals |
| Compare periods | the range is split in half to calculate growth |
| Render | `draw()` re-creates the Chart.js charts on every change |

## Tech stack

Vanilla JavaScript (ES2020) · Chart.js 4 · CSS Grid · GitHub Pages

## Run locally

```bash
git clone https://github.com/anu7478/salespulse.git
cd salespulse
python3 -m http.server 8000   # or just open index.html
```

## Roadmap

- [ ] Excel (.xlsx) import
- [ ] PDF report export
- [ ] Connect directly to a Google Sheet

---

Built by **Annapurna Kumari**, freelance full-stack developer. Need a custom dashboard for your business data? [Let's talk on LinkedIn](https://www.linkedin.com/in/annapurna-kumari-ba36a8297/).
