
const contactForm = document.getElementById("contactForm");
const nameInput = document.getElementById("name");
const phoneInput = document.getElementById("phone");
const emailInput = document.getElementById("email");

const tableBody = document.getElementById("contactTableBody");
const searchInput = document.getElementById("searchInput");

const totalContacts = document.getElementById("totalContacts");
const emailCount = document.getElementById("emailCount");
const phoneCount = document.getElementById("phoneCount");
const contactBadge = document.getElementById("contactBadge");

const emptyState = document.getElementById("emptyState");
const formTitle = document.getElementById("formTitle");
const saveBtn = document.getElementById("saveBtn");
const cancelBtn = document.getElementById("cancelBtn");
const toast = document.getElementById("toast");

let contacts = JSON.parse(localStorage.getItem("contactHubContacts")) || [];
let editingId = null;

// Display current date
document.getElementById("currentDate").textContent =
    new Date().toLocaleDateString("en-IN", {
        day: "numeric",
        month: "long",
        year: "numeric"
    });

// Save contacts in browser storage
function saveToStorage() {
    localStorage.setItem(
        "contactHubContacts",
        JSON.stringify(contacts)
    );
}

// Show notification
let toastTimer;

function showToast(message) {
    toast.textContent = message;
    toast.classList.add("show");

    clearTimeout(toastTimer);

    toastTimer = setTimeout(() => {
        toast.classList.remove("show");
    }, 2500);
}

// Update statistics
function updateStatistics() {
    totalContacts.textContent = contacts.length;

    emailCount.textContent =
        contacts.filter(contact => contact.email).length;

    phoneCount.textContent =
        contacts.filter(contact => contact.phone).length;

    contactBadge.textContent =
        `${contacts.length} Contact${contacts.length !== 1 ? "s" : ""}`;
}

// Display contacts
function displayContacts(list = contacts) {

    tableBody.innerHTML = "";

    emptyState.classList.toggle("hidden", list.length > 0);

    if (list.length === 0) {
        emptyState.querySelector("h3").textContent =
            contacts.length === 0 ? "No contacts yet" : "No matching contacts";

        emptyState.querySelector("p").textContent =
            contacts.length === 0
                ? "Add your first contact to get started."
                : "Try searching with a different keyword.";
    }

    list.forEach(contact => {

        const row = document.createElement("tr");

        const nameCell = document.createElement("td");
        const avatar = document.createElement("span");
        avatar.className = "avatar";
        avatar.textContent = contact.name.charAt(0).toUpperCase();

        const name = document.createElement("span");
        name.className = "contact-name";
        name.textContent = contact.name;

        nameCell.append(avatar, name);

        const phoneCell = document.createElement("td");
        phoneCell.textContent = contact.phone;

        const emailCell = document.createElement("td");
        emailCell.textContent = contact.email;

        const actionCell = document.createElement("td");

        const editButton = document.createElement("button");
        editButton.className = "action-btn edit-btn";
        editButton.textContent = "Edit";
        editButton.addEventListener("click", () => editContact(contact.id));

        const deleteButton = document.createElement("button");
        deleteButton.className = "action-btn delete-btn";
        deleteButton.textContent = "Delete";
        deleteButton.addEventListener("click", () => deleteContact(contact.id));

        actionCell.append(editButton, deleteButton);

        row.append(nameCell, phoneCell, emailCell, actionCell);

        tableBody.appendChild(row);
    });

    updateStatistics();
}

// Add or update contact
contactForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const name = nameInput.value.trim();
    const phone = phoneInput.value.trim();
    const email = emailInput.value.trim();

    if (!/^[A-Za-z][A-Za-z\s.'-]*$/.test(name)) {
        showToast("Please enter a valid name.");
        nameInput.focus();
        return;
    }

    if (!/^\+?[0-9\s()-]{7,15}$/.test(phone)) {
        showToast("Please enter a valid phone number.");
        phoneInput.focus();
        return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        showToast("Please enter a valid email address.");
        emailInput.focus();
        return;
    }

    const duplicate = contacts.some(contact =>
        contact.id !== editingId &&
        (
            contact.phone.replace(/\D/g, "") === phone.replace(/\D/g, "") ||
            contact.email.toLowerCase() === email.toLowerCase()
        )
    );

    if (duplicate) {
        showToast("This phone number or email already exists.");
        return;
    }

    if (editingId !== null) {

        const contact = contacts.find(item => item.id === editingId);

        contact.name = name;
        contact.phone = phone;
        contact.email = email;

        showToast("Contact updated successfully!");

    } else {

        const newContact = {
            id: Date.now().toString(),
            name,
            phone,
            email
        };

        contacts.push(newContact);

        showToast("Contact added successfully!");
    }

    saveToStorage();
    displayContacts();

    resetForm();
});

// Edit contact
function editContact(id) {

    const contact = contacts.find(item => item.id === id);

    if (!contact) return;

    editingId = id;

    nameInput.value = contact.name;
    phoneInput.value = contact.phone;
    emailInput.value = contact.email;

    formTitle.textContent = "Edit Contact";
    saveBtn.textContent = "Save Changes";

    cancelBtn.classList.remove("hidden");

    nameInput.focus();

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });
}

// Delete contact
function deleteContact(id) {

    const contact = contacts.find(item => item.id === id);

    if (!contact) return;

    const confirmed = confirm(
        `Are you sure you want to delete ${contact.name}?`
    );

    if (!confirmed) return;

    contacts = contacts.filter(item => item.id !== id);

    if (editingId === id) {
        resetForm();
    }

    saveToStorage();
    displayContacts();

    showToast("Contact deleted successfully!");
}

// Reset form
function resetForm() {

    contactForm.reset();

    editingId = null;

    formTitle.textContent = "Add New Contact";
    saveBtn.textContent = "+ Add Contact";

    cancelBtn.classList.add("hidden");
}

// Cancel editing
cancelBtn.addEventListener("click", resetForm);

// Search contacts
searchInput.addEventListener("input", function() {

    const query = this.value.trim().toLowerCase();

    const filteredContacts = contacts.filter(contact =>
        contact.name.toLowerCase().includes(query) ||
        contact.phone.toLowerCase().includes(query) ||
        contact.email.toLowerCase().includes(query)
    );

    displayContacts(filteredContacts);
});

// Initial display
displayContacts();
