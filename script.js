
let profitChart;

// Track Observed Setups (multi-select)
const observedSetups = new Set();
const observedButtons = document.querySelectorAll('#observedSetupTags .setup-tag');
let observedHistory = JSON.parse(localStorage.getItem("observedSetupsHistory")) || [];

const setupCount = document.getElementById('setup-count');
document.getElementById("observedTickerInput").addEventListener("input", function () {
    this.value = this.value
    .toUpperCase()
    .replace(/[^A-Z]/g, "")
    .slice(0, 6);
});

observedButtons.forEach(button => {
  button.addEventListener("click", () => {
    // Clear all prior selections
    observedSetups.clear();
    observedButtons.forEach(btn => btn.classList.remove("active"));

    // Add selected setup
    const value = button.dataset.value;
    observedSetups.add(value);
    button.classList.add("active");

    setupCount.textContent = "Setup selected: 1";
  });

  // Keyboard accessibilty: Enter or Space selects the tag
  button.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault(); // prvent scrolling on Space
      button.click();     // trigger the click behavior
    }
  })
});

document.getElementById("logObservedBtn").addEventListener("click", () => {
  const ticker = document.getElementById("observedTickerInput").value.trim().toUpperCase();
  const setups = [...observedSetups];
  const MAX_OBSERVED_LOGS = 100;

  if (!ticker || setups.length === 0) {
    alert("Please enter a ticker and select at least one setup.");
    return;
  }

  // Limit Number of Tickers Logged
  if (observedHistory.length >= MAX_OBSERVED_LOGS) {
    observedHistory.shift(); // remove oldest
    alert(`You've reached the limit of ${MAX_OBSERVED_LOGS} observed setups. Please clear some before logging more. `);
      return;
  }

  // Timeframe Observed
const timeframe = document.getElementById("observed-timeframe").value;

  if (!timeframe) {
    alert("Please select a timeframe.");
    return;
  }

  setups.forEach(setup => {
    const isDuplicate = observedHistory.some(item =>
      item.ticker === ticker &&
      item.setup === setup &&
      item.timeframe === timeframe
    );

    if (isDuplicate) {
      alert(`You already logged ${ticker} | ${setup} on ${timeframe}.`);
      return;
    }

    const logTime = new Date().toISOString();
    observedHistory.push({ ticker, setup, timeframe, timestamp: logTime });
  });

  localStorage.setItem("observedSetupsHistory", JSON.stringify(observedHistory));
  renderObservedList();

  // Renders #trade-ticker and #setup-select
  const tradeTickerInput = document.querySelector("#trade-ticker");
  const setupSelect = document.querySelector("#setup-select");

  if (tradeTickerInput) tradeTickerInput.value = ticker;
  if (setupSelect && setups[0]) setupSelect.value = setups[0];

  document.getElementById("observedTickerInput").value = "";
  observedSetups.clear();
  observedButtons.forEach(btn => btn.classList.remove("active"));
  updateObservedCount();
});

// Clear Setups Logic
document.getElementById("clear-observed-btn").addEventListener("click", () => {
// Clear form inputs
document.getElementById("observedTickerInput").value = "";
document.getElementById("observed-timeframe").value = "";

// Clear setup selections
observedSetups.clear();
observedButtons.forEach(btn => btn.classList.remove("active"));

// Reset setup count
updateObservedCount();

// 🔥 Clear the rendered observed list from the DOM
const list = document.getElementById("observedList");
list.innerHTML = "";

// ✅ Add back placeholder
const li = document.createElement("li");
li.innerHTML = `
  <div style="text-align:center; padding: 1rem;">
    <svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" fill="#888" viewBox="0 0 24 24">
      <path d="M20 4H4c-1.1 0-2 .9-2 2v12c0
               1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1
               -.9-2-2-2zm0 4-8 5-8-5V6l8 5 8-5v2z"/>
    </svg>
    <p style="color: #888; margin-top: 0.5rem;">No observed setups yet.</p>
  </div>
`;
list.appendChild(li);

// Also clear localStorage
  observedHistory = [];
  localStorage.setItem("observedSetupsHistory", JSON.stringify([]));
});

