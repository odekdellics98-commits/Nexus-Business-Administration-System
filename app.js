const brandSubtitle = document.querySelector(".brand p");
if (brandSubtitle && nexusData?.settings?.businessName) {
    brandSubtitle.textContent = nexusData.settings.businessName.toUpperCase();
}

const newTransactionButton = document.querySelector(".primary-btn");
if (newTransactionButton) {
    newTransactionButton.addEventListener("click", () => {
        window.location.href = "sales.html";
    });
}

const notificationButton = document.querySelector(".notification-btn");
if (notificationButton) {
    notificationButton.title = "No new notifications";
    notificationButton.addEventListener("click", () => {
        notificationButton.textContent = "•";
        notificationButton.title = "No new notifications";
    });
}
