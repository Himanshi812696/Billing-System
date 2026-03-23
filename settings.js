document.addEventListener("DOMContentLoaded", () => {
  // Load saved settings if exist
  loadSettings();

  // Profile form
  document.getElementById("profile-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const profileData = {
      username: document.getElementById("username").value,
      email: document.getElementById("email").value,
      businessName: document.getElementById("businessName").value,
      phone: document.getElementById("phone").value,
      address: document.getElementById("address").value
    };
    localStorage.setItem("profileSettings", JSON.stringify(profileData));
    showAlert("Profile settings saved successfully!", "success");
  });

  // Preferences form
  document.getElementById("preferences-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const preferences = {
      currency: document.getElementById("currency").value,
      dateFormat: document.getElementById("dateFormat").value,
      invoicePrefix: document.getElementById("invoicePrefix").value,
      theme: document.getElementById("theme").value
    };
    localStorage.setItem("preferencesSettings", JSON.stringify(preferences));
    showAlert("Preferences saved successfully!", "success");
  });

  // Password form
  document.getElementById("password-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const newPassword = document.getElementById("newPassword").value;
    if (newPassword.trim().length < 4) {
      showAlert("Password must be at least 4 characters long!", "warning");
      return;
    }
    showAlert("Password changed successfully!", "success");
    document.getElementById("password-form").reset();
  });
});

function loadSettings() {
  const profile = JSON.parse(localStorage.getItem("profileSettings") || "{}");
  document.getElementById("username").value = profile.username || "";
  document.getElementById("email").value = profile.email || "";
  document.getElementById("businessName").value = profile.businessName || "";
  document.getElementById("phone").value = profile.phone || "";
  document.getElementById("address").value = profile.address || "";

  const preferences = JSON.parse(localStorage.getItem("preferencesSettings") || "{}");
  document.getElementById("currency").value = preferences.currency || "₹";
  document.getElementById("dateFormat").value = preferences.dateFormat || "DD-MM-YYYY";
  document.getElementById("invoicePrefix").value = preferences.invoicePrefix || "INV-";
  document.getElementById("theme").value = preferences.theme || "light";
}

// Show alert message (Bootstrap-style)
function showAlert(message, type) {
  const alert = document.createElement("div");
  alert.className = `alert alert-${type} position-fixed top-0 start-50 translate-middle-x mt-3`;
  alert.style.zIndex = 2000;
  alert.textContent = message;
  document.body.appendChild(alert);
  setTimeout(() => alert.remove(), 3000);
}
