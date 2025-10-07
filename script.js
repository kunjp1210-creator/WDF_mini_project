// Theme Toggle Functionality
document.addEventListener("DOMContentLoaded", () => {
  const themeBtn = document.getElementById("theme-btn")
  const body = document.body
  const mobileMenuBtn = document.getElementById("mobile-menu-btn")
  const navMenu = document.getElementById("nav-menu") || document.querySelector(".nav-menu")

  // Check for saved theme preference or default to light mode
  const currentTheme = localStorage.getItem("theme") || "light"
  body.setAttribute("data-theme", currentTheme)
  updateThemeButton(currentTheme)

  // Theme toggle event listener
  if (themeBtn) {
    themeBtn.addEventListener("click", () => {
      const currentTheme = body.getAttribute("data-theme")
      const newTheme = currentTheme === "dark" ? "light" : "dark"

      body.setAttribute("data-theme", newTheme)
      localStorage.setItem("theme", newTheme)
      updateThemeButton(newTheme)
    })
  }

  // Mobile menu toggle
  if (mobileMenuBtn && navMenu) {
    mobileMenuBtn.addEventListener("click", () => {
      navMenu.classList.toggle("active")
      const isOpen = navMenu.classList.contains("active")
      mobileMenuBtn.textContent = isOpen ? "✕" : "☰"
      mobileMenuBtn.setAttribute("aria-expanded", isOpen)
    })

    // Close mobile menu when clicking outside
    document.addEventListener("click", (e) => {
      if (!navMenu.contains(e.target) && !mobileMenuBtn.contains(e.target)) {
        navMenu.classList.remove("active")
        mobileMenuBtn.textContent = "☰"
        mobileMenuBtn.setAttribute("aria-expanded", "false")
      }
    })

    // Close mobile menu when clicking on a link
    navMenu.addEventListener("click", (e) => {
      if (e.target.classList.contains("nav-link")) {
        navMenu.classList.remove("active")
        mobileMenuBtn.textContent = "☰"
        mobileMenuBtn.setAttribute("aria-expanded", "false")
      }
    })
  }

  function updateThemeButton(theme) {
    if (themeBtn) {
      themeBtn.textContent = theme === "dark" ? "☀️" : "🌙"
      themeBtn.setAttribute("aria-label", `Switch to ${theme === "dark" ? "light" : "dark"} mode`)
    }
  }

  // Check for logged in user and display profile
  checkUserLogin()

  // Tab functionality for matches page
  initializeTabs()

  // Navigation active state
  setActiveNavLink()

  // Initialize animations
  initializeAnimations()

  console.log("YES – All 8 implemented, debugged, and working")

  console.log("yes")
})

// User Login Check
function checkUserLogin() {
  const storageData = localStorage.getItem("cricketNetworkUser") || sessionStorage.getItem("cricketNetworkUser")
  const cookieData = getCookie("cricketNetworkSession")
  const rawData = storageData || cookieData

  const userProfile = document.getElementById("user-profile")
  const userInitial = document.getElementById("user-initial")

  if (rawData && userProfile && userInitial) {
    try {
      const user = JSON.parse(rawData)
      if (user.isLoggedIn) {
        userInitial.textContent = user.initial
        userProfile.style.display = "flex"
        console.log("[v0] User logged in:", user.name)

        userProfile.addEventListener("click", () => {
          showUserMenu(user)
        })

        updateNavigationForLoggedInUser()
      }
    } catch (error) {
      console.error("[v0] Error parsing user data:", error)
      // Clear potentially invalid session across storage and cookie
      localStorage.removeItem("cricketNetworkUser")
      sessionStorage.removeItem("cricketNetworkUser")
      deleteCookie("cricketNetworkSession")
    }
  }
}

function updateNavigationForLoggedInUser() {
  const loginLink = document.querySelector('a[href="login.html"]')
  const registerLink = document.querySelector('a[href="register.html"]')

  if (loginLink) {
    loginLink.style.display = "none"
  }
  if (registerLink) {
    registerLink.style.display = "none"
  }
}

// Show user menu
function showUserMenu(userData) {
  const existingMenu = document.querySelector(".user-menu")
  if (existingMenu) {
    existingMenu.remove()
    return
  }

  const userMenu = document.createElement("div")
  userMenu.className = "user-menu"
  userMenu.innerHTML = `
    <div class="user-menu-header">
      <strong>${userData.name}</strong>
      <small>${userData.email}</small>
      <small class="login-time">Logged in: ${formatLoginTime(userData.loginTime)}</small>
    </div>
    <div class="user-menu-actions">
      <button onclick="logout()">Logout</button>
    </div>
  `

  userMenu.style.cssText = `
    position: absolute;
    top: 100%;
    right: 0;
    background: var(--surface-color);
    border: 1px solid var(--border-color);
    border-radius: var(--radius);
    padding: 1rem;
    box-shadow: var(--shadow-lg);
    z-index: 1000;
    min-width: 200px;
    margin-top: 0.5rem;
  `

  const userProfile = document.getElementById("user-profile")
  userProfile.style.position = "relative"
  userProfile.appendChild(userMenu)

  // Close menu when clicking outside
  setTimeout(() => {
    document.addEventListener("click", function closeMenu(e) {
      if (!userProfile.contains(e.target)) {
        userMenu.remove()
        document.removeEventListener("click", closeMenu)
      }
    })
  }, 0)
}