function renderObservedList() {
  const list = document.getElementById("observedList");
  list.innerHTML = "";

  if (observedHistory.length === 0) {
  const li = document.createElement("li");
  li.innerHTML = `
    <div style="text-align:center; padding: 1rem;">
      <svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" fill="#888" viewBox="0 0 24 24">
        <path d="M20 4H4c-1.1 0-2 .9-2 2v12c0
                 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1
                 -.9-2-2-2zm0 4-8 5-8-5V6l8 5 8-5v2z"/>
      </svg>
      <p style="color: #888; margin-top: 0.5rem;">No observed setups yet.</p>
    </div>
  `;
  list.appendChild(li);
  return;
}

  // Read sort order from dropdown
  const sortDropdown = document.getElementById("sort-observed");
  sortDropdown.addEventListener("change", renderObservedList);
  const sortOrder = sortDropdown.value;
  const sortedHistory = [...observedHistory];

  if (sortOrder === "newest") {
    sortedHistory.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
  } else {
    sortedHistory.sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp));
  }

  sortedHistory.forEach((item, index) => {
    const li = document.createElement("li");
    li.className = "list-item";
    li.setAttribute("data-ticker", item.ticker);
    li.setAttribute("data-setup", item.setup);
    li.setAttribute("data-timeframe", item.timeframe);

    const info = document.createElement("span");
    const timestamp = new Date(item.timestamp).toLocaleString();

    const contentWrapper = document.createElement("div");
    contentWrapper.className = "observed-content";
    contentWrapper.innerHTML = `
      <span>
        <strong>${item.ticker}</strong> | ${item.setup}
        <span class="timeframe-tag">${item.timeframe}</span>
      </span>
      <div class="timestamp">Logged: ${timestamp}</div>
    `

    const delBtn = document.createElement("button");
    delBtn.textContent = "❌";
    delBtn.className = "delete-btn";
    delBtn.style.marginLeft = "10px";
    delBtn.setAttribute("aria-label", `Delete ${item.ticker} ${item.setup}`);

  delBtn.addEventListener("click", () => {
    observedHistory.splice(index, 1);
    localStorage.setItem("observedSetupsHistory", JSON.stringify(observedHistory));
    renderObservedList();
  });

  li.appendChild(contentWrapper);
  li.appendChild(delBtn);
  list.appendChild(li);
 });
}

// Setup filtering for Observed Setups
document.getElementById("filter-observed-setup").addEventListener("input", function () {
  const filterValue = this.value.trim().toLowerCase();

  const listItems = document.querySelectorAll("#observedList li");
  listItems.forEach(li => {
    const setup = li.getAttribute("data-setup").toLowerCase();
    li.style.display = setup.includes(filterValue) ? "list-item" : "none";
  });
});

function updateObservedCount() {
  setupCount.textContent = `Setups selected: ${observedSetups.size}`;
}

// Profit Calculator Logic
function initProfitCalculator() {
  const form = document.querySelector("#profit-form");
  const resultDisplay = document.querySelector("#profit-result");
  const historyList = document.querySelector("#trade-history");

  form.addEventListener("submit", function (e) {
    e.preventDefault();

    const entry = parseFloat(document.querySelector("#entry").value);
    const exit = parseFloat(document.querySelector("#exit").value);
    const contracts = parseInt(document.querySelector("#contracts").value, 10);
    const multiplier = parseFloat(document.querySelector("#multiplier").value);
    const ticker = document.querySelector("#trade-ticker").value.toUpperCase();
    const setup = document.querySelector("#setup-select").value;

    if (isNaN(entry) || isNaN(exit) || isNaN(contracts) || isNaN(multiplier)) {
      resultDisplay.textContent = "Please fill out all fields with valid numbers.";
      return;
    }

    const profit = (exit - entry) * contracts * multiplier;
    const formatted = profit.toFixed(2).toLocaleString("en-US", {
      style: "currency",
      currency: "USD",
    });

    resultDisplay.textContent = `Your profit/loss: ${formatted}`;
    resultDisplay.style.color = profit > 0 ? "green" : profit < 0 ? "red" : "black";

    // ✅ Log trade to DOM
    const timestamp = new Date().toLocaleString();
    const item = document.createElement("li");
    item.className = "list-item trade-entry";
    item.textContent = `${ticker} | Setup: ${setup} | Entry: $${entry} | Exit: $${exit} | Contracts: ${contracts} | Multiplier: ${multiplier} → ${formatted} | Logged: ${timestamp}`;
    item.style.color = profit > 0 ? "green" : profit < 0 ? "red" : "black";
    const emptyPlaceholder = historyList.querySelector(".empty-placeholder");
    if (emptyPlaceholder) {
      emptyPlaceholder.remove();
    }
    historyList.prepend(item);

    // ✅ Save trade to localStorage
    const existingTrades = JSON.parse(localStorage.getItem("tradeHistory")) || [];
    const trade = { ticker, setup, entry, exit, contracts, multiplier, profit, timestamp };
    existingTrades.unshift(trade);
    localStorage.setItem("tradeHistory", JSON.stringify(existingTrades));

    updateRunningTotal();
    renderProfitChart();

    // Clear selected setup tag visually
    document.querySelectorAll("#profit-section .setup-tag").forEach(btn => btn.classList.remove("active"));
    const setupDropdown = document.getElementById("setup-select");
    if (setupDropdown) setupDropdown.value = "";
  });
}

  // Add Logic to Clear Fields in JS
