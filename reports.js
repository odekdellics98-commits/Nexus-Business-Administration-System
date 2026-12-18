
/* =========================================
   NEXUS BUSINESS INTELLIGENCE
   ADVANCED REPORTING SYSTEM
   VERSION 3.1 - SYNTAX FIX
========================================= */

// DOM ELEMENTS

const topProductsTable = document.getElementById("top-products-table");
const reportRevenue = document.getElementById("report-revenue");
const reportExpenses = document.getElementById("report-expenses");
const reportNet = document.getElementById("report-net");
const reportCustomers = document.getElementById("report-customers");
const reportTable = document.getElementById("report-table");
const printReport = document.getElementById("print-report");


// CHART INSTANCES

let topProductsChart = null;
let revenueExpenseChart = null;
let salesPerformanceChart = null;
let inventoryStatusChart = null;


// CURRENCY FORMATTER

function currency(value) {
    return new Intl.NumberFormat("en-KE", {
        style: "currency",
        currency: nexusData.settings?.currency || "KES",
        maximumFractionDigits: 2
    }).format(Number(value) || 0);
}


// DATE HELPERS

function getLocalDate(date = new Date()) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}


function getPeriodDates(period) {
    const today = new Date();
    const end = getLocalDate(today);
    let startDate = new Date(today);

    if (period === "today") {
        return { start: end, end };
    }

    if (period === "week") {
        const day = today.getDay();
        const difference = day === 0 ? 6 : day - 1;
        startDate.setDate(today.getDate() - difference);
    }

    if (period === "month") {
        startDate.setDate(1);
    }

    if (period === "year") {
        startDate = new Date(today.getFullYear(), 0, 1);
    }

    return {
        start: getLocalDate(startDate),
        end
    };
}


// REPORT DATA CALCULATION

function generateReport(startDate, endDate) {

    const sales = nexusData.sales.filter(sale => {
        const date = String(sale.date || "").slice(0, 10);
        return date >= startDate && date <= endDate;
    });

    const expenses = nexusData.expenses.filter(expense => {
        const date = String(expense.date || "").slice(0, 10);
        return date >= startDate && date <= endDate;
    });

    const revenue = sales.reduce(
        (sum, sale) => sum + (Number(sale.amount) || 0), 0
    );

    const totalExpenses = expenses.reduce(
        (sum, expense) => sum + (Number(expense.amount) || 0), 0
    );

    const netBalance = revenue - totalExpenses;

    const transactionCount = sales.length;

    const averageSale = transactionCount
        ? revenue / transactionCount
        : 0;

    const profitMargin = revenue > 0
        ? (netBalance / revenue) * 100
        : 0;

    const inventory = Array.isArray(nexusData.inventory)
        ? nexusData.inventory : [];

    const customers = Array.isArray(nexusData.customers)
        ? nexusData.customers : [];

    const users = Array.isArray(nexusData.users)
        ? nexusData.users : [];

    const totalProducts = inventory.length;

    const threshold = Number(
        nexusData.settings?.lowStockThreshold ?? 5
    );

    const lowStockProducts = inventory.filter(product => {
        const quantity = Number(product.quantity) || 0;
        return quantity > 0 && quantity <= threshold;
    }).length;

    const outOfStockProducts = inventory.filter(product =>
        Number(product.quantity) <= 0
    ).length;

    const inventoryValue = inventory.reduce(
        (sum, product) =>
            sum +
            (Number(product.quantity) || 0) *
            (Number(product.cost) || 0),
        0
    );

    const activeCustomers = customers.filter(customer =>
        customer.status !== "inactive"
    ).length;

    return {
        sales,
        expenses,
        revenue,
        totalExpenses,
        netBalance,
        transactionCount,
        averageSale,
        profitMargin,
        totalProducts,
        lowStockProducts,
        outOfStockProducts,
        inventoryValue,
        totalCustomers: customers.length,
        activeCustomers,
        registeredUsers: users.length
    };
}


// DESTROY OLD CHARTS

function destroyCharts() {

    [
        revenueExpenseChart,
        salesPerformanceChart,
        inventoryStatusChart,
        topProductsChart
    ].forEach(chart => {
        if (chart) chart.destroy();
    });

    revenueExpenseChart = null;
    salesPerformanceChart = null;
    inventoryStatusChart = null;
    topProductsChart = null;
}


// REVENUE VS EXPENSES CHART

