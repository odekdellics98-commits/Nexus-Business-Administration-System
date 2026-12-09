
/* =================================
   NEXUS ACCESS CONTROL
================================= */

function getCurrentUser() {
    const session = sessionStorage.getItem("nexusCurrentUser");

    if (!session) return null;

    try {
        return JSON.parse(session);
    } catch (error) {
        console.warn("Invalid saved NEXUS session.", error);
        sessionStorage.removeItem("nexusCurrentUser");
        return null;
    }
}

function requireLogin() {
    const user = getCurrentUser();

    if (!user) {
        window.location.replace("login.html");
        return null;
    }

    return user;
}

function requireSuperAdmin() {
    const user = requireLogin();

    if (!user) return null;

    if (user.role !== "super-admin") {
        alert("Access denied. Super Administrator only.");
        window.location.replace("index.html");
        return null;
    }

    return user;
}
