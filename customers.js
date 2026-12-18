
/* =========================================
   NEXUS CUSTOMER RELATIONSHIP MANAGEMENT
========================================= */

const customerModal = document.getElementById("customer-modal");
const customerForm = document.getElementById("customer-form");
const customerTable = document.getElementById("customer-table");
const customerSearch = document.getElementById("customer-search");
const customerFilter = document.getElementById("customer-filter");

// Currency formatter
function customerCurrency(amount) {
    return new Intl.NumberFormat("en-KE", {
        style: "currency",
        currency: nexusData.settings?.currency || "KES",
        maximumFractionDigits: 2
    }).format(Number(amount) || 0);
}

// Secure HTML output
function escapeCustomerHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[character]);
}

// Generate unique customer ID
function generateCustomerID() {
    let id;

    do {
        id = `CUS-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
    } while (nexusData.customers.some(customer =>
        String(customer.id) === id
    ));

    return id;
}

// Calculate customer spending
function getCustomerSpending(customer) {

    return nexusData.sales.reduce((total, sale) => {

        const saleCustomer = String(
            sale.customerId ?? sale.customerName ?? sale.customer ?? ""
        ).trim().toLowerCase();

        const customerIdentifiers = [
            String(customer.id).toLowerCase(),
            String(customer.name || "").trim().toLowerCase()
        ];

        if (customerIdentifiers.includes(saleCustomer)) {
            return total + (Number(sale.amount) || 0);
        }

        return total;

    }, 0);
}

// Open customer form
function openCustomerForm(customer = null) {

    customerForm.reset();

    document.getElementById("customer-modal-title").textContent =
        customer ? "Edit Customer" : "Add Customer";

    document.getElementById("customer-id").value =
        customer?.id ?? "";

    document.getElementById("customer-name").value =
        customer?.name ?? "";

    document.getElementById("customer-phone").value =
        customer?.phone ?? "";

    document.getElementById("customer-email").value =
        customer?.email ?? "";

    document.getElementById("customer-category").value =
        customer?.category || "Individual";

    document.getElementById("customer-status").value =
        customer?.status || "active";

    document.getElementById("customer-address").value =
        customer?.address ?? "";

    document.getElementById("customer-notes").value =
        customer?.notes ?? "";

    customerModal.hidden = false;
}

// Close customer form
function closeCustomerForm() {
    customerModal.hidden = true;
    customerForm.reset();
}

// Update customer statistics
function updateCustomerStatistics() {

    const customers = nexusData.customers;

    const activeCustomers = customers.filter(customer =>
        customer.status !== "inactive"
    ).length;

    const currentMonth = new Date().getMonth();
    const currentYear = new Date().getFullYear();

    const newCustomers = customers.filter(customer => {
        if (!customer.createdAt) return false;

        const date = new Date(customer.createdAt);

        return date.getMonth() === currentMonth &&
            date.getFullYear() === currentYear;
    }).length;

    const totalSpending = customers.reduce(
        (total, customer) =>
            total + getCustomerSpending(customer),
        0
    );

    document.getElementById("customer-count").textContent =
        customers.length;

    document.getElementById("active-customers").textContent =
        activeCustomers;

    document.getElementById("new-customers").textContent =
        newCustomers;

    document.getElementById("customer-spending").textContent =
        customerCurrency(totalSpending);
}

// Render customer directory
function renderCustomers() {

    const search = customerSearch.value.trim().toLowerCase();
    const filter = customerFilter.value;

    const filteredCustomers = nexusData.customers.filter(customer => {

        const searchable = [
            customer.name,
            customer.phone,
            customer.email,
            customer.category,
            customer.id
        ].join(" ").toLowerCase();

        const matchesSearch = searchable.includes(search);

        const matchesFilter =
            filter === "all" ||
            (filter === "active" && customer.status !== "inactive") ||
            (filter === "inactive" && customer.status === "inactive");

        return matchesSearch && matchesFilter;
    });

    customerTable.innerHTML = filteredCustomers.length
        ? filteredCustomers.map(customer => {

            const status = customer.status || "active";
            const spending = getCustomerSpending(customer);

            return `
                <tr>
                    <td>${escapeCustomerHTML(customer.id)}</td>

                    <td>${escapeCustomerHTML(customer.name)}</td>

                    <td>${escapeCustomerHTML(customer.phone || "—")}</td>

                    <td>${escapeCustomerHTML(customer.email || "—")}</td>

                    <td>${escapeCustomerHTML(customer.category || "Individual")}</td>

                    <td>${customerCurrency(spending)}</td>

                    <td>
                        <span class="status-badge ${
                            status === "active" ? "active" : "inactive"
                        }">
                            ${status === "active" ? "Active" : "Inactive"}
                        </span>
                    </td>

                    <td>
                        <button
                            type="button"
                            class="text-btn"
                            data-edit="${escapeCustomerHTML(customer.id)}">
                            Edit
                        </button>

                        <button
                            type="button"
                            class="danger-btn"
                            data-delete="${escapeCustomerHTML(customer.id)}">
                            Delete
                        </button>
                    </td>
                </tr>
            `;

        }).join("")
        : '<tr><td colspan="8">No matching customers found.</td></tr>';

    updateCustomerStatistics();
}

// Add customer button
document.getElementById("customer-add").addEventListener("click", () => {
    openCustomerForm();
});

// Cancel button
document.getElementById("customer-cancel").addEventListener("click", closeCustomerForm);

// Search customers
customerSearch.addEventListener("input", renderCustomers);

// Filter customers
customerFilter.addEventListener("change", renderCustomers);

// Save customer
customerForm.addEventListener("submit", event => {

    event.preventDefault();

    const id = document.getElementById("customer-id").value;

    const name = document.getElementById("customer-name").value.trim();

    const phone = document.getElementById("customer-phone").value.trim();

    const email = document.getElementById("customer-email")
        .value.trim().toLowerCase();

    const category = document.getElementById("customer-category").value;

    const status = document.getElementById("customer-status").value;

    const address = document.getElementById("customer-address").value.trim();

    const notes = document.getElementById("customer-notes").value.trim();

    if (!name || !phone) {
        alert("Customer name and phone number are required.");
        return;
    }

    // Prevent duplicate phone numbers
    const duplicatePhone = nexusData.customers.some(customer =>
        customer.phone === phone &&
        String(customer.id) !== String(id)
    );

    if (duplicatePhone) {
        alert("This phone number already belongs to another customer.");
        return;
    }

    // Prevent duplicate email addresses
    if (email) {
        const duplicateEmail = nexusData.customers.some(customer =>
            String(customer.email || "").toLowerCase() === email &&
            String(customer.id) !== String(id)
        );

        if (duplicateEmail) {
            alert("This email address already belongs to another customer.");
            return;
        }
    }

    const existingCustomer = id
        ? nexusData.customers.find(customer =>
            String(customer.id) === String(id)
          )
        : null;

    if (id && !existingCustomer) {
        alert("Customer record not found. Refresh and try again.");
        return;
    }

    const customer = {
        id: existingCustomer?.id ?? generateCustomerID(),
        name,
        phone,
        email,
        category,
        status,
        address,
        notes,
        createdAt: existingCustomer?.createdAt || new Date().toISOString()
    };

    if (existingCustomer) {

        nexusData.customers = nexusData.customers.map(existing =>
            String(existing.id) === String(id)
                ? customer
                : existing
        );

    } else {

        nexusData.customers.push(customer);

    }

    saveData(nexusData);

    closeCustomerForm();

    renderCustomers();

    alert(existingCustomer
        ? "Customer updated successfully!"
        : "Customer registered successfully!"
    );
});

// Edit and delete customers
customerTable.addEventListener("click", event => {

    const editButton = event.target.closest("[data-edit]");
    const deleteButton = event.target.closest("[data-delete]");

    if (editButton) {

        const customer = nexusData.customers.find(item =>
            String(item.id) === editButton.dataset.edit
        );

        if (customer) {
            openCustomerForm(customer);
        }
    }

    if (deleteButton) {

        const id = deleteButton.dataset.delete;

        const customer = nexusData.customers.find(item =>
            String(item.id) === id
        );

        if (!customer) return;

        if (!confirm(`Delete customer ${customer.name}?`)) {
            return;
        }

        nexusData.customers = nexusData.customers.filter(item =>
            String(item.id) !== id
        );

        saveData(nexusData);

        renderCustomers();

        alert("Customer deleted successfully.");
    }
});

// Initialize CRM
renderCustomers();
