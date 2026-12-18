
/* =================================
   NEXUS USER MANAGEMENT SYSTEM
================================= */

// User management is available without a sign-in requirement.
if (typeof nexusData !== "undefined") {

    // HTML ELEMENTS
    const usersTable = document.getElementById("users-table");
    const userForm = document.getElementById("user-form");
    const addUserButton = document.getElementById("add-user-btn");
    const addUserSection = document.getElementById("add-user-section");
    const roleFilter = document.getElementById("role-filter");


    // CHECK REQUIRED HTML ELEMENTS
    if (!usersTable || !userForm || !addUserButton || !addUserSection) {
        console.error("NEXUS: Required user management HTML elements are missing.");
    } else {

        // DISPLAY USERS
        function displayUsers() {

            usersTable.innerHTML = "";

            const filter = roleFilter ? roleFilter.value : "all";

            nexusData.users
                .filter(user => {

                    if (filter === "administrators") {
                        return user.role === "super-admin" ||
                               user.role === "administrator";
                    }

                    if (filter === "worker") {
                        return user.role === "worker";
                    }

                    return true;
                })

                .forEach(user => {

                    const row = document.createElement("tr");

                    // NAME
                    const nameCell = document.createElement("td");
                    nameCell.textContent = user.name;

                    // EMAIL
                    const emailCell = document.createElement("td");
                    emailCell.textContent = user.email;

                    // ROLE
                    const roleCell = document.createElement("td");
                    const roleLabel = document.createElement("span");

                    roleLabel.className = "user-role";
                    roleLabel.textContent = user.role;

                    roleCell.appendChild(roleLabel);

                    // STATUS
                    const statusCell = document.createElement("td");
                    statusCell.textContent = user.status;

                    // ACTIONS
                    const actionCell = document.createElement("td");

                    // ACTIVATE / SUSPEND BUTTON
                    const statusButton = document.createElement("button");

                    statusButton.type = "button";
                    statusButton.textContent =
                        user.status === "active" ? "Suspend" : "Activate";

                    statusButton.className = "action-btn";
                    statusButton.dataset.action = "toggle";
                    statusButton.dataset.id = user.id;

                    // DELETE BUTTON
                    const deleteButton = document.createElement("button");

                    deleteButton.type = "button";
                    deleteButton.textContent = "Delete";
                    deleteButton.className = "delete-btn";
                    deleteButton.dataset.action = "delete";
                    deleteButton.dataset.id = user.id;

                    actionCell.append(statusButton, deleteButton);

                    row.append(
                        nameCell,
                        emailCell,
                        roleCell,
                        statusCell,
                        actionCell
                    );

                    usersTable.appendChild(row);
                });

            updateUserStatistics();
        }


        // UPDATE USER STATISTICS
        function updateUserStatistics() {

            document.getElementById("user-count").textContent =
                nexusData.users.length;

            document.getElementById("admin-count").textContent =
                nexusData.users.filter(user =>
                    user.role === "super-admin" ||
                    user.role === "administrator"
                ).length;

            document.getElementById("worker-count").textContent =
                nexusData.users.filter(user =>
                    user.role === "worker"
                ).length;

            document.getElementById("active-count").textContent =
                nexusData.users.filter(user =>
                    user.status === "active"
                ).length;
        }


        // SHOW / HIDE ADD USER FORM
        addUserButton.addEventListener("click", function () {

            addUserSection.style.display =
                addUserSection.style.display === "block"
                    ? "none"
                    : "block";

        });


        // ADD NEW USER
        userForm.addEventListener("submit", function (event) {

            event.preventDefault();

            // Confirm Super Administrator session
            if (!isSuperAdmin()) {
                alert("Access denied. Super Administrator only.");
                return;
            }

            const name = document.getElementById("user-name").value.trim();

            const email = document.getElementById("user-email")
                .value.trim().toLowerCase();

            const role = document.getElementById("user-role").value;

            if (!name || !email || !role) {
                alert("Complete all fields.");
                return;
            }

            if (role !== "administrator" && role !== "worker") {
                alert("Invalid user role.");
                return;
            }

            if (nexusData.users.some(user =>
                user.email.toLowerCase() === email
            )) {
                alert("This email address is already registered.");
                return;
            }

            // Create new user
            const newUser = {
                id: Date.now(),
                name: name,
                email: email,
                role: role,
                status: "active"
            };

            nexusData.users.push(newUser);

            saveData(nexusData);

            userForm.reset();

            addUserSection.style.display = "none";

            displayUsers();

            alert("New user added successfully.");
        });


        // USER MANAGEMENT ACTIONS
        usersTable.addEventListener("click", function (event) {

            const button = event.target.closest("button[data-action]");

            if (!button) return;

            // Verify Super Administrator again
            if (!isSuperAdmin()) {
                alert("Access denied.");
                return;
            }

            const userId = Number(button.dataset.id);

            const user = nexusData.users.find(
                account => account.id === userId
            );

            // Protect Super Administrator
            if (!user || user.role === "super-admin") {
                alert("This account is protected.");
                return;
            }

            // ACTIVATE / SUSPEND
            if (button.dataset.action === "toggle") {

                user.status = user.status === "active"
                    ? "suspended"
                    : "active";

                saveData(nexusData);

                displayUsers();
            }


            // DELETE USER
            else if (button.dataset.action === "delete") {

                if (!confirm(`Are you sure you want to delete ${user.name}?`)) {
                    return;
                }

                nexusData.users = nexusData.users.filter(
                    account => account.id !== userId
                );

                saveData(nexusData);

                displayUsers();

                alert("User deleted successfully.");
            }

        });


        // ROLE FILTER
        if (roleFilter) {

            roleFilter.addEventListener("change", displayUsers);

        }


        // INITIALIZE USER MANAGEMENT
        addUserSection.style.display = "none";

        displayUsers();

        console.log("NEXUS User Management initialized successfully.");

    }

}
