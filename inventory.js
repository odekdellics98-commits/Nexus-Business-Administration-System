
/* =========================================
   NEXUS ADVANCED INVENTORY MANAGEMENT
   VERSION 3.0 - STOCK MOVEMENT SYSTEM
========================================= */

const inventoryModal = document.getElementById("inventory-modal");
const inventoryForm = document.getElementById("inventory-form");
const inventoryTable = document.getElementById("inventory-table");
const inventorySearch = document.getElementById("inventory-search");

const movementModal = document.getElementById("stock-movement-modal");
const movementForm = document.getElementById("stock-movement-form");
const movementTable = document.getElementById("stock-movements-table");

const inventoryFields = {
    id: document.getElementById("inventory-id"),
    name: document.getElementById("inventory-name"),
    sku: document.getElementById("inventory-sku"),
    category: document.getElementById("inventory-category"),
    unit: document.getElementById("inventory-unit"),
    quantity: document.getElementById("inventory-quantity"),
    cost: document.getElementById("inventory-cost"),
    price: document.getElementById("inventory-price"),
    supplier: document.getElementById("inventory-supplier"),
    reorderLevel: document.getElementById("inventory-reorder-level")
};

const movementFields = {
    type: document.getElementById("movement-type"),
    product: document.getElementById("movement-product"),
    quantity: document.getElementById("movement-quantity"),
    reason: document.getElementById("movement-reason"),
    reference: document.getElementById("movement-reference"),
    notes: document.getElementById("movement-notes")
};

// =========================================
// STOCK MOVEMENT STORAGE
// =========================================

const MOVEMENT_STORAGE_KEY = "nexusStockMovements";

function getStockMovements() {
    try {
        const saved = localStorage.getItem(MOVEMENT_STORAGE_KEY);
        const movements = saved ? JSON.parse(saved) : [];

        return Array.isArray(movements) ? movements : [];

    } catch (error) {
        console.error("Could not load stock movements:", error);
        return [];
    }
}

let stockMovements = getStockMovements();

function saveStockMovements() {
    try {
        localStorage.setItem(
            MOVEMENT_STORAGE_KEY,
            JSON.stringify(stockMovements)
        );

        return true;

    } catch (error) {
        console.error("Could not save stock movements:", error);
        alert("Stock movement could not be saved. Please try again.");
        return false;
    }
}

// =========================================
// GENERAL HELPERS
// =========================================

function currency(value) {
    return new Intl.NumberFormat("en-KE", {
        style: "currency",
        currency: nexusData.settings?.currency || "KES",
        maximumFractionDigits: 2
    }).format(Number(value) || 0);
}

function formatQuantity(value) {
    return new Intl.NumberFormat("en-KE", {
        maximumFractionDigits: 3
    }).format(Number(value) || 0);
}

function escapeInventoryHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[character]);
}

function getProductUnit(item) {
    return item.unit || "pcs";
}

function getReorderLevel(item) {
    const globalThreshold = Number(
        nexusData.settings?.lowStockThreshold ?? 5
    );

    const savedLevel = Number(item.reorderLevel);

    return Number.isFinite(savedLevel) && savedLevel >= 0
        ? savedLevel
        : globalThreshold;
}

function generateProductID() {
    let id;

    do {
        id = Date.now() + Math.floor(Math.random() * 10000);
    } while (
        nexusData.inventory.some(item =>
            String(item.id) === String(id)
        )
    );

    return id;
}

function generateMovementID() {
    return "MOV-" + Date.now() + "-" +
        Math.floor(Math.random() * 1000);
}

function getCurrentUser() {
    // Replace with the authenticated user session
    // when server-side authentication is implemented.
    return "Not identified";
}

function getMovementDate(date) {
    return new Date(date).toLocaleString("en-KE", {
        dateStyle: "medium",
        timeStyle: "short"
    });
}

// =========================================
// MOVEMENT RECORD CREATION
// =========================================

