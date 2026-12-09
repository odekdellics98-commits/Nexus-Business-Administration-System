const settingsForm = document.getElementById("settings-form");

function loadSettings() {
    document.getElementById("business-name").value = nexusData.settings.businessName;
    document.getElementById("currency").value = nexusData.settings.currency;
    document.getElementById("tax-rate").value = nexusData.settings.taxRate;
    document.getElementById("low-stock-threshold").value = nexusData.settings.lowStockThreshold;
    document.querySelector(".brand p").textContent = nexusData.settings.businessName.toUpperCase();
}

settingsForm.addEventListener("submit", event => {
    event.preventDefault();
    nexusData.settings = {
        businessName: document.getElementById("business-name").value.trim(),
        currency: document.getElementById("currency").value,
        taxRate: Number(document.getElementById("tax-rate").value || 0),
        lowStockThreshold: Number(document.getElementById("low-stock-threshold").value || 0)
    };
    saveData(nexusData);

    document.querySelector(".brand p").textContent = nexusData.settings.businessName.toUpperCase();
    document.getElementById("settings-message").textContent = "Settings saved successfully.";
    setTimeout(() => document.getElementById("settings-message").textContent = "", 3000);
});

loadSettings();