function renderRevenueExpenseChart(report) {

    const canvas = document.getElementById("revenue-expense-chart");

    if (!canvas || typeof Chart === "undefined") return;

    revenueExpenseChart = new Chart(canvas, {
        type: "bar",

        data: {
            labels: ["Financial Performance"],

            datasets: [
                {
                    label: "Revenue",
                    data: [report.revenue],
                    backgroundColor: "#29466F",
                    borderRadius: 6
                },
                {
                    label: "Expenses",
                    data: [report.totalExpenses],
                    backgroundColor: "#D97757",
                    borderRadius: 6
                }
            ]
        },

        options: {
            responsive: true,
            maintainAspectRatio: false,

            plugins: {
                legend: { position: "bottom" },

                tooltip: {
                    callbacks: {
                        label: context =>
                            `${context.dataset.label}: ${currency(context.raw)}`
                    }
                }
            },

            scales: {
                y: { beginAtZero: true }
            }
        }
    });
}


// SALES PERFORMANCE CHART

function renderSalesPerformanceChart(report) {

    const canvas = document.getElementById("sales-performance-chart");

    if (!canvas || typeof Chart === "undefined") return;

    const groupedSales = {};

    report.sales.forEach(sale => {

        const date = String(sale.date || "").slice(0, 10);
        if (!date) return;

        groupedSales[date] = (groupedSales[date] || 0) +
            (Number(sale.amount) || 0);
    });

    const labels = Object.keys(groupedSales).sort();

    salesPerformanceChart = new Chart(canvas, {
        type: "line",

        data: {
            labels,

            datasets: [{
                label: "Sales Revenue",
                data: labels.map(date => groupedSales[date]),
                borderColor: "#29466F",
                backgroundColor: "rgba(41, 70, 111, 0.15)",
                fill: true,
                tension: 0.35,
                pointRadius: 4
            }]
        },

        options: {
            responsive: true,
            maintainAspectRatio: false,

            plugins: {
                legend: { position: "bottom" },

                tooltip: {
                    callbacks: {
                        label: context =>
                            `Revenue: ${currency(context.raw)}`
                    }
                }
            },

            scales: {
                y: { beginAtZero: true }
            }
        }
    });
}


// INVENTORY STATUS CHART

function renderInventoryStatusChart(report) {

    const canvas = document.getElementById("inventory-status-chart");

    if (!canvas || typeof Chart === "undefined") return;

    const inStockProducts = Math.max(
        0,
        report.totalProducts -
        report.lowStockProducts -
        report.outOfStockProducts
    );

    inventoryStatusChart = new Chart(canvas, {
        type: "doughnut",

        data: {
            labels: ["In Stock", "Low Stock", "Out of Stock"],

            datasets: [{
                data: [
                    inStockProducts,
                    report.lowStockProducts,
                    report.outOfStockProducts
                ],

                backgroundColor: [
                    "#29466F",
                    "#E5A000",
                    "#D9534F"
                ],

                borderWidth: 2
            }]
        },

        options: {
            responsive: true,
            maintainAspectRatio: false,

            plugins: {
                legend: { position: "bottom" }
            }
        }
    });
}


// TOP-SELLING PRODUCTS CALCULATION

function calculateTopProducts(report) {

    const products = {};

    report.sales.forEach(sale => {

        if (!Array.isArray(sale.items)) return;

        sale.items.forEach(item => {

            const key = item.productId || item.name;
            if (!key) return;

            if (!products[key]) {
                products[key] = {
                    name: item.name || "Unnamed Product",
                    quantity: 0,
                    revenue: 0,
                    unit: item.unit || ""
                };
            }

            products[key].quantity += Number(item.quantity) || 0;

            products[key].revenue += Number(item.subtotal) ||
                ((Number(item.quantity) || 0) *
                (Number(item.unitPrice) || 0));
        });
    });

    return Object.values(products)
        .sort((a, b) => b.revenue - a.revenue)
        .slice(0, 10);
}


// TOP-SELLING PRODUCTS TABLE

