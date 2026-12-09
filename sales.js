const saleModal = document.getElementById("sale-modal");
const currency = value => new Intl.NumberFormat("en-KE", { style: "currency", currency: nexusData.settings?.currency || "KES", maximumFractionDigits: 0 }).format(Number(value) || 0);

function renderSales() {
    const table = document.getElementById("sales-table");
    table.innerHTML = nexusData.sales.length ? [...nexusData.sales].reverse().map(sale => `
        <tr><td>${sale.id}</td><td>${sale.customerName}</td><td>${sale.date}</td><td>${currency(sale.amount)}</td>
        <td><button class="danger-btn" data-delete="${sale.id}">Delete</button></td></tr>`).join("") : '<tr><td colspan="5">No sales transactions recorded.</td></tr>';
    const revenue = nexusData.sales.reduce((sum, sale) => sum + Number(sale.amount || 0), 0);
    document.getElementById("sales-count").textContent = nexusData.sales.length;
    document.getElementById("sales-revenue").textContent = currency(revenue);
    document.getElementById("sales-average").textContent = currency(nexusData.sales.length ? revenue / nexusData.sales.length : 0);
    document.getElementById("sales-latest").textContent = nexusData.sales.length ? currency(nexusData.sales[nexusData.sales.length - 1].amount) : "—";
}

document.getElementById("sale-add").addEventListener("click", () => {
    document.getElementById("sale-date").value = new Date().toISOString().slice(0, 10);
    saleModal.hidden = false;
});
document.getElementById("sale-cancel").addEventListener("click", () => saleModal.hidden = true);
document.getElementById("sale-form").addEventListener("submit", event => {
    event.preventDefault();
    nexusData.sales.push({
        id: `TX-${Date.now().toString().slice(-6)}`,
        customerName: document.getElementById("sale-customer").value.trim(),
        amount: Number(document.getElementById("sale-amount").value),
        date: document.getElementById("sale-date").value
    });
    saveData(nexusData);
    event.target.reset();
    saleModal.hidden = true;
    renderSales();
});
document.getElementById("sales-table").addEventListener("click", event => {
    if (event.target.dataset.delete && confirm("Delete this sale?")) {
        nexusData.sales = nexusData.sales.filter(sale => sale.id !== event.target.dataset.delete);
        saveData(nexusData);
        renderSales();
    }
});
renderSales();
