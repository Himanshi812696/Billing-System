// Global Variables
let currentUser = null;
let customers = [];
let items = [];
let bills = [];

// Initialize when DOM ready
document.addEventListener("DOMContentLoaded", () => {
	initializeApp();
});

document.addEventListener("DOMContentLoaded", function () {
  const navLinks = document.querySelectorAll(".nav-link[data-page]");
  const pages = document.querySelectorAll(".page-content");
  function showPage(pageId) {
    pages.forEach(page => page.classList.add("d-none"));
    const activePage = document.getElementById(pageId);
    if (activePage) {
      activePage.classList.remove("d-none");
      console.log("✅ Switched to page:", pageId);
    } else {
      console.warn("⚠️ Page not found:", pageId);
    }

    navLinks.forEach(link => link.classList.remove("active"));
    document.querySelector(`.nav-link[data-page="${pageId}"]`)?.classList.add("active");
  }

  navLinks.forEach(link => {
    link.addEventListener("click", function (e) {
      e.preventDefault();
      const targetPage = this.getAttribute("data-page");
      showPage(targetPage);
    });
  });
  showPage("dashboard-home");
});

// Initialize Application
function initializeApp() {
	const savedUser = localStorage.getItem("currentUser");
	if (savedUser) {
		currentUser = JSON.parse(savedUser);
		showDashboard();
		loadDashboardData();
	} else {
		showLoginPage();
	}
	document.getElementById("show-signup")?.addEventListener("click", showSignupPage);
	document.getElementById("show-login")?.addEventListener("click", showLoginPage);
	document.getElementById("login-form")?.addEventListener("submit", handleLogin);
	document.getElementById("signup-form")?.addEventListener("submit", handleSignup);
	document.getElementById("logout-btn")?.addEventListener("click", handleLogout);
	document.getElementById("settings-btn")?.addEventListener("click", (e) => {
		e.preventDefault();
		window.location.href = "settings.html";
	});
	document.querySelectorAll("a[data-page]").forEach((link) => {
		link.addEventListener("click", (e) => {
			e.preventDefault();
			showPage(link.getAttribute("data-page"));
		});
	});
	document.getElementById("add-item")?.addEventListener("click", addBillItem);
	document.getElementById("bill-form")?.addEventListener("submit", saveBill);
	document.getElementById("reset-bill")?.addEventListener("click", resetBillForm);
	document.getElementById("save-customer")?.addEventListener("click", saveCustomer);
	document.getElementById("save-item")?.addEventListener("click", saveItem);
	document.getElementById("search-bills")?.addEventListener("click", searchBills);
	document.getElementById("bill-search")?.addEventListener("keyup", (e) => {
		if (e.key === "Enter") searchBills();
	});
document.getElementById("download-pdf")?.addEventListener("click", downloadPDF);
}

// Page Navigation
function showLoginPage() {
	document.getElementById("login-page").classList.remove("d-none");
	document.getElementById("signup-page").classList.add("d-none");
	document.getElementById("dashboard").classList.add("d-none");
}

function showSignupPage() {
	document.getElementById("signup-page").classList.remove("d-none");
	document.getElementById("login-page").classList.add("d-none");
	document.getElementById("dashboard").classList.add("d-none");
}

function showDashboard() {
	document.getElementById("login-page").classList.add("d-none");
	document.getElementById("signup-page").classList.add("d-none");
	document.getElementById("dashboard").classList.remove("d-none");
	document.getElementById("user-name").textContent = currentUser.username;
	showPage("dashboard-home");
}