function renderTopProductsTable(products) {

    if (!topProductsTable) return;

    if (!products.length) {
        topProductsTable.innerHTML = `
            <tr>
                <td colspan="4">No product sales recorded for this period.</td>
            </tr>
        `;
        return;
    }

    topProductsTable.innerHTML = products.map((product, index) => {

        const safeName = String(product.name).replace(
            /[&<>"']/g,
            character => ({
                "&": "&amp;",
                "<": "&lt;",
                ">": "&gt;",
                '"': "&quot;",
                "'": "&#039;"
            })[character]
        );

        return `
            <tr>
                <td>${index + 1}</td>
                <td>${safeName}</td>
                <td>${product.quantity.toLocaleString("en-KE")} ${product.unit}</td>
                <td>${currency(product.revenue)}</td>
            </tr>
        `;

    }).join("");
}


// TOP-SELLING PRODUCTS CHART

function renderTopProductsChart(products) {

    const canvas = document.getElementById("top-products-chart");

    if (!canvas || typeof Chart === "undefined") return;

    topProductsChart = new Chart(canvas, {

        type: "bar",

        data: {
            labels: products.map(product => product.name),

            datasets: [{
                label: "Sales Revenue",
                data: products.map(product => product.revenue),
                backgroundColor: "#29466F",
                borderRadius: 6
            }]
        },

        options: {
            indexAxis: "y",
            responsive: true,
            maintainAspectRatio: false,

            plugins: {
                legend: { display: false },

                tooltip: {
                    callbacks: {
                        label: context =>
                            `Revenue: ${currency(context.raw)}`
                    }
                }
            },

            scales: {
                x: { beginAtZero: true }
            }
        }
    });
}


// RENDER TOP PRODUCTS

function renderTopProducts(report) {

    const products = calculateTopProducts(report);

    renderTopProductsTable(products);
    renderTopProductsChart(products);
}


// RENDER ALL CHARTS

function renderCharts(report) {

    if (typeof Chart === "undefined") {
        console.warn("Chart.js is not loaded. Check your internet connection.");
        return;
    }

    destroyCharts();

    renderRevenueExpenseChart(report);
    renderSalesPerformanceChart(report);
    renderInventoryStatusChart(report);
    renderTopProducts(report);
}


// RENDER REPORT

function renderReport(startDate, endDate) {

    const report = generateReport(startDate, endDate);

    reportRevenue.textContent = currency(report.revenue);
    reportExpenses.textContent = currency(report.totalExpenses);
    reportNet.textContent = currency(report.netBalance);
    reportCustomers.textContent = report.totalCustomers;

    reportTable.innerHTML = `
        <tr><td>Reporting period</td><td>${startDate} to ${endDate}</td></tr>
        <tr><td>Sales transactions</td><td>${report.transactionCount}</td></tr>
        <tr><td>Average transaction value</td><td>${currency(report.averageSale)}</td></tr>
        <tr><td>Profit margin</td><td>${report.profitMargin.toFixed(2)}%</td></tr>
        <tr><td>Total inventory products</td><td>${report.totalProducts}</td></tr>
        <tr><td>Inventory cost value</td><td>${currency(report.inventoryValue)}</td></tr>
        <tr><td>Low-stock products</td><td>${report.lowStockProducts}</td></tr>
        <tr><td>Out-of-stock products</td><td>${report.outOfStockProducts}</td></tr>
        <tr><td>Active customers</td><td>${report.activeCustomers}</td></tr>
        <tr><td>Total registered customers</td><td>${report.totalCustomers}</td></tr>
        <tr><td>Expense transactions</td><td>${report.expenses.length}</td></tr>
        <tr><td>Registered users</td><td>${report.registeredUsers}</td></tr>
    `;

    renderCharts(report);
}


// REPORT FILTERS

function initializeReportFilters() {

    const periodSelect = document.getElementById("report-period");
    const startInput = document.getElementById("report-start-date");
    const endInput = document.getElementById("report-end-date");
    const applyButton = document.getElementById("apply-report-filter");

    if (!periodSelect || !startInput || !endInput || !applyButton) {

        const dates = getPeriodDates("year");
        renderReport(dates.start, dates.end);
        return;
    }

    function updatePeriod() {

        const period = periodSelect.value;

        if (period === "custom") return;

        const dates = getPeriodDates(period);

        startInput.value = dates.start;
        endInput.value = dates.end;

        renderReport(dates.start, dates.end);
    }

    periodSelect.addEventListener("change", updatePeriod);

    applyButton.addEventListener("click", () => {

        const start = startInput.value;
        const end = endInput.value;

        if (!start || !end) {
            alert("Please select both reporting dates.");
            return;
        }

        if (start > end) {
            alert("The start date cannot be later than the end date.");
            return;
        }

        renderReport(start, end);
    });

    updatePeriod();
}


// PRINT REPORT

if (printReport) {
    printReport.addEventListener("click", () => {
        window.print();
    });
}


// INITIALIZE REPORTING SYSTEM

initializeReportFilters();
