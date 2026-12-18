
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
            status: "active"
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


// Retrieve business data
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
                settings: {
                    ...defaultData.settings,
                    ...(parsed.settings || {})
                }
            };

        } catch (error) {

            console.warn("Invalid saved NEXUS data.", error);

        }
    }

    const freshData = JSON.parse(JSON.stringify(defaultData));

    saveData(freshData);

    return freshData;
}


// Initialize NEXUS data
const nexusData = getData();
