const expenseModal = document.getElementById("expense-modal");
const expenseForm = document.getElementById("expense-form");
const currency = value => new Intl.NumberFormat("en-KE", { style: "currency", currency: nexusData.settings?.currency || "KES", maximumFractionDigits: 0 }).format(Number(value) || 0);

function renderExpenses() {
    document.getElementById("expense-count").textContent = nexusData.expenses.length;
    document.getElementById("expense-total").textContent = currency(nexusData.expenses.reduce((sum, expense) => sum + Number(expense.amount || 0), 0));
    document.getElementById("expense-table").innerHTML = nexusData.expenses.length
        ? [...nexusData.expenses].reverse().map(expense => `<tr><td>${expense.description}</td><td>${expense.category}</td><td>${expense.date}</td><td>${currency(expense.amount)}</td><td><button class="danger-btn" data-delete="${expense.id}">Delete</button></td></tr>`).join("")
        : '<tr><td colspan="5">No expenses recorded.</td></tr>';
}

document.getElementById("expense-add").addEventListener("click", () => {
    document.getElementById("expense-date").value = new Date().toISOString().slice(0, 10);
    expenseModal.hidden = false;
});
document.getElementById("expense-cancel").addEventListener("click", () => expenseModal.hidden = true);
expenseForm.addEventListener("submit", event => {
    event.preventDefault();
    nexusData.expenses.push({ id: Date.now(), description: document.getElementById("expense-description").value.trim(), category: document.getElementById("expense-category").value.trim(), date: document.getElementById("expense-date").value, amount: Number(document.getElementById("expense-amount").value) });
    saveData(nexusData);
    event.target.reset();
    expenseModal.hidden = true;
    renderExpenses();
});
document.getElementById("expense-table").addEventListener("click", event => {
    if (event.target.dataset.delete && confirm("Delete this expense?")) {
        nexusData.expenses = nexusData.expenses.filter(expense => expense.id !== Number(event.target.dataset.delete));
        saveData(nexusData);
        renderExpenses();
    }
});
renderExpenses();
