/* =========================================
   NEXUS ADVANCED SALES MANAGEMENT
   VERSION 2.0 - PRODUCT BASED SALES
========================================= */

// DOM ELEMENTS

const saleModal = document.getElementById("sale-modal");
const saleForm = document.getElementById("sale-form");
const salesTable = document.getElementById("sales-table");

const saleCustomer = document.getElementById("sale-customer");
const saleCustomerDetails = document.getElementById("sale-customer-details");

const saleProduct = document.getElementById("sale-product");
const saleProductDetails = document.getElementById("sale-product-details");
const saleProductQuantity = document.getElementById("sale-product-quantity");

const saleCartTable = document.getElementById("sale-cart-table");
const saleCartTotal = document.getElementById("sale-cart-total");
const saleAmount = document.getElementById("sale-amount");

const saleOrderSummary = document.getElementById("sale-order-summary");


// TEMPORARY CART
// Cart contents are committed to inventory only when a sale is confirmed.

let saleCart = [];


// CURRENCY FORMATTER

function currency(value) {

    return new Intl.NumberFormat("en-KE", {
        style: "currency",
        currency: nexusData.settings?.currency || "KES",
        maximumFractionDigits: 2
    }).format(Number(value) || 0);

}


// QUANTITY FORMATTER

function formatSaleQuantity(value) {

    return new Intl.NumberFormat("en-KE", {
        maximumFractionDigits: 3
    }).format(Number(value) || 0);

}


// =========================================
// SALES STOCK MOVEMENT HELPERS
// =========================================

function getSalesStockMovements() {

    try {

        const movements = JSON.parse(
            localStorage.getItem("nexusStockMovements") || "[]"
        );

        return Array.isArray(movements) ? movements : [];

    } catch (error) {

        console.error("Could not load stock movements:", error);

        return [];

    }

}


function saveSalesStockMovements(movements) {

    localStorage.setItem(
        "nexusStockMovements",
        JSON.stringify(movements)
    );

}


function generateSalesMovementID() {

    return `MOV-${Date.now()}-${Math.floor(Math.random() * 1000)}`;

}


function createSalesMovement(product, type, quantity, previousStock, newStock, sale) {

    return {

        id: generateSalesMovementID(),

        productId: product.id,

        productName: product.name,

        sku: product.sku || "",

        unit: product.unit || "pcs",

        type,

        quantity,

        previousStock,

        newStock,

        reason: type === "sale"
            ? "Sale recorded"
            : "Sale reversed",

        reference: sale.id,

        notes: sale.customerName || "Walk-in Customer",

        recordedBy: "Not identified",

        date: new Date().toISOString()

    };

}


// HTML ESCAPING

function escapeSalesHTML(value) {

    return String(value ?? "").replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[character]);

}


// GENERATE TRANSACTION ID

function generateTransactionID() {

    let id;

    do {

        id = `NEX-${Date.now()}-${Math.floor(Math.random() * 1000)}`;

    } while (
        nexusData.sales.some(sale => sale.id === id)
    );

    return id;

}


// GET TODAY'S LOCAL DATE

function getTodayDate() {

    const today = new Date();

    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, "0");
    const day = String(today.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;

}


// FIND CUSTOMER

function findCustomer(customerID) {

    return nexusData.customers.find(customer =>
        String(customer.id) === String(customerID)
    );

}


// FIND PRODUCT

function findProduct(productID) {

    return nexusData.inventory.find(product =>
        String(product.id) === String(productID)
    );

}


// LOAD ACTIVE CUSTOMERS

function loadSaleCustomers() {

    const activeCustomers = nexusData.customers.filter(customer =>
        customer.status !== "inactive"
    );

    saleCustomer.innerHTML = `
        <option value="">Select a customer</option>
        <option value="walk-in">Walk-in Customer</option>

        ${activeCustomers.map(customer => `
            <option value="${escapeSalesHTML(customer.id)}">
                ${escapeSalesHTML(customer.name)}
            </option>
        `).join("")}
    `;

}


// LOAD INVENTORY PRODUCTS