function recordStockMovement({
    product,
    type,
    quantity,
    previousStock,
    newStock,
    reason,
    reference = "",
    notes = ""
}) {
    const movement = {
        id: generateMovementID(),
        productId: product.id,
        productName: product.name,
        sku: product.sku,
        unit: getProductUnit(product),
        type,
        quantity: Number(quantity),
        previousStock: Number(previousStock),
        newStock: Number(newStock),
        reason,
        reference,
        notes,
        recordedBy: getCurrentUser(),
        date: new Date().toISOString()
    };

    stockMovements.unshift(movement);

    return movement;
}

// =========================================
// STOCK STATUS
// =========================================

function getStockStatus(quantity, reorderLevel) {
    if (Number(quantity) <= 0) {
        return "Out of Stock";
    }

    if (Number(quantity) <= Number(reorderLevel)) {
        return "Low Stock";
    }

    return "In Stock";
}

// =========================================
// RENDER INVENTORY
// =========================================

function renderInventory(searchTerm = "") {
    const search = searchTerm.trim().toLowerCase();

    const products = nexusData.inventory.filter(item => {
        const searchable = [
            item.name,
            item.sku,
            item.category,
            item.supplier,
            getProductUnit(item)
        ].join(" ").toLowerCase();

        return searchable.includes(search);
    });

    inventoryTable.innerHTML = products.length
        ? products.map(item => {

            const reorderLevel = getReorderLevel(item);
            const status = getStockStatus(item.quantity, reorderLevel);

            return `
                <tr>
                    <td>${escapeInventoryHTML(item.name)}</td>
                    <td>${escapeInventoryHTML(item.sku)}</td>
                    <td>${escapeInventoryHTML(item.category || "Uncategorized")}</td>
                    <td>${formatQuantity(item.quantity)}</td>
                    <td>${escapeInventoryHTML(getProductUnit(item))}</td>
                    <td>${currency(item.cost)}</td>
                    <td>${currency(item.price)}</td>
                    <td>${escapeInventoryHTML(item.supplier || "Not specified")}</td>
                    <td>${formatQuantity(reorderLevel)} ${escapeInventoryHTML(getProductUnit(item))}</td>

                    <td>
                        <span class="status-badge ${
                            status === "In Stock" ? "active" : "inactive"
                        }">
                            ${status}
                        </span>
                    </td>

                    <td>
                        <button
                            type="button"
                            class="text-btn"
                            data-edit="${escapeInventoryHTML(item.id)}">
                            Edit
                        </button>

                        <button
                            type="button"
                            class="danger-btn"
                            data-delete="${escapeInventoryHTML(item.id)}">
                            Delete
                        </button>
                    </td>
                </tr>
            `;

        }).join("")
        : '<tr><td colspan="11">No matching inventory products found.</td></tr>';

    updateInventoryStatistics();
    renderInventoryAlerts();
}

// =========================================
// INVENTORY ALERTS
// =========================================

function renderInventoryAlerts() {
    const alertContainer = document.getElementById("inventory-alerts");
    if (!alertContainer) return;

    const outOfStock = nexusData.inventory.filter(item =>
        Number(item.quantity) <= 0
    );

    const lowStock = nexusData.inventory.filter(item =>
        Number(item.quantity) > 0 &&
        Number(item.quantity) <= getReorderLevel(item)
    );

    const alerts = [
        ...outOfStock.map(item => ({
            item,
            message: "OUT OF STOCK"
        })),
        ...lowStock.map(item => ({
            item,
            message: "LOW STOCK"
        }))
    ];

    if (!alerts.length) {
        alertContainer.innerHTML =
            "<p>All products are above their reorder levels.</p>";
        return;
    }

    alertContainer.innerHTML = alerts.map(({ item, message }) => `
        <div class="inventory-alert">
            <strong>${message}</strong>
            <span>${escapeInventoryHTML(item.name)}</span>
            <span>
                Available: ${formatQuantity(item.quantity)}
                ${escapeInventoryHTML(getProductUnit(item))}
            </span>
            <span>
                Reorder at: ${formatQuantity(getReorderLevel(item))}
                ${escapeInventoryHTML(getProductUnit(item))}
            </span>
        </div>
    `).join("");
}