document.getElementById("clear-fields-btn").addEventListener("click", () => {
document.querySelector("#trade-ticker").value = "";
document.querySelector("#setup-select").value = "";
document.querySelector("#entry").value = "";
document.querySelector("#exit").value = "";
document.querySelector("#contracts").value = 1;
document.querySelector("#multiplier").value = 100;


// Also clear tag highlight
document.querySelectorAll("#profit-section .setup-tag").forEach(btn =>
btn.classList.remove("active")
);

document.getElementById("profit-result").textContent = "Awaiting trade...";
});

// Load previous trades on page load
function loadTradeHistory() {
  const historyList = document.querySelector("#trade-history");
  const trades = JSON.parse(localStorage.getItem("tradeHistory")) || [];

  historyList.innerHTML = "";

  if (trades.length === 0) {
  const li = document.createElement("li");
  li.innerHTML = `
    <div style="text-align:center; padding: 1rem;">
      <svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" fill="#888" viewBox="0 0 24 24">
        <path d="M3 17v-2h6v2H3zm0-4v-2h12v2H3zm0-4V7h18v2H3zm0-4V3h18v2H3zm0 12v2h18v-2H3z"/>
      </svg>
      <p style="color: #888; margin-top: 0.5rem;">No trades logged yet.</p>
    </div>
  `;
  li.classList.add("empty-placeholder", "list-item"); // Helps with targeting/removal
  historyList.appendChild(li);
  return;
}

  trades.forEach(trade => {
    const profitFormatted = trade.profit.toFixed(2).toLocaleString("en-US", {
      style: "currency",
      currency: "USD"
    });

    const item = document.createElement("li");
    item.className = "list-item trade-entry";
    item.textContent = `${trade.ticker} | Setup: ${trade.setup} | Entry: $${trade.entry} | Exit: $${trade.exit} | Contracts: ${trade.contracts} | Multiplier: ${trade.multiplier} → ${profitFormatted} | Logged: ${trade.timestamp}`;
    item.style.color = trade.profit > 0 ? "green" : trade.profit < 0 ? "red" : "black";
    historyList.appendChild(item);
  });
}

// Filtering Logic
function applyTradeFilters() {
  const filterTicker = document.getElementById("filter-ticker").value.toLowerCase();
  const filterSetup = document.getElementById("filter-setup").value;

  const tradeItems = document.querySelectorAll("#trade-history li");

  tradeItems.forEach(li => {
    const text = li.textContent.toLowerCase();
    const matchesTicker = text.includes(filterTicker);
    const matchesSetup = filterSetup === "" || text.includes(filterSetup.toLowerCase());

    li.style.display = matchesTicker && matchesSetup ? "list-item" : "none";
  });

  const status = document.getElementById("filter-status");
  const hiddenCount = Array.from(tradeItems).filter(li => li.style.display === "none").length;
  const total = tradeItems.length;
  if (hiddenCount === total) {
    status.textContent = "No trades match your filters.";
  } else {
    status.textContent = "";
  }
}

// Bind filter inputs to live filtering
document.getElementById("filter-ticker").addEventListener("input", applyTradeFilters);
document.getElementById("filter-setup").addEventListener("change", applyTradeFilters);


// Reset Filters Log
document.getElementById("reset-filters-btn").addEventListener("click", () => {
  // Reset filter inputs
  document.getElementById("filter-ticker").value = "";
  document.getElementById("filter-setup").value = "";

  // Clear the filter status message (if used)
  document.getElementById("filter-status").textContent = "";

  // Show all trade history items
  const allItems = document.querySelectorAll("#trade-history li");
  allItems.forEach(li => li.style.display = "list-item");
});

// History Log Clear Logic
document.getElementById("clear-history-btn").addEventListener("click", () => {
  if (confirm("Are you sure you want to clear all trade history?")) {
    localStorage.removeItem("tradeHistory");

    // Clear UI
    document.querySelector("#trade-history").innerHTML = "";
    document.getElementById("running-total").textContent = "Total P/L: $0.00";

    // Also reset chart if needed
    if (window.profitChart && typeof window.profitChart.destroy === "function") {
      window.profitChart.destroy();
    }
  }

  document.getElementById("tradeHistoryWrapper").scrollTop = 0;
})

