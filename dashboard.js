
/* =================================
   NEXUS DASHBOARD FUNCTIONALITY
================================= */

// Format amounts in Kenyan Shillings
function formatCurrency(amount) {
    return new Intl.NumberFormat("en-KE", {
        style: "currency",
        currency: nexusData.settings?.currency || "KES",
        maximumFractionDigits: 0
    }).format(amount);
}


// Calculate dashboard statistics
function updateDashboard() {

    const totalRevenue = nexusData.sales.reduce(
        (total, sale) => total + Number(sale.amount || 0), 0
    );

    const totalExpenses = nexusData.expenses.reduce(
        (total, expense) => total + Number(expense.amount || 0), 0
    );

    const totalSales = nexusData.sales.length;

    const totalCustomers = nexusData.customers.length;

    const netBalance = totalRevenue - totalExpenses;


    // Update statistics cards
    document.getElementById("total-revenue").textContent =
        formatCurrency(totalRevenue);

    document.getElementById("total-sales").textContent =
        totalSales;

    document.getElementById("total-customers").textContent =
        totalCustomers;

    document.getElementById("total-expenses").textContent =
        formatCurrency(totalExpenses);


    // Update business summary
    document.getElementById("summary-revenue").textContent =
        formatCurrency(totalRevenue);

    document.getElementById("summary-expenses").textContent =
        formatCurrency(totalExpenses);

    document.getElementById("net-balance").textContent =
        formatCurrency(netBalance);

    const transactionTable = document.getElementById("transaction-table");
    if (transactionTable) {
        const recentSales = [...nexusData.sales]
            .sort((a, b) => new Date(b.date || 0) - new Date(a.date || 0))
            .slice(0, 5);

        transactionTable.innerHTML = recentSales.length
            ? recentSales.map(sale => `
                <tr>
                    <td>${sale.id || sale.transactionId || "—"}</td>
                    <td>${sale.customerName || sale.customer || "Walk-in customer"}</td>
                    <td>${sale.date || "—"}</td>
                    <td>${formatCurrency(sale.amount || 0)}</td>
                    <td><span class="status-badge active">Completed</span></td>
                </tr>`).join("")
            : '<tr><td colspan="5">No transactions recorded yet.</td></tr>';
    }

    updateSalesChart("week");
}

function updateSalesChart(period) {
    const chart = document.getElementById("sales-chart");
    if (!chart) return;

    const now = new Date();
    const labels = period === "month"
        ? ["Week 1", "Week 2", "Week 3", "Week 4"]
        : ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

    const values = labels.map((_, index) => nexusData.sales.reduce((sum, sale) => {
        const date = new Date(sale.date);
        if (Number.isNaN(date.getTime())) return sum;
        const matchesPeriod = period === "month"
            ? date.getMonth() === now.getMonth() && date.getFullYear() === now.getFullYear()
                && Math.floor((date.getDate() - 1) / 7) === index
            : (date.getDay() + 6) % 7 === index;
        return matchesPeriod ? sum + Number(sale.amount || 0) : sum;
    }, 0));

    const max = Math.max(...values, 1);
    chart.innerHTML = `<div class="chart-bars">${values.map((value, index) => `
        <div class="bar-column" title="${formatCurrency(value)}">
            <div class="bar" style="height:${Math.max(8, (value / max) * 100)}%"></div>
            <small>${labels[index]}</small>
        </div>`).join("")}</div>`;
}


// Run dashboard when page loads
updateDashboard();

const salesPeriod = document.getElementById("sales-period");
if (salesPeriod) {
    salesPeriod.addEventListener("change", event => {
        updateSalesChart(event.target.value);
    });
}
