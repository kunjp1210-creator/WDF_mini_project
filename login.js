
document.addEventListener("DOMContentLoaded", () => {
  console.log("[v0] Login page initialized")

  initializeLoginForm()
  initializePasswordToggle()
  initializeDemoCredentials()
})

function initializeLoginForm() {
  const form = document.getElementById("login-form")
  const emailInput = document.getElementById("email")
  const passwordInput = document.getElementById("password")
  const loginBtn = document.getElementById("login-btn")
  const rememberCheckbox = document.getElementById("remember-me")

  console.log("[v0] Login form initialized")

  // Real-time validation
  emailInput.addEventListener("input", () => validateEmail(emailInput))
  emailInput.addEventListener("blur", () => validateEmail(emailInput))

  passwordInput.addEventListener("input", () => validatePassword(passwordInput))
  passwordInput.addEventListener("blur", () => validatePassword(passwordInput))

  // Form submission
  form.addEventListener("submit", async (e) => {
    e.preventDefault()

    const email = emailInput.value.trim()
    const password = passwordInput.value
    const remember = rememberCheckbox.checked

    console.log("[v0] Login form submitted", { email, remember })

    // Validate all fields
    const isEmailValid = validateEmail(emailInput)
    const isPasswordValid = validatePassword(passwordInput)

    if (!isEmailValid || !isPasswordValid) {
      console.log("[v0] Login form validation failed")
      shakeForm()
      return
    }

    if (form.hasAttribute("action")) {
      console.log("[v0] Submitting to server login.php")
      form.submit()
      return
    }

    // Show loading state
    showLoadingState(loginBtn)

    try {
      // Simulate login process
      const loginResult = await performLogin(email, password, remember)

      if (loginResult.success) {
        console.log("[v0] Login successful")
        showSuccessMessage("Login successful! Redirecting...")

        // Store user data
        storeUserData(loginResult.user, remember)

        // Redirect to home page after 1.5 seconds
        setTimeout(() => {
          window.location.href = "index.html"
        }, 1500)
      } else {
        console.log("[v0] Login failed:", loginResult.error)
        showError("login-form", loginResult.error)
        shakeForm()
      }
    } catch (error) {
      console.error("[v0] Login error:", error)
      showError("login-form", "An unexpected error occurred. Please try again.")
      shakeForm()
    } finally {
      hideLoadingState(loginBtn)
    }
  })
}

function validateEmail(input) {
  const email = input.value.trim()
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  const errorElement = document.getElementById("email-error")

  if (!email) {
    showFieldError(input, errorElement, "Email is required")
    return false
  }

  if (!emailRegex.test(email)) {
    showFieldError(input, errorElement, "Please enter a valid email address")
    return false
  }

  showFieldSuccess(input, errorElement)
  return true
}

function validatePassword(input) {
  const password = input.value
  const errorElement = document.getElementById("password-error")

  if (!password) {
    showFieldError(input, errorElement, "Password is required")
    return false
  }

  if (password.length < 6) {
    showFieldError(input, errorElement, "Password must be at least 6 characters")
    return false
  }

  showFieldSuccess(input, errorElement)
  return true
}

function showFieldError(input, errorElement, message) {
  input.classList.remove("success")
  input.classList.add("error")
  errorElement.textContent = message
  input.parentElement.classList.add("shake")

  setTimeout(() => {
    input.parentElement.classList.remove("shake")
  }, 500)
}

function showFieldSuccess(input, errorElement) {
  input.classList.remove("error")
  input.classList.add("success")
  errorElement.textContent = ""
}

function shakeForm() {
  const form = document.getElementById("login-form")
  form.classList.add("shake")
  setTimeout(() => {
    form.classList.remove("shake")
  }, 500)
}

function showLoadingState(button) {
  button.disabled = true
  button.querySelector(".btn-text").style.display = "none"
  button.querySelector(".btn-loading").style.display = "flex"
}

function hideLoadingState(button) {
  button.disabled = false
  button.querySelector(".btn-text").style.display = "inline"
  button.querySelector(".btn-loading").style.display = "none"
}

function showSuccessMessage(message) {
  const form = document.getElementById("login-form")
  const existingMessage = form.querySelector(".success-message")

  if (existingMessage) {
    existingMessage.remove()
  }

  const successDiv = document.createElement("div")
  successDiv.className = "success-message"
  successDiv.textContent = message

  form.insertBefore(successDiv, form.firstChild)
}