function loadSaleProducts() {

    saleProduct.innerHTML = `
        <option value="">Select a product</option>

        ${nexusData.inventory.map(product => {

            const quantity = Number(product.quantity) || 0;
            const unit = product.unit || "pcs";

            return `
                <option
                    value="${escapeSalesHTML(product.id)}"
                    ${quantity <= 0 ? "disabled" : ""}>
                    ${escapeSalesHTML(product.name)}
                    — ${currency(product.price)} / ${escapeSalesHTML(unit)}
                    — Stock: ${formatSaleQuantity(quantity)} ${escapeSalesHTML(unit)}
                    ${quantity <= 0 ? "(Out of Stock)" : ""}
                </option>
            `;

        }).join("")}
    `;

}


// CUSTOMER INFORMATION

function updateSaleCustomerDetails() {

    const selectedID = saleCustomer.value;

    if (!selectedID || selectedID === "walk-in") {

        saleCustomerDetails.hidden = true;

        return;
    }

    const customer = findCustomer(selectedID);

    if (!customer) {

        saleCustomerDetails.hidden = true;

        return;
    }

    document.getElementById("sale-customer-phone").textContent =
        `Phone: ${customer.phone || "Not provided"}`;

    document.getElementById("sale-customer-email").textContent =
        `Email: ${customer.email || "Not provided"}`;

    saleCustomerDetails.hidden = false;

}


// PRODUCT INFORMATION

function updateSaleProductDetails() {

    const product = findProduct(saleProduct.value);

    if (!product) {

        saleProductDetails.hidden = true;

        return;
    }

    const unit = product.unit || "pcs";

    document.getElementById("sale-product-price").textContent =
        `${currency(product.price)} per ${unit}`;

    document.getElementById("sale-product-stock").textContent =
        `${formatSaleQuantity(product.quantity)} ${unit}`;

    document.getElementById("sale-product-unit").textContent =
        unit;

    saleProductDetails.hidden = false;

}


// GET CART TOTAL

function calculateCartTotal() {

    return saleCart.reduce(
        (total, item) => total + item.subtotal,
        0
    );

}


// RENDER CART

function renderSaleCart() {

    if (!saleCart.length) {

        saleCartTable.innerHTML = `
            <tr>
                <td colspan="5">No products added yet.</td>
            </tr>
        `;

    } else {

        saleCartTable.innerHTML = saleCart.map((item, index) => `

            <tr>

                <td>
                    ${escapeSalesHTML(item.name)}
                    <small>(${escapeSalesHTML(item.unit)})</small>
                </td>

                <td>
                    ${formatSaleQuantity(item.quantity)}
                    ${escapeSalesHTML(item.unit)}
                </td>

                <td>${currency(item.unitPrice)}</td>

                <td>${currency(item.subtotal)}</td>

                <td>
                    <button
                        type="button"
                        class="danger-btn"
                        data-remove-cart="${index}">
                        Remove
                    </button>
                </td>

            </tr>

        `).join("");

    }

    const total = calculateCartTotal();

    saleCartTotal.textContent = currency(total);

    saleAmount.value = total.toFixed(2);

}


// ADD PRODUCT TO CART

function addProductToCart() {

    const productID = saleProduct.value;

    const quantityInput = saleProductQuantity.value.trim();

    const quantity = Number(quantityInput);

    const product = findProduct(productID);

    if (!product) {

        alert("Please select a valid product.");

        return;
    }

    if (
        !Number.isFinite(quantity) ||
        quantity <= 0 ||
        !/^\d+(\.\d{1,3})?$/.test(quantityInput)
    ) {

        alert(
            "Enter a valid purchase quantity with up to three decimal places."
        );

        return;
    }

    const availableStock = Number(product.quantity) || 0;

    const existingCartItem = saleCart.find(item =>
        String(item.productId) === String(product.id)
    );

    const alreadySelected = existingCartItem
        ? existingCartItem.quantity
        : 0;

    const requestedQuantity = alreadySelected + quantity;

    if (requestedQuantity > availableStock + 0.0000001) {

        alert(
            `Insufficient stock. Available quantity: ${formatSaleQuantity(availableStock)} ${product.unit || "pcs"}.`
        );

        return;
    }

    const unitPrice = Number(product.price);

    if (!Number.isFinite(unitPrice) || unitPrice < 0) {

        alert("This product has an invalid selling price.");

        return;
    }

    const subtotal = Math.round(
        requestedQuantity * unitPrice * 100
    ) / 100;

    if (existingCartItem) {

        existingCartItem.quantity = requestedQuantity;

        existingCartItem.subtotal = subtotal;

    } else {

        saleCart.push({

            productId: product.id,

            name: product.name,

            sku: product.sku,

            unit: product.unit || "pcs",

            quantity,

            unitPrice,

            subtotal: Math.round(quantity * unitPrice * 100) / 100

        });

    }

    renderSaleCart();

    saleProductQuantity.value = "";

    saleProduct.value = "";

    saleProductDetails.hidden = true;

}