function showPage(pageId) {
	document.querySelectorAll(".page-content").forEach((p) => p.classList.add("d-none"));
	document.getElementById(pageId)?.classList.remove("d-none");

	document.querySelectorAll(".nav-link").forEach((l) => l.classList.remove("active"));
	document.querySelector(`a[data-page="${pageId}"]`)?.classList.add("active");

	if (pageId === "dashboard-home") loadDashboardData();
	if (pageId === "view-bills") loadBills();
	if (pageId === "customers") loadCustomers();
	if (pageId === "items") loadItems();
	if (pageId === "create-bill") initializeBillForm();
}
// Authentication
async function handleLogin(e) {
	e.preventDefault();
	const username = document.getElementById("login-username").value;
	const password = document.getElementById("login-password").value;

	const users = JSON.parse(localStorage.getItem("users") || "[]");
	const user = users.find((u) => u.username === username && u.password === password);

	if (user) {
		currentUser = user;
		localStorage.setItem("currentUser", JSON.stringify(currentUser));
		showDashboard();
		showAlert("✅ Login successful!", "success");
	} else {
		showAlert("❌ Invalid username or password", "danger");
	}
}

async function handleSignup(e) {
	e.preventDefault();
	const username = document.getElementById("signup-username").value;
	const email = document.getElementById("signup-email").value;
	const password = document.getElementById("signup-password").value;
	const confirmPassword = document.getElementById("confirm-password").value;

	if (password !== confirmPassword) {
		showAlert("⚠️ Passwords do not match!", "warning");
		return;
	}

	const users = JSON.parse(localStorage.getItem("users") || "[]");
	if (users.find((u) => u.username === username)) {
		showAlert("❌ Username already exists!", "danger");
		return;
	}
	users.push({ id: Date.now(), username, email, password });
	localStorage.setItem("users", JSON.stringify(users));
	showAlert("✅ Account created successfully! Please log in.", "success");
	showLoginPage();
}

function handleLogout() {
	currentUser = null;
	localStorage.removeItem("currentUser");
	showLoginPage();
	showAlert("ℹ️ Logged out successfully.", "info");
}




// =======================
// Dashboard
// =======================
async function loadDashboardData() {
	await loadCustomers();
	await loadItems();
await loadTotalBills();
	updateDashboardStats();
	loadRecentBills();
	initializeSalesChart();
}

function updateDashboardStats() {
    const totalBillsEl = document.getElementById("total-bills");
    if (totalBillsEl) totalBillsEl.textContent = bills.length;

    const totalCustomersEl = document.getElementById("total-customers");
    if (totalCustomersEl) totalCustomersEl.textContent = customers.length;

    const totalItemsEl = document.getElementById("total-items");
    if (totalItemsEl) totalItemsEl.textContent = items.length;
}


function loadRecentBills() {
	const list = document.getElementById("recent-bills-list");
	list.innerHTML = "";
	if (bills.length === 0) {
		list.innerHTML = `<div class="text-muted p-3 text-center">No recent bills</div>`;
		return;
	}
	bills.slice(-5).reverse().forEach((bill) => {
		const cust = customers.find((c) => c.id === bill.customerId);
		const div = document.createElement("div");
		div.className = "list-group-item";
		div.innerHTML = `
			<div class="d-flex justify-content-between">
				<strong>${cust ? cust.name : "Unknown"}</strong>
				<small>${new Date(bill.date).toLocaleDateString()}</small>
			</div>
			<div>₹${bill.grandTotal}</div>`;
		list.appendChild(div);
	});
}

let chartInstance = null;
function initializeSalesChart() {
	const canvas = document.getElementById("salesChart");
	if (!canvas) return;
	if (chartInstance) chartInstance.destroy(); // fix "canvas already in use" error

	const ctx = canvas.getContext("2d");
	const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun"];
	const sales = months.map(() => Math.floor(Math.random() * 10000) + 1000);

	chartInstance = new Chart(ctx, {
		type: "line",
		data: {
			labels: months,
			datasets: [
				{
					label: "Sales (₹)",
					data: sales,
					borderColor: "#4f46e5",
					backgroundColor: "rgba(79,70,229,0.1)",
					fill: true,
					tension: 0.4,
				},
			],
		},
		options: { responsive: true, plugins: { legend: { display: false } } },
	});
}

// =======================
// Utility Alerts
// =======================
function showAlert(message, type) {
	const alert = document.createElement("div");
	alert.className = `alert alert-${type} alert-dismissible fade show position-fixed top-0 start-50 translate-middle-x mt-3`;
	alert.style.zIndex = "2000";
	alert.innerHTML = `${message} <button type="button" class="btn-close" data-bs-dismiss="alert"></button>`;
	document.body.appendChild(alert);
	setTimeout(() => alert.remove(), 4000);
}