// =========================================
// INVENTORY STATISTICS
// =========================================

function updateInventoryStatistics() {
    const products = nexusData.inventory;

    const inventoryValue = products.reduce(
        (sum, item) =>
            sum +
            (Number(item.quantity) || 0) *
            (Number(item.cost) || 0),
        0
    );

    const lowStock = products.filter(item =>
        Number(item.quantity) > 0 &&
        Number(item.quantity) <= getReorderLevel(item)
    ).length;

    const outOfStock = products.filter(item =>
        Number(item.quantity) === 0
    ).length;

    document.getElementById("inventory-count").textContent =
        products.length;

    document.getElementById("inventory-value").textContent =
        currency(inventoryValue);

    document.getElementById("low-stock").textContent =
        lowStock;

    document.getElementById("out-stock").textContent =
        outOfStock;
}

// =========================================
// PRODUCT FORM
// =========================================

function openInventory(item = null) {
    inventoryForm.reset();

    document.getElementById("inventory-modal-title").textContent =
        item ? "Edit Product" : "Add Product";

    inventoryFields.id.value = item?.id ?? "";
    inventoryFields.name.value = item?.name ?? "";
    inventoryFields.sku.value = item?.sku ?? "";
    inventoryFields.category.value = item?.category ?? "";
    inventoryFields.unit.value = getProductUnit(item || {});

    inventoryFields.quantity.value = item?.quantity ?? "";
    inventoryFields.cost.value = item?.cost ?? "";
    inventoryFields.price.value = item?.price ?? "";
    inventoryFields.supplier.value = item?.supplier ?? "";
    inventoryFields.reorderLevel.value = item
        ? getReorderLevel(item)
        : Number(nexusData.settings?.lowStockThreshold ?? 5);

    // Existing stock cannot be changed through product editing.
    inventoryFields.quantity.disabled = Boolean(item);

    inventoryModal.hidden = false;
}

function closeInventory() {
    inventoryModal.hidden = true;
    inventoryForm.reset();
    inventoryFields.quantity.disabled = false;
}

// =========================================
// PRODUCT BUTTONS AND SEARCH
// =========================================

document.getElementById("inventory-add").addEventListener("click", () => {
    openInventory();
});

document.getElementById("inventory-cancel").addEventListener(
    "click",
    closeInventory
);

inventorySearch.addEventListener("input", event => {
    renderInventory(event.target.value);
});

// =========================================
// SAVE PRODUCT
// =========================================

