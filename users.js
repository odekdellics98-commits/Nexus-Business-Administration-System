
/* =================================
   NEXUS USER MANAGEMENT SYSTEM
================================= */

const currentUser = requireSuperAdmin();
if (!currentUser) {
    throw new Error("Super Administrator access required.");
}

const usersTable = document.getElementById("users-table");
const userForm = document.getElementById("user-form");
const addUserButton = document.getElementById("add-user-btn");
const addUserSection = document.getElementById("add-user-section");
const roleFilter = document.getElementById("role-filter");

function displayUsers() {
    usersTable.innerHTML = "";

    const filter = roleFilter ? roleFilter.value : "all";

    nexusData.users
        .filter(user => {
            if (filter === "administrators") {
                return user.role === "super-admin" || user.role === "administrator";
            }
            if (filter === "worker") return user.role === "worker";
            return true;
        })
        .forEach(user => {
            const row = document.createElement("tr");

            const nameCell = document.createElement("td");
            nameCell.textContent = user.name;

            const emailCell = document.createElement("td");
            emailCell.textContent = user.email;

            const roleCell = document.createElement("td");
            const roleLabel = document.createElement("span");
            roleLabel.className = "user-role";
            roleLabel.textContent = user.role;
            roleCell.appendChild(roleLabel);

            const statusCell = document.createElement("td");
            statusCell.textContent = user.status;

            const actionCell = document.createElement("td");

            if (user.role === "super-admin") {
                actionCell.textContent = "Protected Account";
            } else {
                const statusButton = document.createElement("button");
                statusButton.type = "button";
                statusButton.textContent = user.status === "active" ? "Suspend" : "Activate";
                statusButton.className = "action-btn";
                statusButton.dataset.action = "toggle";
                statusButton.dataset.id = user.id;

                const deleteButton = document.createElement("button");
                deleteButton.type = "button";
                deleteButton.textContent = "Delete";
                deleteButton.className = "delete-btn";
                deleteButton.dataset.action = "delete";
                deleteButton.dataset.id = user.id;

                const resetPasswordButton = document.createElement("button");
                resetPasswordButton.type = "button";
                resetPasswordButton.textContent = "Reset Password";
                resetPasswordButton.className = "action-btn";
                resetPasswordButton.dataset.action = "reset-password";
                resetPasswordButton.dataset.id = user.id;

                actionCell.append(statusButton, resetPasswordButton, deleteButton);
            }

            row.append(nameCell, emailCell, roleCell, statusCell, actionCell);
            usersTable.appendChild(row);
        });

    updateUserStatistics();
}

function updateUserStatistics() {
    document.getElementById("user-count").textContent = nexusData.users.length;
    document.getElementById("admin-count").textContent = nexusData.users.filter(
        user => user.role === "super-admin" || user.role === "administrator"
    ).length;
    document.getElementById("worker-count").textContent = nexusData.users.filter(
        user => user.role === "worker"
    ).length;
    document.getElementById("active-count").textContent = nexusData.users.filter(
        user => user.status === "active"
    ).length;
}

addUserButton.addEventListener("click", function () {
    addUserSection.style.display =
        addUserSection.style.display === "block" ? "none" : "block";
});

userForm.addEventListener("submit", function (event) {
    event.preventDefault();

    const name = document.getElementById("user-name").value.trim();
    const email = document.getElementById("user-email").value.trim().toLowerCase();
    const role = document.getElementById("user-role").value;
    const password = document.getElementById("user-password").value;

    if (!name || !email || !role || password.length < 6) {
        alert("Please complete all fields with a password of at least 6 characters.");
        return;
    }

    if (nexusData.users.some(user => user.email.toLowerCase() === email)) {
        alert("This email address is already registered.");
        return;
    }

    nexusData.users.push({
        id: Date.now(),
        name,
        email,
        role,
        status: "active",
        password
    });

    saveData(nexusData);
    userForm.reset();
    addUserSection.style.display = "none";
    displayUsers();
});

usersTable.addEventListener("click", function (event) {
    const button = event.target.closest("button[data-action]");
    if (!button) return;

    const userId = Number(button.dataset.id);
    const user = nexusData.users.find(account => account.id === userId);

    if (!user || user.role === "super-admin") {
        alert("This account is protected.");
        return;
    }

    if (button.dataset.action === "toggle") {
        user.status = user.status === "active" ? "suspended" : "active";
        saveData(nexusData);
        displayUsers();
    }

    if (button.dataset.action === "reset-password") {
        const password = prompt(
            `Enter a new password for ${user.name} (at least 6 characters):`
        );

        if (password === null) return;
        if (password.length < 6) {
            alert("Password must be at least 6 characters.");
            return;
        }

        user.password = password;
        saveData(nexusData);
        alert(`Password reset for ${user.name}.`);
    }

    if (button.dataset.action === "delete") {
        if (!confirm(`Are you sure you want to delete ${user.name}?`)) return;
        nexusData.users = nexusData.users.filter(account => account.id !== userId);
        saveData(nexusData);
        displayUsers();
    }
});

if (roleFilter) {
    roleFilter.addEventListener("change", displayUsers);
}

addUserSection.style.display = "none";
displayUsers();
