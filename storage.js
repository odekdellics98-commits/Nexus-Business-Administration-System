
/* =================================
   NEXUS DATA STORAGE
================================= */

// Default business data
const defaultData = {
    users: [
        {
            id: 1,
            name: "Main Administrator",
            email: "admin@nexus.com",
            role: "super-admin",
            status: "active",
            password: "admin123"
        }
    ],

    inventory: [],
    sales: [],
    customers: [],
    expenses: [],
    settings: {
        businessName: "NEXUS Business",
        currency: "KES",
        taxRate: 0,
        lowStockThreshold: 5
    }
};


// Save data to browser storage
function saveData(data) {
    localStorage.setItem("nexusData", JSON.stringify(data));
}


// Retrieve data from browser storage
function getData() {
    const storedData = localStorage.getItem("nexusData");

    if (storedData) {
        try {
            const parsed = JSON.parse(storedData);
            return {
                users: parsed.users || defaultData.users,
                inventory: parsed.inventory || [],
                sales: parsed.sales || [],
                customers: parsed.customers || [],
                expenses: parsed.expenses || [],
                settings: { ...defaultData.settings, ...(parsed.settings || {}) }
            };
        } catch (error) {
            console.warn("Invalid saved NEXUS data. Restoring defaults.", error);
        }
    }

    saveData(defaultData);
    return typeof structuredClone === "function"
        ? structuredClone(defaultData)
        : JSON.parse(JSON.stringify(defaultData));
}


// Initialize NEXUS data
const nexusData = getData();
