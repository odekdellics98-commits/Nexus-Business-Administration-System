const currency = value => new Intl.NumberFormat("en-KE", { style: "currency", currency: nexusData.settings?.currency || "KES", maximumFractionDigits: 0 }).format(Number(value) || 0);
const revenue = nexusData.sales.reduce((sum, sale) => sum + Number(sale.amount || 0), 0);
const expenses = nexusData.expenses.reduce((sum, expense) => sum + Number(expense.amount || 0), 0);
document.getElementById("report-revenue").textContent = currency(revenue);
document.getElementById("report-expenses").textContent = currency(expenses);
document.getElementById("report-net").textContent = currency(revenue - expenses);
document.getElementById("report-customers").textContent = nexusData.customers.length;
document.getElementById("report-table").innerHTML = `<tr><td>Sales transactions</td><td>${nexusData.sales.length}</td></tr><tr><td>Inventory products</td><td>${nexusData.inventory.length}</td></tr><tr><td>Expense transactions</td><td>${nexusData.expenses.length}</td></tr><tr><td>Registered users</td><td>${nexusData.users.length}</td></tr>`;
document.getElementById("print-report").addEventListener("click", () => window.print());
