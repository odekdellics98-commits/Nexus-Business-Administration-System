const customerModal = document.getElementById("customer-modal");
const customerForm = document.getElementById("customer-form");

function renderCustomers() {
    document.getElementById("customer-count").textContent = nexusData.customers.length;
    document.getElementById("customer-table").innerHTML = nexusData.customers.length
        ? nexusData.customers.map(customer => `<tr><td>${customer.name}</td><td>${customer.phone || "—"}</td><td>${customer.email || "—"}</td><td><button class="danger-btn" data-delete="${customer.id}">Delete</button></td></tr>`).join("")
        : '<tr><td colspan="4">No customers recorded.</td></tr>';
}

document.getElementById("customer-add").addEventListener("click", () => {
    customerForm.reset();
    document.getElementById("customer-id").value = "";
    customerModal.hidden = false;
});
document.getElementById("customer-cancel").addEventListener("click", () => customerModal.hidden = true);
customerForm.addEventListener("submit", event => {
    event.preventDefault();
    nexusData.customers.push({
        id: Date.now(),
        name: document.getElementById("customer-name").value.trim(),
        phone: document.getElementById("customer-phone").value.trim(),
        email: document.getElementById("customer-email").value.trim()
    });
    saveData(nexusData);
    customerModal.hidden = true;
    renderCustomers();
});
document.getElementById("customer-table").addEventListener("click", event => {
    if (event.target.dataset.delete && confirm("Delete this customer?")) {
        nexusData.customers = nexusData.customers.filter(customer => customer.id !== Number(event.target.dataset.delete));
        saveData(nexusData);
        renderCustomers();
    }
});
renderCustomers();