// REMOVE PRODUCT FROM CART

function removeCartProduct(index) {

    if (
        !Number.isInteger(index) ||
        index < 0 ||
        index >= saleCart.length
    ) {
        return;
    }

    saleCart.splice(index, 1);

    renderSaleCart();

    saleOrderSummary.value = "";

}


// GENERATE CUSTOMER ORDER SUMMARY

function generateCustomerOrderSummary() {

    if (!saleCart.length) {

        alert("Add products to the cart before generating an order summary.");

        return;
    }

    const selectedCustomerID = saleCustomer.value;

    if (!selectedCustomerID) {

        alert("Please select a customer first.");

        return;
    }

    const customer = selectedCustomerID === "walk-in"
        ? null
        : findCustomer(selectedCustomerID);

    if (selectedCustomerID !== "walk-in" && !customer) {

        alert("The selected customer could not be found.");

        return;
    }

    if (customer && customer.status === "inactive") {

        alert("Inactive customers cannot make new transactions.");

        return;
    }

    const customerName = customer
        ? customer.name
        : "Walk-in Customer";

    const date = document.getElementById("sale-date").value;

    const lines = saleCart.map((item, index) => {

        return `${index + 1}. ${item.name}
   Quantity: ${formatSaleQuantity(item.quantity)} ${item.unit}
   Unit Price: ${currency(item.unitPrice)}
   Subtotal: ${currency(item.subtotal)}`;

    });

    const summary = `
NEXUS BUSINESS MANAGEMENT SYSTEM
CUSTOMER ORDER SUMMARY

Customer: ${customerName}
Phone: ${customer?.phone || "Not provided"}
Date: ${date || getTodayDate()}

--------------------------------

${lines.join("\n\n")}

--------------------------------

TOTAL AMOUNT: ${currency(calculateCartTotal())}

Thank you for your business.
    `.trim();

    saleOrderSummary.value = summary;

}


// COPY CUSTOMER ORDER SUMMARY

async function copyCustomerOrderSummary() {

    const summary = saleOrderSummary.value.trim();

    if (!summary) {

        alert("Generate the order summary first.");

        return;
    }

    try {

        await navigator.clipboard.writeText(summary);

        alert("Order summary copied successfully!");

    } catch (error) {

        saleOrderSummary.select();

        const copied = document.execCommand("copy");

        if (copied) {

            alert("Order summary copied successfully!");

        } else {

            alert("Copy failed. Please select and copy the summary manually.");

        }

    }

}


// RESET SALE FORM

function resetSaleForm() {

    saleForm.reset();

    saleCart = [];

    saleOrderSummary.value = "";

    saleCustomerDetails.hidden = true;

    saleProductDetails.hidden = true;

    document.getElementById("sale-date").value = getTodayDate();

    loadSaleCustomers();

    loadSaleProducts();

    renderSaleCart();

}


// OPEN SALE MODAL

document.getElementById("sale-add").addEventListener("click", () => {

    resetSaleForm();

    saleModal.hidden = false;

});


// CLOSE SALE MODAL

function closeSaleModal() {

    saleModal.hidden = true;

    resetSaleForm();

}

document.getElementById("sale-cancel").addEventListener("click", closeSaleModal);


// CUSTOMER SELECTION

saleCustomer.addEventListener("change", updateSaleCustomerDetails);


// PRODUCT SELECTION

saleProduct.addEventListener("change", updateSaleProductDetails);


// ADD PRODUCT BUTTON

document.getElementById("sale-add-product").addEventListener("click", addProductToCart);


// CART REMOVE BUTTONS

saleCartTable.addEventListener("click", event => {

    const removeButton = event.target.closest("[data-remove-cart]");

    if (!removeButton) return;

    removeCartProduct(Number(removeButton.dataset.removeCart));

});


// ORDER SUMMARY BUTTON

document.getElementById("sale-generate-summary").addEventListener(
    "click",
    generateCustomerOrderSummary
);


// COPY SUMMARY BUTTON

document.getElementById("sale-copy-summary").addEventListener(
    "click",
    copyCustomerOrderSummary
);