function showError(containerId, message) {
  const container = document.getElementById(containerId)
  const existingError = container.querySelector(".error-message.general")

  if (existingError) {
    existingError.remove()
  }

  const errorDiv = document.createElement("div")
  errorDiv.className = "error-message general"
  errorDiv.style.textAlign = "center"
  errorDiv.style.marginBottom = "1rem"
  errorDiv.style.padding = "1rem"
  errorDiv.style.backgroundColor = "rgba(220, 53, 69, 0.1)"
  errorDiv.style.borderRadius = "8px"
  errorDiv.style.border = "1px solid var(--error-color)"
  errorDiv.textContent = message

  container.insertBefore(errorDiv, container.firstChild)

  // Remove error after 5 seconds
  setTimeout(() => {
    if (errorDiv.parentNode) {
      errorDiv.remove()
    }
  }, 5000)
}

async function performLogin(email, password, remember) {
  // Simulate API call delay
  await new Promise((resolve) => setTimeout(resolve, 1500))

  // Demo credentials and validation
  const validCredentials = [
    { email: "demo@cricketnetwork.com", password: "Demo123!", name: "Demo User" },
    { email: "admin@cricketnetwork.com", password: "Admin123!", name: "Admin User" },
    { email: "user@example.com", password: "User123!", name: "Test User" },
  ]

  const user = validCredentials.find(
    (cred) => cred.email.toLowerCase() === email.toLowerCase() && cred.password === password,
  )

  if (user) {
    return {
      success: true,
      user: {
        email: user.email,
        name: user.name,
        initial: user.name.charAt(0).toUpperCase(),
        loginTime: new Date().toISOString(),
      },
    }
  } else {
    return {
      success: false,
      error: "Invalid email or password. Please check your credentials and try again.",
    }
  }
}

function storeUserData(user, remember) {
  const sessionObj = {
    ...user,
    isLoggedIn: true,
    rememberMe: remember,
  }

  const storage = remember ? localStorage : sessionStorage
  storage.setItem("cricketNetworkUser", JSON.stringify(sessionObj))

  setCookie("cricketNetworkSession", JSON.stringify(sessionObj), remember ? 30 : 0)

  console.log("[v0] User data stored:", user.name)
}

function initializePasswordToggle() {
  const passwordInput = document.getElementById("password")
  const toggleButton = document.getElementById("password-toggle")

  toggleButton.addEventListener("click", () => {
    const isPassword = passwordInput.type === "password"

    passwordInput.type = isPassword ? "text" : "password"
    toggleButton.classList.toggle("active", isPassword)

    // Update aria-label for accessibility
    toggleButton.setAttribute("aria-label", isPassword ? "Hide password" : "Show password")

    console.log("[v0] Password visibility toggled:", isPassword ? "shown" : "hidden")
  })
}

function initializeDemoCredentials() {
  const demoBtn = document.getElementById("demo-fill")
  const emailInput = document.getElementById("email")
  const passwordInput = document.getElementById("password")

  demoBtn.addEventListener("click", () => {
    emailInput.value = "demo@cricketnetwork.com"
    passwordInput.value = "Demo123!"

    // Trigger validation
    validateEmail(emailInput)
    validatePassword(passwordInput)

    console.log("[v0] Demo credentials filled")

    // Add visual feedback
    demoBtn.textContent = "Credentials Filled!"
    demoBtn.style.background = "var(--success-color)"

    setTimeout(() => {
      demoBtn.textContent = "Use Demo Credentials"
      demoBtn.style.background = "var(--primary-color)"
    }, 2000)
  })
}

// Check if user is already logged in
function checkExistingLogin() {
  const storageData = localStorage.getItem("cricketNetworkUser") || sessionStorage.getItem("cricketNetworkUser")
  const cookieData = getCookie("cricketNetworkSession")

  const rawData = storageData || cookieData
  if (rawData) {
    try {
      const user = JSON.parse(rawData)
      if (user.isLoggedIn) {
        console.log("[v0] User already logged in (cookie/storage), redirecting to home")
        window.location.href = "index.html"
        return
      }
    } catch (error) {
      console.error("[v0] Error parsing stored user data:", error)
      localStorage.removeItem("cricketNetworkUser")
      sessionStorage.removeItem("cricketNetworkUser")
      deleteCookie("cricketNetworkSession")
    }
  }
}

// Check for existing login on page load
checkExistingLogin()

console.log("[v0] Login page fully loaded with all functionality")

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
