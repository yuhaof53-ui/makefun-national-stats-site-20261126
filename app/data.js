// All figures on this site are published official statistics.
// Publishers: NBS — National Bureau of Statistics of China (annual
// Statistical Communiqué, 2019–2024); GACC — General Administration of
// Customs (goods trade); MOE — Ministry of Education (education statistics).
// Money is in yuan (CNY) unless a dollar figure is shown.

const DATA = {
  siteName: "China by the Numbers",
  coverage: "Published figures, 2019–2024",
  note: "Every figure names its year and publisher on the page where it appears.",

  // Eight headline cards for the front page (2024, NBS unless marked).
  headlines: [
    { id: "gdp", title: "Gross domestic product", big: "¥134.91 trillion", sub: "Real growth +5.0% on 2023", year: 2024, pub: "NBS" },
    { id: "pop", title: "Population at year-end", big: "1,411.75 million", sub: "Up 2.08 million on 2023", year: 2024, pub: "NBS" },
    { id: "income", title: "Disposable income per head", big: "¥41,314", sub: "Nominal growth +5.3%", year: 2024, pub: "NBS" },
    { id: "trade", title: "Goods trade, total", big: "¥43.85 trillion", sub: "Up 5.0%; a record year", year: 2024, pub: "GACC" },
    { id: "cpi", title: "Consumer prices", big: "CPI +0.2%", sub: "Producer prices (PPI) −2.2%", year: 2024, pub: "NBS" },
    { id: "jobs", title: "Surveyed urban jobless rate", big: "5.1%", sub: "Annual average", year: 2024, pub: "NBS" },
    { id: "retail", title: "Retail sales", big: "¥48.79 trillion", sub: "Up 3.5% on 2023", year: 2024, pub: "NBS" },
    { id: "life", title: "Life expectancy", big: "79.0 years", sub: "Up from 78.6 in 2023", year: 2024, pub: "NBS" },
  ],

  // Nominal GDP (¥ trillion) and real growth (%), 2019–2024.
  // The 2022 GDP figure is the revised one from the 2023 accounts.
  gdp: [
    { year: 2019, total: 98.65, growth: 6.0 },
    { year: 2020, total: 101.36, growth: 2.2 },
    { year: 2021, total: 114.92, growth: 8.6 },
    { year: 2022, total: 121.02, growth: 3.0 },
    { year: 2023, total: 126.06, growth: 5.2 },
    { year: 2024, total: 134.91, growth: 5.0 },
  ],

  // Consumer price index, annual change in percent.
  cpi: [
    { year: 2019, change: 2.9 },
    { year: 2020, change: 2.5 },
    { year: 2021, change: 0.9 },
    { year: 2022, change: 2.0 },
    { year: 2023, change: 0.2 },
    { year: 2024, change: 0.2 },
  ],

  // Value added by sector, 2024 (¥ billion, % of GDP).
  sectors: [
    { name: "Primary — farming, forestry, fishing", short: "Primary", value: 9134.6, share: 6.8, color: "#b3402e" },
    { name: "Secondary — manufacturing, building, utilities", short: "Secondary", value: 49208.5, share: 36.5, color: "#16283f" },
    { name: "Tertiary — services", short: "Services", value: 76565.3, share: 56.7, color: "#0f766e" },
  ],

  // Extra 2024 economy facts shown as cards.
  economy2024: [
    { title: "Fixed-asset investment", big: "¥51.44 trillion", sub: "+3.2% on 2023" },
    { title: "Industrial value added", big: "+5.8%", sub: "Enterprises above designated size" },
    { title: "Grain output", big: "706.5 million tonnes", sub: "+1.6% on 2023" },
    { title: "R&D spending", big: "¥2,613.9 billion", sub: "2.68% of GDP, +8.3%" },
    { title: "General public budget revenue", big: "¥21.97 trillion", sub: "+1.3% on 2023" },
    { title: "New-energy vehicle output", big: "12.89 million", sub: "+34.4% on 2023" },
  ],

  // Year-end permanent residents (million), births and deaths (million).
  population: [
    { year: 2019, total: 1410.08, births: 14.65, deaths: 9.98 },
    { year: 2020, total: 1411.78, births: 12.00, deaths: 9.95 },
    { year: 2021, total: 1412.60, births: 10.62, deaths: 10.14 },
    { year: 2022, total: 1411.75, births: 9.56, deaths: 10.41 },
    { year: 2023, total: 1409.67, births: 9.02, deaths: 11.10 },
    { year: 2024, total: 1411.75, births: 9.54, deaths: 10.93 },
  ],

  // Age structure at the end of 2024 (million people, % of population).
  ages: [
    { group: "Aged 0–15", count: 235.67, share: 16.7 },
    { group: "Aged 16–59", count: 857.98, share: 60.8 },
    { group: "Aged 60 and over", count: 310.31, share: 22.0 },
    { group: "Aged 65 and over", count: 220.23, share: 15.6 },
  ],

  urban: { rate2024: 67.0, residents2024: 946.67, rate2019: 60.6 },

  // Largest provinces by permanent residents, end of 2023 (million).
  bigProvinces: [
    { name: "Guangdong", pop: 127.06 },
    { name: "Shandong", pop: 101.13 },
    { name: "Henan", pop: 98.15 },
    { name: "Jiangsu", pop: 85.26 },
    { name: "Sichuan", pop: 83.70 },
    { name: "Hebei", pop: 74.45 },
    { name: "Zhejiang", pop: 66.27 },
    { name: "Hunan", pop: 65.68 },
  ],

  // Top 10 provinces by GDP, 2024 (¥ billion), with 2023 year-end population.
  provinceGdp: [
    { name: "Guangdong", gdp: 14163.3, pop: 127.06 },
    { name: "Jiangsu", gdp: 13700.8, pop: 85.26 },
    { name: "Shandong", gdp: 9856.6, pop: 101.13 },
    { name: "Zhejiang", gdp: 9013.1, pop: 66.27 },
    { name: "Sichuan", gdp: 6464.9, pop: 83.70 },
    { name: "Henan", gdp: 6359.0, pop: 98.15 },
    { name: "Hubei", gdp: 6001.2, pop: 58.38 },
    { name: "Fujian", gdp: 5776.2, pop: 52.11 },
    { name: "Shanghai", gdp: 5392.6, pop: 24.87 },
    { name: "Hunan", gdp: 5327.0, pop: 65.68 },
  ],

  // Surveyed urban unemployment, annual average (%).
  jobless: [
    { year: 2020, rate: 5.6 },
    { year: 2021, rate: 5.1 },
    { year: 2022, rate: 5.6 },
    { year: 2023, rate: 5.2 },
    { year: 2024, rate: 5.1 },
  ],

  income: {
    national: 41314, urban: 54188, rural: 23119, median: 34413,
    nominalGrowth: 5.3, urbanRuralRatio: 2.34,
    wageNonPrivate2023: 120698, wagePrivate2023: 68340,
    employed2023: 733.57, employedUrban2023: 470.94,
  },

  // Goods trade (¥ trillion), GACC.
  trade: [
    { year: 2019, total: 31.55, exports: 17.23, imports: 14.31 },
    { year: 2020, total: 32.16, exports: 17.93, imports: 14.23 },
    { year: 2021, total: 39.10, exports: 21.73, imports: 17.37 },
    { year: 2022, total: 42.07, exports: 23.97, imports: 18.10 },
    { year: 2023, total: 41.76, exports: 23.77, imports: 17.99 },
    { year: 2024, total: 43.85, exports: 25.45, imports: 18.39 },
  ],
  trade2024: {
    exports: 25.45, imports: 18.39, surplus: 7.06,
    exportGrowth: "+7.1%", importGrowth: "+2.3%", surplusUsd: "about $992 billion",
    partners: [
      { name: "ASEAN", value: 6.99, note: "+9.0%" },
      { name: "European Union", value: 5.59, note: "+1.6%" },
      { name: "United States", value: 4.98, note: "+4.9%" },
      { name: "Belt and Road partners", value: 22.07, note: "50.3% of all trade" },
    ],
  },

  health: [
    { title: "Life expectancy at birth", big: "79.0 years", year: 2024, pub: "NBS" },
    { title: "Infant mortality rate", big: "4.0 per 1,000", year: 2024, pub: "NBS" },
    { title: "Maternal mortality ratio", big: "14.3 per 100,000", year: 2024, pub: "NBS" },
    { title: "Medical and health institutions", big: "1.08 million", year: 2023, pub: "NBS" },
    { title: "Beds in medical institutions", big: "10.18 million", year: 2023, pub: "NBS" },
  ],

  education: [
    { title: "Gross enrolment, pre-school", big: "91.7%", year: 2024, pub: "MOE" },
    { title: "Consolidation, nine-year compulsory", big: "95.9%", year: 2024, pub: "MOE" },
    { title: "Gross enrolment, senior secondary", big: "92.0%", year: 2024, pub: "MOE" },
    { title: "Gross enrolment, higher education", big: "60.8%", year: 2024, pub: "MOE" },
    { title: "Students, regular higher education", big: "47.63 million", year: 2023, pub: "MOE" },
    { title: "Graduates, regular higher education", big: "10.47 million", year: 2023, pub: "MOE" },
  ],

  // Indicator index powering the front-page search.
  searchIndex: [
    { keys: "gdp gross domestic product growth economy", page: "economy", text: "GDP — ¥134.91 trillion in 2024 (+5.0%)" },
    { keys: "population people residents births deaths", page: "population", text: "Population — 1,411.75 million at end of 2024" },
    { keys: "inflation consumer prices cpi ppi", page: "economy", text: "Consumer prices — CPI +0.2% in 2024" },
    { keys: "unemployment jobs employment surveyed urban", page: "employment", text: "Unemployment — surveyed urban rate 5.1% in 2024" },
    { keys: "income wages disposable urban rural pay", page: "employment", text: "Disposable income — ¥41,314 per head in 2024" },
    { keys: "trade exports imports surplus asean eu united states", page: "trade", text: "Goods trade — ¥43.85 trillion in 2024" },
    { keys: "life expectancy health infant mortality maternal", page: "health", text: "Life expectancy — 79.0 years in 2024" },
    { keys: "education enrolment students university school", page: "education", text: "Higher-education enrolment — 60.8% in 2024" },
    { keys: "provinces regions guangdong jiangsu shandong gdp", page: "regions", text: "Provinces — Guangdong leads with ¥14.16 trillion GDP in 2024" },
    { keys: "retail sales consumption shopping", page: "economy", text: "Retail sales — ¥48.79 trillion in 2024 (+3.5%)" },
    { keys: "investment fixed assets construction", page: "economy", text: "Fixed-asset investment — ¥51.44 trillion in 2024 (+3.2%)" },
    { keys: "urbanisation urban urbanization cities", page: "population", text: "Urbanisation — 67.0% of residents lived in cities in 2024" },
    { keys: "grain harvest agriculture food", page: "economy", text: "Grain output — 706.5 million tonnes in 2024 (+1.6%)" },
    { keys: "research development rnd innovation science", page: "economy", text: "R&D spending — ¥2,613.9 billion in 2024 (2.68% of GDP)" },
  ],
};