// =======================
// Save Item (Servlet)
// =======================
function saveItem(e) {
	e.preventDefault();
	const name = document.getElementById("item-name").value.trim();
	const price = document.getElementById("item-price").value.trim();
	const stock = document.getElementById("item-stock").value.trim();

	if (!name || !price || !stock) {
		showAlert("⚠️ Please fill all fields!", "warning");
		return;
	}

	const formData = new FormData();
	formData.append("name", name);
	formData.append("price", price);
	formData.append("stock", stock);

	fetch("AddItemServlet", { method: "POST", body: formData })
		.then((r) => r.text())
		.then((data) => {
			if (data.includes("success")) {
				showAlert("✅ Item added successfully!", "success");
				loadItems();
				document.getElementById("item-form").reset();
			} else showAlert("❌ Failed to add item!", "danger");
		})
		.catch(() => showAlert("⚠️ Server error!", "danger"));
}

// =======================
// Customers & Items
// =======================
function loadCustomers() {
	return fetch("FetchCustomersServlet")
		.then((res) => res.json())
		.then((data) => {
			customers = data;
			const tbody = document.querySelector("#customers-table tbody");
			if (tbody) {
				tbody.innerHTML = data
					.map(
						(c) => `
					<tr>
						<td>${c.id}</td>
						<td>${c.name}</td>
						<td>${c.contact}</td>
						<td>${c.address}</td>
					</tr>`
					)
					.join("");
			}
		})
		.catch(console.error);
}

function loadItems() {
	return fetch("FetchItemsServlet")
		.then((res) => res.json())
		.then((data) => {
			items = data;
			const tbody = document.querySelector("#items-table tbody");
			if (tbody) {
				tbody.innerHTML = data
					.map(
						(i) => `
					<tr>
						<td>${i.id}</td>
						<td>${i.name}</td>
						<td>${i.price}</td>
						<td>${i.stock}</td>
					</tr>`
					)
					.join("");
			}
		})
		.catch(console.error);
}

// =======================
// Bill Management
// =======================
function initializeBillForm() {
	loadCustomersForBill();
	loadItemsForBill();
	document.getElementById("bill-items").innerHTML = "";
	updateBillTotals();
}

function loadCustomersForBill() {
    fetch("FetchCustomersServlet")
        .then(res => res.json())
        .then(data => {
            const select = document.getElementById("bill-customer");
            select.innerHTML = "<option value=''>Select Customer</option>";
            data.forEach(c => {
                const option = document.createElement("option");
                option.value = c.name + "||" + c.contact; // combine name & contact
                option.textContent = c.name + " (" + c.contact + ")";
                select.appendChild(option);
            });
        })
        .catch(err => console.error(err));
}



function loadItemsForBill() {
    fetch("FetchItemsServlet")
        .then(res => res.json())  // parse JSON
        .then(data => {
            items = data; // save globally
            document.querySelectorAll(".item-select").forEach(select => {
                select.innerHTML = "<option value=''>Select Item</option>";
                data.forEach(item => {
                    const option = document.createElement("option");
                    option.value = item.id;
                    option.textContent = item.name;
                    option.setAttribute("data-price", item.price);
                    select.appendChild(option);
                });
            });
        })
        .catch(err => console.error("Error loading items:", err));
}










