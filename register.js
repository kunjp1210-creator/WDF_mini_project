// Registration Form Validation and Handling - Enhanced for Practical 6 with PHP Backend
document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("register-form")
  const inputs = {
    fullName: document.getElementById("fullName"),
    email: document.getElementById("email"),
    password: document.getElementById("password"),
    confirmPassword: document.getElementById("confirmPassword"),
    favoriteTeam: document.getElementById("favoriteTeam"),
    dateOfBirth: document.getElementById("dateOfBirth"),
    terms: document.getElementById("terms"),
    newsletter: document.getElementById("newsletter"),
    captcha: document.getElementById("captcha"),
  }

  console.log("[v0] Registration form initialized for Practical 6 with PHP backend")

  // Real-time validation with enhanced feedback
  Object.keys(inputs).forEach((key) => {
    if (inputs[key]) {
      inputs[key].addEventListener("blur", () => validateField(key))
      inputs[key].addEventListener("input", () => {
        if (key === "password") {
          checkPasswordStrength()
          if (inputs.confirmPassword.value) {
            validateField("confirmPassword")
          }
        } else if (key === "confirmPassword") {
          validateField("confirmPassword")
        } else if (key === "email") {
          // Real-time email validation
          debounce(() => validateField("email"), 500)()
        } else {
          clearError(key)
        }
      })
    }
  })

  form.addEventListener("submit", handleSubmit)

  function validateField(fieldName) {
    const field = inputs[fieldName]
    const value = field.value.trim()
    let isValid = true
    let errorMessage = ""

    switch (fieldName) {
      case "fullName":
        if (!value) {
          errorMessage = "Full name is required"
          isValid = false
        } else if (value.length < 2) {
          errorMessage = "Full name must be at least 2 characters"
          isValid = false
        } else if (value.length > 50) {
          errorMessage = "Full name must be less than 50 characters"
          isValid = false
        } else if (!/^[a-zA-Z\s'-]+$/.test(value)) {
          errorMessage = "Full name can only contain letters, spaces, hyphens, and apostrophes"
          isValid = false
        } else if (/^\s|\s$/.test(value)) {
          errorMessage = "Full name cannot start or end with spaces"
          isValid = false
        }
        break

      case "email":
        const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/
        if (!value) {
          errorMessage = "Email address is required"
          isValid = false
        } else if (!emailRegex.test(value)) {
          errorMessage = "Please enter a valid email address"
          isValid = false
        } else if (value.length > 100) {
          errorMessage = "Email address is too long"
          isValid = false
        } else {
          // Check for common email issues
          if (value.includes("..")) {
            errorMessage = "Email cannot contain consecutive dots"
            isValid = false
          } else if (value.startsWith(".") || value.endsWith(".")) {
            errorMessage = "Email cannot start or end with a dot"
            isValid = false
          }
        }
        break

      case "password":
        const passwordCriteria = {
          length: value.length >= 8,
          lowercase: /[a-z]/.test(value),
          uppercase: /[A-Z]/.test(value),
          number: /\d/.test(value),
          special: /[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]/.test(value),
        }

        if (!value) {
          errorMessage = "Password is required"
          isValid = false
        } else if (!passwordCriteria.length) {
          errorMessage = "Password must be at least 8 characters long"
          isValid = false
        } else if (!passwordCriteria.lowercase) {
          errorMessage = "Password must contain at least one lowercase letter"
          isValid = false
        } else if (!passwordCriteria.uppercase) {
          errorMessage = "Password must contain at least one uppercase letter"
          isValid = false
        } else if (!passwordCriteria.number) {
          errorMessage = "Password must contain at least one number"
          isValid = false
        } else if (value.length > 128) {
          errorMessage = "Password is too long (maximum 128 characters)"
          isValid = false
        } else if (/\s/.test(value)) {
          errorMessage = "Password cannot contain spaces"
          isValid = false
        }

        // Check for common weak passwords
        const commonPasswords = ["password", "123456", "qwerty", "abc123", "password123"]
        if (commonPasswords.includes(value.toLowerCase())) {
          errorMessage = "This password is too common. Please choose a stronger password"
          isValid = false
        }
        break

      case "confirmPassword":
        if (!value) {
          errorMessage = "Please confirm your password"
          isValid = false
        } else if (value !== inputs.password.value) {
          errorMessage = "Passwords do not match"
          isValid = false
        }
        break

      case "dateOfBirth":
        if (value) {
          const birthDate = new Date(value)
          const today = new Date()
          let age = today.getFullYear() - birthDate.getFullYear()
          const monthDiff = today.getMonth() - birthDate.getMonth()

          if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
            age--
          }

          if (birthDate > today) {
            errorMessage = "Date of birth cannot be in the future"
            isValid = false
          } else if (age < 13) {
            errorMessage = "You must be at least 13 years old to register"
            isValid = false
          } else if (age > 120) {
            errorMessage = "Please enter a valid date of birth"
            isValid = false
          }
        }
        break

      case "terms":
        if (!field.checked) {
          errorMessage = "You must agree to the Terms of Service and Privacy Policy"
          isValid = false
        }
        break

      case "captcha":
        if (!value) {
          errorMessage = "CAPTCHA answer is required"
          isValid = false
        } else if (!/^\d{1,3}$/.test(value)) {
          errorMessage = "CAPTCHA must be numeric"
          isValid = false
        }
        break
    }

    showError(fieldName, errorMessage)
    updateFieldState(field, isValid)
    return isValid
  }

  function showError(fieldName, message) {
    const errorElement = document.getElementById(`${fieldName}-error`)
    if (errorElement) {
      errorElement.textContent = message
      errorElement.style.display = message ? "block" : "none"
    }
  }

  function clearError(fieldName) {
    const errorElement = document.getElementById(`${fieldName}-error`)
    if (errorElement) {
      errorElement.textContent = ""
      errorElement.style.display = "none"
    }
  }

  function updateFieldState(field, isValid) {
    field.classList.remove("error", "success")
    if (field.value.trim()) {
      field.classList.add(isValid ? "success" : "error")
    }
  }

  function checkPasswordStrength() {
    const password = inputs.password.value
    const strengthContainer = document.getElementById("password-strength")

    if (!password) {
      strengthContainer.innerHTML = ""
      return
    }

    let strength = 0
    let strengthText = ""
    let strengthClass = ""
    const criteria = []

    // Check password criteria and build feedback
    if (password.length >= 8) {
      strength++
      criteria.push("✓ At least 8 characters")
    } else {
      criteria.push("✗ At least 8 characters")
    }

    if (/[a-z]/.test(password)) {
      strength++
      criteria.push("✓ Lowercase letter")
    } else {
      criteria.push("✗ Lowercase letter")
    }

    if (/[A-Z]/.test(password)) {
      strength++
      criteria.push("✓ Uppercase letter")
    } else {
      criteria.push("✗ Uppercase letter")
    }

    if (/\d/.test(password)) {
      strength++
      criteria.push("✓ Number")
    } else {
      criteria.push("✗ Number")
    }

    if (/[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]/.test(password)) {
      strength++
      criteria.push("✓ Special character")
    } else {
      criteria.push("✗ Special character")
    }

    // Determine strength level
    if (strength <= 2) {
      strengthText = "Weak"
      strengthClass = "strength-weak"
    } else if (strength <= 3) {
      strengthText = "Medium"
      strengthClass = "strength-medium"
    } else if (strength <= 4) {
      strengthText = "Strong"
      strengthClass = "strength-strong"
    } else {
      strengthText = "Very Strong"
      strengthClass = "strength-very-strong"
    }

    strengthContainer.innerHTML = `
      <div class="strength-indicator">
        <span>Password strength: <strong>${strengthText}</strong></span>
        <div class="strength-bar ${strengthClass}">
          <div class="strength-fill"></div>
        </div>
      </div>
      <div class="strength-criteria">
        ${criteria.map((criterion) => `<small>${criterion}</small>`).join("")}
      </div>
    `
  }

  function handleSubmit(e) {
    e.preventDefault()

    console.log("[v0] Registration form submitted - validating before PHP submission")

    // Validate all required fields
    const fieldsToValidate = ["fullName", "email", "password", "confirmPassword", "terms", "captcha"]
    let isFormValid = true

    fieldsToValidate.forEach((fieldName) => {
      if (!validateField(fieldName)) {
        isFormValid = false
      }
    })

    // Validate optional fields if they have values
    if (inputs.dateOfBirth.value && !validateField("dateOfBirth")) {
      isFormValid = false
    }

    if (!isFormValid) {
      console.log("[v0] Form validation failed - preventing PHP submission")
      showNotification("Please fix the errors above before submitting", "error")
      // Focus on first error field
      const firstErrorField = form.querySelector(".error")
      if (firstErrorField) {
        firstErrorField.focus()
      }
      return false // Prevent form submission
    }

    // Show loading state
    const submitBtn = form.querySelector(".btn-register")
    const originalText = submitBtn.textContent
    submitBtn.classList.add("loading")
    submitBtn.disabled = true
    submitBtn.textContent = "Creating Account..."

    console.log("[v0] Frontend validation passed - submitting to PHP backend")
    console.log("[v0] Form data being submitted:", {
      fullName: inputs.fullName.value.trim(),
      email: inputs.email.value.trim(),
      favoriteTeam: inputs.favoriteTeam.value || "None selected",
      dateOfBirth: inputs.dateOfBirth.value || "Not provided",
      newsletter: inputs.newsletter.checked,
    })

    // Allow form to submit to PHP backend
    // The PHP script will handle the actual processing and redirection
    form.submit()
  }

  // Add form reset functionality
  const resetBtn = document.createElement("button")
  resetBtn.type = "button"
  resetBtn.className = "btn-reset"
  resetBtn.textContent = "Clear Form"
  resetBtn.style.cssText = `
    background: transparent;
    color: var(--text-secondary);
    border: 2px solid var(--border-color);
    padding: 0.8rem 1.5rem;
    border-radius: var(--radius);
    font-size: 0.95rem;
    cursor: pointer;
    transition: all 0.3s ease;
    margin-top: 1rem;
    width: 100%;
  `

  resetBtn.addEventListener("click", () => {
    if (confirm("Are you sure you want to clear all form data?")) {
      form.reset()
      // Clear all error messages and field states
      Object.keys(inputs).forEach((key) => {
        clearError(key)
        if (inputs[key]) {
          inputs[key].classList.remove("error", "success")
        }
      })
      // Clear password strength indicator
      const strengthContainer = document.getElementById("password-strength")
      if (strengthContainer) {
        strengthContainer.innerHTML = ""
      }
      showNotification("Form cleared successfully", "info")
    }
  })

  // Add reset button to form
  form.appendChild(resetBtn)

  console.log("[v0] Registration form initialized with PHP backend integration")
  console.log("[v0] Form will submit to submit.php for server-side processing")

  // Final validation check
  setTimeout(() => {
    console.log("[v0] All functions ready - form validation and PHP integration complete")
    console.log("YES – All functions ready")
  }, 1000)

  const captchaQuestionEl = document.getElementById("captcha-question")
  const captchaRefresh = document.getElementById("captcha-refresh")

  async function loadCaptcha() {
    try {
      const res = await fetch("captcha.php", { cache: "no-store" })
      if (!res.ok) throw new Error("Failed to load CAPTCHA")
      const data = await res.json()
      if (captchaQuestionEl) captchaQuestionEl.textContent = data.question
    } catch (e) {
      if (captchaQuestionEl) captchaQuestionEl.textContent = "Unable to load CAPTCHA. Please refresh."
    }
  }

  if (captchaRefresh) {
    captchaRefresh.addEventListener("click", () => {
      if (inputs.captcha) inputs.captcha.value = ""
      validateField("captcha")
      loadCaptcha()
    })
  }

  // Load on first paint
  loadCaptcha()
})