// RECORD NEW SALE

saleForm.addEventListener("submit", event => {

    event.preventDefault();

    const selectedCustomerID = saleCustomer.value;

    const date = document.getElementById("sale-date").value;

    if (!selectedCustomerID) {

        alert("Please select a customer.");

        return;
    }

    if (!date) {

        alert("Please select the transaction date.");

        return;
    }

    if (!saleCart.length) {

        alert("Add at least one product before recording a sale.");

        return;
    }

    // Verify customer again before saving

    let customer = null;

    if (selectedCustomerID !== "walk-in") {

        customer = findCustomer(selectedCustomerID);

        if (!customer) {

            alert("Customer record not found. Refresh and try again.");

            return;
        }

        if (customer.status === "inactive") {

            alert("This customer is inactive and cannot make new transactions.");

            return;
        }

    }

    // Revalidate every product against current inventory

    for (const item of saleCart) {

        const product = findProduct(item.productId);

        if (!product) {

            alert(
                `${item.name} no longer exists in inventory. Remove it from the cart and try again.`
            );

            return;
        }

        const availableStock = Number(product.quantity) || 0;

        if (item.quantity > availableStock + 0.0000001) {

            alert(
                `Insufficient stock for ${item.name}. Available: ${formatSaleQuantity(availableStock)} ${product.unit || "pcs"}.`
            );

            return;
        }

        if (
            Number(product.price) !== item.unitPrice ||
            (product.unit || "pcs") !== item.unit
        ) {

            alert(
                `${item.name} has changed in inventory. Remove it from the cart and add it again.`
            );

            return;
        }

    }

    // Calculate final transaction total

    const total = Math.round(
        calculateCartTotal() * 100
    ) / 100;

    if (!Number.isFinite(total) || total <= 0) {

        alert("The transaction total is invalid.");

        return;
    }

    // Create transaction record

    const newSale = {

        id: generateTransactionID(),

        customerId: customer ? customer.id : null,

        customerName: customer
            ? customer.name
            : "Walk-in Customer",

        items: saleCart.map(item => ({

            productId: item.productId,

            name: item.name,

            sku: item.sku,

            unit: item.unit,

            quantity: item.quantity,

            unitPrice: item.unitPrice,

            subtotal: item.subtotal

        })),

        amount: total,

        date,

        stockDeducted: true,

        createdAt: new Date().toISOString()

    };


    // =========================================
    // DEDUCT STOCK AND RECORD MOVEMENTS
    // =========================================

    const newMovements = [];

    const originalMovementStorage = localStorage.getItem(
        "nexusStockMovements"
    );

    const previousStockValues = [];


    // Deduct inventory and prepare movement records

    for (const item of saleCart) {

        const product = findProduct(item.productId);

        const previousStock = Number(product.quantity);

        const newStock = Math.round(
            (previousStock - item.quantity) * 1000
        ) / 1000;

        previousStockValues.push({
            product,
            previousStock
        });

        product.quantity = newStock;

        newMovements.push(
            createSalesMovement(
                product,
                "sale",
                item.quantity,
                previousStock,
                newStock,
                newSale
            )
        );

    }


    // Save transaction and movement history

    try {

        nexusData.sales.push(newSale);

        saveData(nexusData);

        const existingMovements = getSalesStockMovements();

        saveSalesStockMovements([
            ...existingMovements,
            ...newMovements
        ]);

    } catch (error) {

        // Restore inventory quantities

        previousStockValues.forEach(entry => {

            entry.product.quantity = entry.previousStock;

        });


        // Remove the unsuccessful transaction

        nexusData.sales = nexusData.sales.filter(
            sale => sale.id !== newSale.id
        );


        // Restore previous movement history

        try {

            if (originalMovementStorage === null) {

                localStorage.removeItem("nexusStockMovements");

            } else {

                localStorage.setItem(
                    "nexusStockMovements",
                    originalMovementStorage
                );

            }

            saveData(nexusData);

        } catch (rollbackError) {

            console.error("Sale rollback requires attention:", rollbackError);

        }

        console.error("Sale could not be saved:", error);

        alert("The sale could not be saved. Please check storage and try again.");

        return;

    }


    // Refresh inventory and sales displays

    closeSaleModal();

    renderSales();

    alert(
        `Sale recorded successfully!\nTransaction: ${newSale.id}\nTotal: ${currency(total)}`
    );

});


// RENDER SALES RECORDS