inventoryForm.addEventListener("submit", event => {
    event.preventDefault();

    const id = inventoryFields.id.value;
    const name = inventoryFields.name.value.trim();
    const sku = inventoryFields.sku.value.trim().toUpperCase();
    const category = inventoryFields.category.value.trim();
    const unit = inventoryFields.unit.value;
    const quantity = Number(inventoryFields.quantity.value);
    const cost = Number(inventoryFields.cost.value);
    const price = Number(inventoryFields.price.value);
    const supplier = inventoryFields.supplier.value.trim();
    const reorderLevel = Number(inventoryFields.reorderLevel.value);

    if (!name || !sku) {
        alert("Enter the product name and SKU.");
        return;
    }

    if (!unit) {
        alert("Select a unit of measurement.");
        return;
    }

    if (!id && (
        !Number.isFinite(quantity) ||
        quantity < 0 ||
        !/^\d+(\.\d{1,3})?$/.test(
            inventoryFields.quantity.value.trim()
        )
    )) {
        alert("Enter a valid opening quantity with up to three decimal places.");
        return;
    }

    if (
        !Number.isFinite(reorderLevel) ||
        reorderLevel < 0 ||
        !/^\\d+(\\.\\d{1,3})?$/.test(
            inventoryFields.reorderLevel.value.trim()
        )
    ) {
        alert("Enter a valid reorder level with up to three decimal places.");
        return;
    }

    if (
        !Number.isFinite(cost) ||
        cost < 0 ||
        !Number.isFinite(price) ||
        price < 0
    ) {
        alert("Enter valid cost and selling prices.");
        return;
    }

    const duplicateSKU = nexusData.inventory.some(item =>
        String(item.sku || "").toUpperCase() === sku &&
        String(item.id) !== String(id)
    );

    if (duplicateSKU) {
        alert("This SKU already exists. Use a different SKU.");
        return;
    }

    const existingIndex = id
        ? nexusData.inventory.findIndex(item =>
            String(item.id) === String(id)
        )
        : -1;

    if (id && existingIndex === -1) {
        alert("Product not found. Refresh the page and try again.");
        return;
    }

    const existingProduct = existingIndex >= 0
        ? nexusData.inventory[existingIndex]
        : null;

    const product = {
        ...existingProduct,

        id: existingProduct
            ? existingProduct.id
            : generateProductID(),

        name,
        sku,
        category,
        unit,

        // Existing stock is preserved.
        quantity: existingProduct
            ? Number(existingProduct.quantity)
            : quantity,

        cost,
        price,
        supplier,
        reorderLevel
    };

    nexusData.inventory[existingIndex >= 0
        ? existingIndex
        : nexusData.inventory.length
    ] = product;

    if (!existingProduct && quantity > 0) {
        recordStockMovement({
            product,
            type: "opening",
            quantity,
            previousStock: 0,
            newStock: quantity,
            reason: "Opening stock"
        });
    }

    saveData(nexusData);

    if (!saveStockMovements()) {
        // Prevent a product save from silently appearing complete
        // when its opening movement could not be recorded.
        if (!existingProduct) {
            nexusData.inventory.pop();
            saveData(nexusData);
        }
        return;
    }

    closeInventory();
    renderInventory(inventorySearch.value);
    renderStockMovements();

    alert(
        existingProduct
            ? "Product updated successfully!"
            : "Product added successfully!"
    );
});

// =========================================
// PRODUCT EDIT AND DELETE
// =========================================

inventoryTable.addEventListener("click", event => {
    const editButton = event.target.closest("[data-edit]");
    const deleteButton = event.target.closest("[data-delete]");

    if (editButton) {
        const product = nexusData.inventory.find(item =>
            String(item.id) === editButton.dataset.edit
        );

        if (product) {
            openInventory(product);
        }
    }

    if (deleteButton) {
        const id = deleteButton.dataset.delete;

        const product = nexusData.inventory.find(item =>
            String(item.id) === id
        );

        if (!product) return;

        if (!confirm(
            `Delete ${product.name} from inventory? Historical movements will remain recorded.`
        )) {
            return;
        }

        nexusData.inventory = nexusData.inventory.filter(item =>
            String(item.id) !== id
        );

        saveData(nexusData);

        renderInventory(inventorySearch.value);
        refreshMovementProductOptions();

        alert("Product deleted successfully.");
    }
});

// =========================================
// STOCK MOVEMENT FORM
// =========================================

function openMovementModal() {
    movementForm.reset();
    refreshMovementProductOptions();
    movementModal.hidden = false;
}

function closeMovementModal() {
    movementModal.hidden = true;
    movementForm.reset();
}

document.getElementById("inventory-movement-add").addEventListener(
    "click",
    openMovementModal
);

document.getElementById("movement-cancel").addEventListener(
    "click",
    closeMovementModal
);

// =========================================
// LOAD MOVEMENT PRODUCT OPTIONS
// =========================================

function refreshMovementProductOptions() {
    movementFields.product.innerHTML = `
        <option value="">Select product</option>
    `;

    nexusData.inventory.forEach(product => {
        const option = document.createElement("option");

        option.value = product.id;
        option.textContent =
            `${product.name} (${formatQuantity(product.quantity)} ${getProductUnit(product)})`;

        movementFields.product.appendChild(option);
    });
}

// =========================================
// RECORD STOCK MOVEMENT
// =========================================