// Update the running P/L
function updateRunningTotal() {
  const trades = JSON.parse(localStorage.getItem("tradeHistory")) || [];
  const total = trades.reduce((acc, trade) => acc + trade.profit, 0);
  const formatted = total.toLocaleString("en-US", {
    style: "currency",
    currency: "USD"
  });

  const totalDisplay = document.querySelector("#running-total");
  totalDisplay.textContent = `Total P/L: ${formatted}`;
  totalDisplay.style.color = total > 0 ? "green" : total < 0 ? "red" : "black";
}

// Toggle Light/Dark Theme
const themeToggleBtn = document.getElementById("theme-toggle-btn");

themeToggleBtn.addEventListener("click", () => {
  document.body.classList.toggle("dark-mode");
  const mode = document.body.classList.contains("dark-mode") ? "dark" : "light";
  localStorage.setItem("theme", mode);
});

window.addEventListener("DOMContentLoaded", () => {
  document.getElementById("observedTickerInput").focus();
  loadTradeHistory();
  renderObservedList();

  const savedTheme = localStorage.getItem("theme");
  if (savedTheme === "dark") {
    document.body.classList.add("dark-mode");
  }
});

// Export Observed Setups CSV
function exportObservedSetupsToCSV() {
  if (!observedHistory.length) {
    alert("No observed setups to export.");
    return;
  }

  const headers = ["Ticker", "Setup", "Timeframe", "Timestamp"];
  const rows = observedHistory.map(item => [
    item.ticker,
    item.setup,
    item.timeframe,
    new Date(item.timestamp).toLocaleString()
  ]);

  const csvContent = [headers, ...rows].map(row => row.join(",")).join("\n");

  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.setAttribute("href", url);
  link.setAttribute("download", "observed-setups.csv");
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

document.getElementById("export-observed-btn").addEventListener("click", exportObservedSetupsToCSV);

// Export Trade History CSV
function exportTradeHistoryToCSV() {
  const trades = JSON.parse(localStorage.getItem("tradeHistory")) || [];

  if (trades.length === 0) {
    alert("No trade history to export.");
    return;
  }

  const headers = ["Ticker", "Setup", "Entry", "Exit", "Contracts", "Multiplier", "Profit/Loss", "Timestamp"];

  const rows = trades.map(trade => [
    trade.ticker,
    trade.setup,
    `$${trade.entry.toFixed(2)}`,
    `$${trade.exit.toFixed(2)}`,
    trade.contracts,
    trade.multiplier,
    `$${trade.profit.toFixed(2)}`,
    trade.timestamp
  ]);

  const csvContent = [headers, ...rows].map(row => row.join(",")).join("\n");

  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.setAttribute("href", url);
  link.setAttribute("download", "trade-history.csv");
  link.style.display = "none";
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

document.querySelector("#export-csv-btn").addEventListener("click", exportTradeHistoryToCSV);

// Re-added renderProfitChart
function renderProfitChart() {
  const trades = JSON.parse(localStorage.getItem("tradeHistory")) || [];
  const chartContainer = document.getElementById("profitChartContainer");

  // Clear any previous empty state or chart
  chartContainer.innerHTML = '<canvas id="profitChart"></canvas>';

  if (trades.length === 0) {
    chartContainer.innerHTML = `
    <div style="text-align: center; padding: 2rem;">
     <svg xmlns="http://www.w3.org/2000/svg" width="50" height="50" fill="#888" viewBox="0 0 24 24">
       <path d="M19 3H5c-1.1 0-2 .9-2 2v14l4-4h12c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2z"/>
     </svg>
     <p style="color: #888; margin-top: 0.75rem;">No trades to display in chart.</p>
   </div>
    `;
    return;
  }

  const sortedTrades = [...trades].sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp));
  const labels = sortedTrades.map(trade =>
    new Date(trade.timestamp).toLocaleString("en-US", {
      dateStyle: "short",
      timeStyle: "short"
    })
  );

  let runningTotal = 0;
  const data = sortedTrades.map(trade => runningTotal += trade.profit);

  const ctx = document.getElementById("profitChart").getContext("2d");

  if (window.profitChart && typeof window.profitChart.destroy === "function") {
    window.profitChart.destroy();
  }

  window.profitChart = new Chart(ctx, {
    type: 'line',
    data: {
      labels,
      datasets: [{
        label: "Profit per Trade",
        data,
        borderColor: "blue",
        backgroundColor: "lightblue",
        fill: false,
        tension: 0.3
      }]
    },
    options: {
      responsive: true,
      plugins: {
        legend: { position: "top" },
        tooltip: {
          callbacks: {
            label: ctx => `$${ctx.parsed.y.toFixed(2)}`
          }
        }
      },
      scales: {
        y: { title: { display: true, text: "Profit ($)" } },
        x: { title: { display: true, text: "Trade Time" } }
      }
    }
  });
}

// Initialize on load
initProfitCalculator();
updateRunningTotal();