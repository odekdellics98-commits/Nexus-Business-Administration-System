
/* =================================
   NEXUS LOGIN SYSTEM
================================= */

const loginForm = document.getElementById("login-form");
const loginMessage = document.getElementById("login-message");

loginForm.addEventListener("submit", function (event) {
    event.preventDefault();

    const email = document.getElementById("login-email").value.trim().toLowerCase();
    const password = document.getElementById("login-password").value;

    const user = getData().users.find(account =>
        account.email.toLowerCase() === email
    );

    if (!user) {
        loginMessage.textContent = "Account not found.";
        loginMessage.style.color = "#DC2626";
        return;
    }

    if (user.status !== "active") {
        loginMessage.textContent = "This account is currently suspended.";
        loginMessage.style.color = "#DC2626";
        return;
    }

    if (!user.password) {
        loginMessage.textContent = "No password is set for this account. Ask the Super Administrator to reset it.";
        loginMessage.style.color = "#DC2626";
        return;
    }

    if (user.password !== password) {
        loginMessage.textContent = "Incorrect password.";
        loginMessage.style.color = "#DC2626";
        return;
    }

    sessionStorage.setItem(
        "nexusCurrentUser",
        JSON.stringify({
            id: user.id,
            name: user.name,
            email: user.email,
            role: user.role
        })
    );

    window.location.replace("index.html");
});