function renderSales() {

    const sortedSales = [...nexusData.sales].sort(
        (a, b) => new Date(b.date || 0) - new Date(a.date || 0)
    );

    salesTable.innerHTML = sortedSales.length

        ? sortedSales.map(sale => `

            <tr>

                <td>${escapeSalesHTML(sale.id)}</td>

                <td>${escapeSalesHTML(
                    sale.customerName || "Walk-in Customer"
                )}</td>

                <td>${escapeSalesHTML(sale.customerId || "—")}</td>

                <td>${escapeSalesHTML(sale.date || "—")}</td>

                <td>${currency(sale.amount)}</td>

                <td>

                    <button
                        type="button"
                        class="danger-btn"
                        data-delete="${escapeSalesHTML(sale.id)}">
                        Delete
                    </button>

                </td>

            </tr>

        `).join("")

        : '<tr><td colspan="6">No sales transactions recorded.</td></tr>';

    updateSalesStatistics(sortedSales);

}


// UPDATE SALES STATISTICS

function updateSalesStatistics(sortedSales) {

    const revenue = nexusData.sales.reduce(
        (sum, sale) => sum + (Number(sale.amount) || 0),
        0
    );

    const totalSales = nexusData.sales.length;

    const averageSale = totalSales
        ? revenue / totalSales
        : 0;

    document.getElementById("sales-count").textContent =
        totalSales;

    document.getElementById("sales-revenue").textContent =
        currency(revenue);

    document.getElementById("sales-average").textContent =
        currency(averageSale);

    document.getElementById("sales-latest").textContent =
        sortedSales.length
            ? currency(sortedSales[0].amount)
            : "—";

}


// =========================================
// DELETE SALE AND RECORD STOCK REVERSAL
// =========================================

salesTable.addEventListener("click", event => {

    const deleteButton = event.target.closest("[data-delete]");

    if (!deleteButton) return;

    const transactionID = deleteButton.dataset.delete;

    const sale = nexusData.sales.find(item =>
        String(item.id) === String(transactionID)
    );

    if (!sale) return;

    if (!confirm(
        `Delete transaction ${transactionID}? Applicable stock will be restored and a reversal movement recorded.`
    )) {

        return;

    }

    const originalMovementStorage = localStorage.getItem(
        "nexusStockMovements"
    );

    const newMovements = [];

    const restoredStockValues = [];


    // Restore stock and prepare reversal records

    if (sale.stockDeducted === true && Array.isArray(sale.items)) {

        for (const item of sale.items) {

            const product = findProduct(item.productId);

            if (product) {

                const previousStock = Number(product.quantity);

                const newStock = Math.round(
                    (previousStock + Number(item.quantity)) * 1000
                ) / 1000;

                restoredStockValues.push({
                    product,
                    previousStock
                });

                product.quantity = newStock;

                newMovements.push(
                    createSalesMovement(
                        product,
                        "sale-reversal",
                        Number(item.quantity),
                        previousStock,
                        newStock,
                        sale
                    )
                );

            }

        }

    }


    // Remove transaction

    nexusData.sales = nexusData.sales.filter(item =>
        String(item.id) !== String(transactionID)
    );


    // Save changes

    try {

        saveData(nexusData);

        if (newMovements.length) {

            const existingMovements = getSalesStockMovements();

            saveSalesStockMovements([
                ...existingMovements,
                ...newMovements
            ]);

        }

    } catch (error) {

        // Restore previous inventory

        restoredStockValues.forEach(entry => {

            entry.product.quantity = entry.previousStock;

        });


        // Restore deleted transaction

        nexusData.sales.push(sale);

        try {

            if (originalMovementStorage === null) {

                localStorage.removeItem("nexusStockMovements");

            } else {

                localStorage.setItem(
                    "nexusStockMovements",
                    originalMovementStorage
                );

            }

            saveData(nexusData);

        } catch (rollbackError) {

            console.error(
                "Deletion rollback requires attention:",
                rollbackError
            );

        }

        console.error("Sale deletion failed:", error);

        alert("The transaction could not be deleted. Please try again.");

        return;

    }


    renderSales();

    alert(
        "Transaction deleted. Applicable stock has been restored and reversal movements recorded."
    );

});


// =========================================
// INITIALIZE SALES MODULE
// =========================================

loadSaleCustomers();

loadSaleProducts();

renderSaleCart();

renderSales();