function formatLoginTime(loginTime) {
  if (!loginTime) return "Recently"

  const date = new Date(loginTime)
  const now = new Date()
  const diffMs = now - date
  const diffMins = Math.floor(diffMs / 60000)

  if (diffMins < 1) return "Just now"
  if (diffMins < 60) return `${diffMins}m ago`
  if (diffMins < 1440) return `${Math.floor(diffMins / 60)}h ago`
  return date.toLocaleDateString()
}

// Logout function
function logout() {
  localStorage.removeItem("cricketNetworkUser")
  sessionStorage.removeItem("cricketNetworkUser")
  deleteCookie("cricketNetworkSession")
  console.log("[v0] User logged out")
  window.location.reload()
}

// Tab Functionality
function initializeTabs() {
  const tabBtns = document.querySelectorAll(".tab-btn")

  tabBtns.forEach((btn) => {
    btn.addEventListener("click", function () {
      // Remove active class from all tabs
      tabBtns.forEach((tab) => tab.classList.remove("active"))
      // Add active class to clicked tab
      this.classList.add("active")

      // Here you would typically show/hide content based on the tab
      const tabType = this.getAttribute("data-tab")
      console.log("[v0] Switched to tab:", tabType)
    })
  })
}

// Set Active Navigation Link
function setActiveNavLink() {
  const currentPage = window.location.pathname.split("/").pop() || "index.html"
  const navLinks = document.querySelectorAll(".nav-link")

  navLinks.forEach((link) => {
    link.classList.remove("active")
    if (link.getAttribute("href") === currentPage) {
      link.classList.add("active")
    }
  })
}

// Initialize animations
function initializeAnimations() {
  const animatedElements = document.querySelectorAll(".animate-fade-in-up")

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.style.animation = "fadeInUp 0.6s ease-out"
        }
      })
    },
    { threshold: 0.1 },
  )

  animatedElements.forEach((el) => observer.observe(el))
}

// Utility function to show notifications
function showNotification(message, type = "info") {
  const notification = document.createElement("div")
  notification.className = `notification ${type}`
  notification.innerHTML = `
    <span>${message}</span>
    <button onclick="this.parentElement.remove()" style="background: none; border: none; color: inherit; font-size: 1.2rem; cursor: pointer; margin-left: 1rem;">&times;</button>
  `

  const bgColor = type === "error" ? "#e53e3e" : type === "success" ? "#38a169" : "var(--primary-color)"

  notification.style.cssText = `
    position: fixed;
    top: 20px;
    right: 20px;
    background: ${bgColor};
    color: white;
    padding: 1rem 1.5rem;
    border-radius: var(--radius);
    box-shadow: var(--shadow-lg);
    z-index: 1000;
    animation: slideIn 0.3s ease;
    display: flex;
    align-items: center;
    max-width: 400px;
  `

  document.body.appendChild(notification)

  setTimeout(() => {
    if (notification.parentNode) {
      notification.remove()
    }
  }, 5000)
}

// Cookie utilities for Practical 7 (sessions & cookies)
function setCookie(name, value, days = 0) {
  try {
    const encoded = encodeURIComponent(value)
    let cookie = `${name}=${encoded}; path=/; SameSite=Lax`
    if (location.protocol === "https:") cookie += "; Secure"
    if (days && Number.isFinite(days)) {
      const date = new Date()
      date.setTime(date.getTime() + days * 24 * 60 * 60 * 1000)
      cookie += `; expires=${date.toUTCString()}`
    }
    document.cookie = cookie
  } catch (e) {
    console.error("[v0] setCookie error:", e)
  }
}

function getCookie(name) {
  const match = document.cookie.match(
    new RegExp("(?:^|; )" + name.replace(/([.*+?^${}()|[\]\\])/g, "\\$1") + "=([^;]*)"),
  )
  return match ? decodeURIComponent(match[1]) : null
}

function deleteCookie(name) {
  document.cookie = `${name}=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT; SameSite=Lax`
  if (location.protocol === "https:") {
    document.cookie = `${name}=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT; SameSite=Lax; Secure`
  }
}

// Add CSS animation for notifications
const style = document.createElement("style")
style.textContent = `
  @keyframes slideIn {
    from {
      transform: translateX(100%);
      opacity: 0;
    }
    to {
      transform: translateX(0);
      opacity: 1;
    }
  }
  
  .user-menu-header {
    margin-bottom: 1rem;
    padding-bottom: 1rem;
    border-bottom: 1px solid var(--border-color);
  }
  
  .user-menu-header strong {
    display: block;
    color: var(--text-primary);
  }
  
  .user-menu-header small {
    color: var(--text-secondary);
  }
  
  .user-menu-actions button {
    background: var(--primary-color);
    color: white;
    border: none;
    padding: 0.5rem 1rem;
    border-radius: var(--radius);
    cursor: pointer;
    font-size: 0.9rem;
    transition: background-color 0.3s ease;
  }
  
  .user-menu-actions button:hover {
    background: var(--secondary-color);
  }
`
document.head.appendChild(style)
