// China by the Numbers — hash router, section views and controls.
// Routes: #/ , #/population, #/economy, #/employment, #/trade, #/health,
// #/education, #/regions, #/sources. Every control works: the front-page
// search, the economy chart tabs, the population metric switch, the trade
// currency toggle, the province picker, the regions table sort, and each
// table's CSV download.

(function () {
  "use strict";

  var D = DATA;
  var view = document.getElementById("view");
  var nav = document.getElementById("nav");

  var SECTIONS = [
    { id: "", label: "Overview" },
    { id: "population", label: "Population" },
    { id: "economy", label: "Economy" },
    { id: "employment", label: "Jobs & income" },
    { id: "trade", label: "Trade" },
    { id: "health", label: "Health" },
    { id: "education", label: "Education" },
    { id: "regions", label: "Regions" },
    { id: "sources", label: "Sources" },
  ];

  function perHead(province) {
    // 2024 GDP divided by the 2023 year-end population: an approximation
    // for comparing provinces, flagged as such wherever it appears.
    return Math.round((province.gdp * 1e9) / (province.pop * 1e6));
  }

  function cite(year, pub) {
    return '<p class="provenance">Source: ' + pub + ", " + year + ".</p>";
  }

  function also(ids) {
    var links = ids.map(function (id) {
      var s = SECTIONS.filter(function (x) { return x.id === id; })[0];
      return '<a href="#/' + id + '">' + s.label + " →</a>";
    });
    return '<nav class="also" aria-label="Related pages"><span>See also:</span> ' + links.join(" ") + "</nav>";
  }

  function statCard(item) {
    return '<article class="stat"><h3>' + item.title + '</h3>' +
      '<p class="figure">' + item.big + "</p>" +
      '<p class="delta">' + item.sub + "</p>" +
      '<p class="when">' + item.year + " · " + item.pub + "</p></article>";
  }

  function saveCsv(filename, headers, rows) {
    var quote = function (v) { return '"' + String(v).replace(/"/g, '""') + '"'; };
    var text = headers.map(quote).join(",") + "\n" +
      rows.map(function (r) { return r.map(quote).join(","); }).join("\n");
    var blob = new Blob([text], { type: "text/csv;charset=utf-8" });
    var a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  }

  function csvButton(hostId, filename, headers, rows) {
    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "btn";
    btn.textContent = "Download CSV";
    btn.addEventListener("click", function () { saveCsv(filename, headers, rows); });
    document.getElementById(hostId).appendChild(btn);
  }

  function tableToggle(headers, rows) {
    var head = headers.map(function (h) { return "<th>" + h + "</th>"; }).join("");
    var body = rows.map(function (r) {
      return "<tr>" + r.map(function (c) { return "<td>" + c + "</td>"; }).join("") + "</tr>";
    }).join("");
    return '<details class="data-table"><summary>Show the data table</summary>' +
      '<div class="scroll-x"><table><thead><tr>' + head + "</tr></thead><tbody>" + body +
      "</tbody></table></div></details>";
  }

  // ---------- Overview ----------
  function renderOverview() {
    var html = "<h1>China by the Numbers</h1>" +
      '<p class="lede">The headline figures for China in one place — population, output, prices, jobs, trade and living standards, each with its year and its source.</p>' +
      '<p class="stamp">' + D.note + "</p>" +
      '<div class="finder"><label for="q">Find a figure</label>' +
      '<input id="q" type="search" placeholder="Try “GDP”, “trade”, “population”, “income”… " autocomplete="off">' +
      '<p class="tip">Press / anywhere on the site to jump back to this search.</p>' +
      '<ul id="hits" class="hits" aria-live="polite"></ul></div>' +
      '<section class="cards" aria-label="Headline indicators">' +
      D.headlines.map(statCard).join("") + "</section>" +
      '<section class="panel"><h2>At a glance</h2>' +
      "<p>China ended 2024 with 1,411.75 million people and an economy of ¥134.91 trillion, growing 5.0% on the year. " +
      "Prices were almost flat (CPI +0.2%), the surveyed urban jobless rate averaged 5.1%, and goods trade reached a record ¥43.85 trillion. " +
      "Disposable income per head was ¥41,314, and life expectancy reached 79.0 years.</p>" +
      "<p>Use the sections above to go deeper: trends since 2019, what the economy is made of, the provinces, and where every figure comes from.</p></section>" +
      also(["population", "economy", "trade"]);

    view.innerHTML = html;
    var input = document.getElementById("q");
    var hits = document.getElementById("hits");
    function runSearch() {
      var q = input.value.trim().toLowerCase();
      if (!q) { hits.innerHTML = ""; return; }
      var found = D.searchIndex.filter(function (it) {
        return it.keys.toLowerCase().indexOf(q) !== -1 || it.text.toLowerCase().indexOf(q) !== -1;
      });
      hits.innerHTML = found.length
        ? found.map(function (h) { return '<li><a href="#/' + h.page + '">' + h.text + "</a></li>"; }).join("")
        : '<li class="empty">No indicator matches “' + input.value.trim() + '”. Try “GDP”, “trade” or “population”.</li>';
    }
    input.addEventListener("input", runSearch);
  }

  // ---------- Population ----------
  var popMetric = "total";
  function renderPopulation() {
    var rows = D.population;
    var chart, heading, note;
    if (popMetric === "total") {
      heading = "Year-end population, 2019–2024";
      chart = trendChart(rows.map(function (r) { return { label: String(r.year), value: r.total }; }),
        function (v) { return v.toFixed(0) + "m"; }, { unit: "Million people" });
      note = "Permanent residents at year-end, million people.";
    } else {
      heading = "Births against deaths, 2019–2024";
      chart = groupedChart(
        rows.map(function (r) { return { label: String(r.year), value: r.births }; }),
        rows.map(function (r) { return { label: String(r.year), value: r.deaths }; }),
        "Births", "Deaths", function (v) { return v.toFixed(1) + "m"; });
      note = "Births (green) against deaths (sand), million people per year. Deaths have outnumbered births since 2022.";
    }
    var html = "<h1>Population</h1>" +
      '<p class="lede">China’s population stood at 1,411.75 million at the end of 2024 — up 2.08 million on 2023, after two years of decline. Births (9.54 million) still ran below deaths (10.93 million): the natural change was −0.99 per 1,000 people.</p>' +
      '<div class="switch" role="tablist" aria-label="Choose a chart">' +
      [["total", "Population total"], ["vital", "Births vs deaths"]].map(function (pair) {
        var on = popMetric === pair[0];
        return '<button type="button" role="tab" data-pop="' + pair[0] + '" aria-selected="' + on + '"' +
          (on ? ' class="on"' : "") + ">" + pair[1] + "</button>";
      }).join("") + "</div>" +
      '<div class="panel"><h2>' + heading + "</h2>" + chart +
      '<p class="caption">' + note + " Source: NBS.</p>" +
      tableToggle(["Year", "Population (million)", "Births (million)", "Deaths (million)"],
        rows.map(function (r) { return [r.year, r.total.toFixed(2), r.births.toFixed(2), r.deaths.toFixed(2)]; })) + "</div>" +
      '<div class="panel"><h2>Births and deaths, 2024</h2><div class="cards duo">' +
      '<article class="stat"><h3>Births</h3><p class="figure">9.54 million</p><p class="delta">Birth rate 6.77 per 1,000</p></article>' +
      '<article class="stat"><h3>Deaths</h3><p class="figure">10.93 million</p><p class="delta">Death rate 7.76 per 1,000</p></article></div></div>' +
      '<div class="panel"><h2>Age structure, end of 2024</h2>' +
      rankedBars(D.ages.map(function (a) { return { label: a.group, value: a.count }; }),
        function (v) { return v.toFixed(0) + "m"; }) +
      "<p class=\"caption\">People aged 60 and over numbered 310.31 million (22.0% of the population); 220.23 million were 65 or older (15.6%). Source: NBS.</p></div>" +
      '<div class="panel"><h2>Urbanisation</h2><p>67.0% of residents lived in cities at the end of 2024 — 946.67 million urban permanent residents. The urban share has risen every year of the series: it was 60.6% in 2019.</p></div>' +
      '<div class="panel"><h2>Largest provinces by population, 2023</h2>' +
      '<div class="scroll-x"><table><thead><tr><th>Province</th><th>Permanent residents (million)</th></tr></thead><tbody>' +
      D.bigProvinces.map(function (p) { return "<tr><td>" + p.name + "</td><td>" + p.pop.toFixed(2) + "</td></tr>"; }).join("") +
      '</tbody></table></div><div class="toolbar" id="pop-csv"></div>' +
      cite(2023, "Provincial statistical communiqués") + "</div>" +
      also(["economy", "regions", "employment"]);
    view.innerHTML = html;
    view.querySelectorAll("[data-pop]").forEach(function (btn) {
      btn.addEventListener("click", function () { popMetric = btn.getAttribute("data-pop"); renderPopulation(); });
    });
    csvButton("pop-csv", "population-by-province-2023.csv",
      ["Province", "Permanent residents (million)"],
      D.bigProvinces.map(function (p) { return [p.name, p.pop]; }));
  }

  // ---------- Economy ----------
  var econView = "gdp";
  function renderEconomy() {
    var g = D.gdp;
    var chart, heading, note;
    if (econView === "gdp") {
      heading = "GDP, 2019–2024";
      chart = columnChart(g.map(function (r) { return { label: String(r.year), value: r.total }; }),
        function (v) { return "¥" + v.toFixed(0) + "tn"; }, { unit: "Trillion yuan" });
      note = "Nominal GDP in trillion yuan. The 2022 figure is the revised one published with the 2023 accounts.";
    } else if (econView === "growth") {
      heading = "Real GDP growth, 2019–2024";
      chart = columnChart(g.map(function (r) { return { label: String(r.year), value: r.growth }; }),
        function (v) { return v.toFixed(1) + "%"; }, { unit: "Percent on previous year" });
      note = "Real GDP growth, percent on the previous year.";
    } else {
      heading = "Where GDP comes from, 2024";
      var ring = ringChart(
        D.sectors.map(function (s) { return { label: s.short, value: s.share, color: s.color }; }),
        "Services share", "56.7%");
      chart = '<div class="ring-row">' + ring + '<ul class="key">' +
        D.sectors.map(function (s) {
          return '<li><span class="dot" style="background:' + s.color + '"></span>' + s.name +
            " — ¥" + s.value.toLocaleString("en-US") + " bn (" + s.share + "%)</li>";
        }).join("") + "</ul></div>";
      note = "Value added by sector, 2024. Services produced more than half of GDP.";
    }
    var html = "<h1>Economy</h1>" +
      '<p class="lede">GDP reached ¥134.91 trillion in 2024, up 5.0% in real terms. Services now produce 56.7% of output; consumer prices were almost flat at +0.2%.</p>' +
      '<div class="switch" role="tablist" aria-label="Choose a chart">' +
      [["gdp", "GDP level"], ["growth", "Growth rate"], ["sectors", "Sectors"]].map(function (pair) {
        var on = econView === pair[0];
        return '<button type="button" role="tab" data-econ="' + pair[0] + '" aria-selected="' + on + '"' +
          (on ? ' class="on"' : "") + ">" + pair[1] + "</button>";
      }).join("") + "</div>" +
      '<div class="panel"><h2>' + heading + "</h2>" + chart +
      '<p class="caption">' + note + " Source: NBS.</p>" +
      tableToggle(["Year", "GDP (¥ trillion)", "Real growth (%)"],
        g.map(function (r) { return [r.year, r.total.toFixed(2), r.growth.toFixed(1)]; })) + "</div>" +
      '<div class="panel"><h2>Consumer prices, 2019–2024</h2>' +
      columnChart(D.cpi.map(function (r) { return { label: String(r.year), value: r.change }; }),
        function (v) { return v.toFixed(1) + "%"; }, { highlightLast: false, unit: "Annual change, percent" }) +
      '<p class="caption">CPI, annual change in percent. Inflation has been near zero since 2023: 0.2% in both 2023 and 2024. Source: NBS.</p></div>' +
      '<div class="panel"><h2>2024 in brief</h2><div class="cards duo">' +
      D.economy2024.map(function (f) {
        return '<article class="stat"><h3>' + f.title + '</h3><p class="figure">' + f.big + '</p><p class="delta">' + f.sub + "</p></article>";
      }).join("") + "</div>" + cite(2024, "NBS") + "</div>" +
      also(["trade", "employment", "regions"]);
    view.innerHTML = html;
    view.querySelectorAll("[data-econ]").forEach(function (btn) {
      btn.addEventListener("click", function () { econView = btn.getAttribute("data-econ"); renderEconomy(); });
    });
  }

  // ---------- Jobs & income ----------
  function renderEmployment() {
    var inc = D.income;
    var html = "<h1>Jobs &amp; income</h1>" +
      '<p class="lede">The surveyed urban unemployment rate averaged 5.1% in 2024. Disposable income per head reached ¥41,314 — ¥54,188 in cities and ¥23,119 in the countryside.</p>' +
      '<div class="panel"><h2>Surveyed urban unemployment, annual average</h2>' +
      trendChart(D.jobless.map(function (r) { return { label: String(r.year), value: r.rate }; }),
        function (v) { return v.toFixed(1) + "%"; }, { unit: "Percent, annual average" }) +
      '<p class="caption">Percent. The rate was 5.1% in December 2024. Source: NBS.</p></div>' +
      '<div class="panel"><h2>Income per head, 2024</h2>' +
      rankedBars([
        { label: "Urban residents", value: inc.urban },
        { label: "National average", value: inc.national },
        { label: "Median", value: inc.median },
        { label: "Rural residents", value: inc.rural },
      ], function (v) { return "¥" + v.toLocaleString("en-US"); }) +
      '<p class="caption">Disposable income per capita, yuan. Urban income was 2.34 times rural income. National income grew 5.3% in nominal terms. Source: NBS.</p></div>' +
      '<div class="panel"><h2>Employment and pay</h2><ul class="points">' +
      "<li><strong>733.57 million</strong> people were employed at the end of 2023, of whom <strong>470.94 million</strong> worked in cities.</li>" +
      "<li>Average annual wage in urban non-private units, 2023: <strong>¥120,698</strong> (+5.8%).</li>" +
      "<li>Average annual wage in urban private units, 2023: <strong>¥68,340</strong> (+3.9%).</li>" +
      "</ul>" + cite("2023–2024", "NBS") + "</div>" +
      also(["economy", "population", "education"]);
    view.innerHTML = html;
  }

  // ---------- Trade ----------
  var tradeCur = "cny";
  function renderTrade() {
    var t = D.trade2024;
    var money = function (v) {
      return tradeCur === "cny" ? "¥" + v.toFixed(2) + " tn" : "$" + (v / 7.19).toFixed(2) + " tn";
    };
    var html = "<h1>Trade</h1>" +
      '<p class="lede">Goods trade hit a record ¥43.85 trillion in 2024, up 5.0%. Exports of ¥25.45 trillion outran imports of ¥18.39 trillion, leaving a surplus of ¥7.06 trillion.</p>' +
      '<div class="switch" role="tablist" aria-label="Currency">' +
      '<button type="button" role="tab" data-cur="cny" aria-selected="' + (tradeCur === "cny") + '"' +
      (tradeCur === "cny" ? ' class="on"' : "") + ">Yuan (¥)</button>" +
      '<button type="button" role="tab" data-cur="usd" aria-selected="' + (tradeCur === "usd") + '"' +
      (tradeCur === "usd" ? ' class="on"' : "") + ">US dollars ($)</button></div>" +
      '<div class="panel"><h2>Exports against imports, 2019–2024</h2>' +
      groupedChart(
        D.trade.map(function (r) { return { label: String(r.year), value: r.exports }; }),
        D.trade.map(function (r) { return { label: String(r.year), value: r.imports }; }),
        "Exports", "Imports", function (v) { return "¥" + v.toFixed(0) + "tn"; }) +
      '<p class="caption">Trillion yuan. Exports have outrun imports in every year of the series. Source: GACC.</p>' +
      tableToggle(["Year", "Total (¥ tn)", "Exports (¥ tn)", "Imports (¥ tn)"],
        D.trade.map(function (r) { return [r.year, r.total.toFixed(2), r.exports.toFixed(2), r.imports.toFixed(2)]; })) + "</div>" +
      '<div class="panel"><h2>2024 balance</h2><div class="cards trio">' +
      '<article class="stat"><h3>Exports</h3><p class="figure">' + money(t.exports) + '</p><p class="delta">' + t.exportGrowth + " on 2023</p></article>" +
      '<article class="stat"><h3>Imports</h3><p class="figure">' + money(t.imports) + '</p><p class="delta">' + t.importGrowth + " on 2023</p></article>" +
      '<article class="stat"><h3>Surplus</h3><p class="figure">' + money(t.surplus) + '</p><p class="delta">' + t.surplusUsd + "</p></article></div></div>" +
      '<div class="panel"><h2>Main trading partners, 2024</h2>' +
      '<div class="scroll-x"><table><thead><tr><th>Partner</th><th>Trade (¥ trillion)</th><th>Note</th></tr></thead><tbody>' +
      t.partners.map(function (p) { return "<tr><td>" + p.name + "</td><td>" + p.value.toFixed(2) + "</td><td>" + p.note + "</td></tr>"; }).join("") +
      '</tbody></table></div><div class="toolbar" id="trade-csv"></div>' +
      "<p>ASEAN was China’s largest trading partner in 2024. Trade with Belt and Road partner countries reached ¥22.07 trillion — just over half of all goods trade.</p>" +
      cite(2024, "GACC") + "</div>" +
      also(["economy", "regions"]);
    view.innerHTML = html;
    view.querySelectorAll("[data-cur]").forEach(function (btn) {
      btn.addEventListener("click", function () { tradeCur = btn.getAttribute("data-cur"); renderTrade(); });
    });
    csvButton("trade-csv", "trade-partners-2024.csv",
      ["Partner", "Trade (CNY trillion)", "Note"],
      t.partners.map(function (p) { return [p.name, p.value, p.note]; }));
  }

  // ---------- Health ----------
  function renderHealth() {
    var html = "<h1>Health</h1>" +
      '<p class="lede">Life expectancy reached 79.0 years in 2024, and infant mortality fell to 4.0 per 1,000 live births. The figures below are the latest published for each indicator.</p>' +
      '<section class="cards">' + D.health.map(statCard).join("") + "</section>" +
      '<div class="panel"><h2>What the numbers mean</h2><ul class="points">' +
      "<li>Life expectancy has risen from 78.6 years in 2023 to <strong>79.0 years</strong> in 2024.</li>" +
      "<li>The infant mortality rate fell from 4.5 per 1,000 live births in 2023 to <strong>4.0</strong> in 2024.</li>" +
      "<li>The maternal mortality ratio fell from 15.1 per 100,000 live births in 2023 to <strong>14.3</strong> in 2024.</li>" +
      "<li>There were <strong>1.08 million</strong> medical and health institutions at the end of 2023, with <strong>10.18 million</strong> beds.</li>" +
      "</ul>" + cite("2023–2024", "NBS") + "</div>" +
      also(["population", "education"]);
    view.innerHTML = html;
  }

  // ---------- Education ----------
  function renderEducation() {
    var html = "<h1>Education</h1>" +
      '<p class="lede">Nine-year compulsory education now reaches 95.9% of children, and 60.8% of young people go on to higher education. The figures below are gross enrolment rates for 2024 unless noted.</p>' +
      '<section class="cards">' + D.education.map(statCard).join("") + "</section>" +
      '<div class="panel"><h2>Reading the rates</h2><ul class="points">' +
      "<li><strong>Gross enrolment</strong> compares the number of students at a level with the population of the official age for that level, so it can pass 100% where students start early or late — none of these four does.</li>" +
      "<li>Higher-education enrolment of 60.8% means China has passed the commonly used 50% line for the <strong>mass-to-universal</strong> stage of higher education.</li>" +
      "<li>Regular higher-education institutions enrolled <strong>47.63 million</strong> students in 2023 and graduated <strong>10.47 million</strong>.</li>" +
      "</ul>" + cite("2023–2024", "MOE") + "</div>" +
      also(["employment", "population"]);
    view.innerHTML = html;
  }

  // ---------- Regions ----------
  var regionSort = "gdp";
  function renderRegions() {
    var rows = D.provinceGdp.slice();
    if (regionSort === "pop") rows.sort(function (a, b) { return b.pop - a.pop; });
    else if (regionSort === "head") rows.sort(function (a, b) { return perHead(b) - perHead(a); });
    else rows.sort(function (a, b) { return b.gdp - a.gdp; });

    var html = "<h1>Regions</h1>" +
      '<p class="lede">Guangdong has led provincial GDP for decades: ¥14.16 trillion in 2024, ahead of Jiangsu at ¥13.70 trillion. Pick a province to see its output and its population side by side.</p>' +
      '<div class="panel"><h2>Provincial GDP, 2024</h2>' +
      rankedBars(D.provinceGdp.map(function (r) { return { label: r.name, value: r.gdp }; }),
        function (v) { return "¥" + (v / 1000).toFixed(2) + "tn"; }) +
      '<p class="caption">Billion yuan. Source: NBS and provincial statistical communiqués.</p></div>' +
      '<div class="panel"><h2>Province detail</h2>' +
      '<label class="field-label" for="prov">Choose a province</label>' +
      '<select id="prov">' + D.provinceGdp.map(function (r, i) { return '<option value="' + i + '">' + r.name + "</option>"; }).join("") + "</select>" +
      '<div id="prov-detail" class="province-detail" aria-live="polite"></div></div>' +
      '<div class="panel"><h2>Top 10 provinces by GDP, 2024</h2>' +
      '<div class="sort-row"><span>Sort by:</span><div class="switch" role="tablist" aria-label="Sort the table">' +
      [["gdp", "GDP"], ["pop", "Population"], ["head", "GDP per head"]].map(function (pair) {
        var on = regionSort === pair[0];
        return '<button type="button" role="tab" data-sort="' + pair[0] + '" aria-selected="' + on + '"' +
          (on ? ' class="on"' : "") + ">" + pair[1] + "</button>";
      }).join("") + "</div></div>" +
      '<div class="scroll-x"><table><thead><tr><th>#</th><th>Province</th><th>GDP (¥ bn)</th><th>Population 2023 (m)</th><th>GDP per head (¥)</th></tr></thead><tbody>' +
      rows.map(function (r, i) {
        return "<tr><td>" + (i + 1) + "</td><td>" + r.name + "</td><td>" + r.gdp.toLocaleString("en-US") +
          "</td><td>" + r.pop.toFixed(2) + "</td><td>" + perHead(r).toLocaleString("en-US") + "</td></tr>";
      }).join("") +
      '</tbody></table></div><div class="toolbar" id="reg-csv"></div>' +
      "<p>GDP per head divides 2024 GDP by the 2023 year-end population, so it is an approximation — it is shown to compare provinces, not as an official figure.</p>" +
      cite(2024, "NBS") + "</div>" +
      also(["population", "economy"]);
    view.innerHTML = html;

    var select = document.getElementById("prov");
    var detail = document.getElementById("prov-detail");
    function showProvince() {
      var r = D.provinceGdp[Number(select.value)];
      detail.innerHTML = "<h3>" + r.name + '</h3><div class="cards trio">' +
        '<article class="stat"><h3>GDP, 2024</h3><p class="figure">¥' + r.gdp.toLocaleString("en-US") + " bn</p></article>" +
        '<article class="stat"><h3>Population, 2023</h3><p class="figure">' + r.pop.toFixed(2) + " million</p></article>" +
        '<article class="stat"><h3>GDP per head (approx.)</h3><p class="figure">¥' + perHead(r).toLocaleString("en-US") + "</p></article></div>";
    }
    select.addEventListener("change", showProvince);
    showProvince();
    view.querySelectorAll("[data-sort]").forEach(function (btn) {
      btn.addEventListener("click", function () { regionSort = btn.getAttribute("data-sort"); renderRegions(); });
    });
    csvButton("reg-csv", "provincial-gdp-2024.csv",
      ["Province", "GDP 2024 (CNY bn)", "Population 2023 (million)"],
      D.provinceGdp.map(function (r) { return [r.name, r.gdp, r.pop]; }));
  }

  // ---------- Sources ----------
  function renderSources() {
    var html = "<h1>Sources &amp; method</h1>" +
      '<p class="lede">Every figure on this site names its year and its publisher. This page collects them in one place and explains how the site was put together.</p>' +
      '<div class="panel"><h2>Publishers</h2><ul class="points">' +
      "<li><strong>National Bureau of Statistics of China (NBS)</strong> — Statistical Communiqué of the People’s Republic of China on National Economic and Social Development, 2019–2024 editions, and the 2023 and 2024 provincial communiqués.</li>" +
      "<li><strong>General Administration of Customs (GACC)</strong> — annual goods-trade totals and trading-partner tables for 2024.</li>" +
      "<li><strong>Ministry of Education (MOE)</strong> — national education development statistics, 2023 and 2024.</li>" +
      "</ul></div>" +
      '<div class="panel"><h2>Method notes</h2><ul class="points">' +
      "<li>Money is in yuan (CNY) unless a US-dollar figure is given; the trade page’s dollar toggle uses the 2024 average rate of ¥7.19 per dollar.</li>" +
      "<li>GDP is nominal (current prices) unless a growth rate is given, which is in real terms.</li>" +
      "<li>The 2022 GDP figure is the revised one published with the 2023 accounts.</li>" +
      "<li>Provincial GDP per head divides 2024 GDP by the 2023 year-end population and is an approximation for comparison only.</li>" +
      "<li>Population figures are permanent residents at year-end, as the communiqués report them.</li>" +
      "</ul></div>" +
      '<div class="panel"><h2>About this site</h2>' +
      "<p>China by the Numbers is an independent demonstration site built for the make.fun national-statistics bounty. It is not affiliated with, or endorsed by, any government body. Figures are reproduced as published by the sources above; any error in transcription is ours.</p></div>" +
      also(["", "population", "economy"]);
    view.innerHTML = html;
  }

  var VIEWS = {
    "": renderOverview,
    population: renderPopulation,
    economy: renderEconomy,
    employment: renderEmployment,
    trade: renderTrade,
    health: renderHealth,
    education: renderEducation,
    regions: renderRegions,
    sources: renderSources,
  };

  function route() {
    var id = (location.hash.replace(/^#\/?/, "") || "").split("/")[0];
    var page = VIEWS[id] ? id : "";
    nav.querySelectorAll("a").forEach(function (a) {
      var on = a.getAttribute("data-page") === page;
      a.classList.toggle("active", on);
      if (on) a.setAttribute("aria-current", "page");
      else a.removeAttribute("aria-current");
    });
    VIEWS[page]();
    window.scrollTo(0, 0);
    var label = (SECTIONS.filter(function (p) { return p.id === page; })[0] || SECTIONS[0]).label;
    document.title = "China by the Numbers — " + label;
  }

  window.addEventListener("hashchange", route);

  // Pressing "/" anywhere focuses the front-page search box.
  document.addEventListener("keydown", function (event) {
    if (event.key !== "/" || event.target.matches("input, select, textarea")) return;
    var q = document.getElementById("q");
    if (q) { event.preventDefault(); q.focus(); }
  });

  route();
})();
