const BACKEND_URL = "http://localhost:3000";

// Read the saved login. Missing or damaged data should not crash the page.
function getStoredUser() {
  var stored = localStorage.getItem("vetboss_user");

  if (stored) {
    try {
      var parsed = JSON.parse(stored);
      if (parsed && parsed.first_name && parsed.last_name) {
        return parsed;
      }
      localStorage.removeItem("vetboss_user");
    } catch (error) {
      localStorage.removeItem("vetboss_user");
    }
    return null;
  }

  // The pre-built login handler saves the name in these two keys instead of vetboss_user.
  var firstName = localStorage.getItem("first_name");
  var lastName = localStorage.getItem("last_name");
  if (firstName && lastName) {
    return { first_name: firstName, last_name: lastName };
  }

  return null;
}

var userData = getStoredUser();

// Redirect if not logged in, then stop so the rest of the page does not run
if (!userData) {
  window.location.href = "index.html";
} else {
  startDashboard();
}

// Browser Back after Log Out can restore this page from cache.
// Re-check storage and send the student home if they are logged out.
window.addEventListener("pageshow", function () {
  if (!getStoredUser()) {
    // Defer the redirect. Some browsers ignore navigation during a Back restore.
    setTimeout(function () {
      window.location.replace("index.html");
    }, 0);
  }
});

function startDashboard() {
  var fullName = userData.first_name + " " + userData.last_name;

  // Show name in navbar
  var dashboardUser = document.getElementById("dashboard-user");
  if (dashboardUser) {
    dashboardUser.textContent = fullName;
  }

  // Personalize welcome heading
  var welcomeHeading = document.getElementById("welcome-heading");
  if (welcomeHeading) {
    welcomeHeading.textContent = "Welcome back, " + userData.first_name + "!";
  }

  loadClasses();
}

// ── MY CLASSES ────────────────────────────────────────────────────────────────

function loadClasses() {
  fetch(BACKEND_URL + "/enrollments")
    .then(function (response) { return response.json(); })
    .then(function (data) {
      var userClasses = data.filter(function (e) {
        return e.first_name === userData.first_name && e.last_name === userData.last_name;
      });

      var content = document.getElementById("classes-content");

      if (userClasses.length === 0) {
        content.innerHTML = '<p class="no-classes">No classes found. Please contact the school office.</p>';
        return;
      }

      var html = '<table class="classes-table"><thead><tr><th>Class</th><th>Professor</th></tr></thead><tbody>';
      userClasses.forEach(function (cls) {
        html += "<tr><td>" + escapeHtml(cls.class_name) + "</td><td>" + escapeHtml(cls.teacher_name) + "</td></tr>";
      });
      html += "</tbody></table>";
      content.innerHTML = html;
    })
    .catch(function () {
      document.getElementById("classes-content").innerHTML =
        '<p class="error-text">Could not load classes. Make sure the server is running.</p>';
    });
}

// ── HELPERS ───────────────────────────────────────────────────────────────────

function escapeHtml(value) {
  if (value === null || value === undefined) return "";
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function logout() {
  localStorage.removeItem("vetboss_user");
  localStorage.removeItem("first_name");
  localStorage.removeItem("last_name");
  window.location.href = "index.html";
}