movementForm.addEventListener("submit", event => {
    event.preventDefault();

    const type = movementFields.type.value;
    const productId = movementFields.product.value;
    const quantity = Number(movementFields.quantity.value);
    const reason = movementFields.reason.value;
    const reference = movementFields.reference.value.trim();
    const notes = movementFields.notes.value.trim();

    if (!type || !productId || !reason) {
        alert("Complete all required movement fields.");
        return;
    }

    if (
        !Number.isFinite(quantity) ||
        quantity <= 0 ||
        !/^\d+(\.\d{1,3})?$/.test(
            movementFields.quantity.value.trim()
        )
    ) {
        alert("Enter a valid quantity with up to three decimal places.");
        return;
    }

    const product = nexusData.inventory.find(item =>
        String(item.id) === String(productId)
    );

    if (!product) {
        alert("The selected product could not be found.");
        return;
    }

    const previousStock = Number(product.quantity) || 0;

    let newStock = previousStock;

    if (
        type === "received" ||
        type === "adjustment-in"
    ) {
        newStock += quantity;

    } else if (type === "adjustment-out") {
        newStock -= quantity;
    }

    newStock = Number(newStock.toFixed(3));

    if (newStock < 0) {
        alert("This movement would create negative stock. Check the quantity.");
        return;
    }

    const movement = recordStockMovement({
        product,
        type,
        quantity,
        previousStock,
        newStock,
        reason,
        reference,
        notes
    });

    // Apply stock change.
    product.quantity = newStock;

    // Save movement first. Restore stock if movement storage fails.
    if (!saveStockMovements()) {
        product.quantity = previousStock;
        return;
    }

    try {
        saveData(nexusData);

    } catch (error) {
        product.quantity = previousStock;

        stockMovements = stockMovements.filter(item =>
            item.id !== movement.id
        );

        saveStockMovements();

        alert("Could not save inventory changes. Please try again.");
        return;
    }

    closeMovementModal();

    renderInventory(inventorySearch.value);
    renderStockMovements();
    refreshMovementProductOptions();

    alert("Stock movement recorded successfully!");
});

// =========================================
// MOVEMENT TYPE LABELS
// =========================================

function getMovementLabel(type) {
    const labels = {
        opening: "Opening Stock",
        received: "Stock Received",
        "adjustment-in": "Adjustment (+)",
        "adjustment-out": "Adjustment (-)",
        sale: "Sales Deduction",
        "sale-reversal": "Sale Reversal"
    };

    return labels[type] || type;
}

// =========================================
// RENDER MOVEMENT HISTORY
// =========================================

function renderStockMovements() {
    if (!stockMovements.length) {
        movementTable.innerHTML = `
            <tr>
                <td colspan="9">No stock movements recorded yet.</td>
            </tr>
        `;
        return;
    }

    movementTable.innerHTML = stockMovements.map(movement => `
        <tr>
            <td>${escapeInventoryHTML(movement.id)}</td>

            <td>${escapeInventoryHTML(
                getMovementDate(movement.date)
            )}</td>

            <td>${escapeInventoryHTML(
                movement.productName || "Unknown product"
            )}</td>

            <td>${escapeInventoryHTML(
                getMovementLabel(movement.type)
            )}</td>

            <td>
                ${formatQuantity(movement.quantity)}
                ${escapeInventoryHTML(movement.unit || "pcs")}
            </td>

            <td>${formatQuantity(movement.previousStock)}</td>

            <td>${formatQuantity(movement.newStock)}</td>

            <td>
                ${escapeInventoryHTML(movement.reason || "â€”")}
                ${movement.reference
                    ? `<br>Ref: ${escapeInventoryHTML(movement.reference)}`
                    : ""}
                ${movement.notes
                    ? `<br>${escapeInventoryHTML(movement.notes)}`
                    : ""}
            </td>

            <td>${escapeInventoryHTML(
                movement.recordedBy || "Not identified"
            )}</td>
        </tr>
    `).join("");
}

// =========================================
// INITIALIZE INVENTORY
// =========================================

renderInventory();
renderStockMovements();
refreshMovementProductOptions();


