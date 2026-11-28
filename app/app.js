/* Black Friday Deal Finder — rendering, search, filters, sort. No network use. */
(function () {
  "use strict";

  var CATEGORIES = ["All", "Electronics", "Home & Kitchen", "Beauty", "Toys & Games", "Fashion"];
  var CAT_CLASS = {
    "Electronics": "cat-electronics",
    "Home & Kitchen": "cat-home",
    "Beauty": "cat-beauty",
    "Toys & Games": "cat-toys",
    "Fashion": "cat-fashion"
  };

  var state = { q: "", category: "All", store: "All", minDiscount: 0, sort: "discount" };

  var grid = document.getElementById("grid");
  var countEl = document.getElementById("count");
  var emptyEl = document.getElementById("empty");
  var searchEl = document.getElementById("search");
  var chipsEl = document.getElementById("categoryChips");
  var storeEl = document.getElementById("storeFilter");
  var discountEl = document.getElementById("discountFilter");
  var sortEl = document.getElementById("sortSelect");

  function pct(d) { return Math.round((1 - d.sale / d.usual) * 100); }
  function saveAmt(d) { return d.usual - d.sale; }
  function money(n) {
    return "$" + n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }
  function esc(s) {
    return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  // "Really a deal?" verdict from the discount off the usual price.
  function verdict(d) {
    var p = pct(d);
    if (p >= 50) return { label: "Excellent deal", cls: "excellent", why: p + "% off the usual price — the deepest cut we list." };
    if (p >= 40) return { label: "Great deal", cls: "great", why: p + "% off the usual price." };
    if (p >= 30) return { label: "Good deal", cls: "good", why: p + "% off the usual price." };
    if (p >= 20) return { label: "Solid deal", cls: "solid", why: p + "% off the usual price." };
    return { label: "Modest discount", cls: "modest", why: "Only " + p + "% off — a small cut, but the price is verified real." };
  }

  function renderStats() {
    var total = DEALS.length;
    var avg = Math.round(DEALS.reduce(function (s, d) { return s + pct(d); }, 0) / total);
    var totalSave = DEALS.reduce(function (s, d) { return s + saveAmt(d); }, 0);
    var stores = {};
    DEALS.forEach(function (d) { stores[d.store] = true; });
    var best = Math.max.apply(null, DEALS.map(pct));
    document.getElementById("stats").innerHTML =
      stat(total, "verified deals") +
      stat(avg + "%", "average discount") +
      stat(money(totalSave), "total savings if you bought one of each") +
      stat(Object.keys(stores).length, "stores") +
      stat(best + "%", "biggest discount");
    function stat(b, s) {
      return '<div class="stat"><b>' + b + '</b><span>' + s + '</span></div>';
    }
  }

  function renderChips() {
    chipsEl.innerHTML = CATEGORIES.map(function (c) {
      var n = c === "All" ? DEALS.length : DEALS.filter(function (d) { return d.category === c; }).length;
      return '<button type="button" class="chip' + (state.category === c ? " active" : "") +
        '" data-cat="' + esc(c) + '">' + esc(c) + " (" + n + ")</button>";
    }).join("");
    chipsEl.querySelectorAll(".chip").forEach(function (btn) {
      btn.addEventListener("click", function () {
        state.category = btn.getAttribute("data-cat");
        render();
      });
    });
  }

  function renderStores() {
    var stores = [];
    DEALS.forEach(function (d) { if (stores.indexOf(d.store) === -1) stores.push(d.store); });
    stores.sort();
    storeEl.innerHTML = '<option value="All">All stores</option>' +
      stores.map(function (s) { return '<option value="' + esc(s) + '">' + esc(s) + "</option>"; }).join("");
  }

  function filtered() {
    var q = state.q.trim().toLowerCase();
    var list = DEALS.filter(function (d) {
      if (state.category !== "All" && d.category !== state.category) return false;
      if (state.store !== "All" && d.store !== state.store) return false;
      if (pct(d) < state.minDiscount) return false;
      if (q && (d.name + " " + d.store + " " + d.category).toLowerCase().indexOf(q) === -1) return false;
      return true;
    });
    var sorts = {
      discount: function (a, b) { return pct(b) - pct(a) || saveAmt(b) - saveAmt(a); },
      savings: function (a, b) { return saveAmt(b) - saveAmt(a); },
      priceAsc: function (a, b) { return a.sale - b.sale; },
      priceDesc: function (a, b) { return b.sale - a.sale; }
    };
    return list.sort(sorts[state.sort] || sorts.discount);
  }

  function cardHTML(d) {
    var v = verdict(d);
    var initial = d.category.charAt(0);
    var verified = d.path === "store"
      ? "<b>Verified on the store page</b>"
      : "<b>Verified via deal roundup</b> — the store page blocked our check, so the price was confirmed on a reputable roundup instead";
    return '<article class="card">' +
      '<div class="card-top">' +
        '<span class="cat ' + (CAT_CLASS[d.category] || "") + '"><span class="tile">' + initial + "</span>" + esc(d.category) + "</span>" +
        '<span class="store">' + esc(d.store) + "</span>" +
      "</div>" +
      "<h3>" + esc(d.name) + "</h3>" +
      '<div class="price-row"><span class="sale">' + money(d.sale) + '</span><span class="usual">' + money(d.usual) + "</span>" +
      '<span class="save">You save ' + money(saveAmt(d)) + "</span></div>" +
      '<div class="badge-row"><span class="discount-badge">−' + pct(d) + '%</span>' +
      '<span class="verdict ' + v.cls + '">Really a deal? ' + v.label + "</span></div>" +
      '<p class="why">' + esc(v.why) + "</p>" +
      (d.note ? '<p class="note">' + esc(d.note) + "</p>" : "") +
      '<p class="verified">✓ ' + verified + "</p>" +
      '<p class="checked">Price checked ' + esc(d.checked) + "</p>" +
      '<a class="deal-link" href="' + esc(d.url) + '" target="_blank" rel="noopener">View deal at ' + esc(d.store) + " →</a>" +
      "</article>";
  }

  function render() {
    renderChips();
    var list = filtered();
    grid.innerHTML = list.map(cardHTML).join("");
    countEl.textContent = list.length === DEALS.length
      ? "Showing all " + list.length + " verified deals"
      : "Showing " + list.length + " of " + DEALS.length + " verified deals";
    emptyEl.hidden = list.length !== 0;
  }

  searchEl.addEventListener("input", function () { state.q = searchEl.value; render(); });
  storeEl.addEventListener("change", function () { state.store = storeEl.value; render(); });
  discountEl.addEventListener("change", function () { state.minDiscount = parseInt(discountEl.value, 10); render(); });
  sortEl.addEventListener("change", function () { state.sort = sortEl.value; render(); });

  renderStats();
  renderStores();
  render();
})();