// Add a new item row
function addBillItem() {
    const container = document.getElementById("bill-items");
    const div = document.createElement("div");
    div.className = "bill-item row mb-2";

    div.innerHTML = `
        <div class="col-md-5">
            <select class="form-select item-select" required>
                <option value="">Loading items...</option>
            </select>
        </div>
        <div class="col-md-2">
            <input type="number" class="form-control item-quantity" min="1" value="1" required>
        </div>
        <div class="col-md-2">
            <input type="number" class="form-control item-price" step="0.01" readonly>
        </div>
        <div class="col-md-2">
            <input type="text" class="form-control item-total" readonly>
        </div>
        <div class="col-md-1">
            <button type="button" class="btn btn-danger btn-sm remove-item">
                <i class="fas fa-times"></i>
            </button>
        </div>
    `;
    container.appendChild(div);

    // ✅ Populate **only this new select** with items
    const select = div.querySelector(".item-select");
    fetch("FetchItemsServlet")
        .then(res => res.json())
        .then(data => {
            select.innerHTML = '<option value="">Select Item</option>';
            data.forEach(item => {
                const option = document.createElement("option");
                option.value = item.id;
                option.textContent = item.name;
                option.setAttribute("data-price", item.price);
                select.appendChild(option);
            });
        })
        .catch(err => console.error("Error loading items:", err));

    updateBillTotals();
}







document.addEventListener("change", (e) => {
    if (e.target.classList.contains("item-select")) {
        const row = e.target.closest(".bill-item");
        const selectedOption = e.target.selectedOptions[0];
        const price = parseFloat(selectedOption.getAttribute("data-price")) || 0;
        row.querySelector(".item-price").value = price.toFixed(2);
        updateBillTotals();
    }
});






// Update totals when quantity changes
document.addEventListener("input", e => {
    if (e.target.classList.contains("item-quantity")) {
        updateBillTotals();
    }
});

// Calculate subtotal, GST, grand total
function updateBillTotals() {
    let subtotal = 0;

    document.querySelectorAll(".bill-item").forEach(row => {
        const price = parseFloat(row.querySelector(".item-price").value) || 0;
        const qty = parseInt(row.querySelector(".item-quantity").value) || 0;
        const total = price * qty;
        row.querySelector(".item-total").value = total.toFixed(2);
        subtotal += total;
    });

    const gst = subtotal * 0.18;
    const grandTotal = subtotal + gst;

    document.getElementById("bill-subtotal").textContent = "₹" + subtotal.toFixed(2);
    document.getElementById("bill-gst").textContent = "₹" + gst.toFixed(2);
    document.getElementById("bill-total").textContent = "₹" + grandTotal.toFixed(2);
}





// Remove item row
document.addEventListener("click", e => {
    if (e.target.closest(".remove-item")) {
        e.target.closest(".bill-item").remove();
        updateBillTotals();
    }
});


document.addEventListener("click", (e) => {
	if (e.target.closest(".remove-item")) {
		e.target.closest(".bill-item").remove();
		updateBillTotals();
	}
});

document.addEventListener("change", (e) => {
	if (e.target.classList.contains("item-select")) {
		const itemId = e.target.value;
		if (!itemId) return;
		const selectedItem = items.find((i) => i.id == itemId);
		if (selectedItem) {
			const row = e.target.closest(".bill-item");
			row.querySelector(".item-price").value = selectedItem.price;
			updateBillTotals();
		}
	}
});

document.addEventListener("input", (e) => {
	if (e.target.classList.contains("item-quantity")) updateBillTotals();
});


function updateBillTotals() {
  let subtotal = 0;

  const itemRows = document.querySelectorAll(".bill-item");
  if (itemRows.length === 0) return;

  itemRows.forEach(row => {
    const select = row.querySelector(".item-select");
    const qtyInput = row.querySelector(".item-quantity");
    const priceInput = row.querySelector(".item-price");
    const totalInput = row.querySelector(".item-total");

    if (!select || !qtyInput || !priceInput || !totalInput) return;

    const selectedItem = items.find(i => i.id == select.value);
    const price = selectedItem ? parseFloat(selectedItem.price) : 0;
    const qty = parseInt(qtyInput.value) || 0;

    const rowTotal = price * qty;
    priceInput.value = price.toFixed(2);
    totalInput.value = rowTotal.toFixed(2);

    subtotal += rowTotal;
  });

  const gst = subtotal * 0.18;
  const grandTotal = subtotal + gst;

  document.getElementById("bill-subtotal").textContent = "₹" + subtotal.toFixed(2);
  document.getElementById("bill-gst").textContent = "₹" + gst.toFixed(2);
  document.getElementById("bill-total").textContent = "₹" + grandTotal.toFixed(2);

  console.log("Subtotal:", subtotal, "GST:", gst, "Grand Total:", grandTotal);
}