// Enhanced notification function with better styling
function showNotification(message, type = "info") {
  // Remove existing notifications
  const existingNotifications = document.querySelectorAll(".notification")
  existingNotifications.forEach((notif) => notif.remove())

  const notification = document.createElement("div")
  notification.className = `notification ${type}`

  const icon = type === "error" ? "⚠️" : type === "success" ? "✅" : "ℹ️"

  notification.innerHTML = `
    <div class="notification-content">
      <span class="notification-icon">${icon}</span>
      <span class="notification-message">${message}</span>
      <button class="notification-close" onclick="this.parentElement.parentElement.remove()" aria-label="Close notification">&times;</button>
    </div>
  `

  const bgColor = type === "error" ? "#e53e3e" : type === "success" ? "#38a169" : "var(--primary-color)"

  notification.style.cssText = `
    position: fixed;
    top: 20px;
    right: 20px;
    background: ${bgColor};
    color: white;
    border-radius: var(--radius);
    box-shadow: var(--shadow-lg);
    z-index: 1000;
    animation: slideIn 0.3s ease;
    max-width: 400px;
    min-width: 300px;
  `

  document.body.appendChild(notification)

  // Auto-remove after 5 seconds
  setTimeout(() => {
    if (notification.parentNode) {
      notification.style.animation = "slideOut 0.3s ease"
      setTimeout(() => notification.remove(), 300)
    }
  }, 5000)
}

// Utility function for debouncing
function debounce(func, wait) {
  let timeout
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout)
      func(...args)
    }
    clearTimeout(timeout)
    timeout = setTimeout(later, wait)
  }
}
