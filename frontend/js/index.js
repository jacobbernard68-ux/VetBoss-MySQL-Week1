// ── NAVBAR ────────────────────────────────────────────────────────────────────

function toggleMenu() {
  const menu   = document.getElementById("navMenu");
  const toggle = document.getElementById("menuToggle");

  menu.classList.toggle("active");

  if (menu.classList.contains("active")) {
    toggle.textContent = "✕";
  } else {
    toggle.textContent = "☰";
  }
}

function closeMenu() {
  const menu   = document.getElementById("navMenu");
  const toggle = document.getElementById("menuToggle");

  if (menu) menu.classList.remove("active");
  if (toggle) toggle.textContent = "☰";
}

document.querySelectorAll(".nav-links a").forEach(function (link) {
  link.addEventListener("click", function () {
    closeMenu();
  });
});

window.addEventListener("scroll", function () {
  const navbar = document.querySelector(".navbar");

  if (window.scrollY > 50) {
    navbar.classList.add("navbar-floating");
  } else {
    navbar.classList.remove("navbar-floating");
  }
});

// Show the logged-in student in the navbar, with a My Classes link in .nav-links
function showLoggedInUser(user) {
  const logo = document.querySelector(".logo");
  if (logo && user && user.first_name && user.last_name) {
    logo.textContent = user.first_name + " " + user.last_name + " | VetBoss Academy";
  }

  const navLinks = document.querySelector(".nav-links");
  if (!navLinks || document.getElementById("dashboard-link")) return;

  const item = document.createElement("li");
  const link = document.createElement("a");
  link.id = "dashboard-link";
  link.href = "dashboard.html";
  link.textContent = "My Classes";
  link.addEventListener("click", function () {
    closeMenu();
  });
  item.appendChild(link);
  navLinks.appendChild(item);
}

function showSavedUser() {
  // The pre-built login handler saves the name in these two keys.
  const firstName = localStorage.getItem("first_name");
  const lastName = localStorage.getItem("last_name");
  if (firstName && lastName) {
    showLoggedInUser({ first_name: firstName, last_name: lastName });
    return;
  }

  const stored = localStorage.getItem("vetboss_user");
  if (!stored) return;

  try {
    const user = JSON.parse(stored);
    if (user && user.first_name && user.last_name) {
      showLoggedInUser(user);
      return;
    }
    localStorage.removeItem("vetboss_user");
  } catch (error) {
    localStorage.removeItem("vetboss_user");
  }
}

showSavedUser();

// ── SECTION LOADER ────────────────────────────────────────────────────────────

function loadSection(elementId, filePath) {
  return fetch(filePath)
    .then(function (response) {
      if (!response.ok) {
        throw new Error("Failed to load " + filePath);
      }
      return response.text();
    })
    .then(function (data) {
      document.getElementById(elementId).innerHTML = data;

      // After loading, attach event listeners for forms
      if (elementId === "auth-section") {
        attachAuthListeners();
      } else if (elementId === "contact-section") {
        attachContactListener();
      }
    })
    .catch(function (error) {
      console.log("Error loading section:", error);
    });
}

Promise.all([
  loadSection("hero-section",     "sections/hero.html"),
  loadSection("features-section", "sections/features.html"),
  loadSection("auth-section",     "sections/auth.html"),
  loadSection("contact-section",  "sections/contact.html"),
  loadSection("cta-section",      "sections/cta.html")
]).then(function () {
  // Direct links such as index.html#contact-section should land on that section
  // after the section HTML has been inserted.
  if (!window.location.hash) return;

  const target = document.getElementById(window.location.hash.slice(1));
  if (target) {
    target.scrollIntoView({ behavior: "smooth" });
  }
});

// ── AUTH FORMS ────────────────────────────────────────────────────────────────

function attachAuthListeners() {
  const signupForm = document.getElementById("signup-form");
  const loginForm = document.getElementById("login-form");

  if (signupForm) {
    signupForm.addEventListener("submit", function (event) {
      event.preventDefault();

      const first_name = document.getElementById("signup-firstname").value.trim();
      const last_name  = document.getElementById("signup-lastname").value.trim();
      const email      = document.getElementById("signup-email").value.trim();
      const password   = document.getElementById("signup-password").value;

      if (password.length < 8) {
        alert("Password must be at least 8 characters long.");
        return;
      }

      const specialCharPattern = /[!@#$%]/;
      if (!specialCharPattern.test(password)) {
        alert("Password must include at least one special character: ! @ # $ %");
        return;
      }

      fetch("http://localhost:3000/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          first_name: first_name,
          last_name: last_name,
          email: email,
          password: password
        })
      })
        .then(function (response) {
          return response.json();
        })
        .then(function (data) {
          if (data.message) {
            localStorage.setItem("first_name", first_name);
            localStorage.setItem("last_name", last_name);
            alert("Account created! Welcome, " + first_name + "! You can now log in.");
            signupForm.reset();
          } else {
            alert("Error: " + data.error);
          }
        })
        .catch(function (error) {
          alert("Could not connect to the server. Make sure npm run dev is running.");
          console.error("Signup error:", error);
        });
    });
  }

  if (loginForm) {
    loginForm.addEventListener("submit", function (event) {
      event.preventDefault();

      const email = document.getElementById("login-email").value.trim();
      const password = document.getElementById("login-password").value;

      if (password.length < 8) {
        alert("Password must be at least 8 characters long.");
        return;
      }

      const specialCharPattern = /[!@#$%]/;
      if (!specialCharPattern.test(password)) {
        alert("Password must include at least one special character: ! @ # $ %");
        return;
      }

      fetch("http://localhost:3000/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email, password: password })
      })
        .then(function (response) {
          return response.json();
        })
        .then(function (data) {
          if (data.message) {
            localStorage.setItem("first_name", data.first_name);
            localStorage.setItem("last_name", data.last_name);
            showLoggedInUser(data);
            alert("Login successful! Welcome back, " + data.first_name + "!");
            loginForm.reset();
          } else {
            alert("Error: " + data.error);
          }
        })
        .catch(function (error) {
          alert("Could not connect to the server. Make sure npm run dev is running.");
          console.error("Login error:", error);
        });
    });
  }
}

// ── CONTACT FORM ──────────────────────────────────────────────────────────────

function attachContactListener() {
  const contactForm = document.getElementById("contact-form");

  if (contactForm) {
    contactForm.addEventListener("submit", function (event) {
      event.preventDefault();

      const formData = {
        name:     document.getElementById("contact-name").value.trim(),
        email:    document.getElementById("contact-email").value.trim(),
        interest: document.getElementById("contact-interest").value,
        message:  document.getElementById("contact-message").value.trim()
      };

      // Contact form is not connected to the backend yet
      // This will be wired up in a future lesson
      console.log("Contact Form Data:", formData);
      alert("Message sent successfully! We will get back to you soon.");
      contactForm.reset();
    });
  }
}