// =======================
// Save Bill 
// =======================
function saveBill(e) {
    e.preventDefault();

    const customerName = document.getElementById("customerName").value.trim();
    const customerContact = document.getElementById("customerMobile").value.trim();
    const date = document.getElementById("bill-date").value;
    const subtotal = document.getElementById("bill-subtotal").textContent.replace("₹", "");
    const gst = document.getElementById("bill-gst").textContent.replace("₹", "");
    const grandTotal = document.getElementById("bill-total").textContent.replace("₹", "");
    const notes = document.getElementById("bill-notes").value;

    if (!customerName || !customerContact) {
        alert("⚠️ Please enter customer name and mobile number!");
        return;
    }

    // Use URLSearchParams to send as x-www-form-urlencoded
    const formData = new URLSearchParams();
    formData.append("customerName", customerName);
    formData.append("customerContact", customerContact);
    formData.append("date", date);
    formData.append("subtotal", subtotal);
    formData.append("gst", gst);
    formData.append("grandTotal", grandTotal);
    formData.append("notes", notes);

	// Add bill items
	document.querySelectorAll(".bill-item").forEach((row) => {
	    const itemId = row.querySelector(".item-select").value;
	    const qty = row.querySelector(".item-quantity").value;

	    if (itemId) {
	        formData.append("itemId[]", itemId);
	        formData.append("quantity[]", qty);
	    }
	});


    fetch("SaveBillServlet", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: formData.toString()
    })
    .then(r => r.text())
    .then(msg => {
        alert(msg);
        document.getElementById("bill-form").reset();
        document.getElementById("bill-items").innerHTML = "";
        updateBillTotals();
        loadItemsForBill(); // reload item selects
    })
    .catch(err => alert("❌ Error saving bill: " + err));
}








// =======================
// PDF + Search Placeholder
// =======================
function downloadPDF() {
	showAlert("📄 PDF feature coming soon!", "info");
}

function searchBills() {
	showAlert("🔍 Search coming soon!", "info");
}

function resetBillForm() {
	document.getElementById("bill-form").reset();
	document.getElementById("bill-items").innerHTML = "";
	updateBillTotals();
}



// ===================== SAVE CUSTOMER FUNCTION =====================
function saveCustomer() {
  const name = document.getElementById("customerName").value.trim();
  const phone = document.getElementById("customerPhone").value.trim();
  const email = document.getElementById("customerEmail").value.trim();
  const address = document.getElementById("customerAddress").value.trim();

  if (!name || !phone || !email || !address) {
    alert("⚠️ Please fill out all fields before saving.");
    return;
  }

  // 🌐 Replace this later with your backend API call (Servlet or DB insert)
  console.log("✅ Customer saved:", { name, phone, email, address });

  // Temporarily store in localStorage (works until backend is connected)
  const customers = JSON.parse(localStorage.getItem("customers")) || [];
  customers.push({ name, phone, email, address });
  localStorage.setItem("customers", JSON.stringify(customers));

  alert("✅ Customer added successfully!");
  document.getElementById("customerForm").reset();
  const modal = bootstrap.Modal.getInstance(document.getElementById("addCustomerModal"));
  if (modal) modal.hide();

  // Reload customers in UI if you have a table
  if (typeof loadCustomers === "function") loadCustomers();
}



document.addEventListener('DOMContentLoaded', () => {
  const newBillBtn = document.getElementById('newBillBtn');
  if (newBillBtn) {
    newBillBtn.addEventListener('click', () => {
      alert('New Bill button clicked!'); // For testing
      // Later replace this with your modal opening code
    });
  }
});

