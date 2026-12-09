const inventoryModal = document.getElementById("inventory-modal");
const inventoryForm = document.getElementById("inventory-form");

function currency(value) {
    return new Intl.NumberFormat("en-KE", { style: "currency", currency: nexusData.settings?.currency || "KES", maximumFractionDigits: 0 }).format(Number(value) || 0);
}

function renderInventory() {
    const table = document.getElementById("inventory-table");
    table.innerHTML = nexusData.inventory.length ? nexusData.inventory.map(item => `
        <tr>
            <td>${item.name}</td><td>${item.sku}</td><td>${item.quantity}</td><td>${currency(item.cost)}</td>
            <td><button class="text-btn" data-edit="${item.id}">Edit</button> <button class="danger-btn" data-delete="${item.id}">Delete</button></td>
        </tr>`).join("") : '<tr><td colspan="5">No inventory items recorded.</td></tr>';

    document.getElementById("inventory-count").textContent = nexusData.inventory.length;
    document.getElementById("inventory-value").textContent = currency(nexusData.inventory.reduce((sum, item) => sum + item.quantity * item.cost, 0));
    const lowStockThreshold = Number(nexusData.settings?.lowStockThreshold ?? 5);
    document.getElementById("low-stock").textContent = nexusData.inventory.filter(item => item.quantity > 0 && item.quantity <= lowStockThreshold).length;
    document.getElementById("out-stock").textContent = nexusData.inventory.filter(item => item.quantity === 0).length;
}

function openInventory(item) {
    document.getElementById("inventory-modal-title").textContent = item ? "Edit Product" : "Add Product";
    document.getElementById("inventory-id").value = item?.id || "";
    document.getElementById("inventory-name").value = item?.name || "";
    document.getElementById("inventory-sku").value = item?.sku || "";
    document.getElementById("inventory-quantity").value = item?.quantity ?? "";
    document.getElementById("inventory-cost").value = item?.cost ?? "";
    inventoryModal.hidden = false;
}

document.getElementById("inventory-add").addEventListener("click", () => openInventory());
document.getElementById("inventory-cancel").addEventListener("click", () => inventoryModal.hidden = true);

inventoryForm.addEventListener("submit", event => {
    event.preventDefault();
    const id = document.getElementById("inventory-id").value;
    const item = {
        id: id ? Number(id) : Date.now(),
        name: document.getElementById("inventory-name").value.trim(),
        sku: document.getElementById("inventory-sku").value.trim(),
        quantity: Number(document.getElementById("inventory-quantity").value),
        cost: Number(document.getElementById("inventory-cost").value)
    };
    if (id) nexusData.inventory = nexusData.inventory.map(existing => existing.id === Number(id) ? item : existing);
    else nexusData.inventory.push(item);
    saveData(nexusData);
    inventoryModal.hidden = true;
    renderInventory();
});

document.getElementById("inventory-table").addEventListener("click", event => {
    if (event.target.dataset.edit) openInventory(nexusData.inventory.find(item => item.id === Number(event.target.dataset.edit)));
    if (event.target.dataset.delete && confirm("Delete this inventory item?")) {
        nexusData.inventory = nexusData.inventory.filter(item => item.id !== Number(event.target.dataset.delete));
        saveData(nexusData);
        renderInventory();
    }
});

renderInventory();