document.addEventListener("DOMContentLoaded", function() {
    const loginPage = document.getElementById("login-page");
    const signupPage = document.getElementById("signup-page");
    const showSignup = document.getElementById("show-signup");
    const showLogin = document.getElementById("show-login");

    if (showSignup) {
        showSignup.addEventListener("click", function(e) {
            e.preventDefault();
            loginPage.classList.add("d-none");
            signupPage.classList.remove("d-none");
        });
    }

    if (showLogin) {
        showLogin.addEventListener("click", function(e) {
            e.preventDefault();
            signupPage.classList.add("d-none");
            loginPage.classList.remove("d-none");
        });
    }
});


document.addEventListener("DOMContentLoaded", function () {
  const toggleBtn = document.getElementById("themeToggle");
  const icon = toggleBtn.querySelector("i");
  const body = document.body;

  // Load theme from localStorage if available
  const savedTheme = localStorage.getItem("theme");
  if (savedTheme === "dark") {
    body.classList.add("dark-mode");
    icon.classList.replace("bi-moon", "bi-sun");
  }

  // Toggle when clicked
  toggleBtn.addEventListener("click", () => {
    body.classList.toggle("dark-mode");
    const isDark = body.classList.contains("dark-mode");

    // Switch icon
    if (isDark) {
      icon.classList.replace("bi-moon", "bi-sun");
      localStorage.setItem("theme", "dark");
    } else {
      icon.classList.replace("bi-sun", "bi-moon");
      localStorage.setItem("theme", "light");
    }
  });
});

document.addEventListener("DOMContentLoaded", function () {
  const saveBtn = document.getElementById("save-item");
  if (saveBtn) {
    saveBtn.addEventListener("click", () => {
      alert("✅ Save Item button clicked!");
    });
  }
});

document.addEventListener("DOMContentLoaded", () => {
  const labels = document.querySelectorAll("label.form-label");
  labels.forEach(label => {
    label.style.color = "#000";
    label.style.opacity = "1";
    label.style.visibility = "visible";
  });
});

    document.addEventListener("DOMContentLoaded", function() {

        // ✅ Save Item
        const saveItemBtn = document.getElementById("save-item");
        if (saveItemBtn) {
            saveItemBtn.addEventListener("click", function() {
                const name = document.getElementById("item-name").value.trim();
                const price = document.getElementById("item-price").value.trim();
                const stock = document.getElementById("item-stock").value.trim();

                if (!name || !price || !stock) {
                    alert("⚠️ Please fill all fields!");
                    return;
                }

                fetch("AddItemServlet", {
                    method: "POST",
                    headers: { "Content-Type": "application/x-www-form-urlencoded" },
                    body: `name=${encodeURIComponent(name)}&price=${encodeURIComponent(price)}&stock=${encodeURIComponent(stock)}`
                })
                .then(response => response.text())
                .then(data => {
                    alert("✅ Item saved successfully!");
                    document.getElementById("add-item-form").reset();
                    bootstrap.Modal.getInstance(document.getElementById("addItemModal")).hide();
                })
                .catch(error => {
                    console.error("Error:", error);
                    alert("❌ Failed to save item! Check server console for details.");
                });
            });
        }

        // Save Customer
        const saveCustomerBtn = document.getElementById("save-customer");
        if (saveCustomerBtn) {
            saveCustomerBtn.addEventListener("click", function() {
                const name = document.getElementById("customer-name").value.trim();
                const contact = document.getElementById("customer-contact").value.trim();
                const address = document.getElementById("customer-address").value.trim();

                if (!name || !contact || !address) {
                    alert("⚠️ Please fill all fields!");
                    return;
                }

                fetch("AddCustomerServlet", {
                    method: "POST",
                    headers: { "Content-Type": "application/x-www-form-urlencoded" },
                    body: `name=${encodeURIComponent(name)}&contact=${encodeURIComponent(contact)}&address=${encodeURIComponent(address)}`
                })
                .then(response => response.text())
                .then(data => {
                    alert("✅ Customer saved successfully!");
                    document.getElementById("add-customer-form").reset();
                    bootstrap.Modal.getInstance(document.getElementById("addCustomerModal")).hide();
                })
                .catch(error => {
                    console.error("Error:", error);
                    alert("❌ Failed to save customer! Check server console for details.");
                });
            });
        }
    });

document.addEventListener("DOMContentLoaded", function () {
  const navLinks = document.querySelectorAll(".nav-link[data-page], button[data-page]");
  const pages = document.querySelectorAll(".page-content");

  function showPage(pageId) {
    pages.forEach(page => page.classList.add("d-none"));
    const activePage = document.getElementById(pageId);
    if (activePage) {
      activePage.classList.remove("d-none");
      console.log(`📄 Switched to: ${pageId}`);
    } else {
      console.warn(`⚠️ Page ID '${pageId}' not found`);
    }
  }

  navLinks.forEach(link => {
    link.addEventListener("click", function (e) {
      e.preventDefault();
      const pageId = this.getAttribute("data-page");
      showPage(pageId);
    });
  });

  showPage("dashboard-home");
});


document.addEventListener("input", (e) => {
  if (
    e.target.classList.contains("item-select") ||
    e.target.classList.contains("item-quantity")
  ) {
    updateBillTotals();
  }
});





window.addEventListener("load", () => {
  const revenueEl = document.getElementById("total-revenue");
  if (revenueEl) {
    const revenueCard = revenueEl.closest(".stat-card");
    if (revenueCard) revenueCard.remove();
  }

  const statMap = [
    { id: "total-bills", page: "view-bills" },
    { id: "total-customers", page: "customers" },
    { id: "total-items", page: "items" }
  ];

  statMap.forEach(({ id, page }) => {
    const el = document.getElementById(id);
    if (!el) return;
    const card = el.closest(".stat-card");
    const go = () => typeof showPage === "function" && showPage(page);
    [el, card].forEach((x) => {
      if (!x) return;
      x.style.cursor = "pointer";
      x.addEventListener("click", go);
    });
  });
});







document.getElementById("bill-form").addEventListener("submit", function(e) {
    e.preventDefault();

    const formData = new FormData();
    formData.append("customerName", document.getElementById("customerName").value);
    formData.append("customerMobile", document.getElementById("customerMobile").value);
    formData.append("date", document.getElementById("bill-date").value);
    formData.append("subtotal", document.getElementById("bill-subtotal").textContent);
    formData.append("gst", document.getElementById("bill-gst").textContent);
    formData.append("grand_total", document.getElementById("bill-total").textContent);
    formData.append("notes", document.getElementById("bill-notes").value);

    // Add items
    document.querySelectorAll(".bill-item").forEach(row => {
        const itemId = row.querySelector(".item-select").value;
        const qty = row.querySelector(".item-quantity").value;
        formData.append("item_id[]", itemId);
        formData.append("quantity[]", qty);
    });

    fetch("SaveBillServlet", {
        method: "POST",
        body: formData
    })
    .then(r => r.text())
    .then(msg => {
        alert(msg);
        this.reset();
        document.getElementById("bill-items").innerHTML = "";
        updateBillTotals();
        loadItemsForBill(); // reload item selects
    })
    .catch(err => alert("❌ Error saving bill: " + err));
});

loadItemsForBill(); // Load items into first select on page load

function loadBills() {
    const tbody = document.querySelector('#bills-table tbody');
    if (!tbody) {
        console.error("View Bills container not found!");
        return;
    }

    fetch('ViewBillsServlet')
        .then(response => response.text())
        .then(data => {
            // Inject rows into tbody
            tbody.innerHTML = data;
        })
        .catch(err => console.error('Error loading bills:', err));
}

// Call this when "View Bills" page is activated
document.querySelectorAll('[data-page="view-bills"]').forEach(btn => {
    btn.addEventListener('click', () => {
        loadBills();
    });
});



document.addEventListener('DOMContentLoaded', () => {
    if (document.querySelector('#view-bills').classList.contains('d-none') === false) {
        loadBills();
    }
});


async function loadTotalBills() {
    try {
        const response = await fetch("TotalBillsServlet");
        const count = await response.text();
        document.getElementById("total-bills").textContent = count;
    } catch (err) {
        console.error("Error loading total bills:", err);
    }
}

