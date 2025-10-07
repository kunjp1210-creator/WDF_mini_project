// FAQ Page Dynamic Content - Practical 4
document.addEventListener("DOMContentLoaded", () => {
  console.log("[v0] FAQ page initialized")

  // Initialize all dynamic features
  initializeSlider()
  initializeFAQ()
  initializePopup()
  initializeSearch()

  // Show popup notification after 3 seconds
  setTimeout(() => {
    showPopupNotification()
  }, 3000)
})

// Image Slider Functionality
function initializeSlider() {
  const slider = document.getElementById("highlights-slider")
  const slides = slider.querySelectorAll(".slide")
  const prevBtn = document.getElementById("prev-btn")
  const nextBtn = document.getElementById("next-btn")
  const dots = document.querySelectorAll(".dot")

  let currentSlide = 0
  const isAutoPlaying = true
  let autoPlayInterval

  console.log("[v0] Slider initialized with", slides.length, "slides")

  // Navigation functions
  function showSlide(index) {
    // Remove active class from all slides and dots
    slides.forEach((slide, i) => {
      slide.classList.remove("active", "prev")
      if (i < index) {
        slide.classList.add("prev")
      }
    })
    dots.forEach((dot) => dot.classList.remove("active"))

    // Add active class to current slide and dot
    slides[index].classList.add("active")
    dots[index].classList.add("active")

    currentSlide = index
    console.log("[v0] Showing slide", index + 1)
  }

  function nextSlide() {
    const next = (currentSlide + 1) % slides.length
    showSlide(next)
  }

  function prevSlide() {
    const prev = (currentSlide - 1 + slides.length) % slides.length
    showSlide(prev)
  }

  // Auto-play functionality
  function startAutoPlay() {
    if (isAutoPlaying) {
      autoPlayInterval = setInterval(nextSlide, 4000)
      console.log("[v0] Auto-play started")
    }
  }

  function stopAutoPlay() {
    clearInterval(autoPlayInterval)
    console.log("[v0] Auto-play stopped")
  }

  // Event listeners
  nextBtn.addEventListener("click", () => {
    nextSlide()
    stopAutoPlay()
    setTimeout(startAutoPlay, 8000) // Restart auto-play after 8 seconds
  })

  prevBtn.addEventListener("click", () => {
    prevSlide()
    stopAutoPlay()
    setTimeout(startAutoPlay, 8000)
  })

  // Dot navigation
  dots.forEach((dot, index) => {
    dot.addEventListener("click", () => {
      showSlide(index)
      stopAutoPlay()
      setTimeout(startAutoPlay, 8000)
    })
  })

  // Keyboard navigation
  document.addEventListener("keydown", (e) => {
    if (e.key === "ArrowLeft") {
      prevSlide()
      stopAutoPlay()
      setTimeout(startAutoPlay, 8000)
    } else if (e.key === "ArrowRight") {
      nextSlide()
      stopAutoPlay()
      setTimeout(startAutoPlay, 8000)
    }
  })

  // Pause auto-play on hover
  slider.addEventListener("mouseenter", stopAutoPlay)
  slider.addEventListener("mouseleave", startAutoPlay)

  // Touch/swipe support for mobile
  let touchStartX = 0
  let touchEndX = 0

  slider.addEventListener("touchstart", (e) => {
    touchStartX = e.changedTouches[0].screenX
    stopAutoPlay()
  })

  slider.addEventListener("touchend", (e) => {
    touchEndX = e.changedTouches[0].screenX
    handleSwipe()
    setTimeout(startAutoPlay, 8000)
  })

  function handleSwipe() {
    const swipeThreshold = 50
    const diff = touchStartX - touchEndX

    if (Math.abs(diff) > swipeThreshold) {
      if (diff > 0) {
        nextSlide() // Swipe left - next slide
      } else {
        prevSlide() // Swipe right - previous slide
      }
    }
  }

  // Start auto-play
  startAutoPlay()
}

// FAQ Functionality
function initializeFAQ() {
  const faqItems = document.querySelectorAll(".faq-item")
  const categoryBtns = document.querySelectorAll(".category-btn")

  console.log("[v0] FAQ initialized with", faqItems.length, "items")

  // FAQ accordion functionality
  faqItems.forEach((item) => {
    const question = item.querySelector(".faq-question")
    const answer = item.querySelector(".faq-answer")

    question.addEventListener("click", () => {
      const isOpen = question.getAttribute("aria-expanded") === "true"

      // Close all other FAQ items
      faqItems.forEach((otherItem) => {
        const otherQuestion = otherItem.querySelector(".faq-question")
        const otherAnswer = otherItem.querySelector(".faq-answer")
        otherQuestion.setAttribute("aria-expanded", "false")
        otherAnswer.classList.remove("open")
      })

      // Toggle current item
      if (!isOpen) {
        question.setAttribute("aria-expanded", "true")
        answer.classList.add("open")
        console.log("[v0] FAQ item opened:", question.textContent.trim())

        // Smooth scroll to the opened item
        setTimeout(() => {
          item.scrollIntoView({
            behavior: "smooth",
            block: "nearest",
          })
        }, 300)
      }
    })
  })

  // Category filtering
  categoryBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const category = btn.getAttribute("data-category")

      // Update active category button
      categoryBtns.forEach((b) => b.classList.remove("active"))
      btn.classList.add("active")

      // Filter FAQ items
      faqItems.forEach((item) => {
        const itemCategory = item.getAttribute("data-category")
        if (category === "general" || itemCategory === category) {
          item.classList.remove("hidden")
          item.style.display = "block"
        } else {
          item.classList.add("hidden")
          item.style.display = "none"
        }
      })

      console.log("[v0] FAQ filtered by category:", category)
    })
  })
}

// Search Functionality
function initializeSearch() {
  const searchInput = document.getElementById("faq-search")
  const faqItems = document.querySelectorAll(".faq-item")
  const categoryBtns = document.querySelectorAll(".category-btn")

  console.log("[v0] FAQ search initialized")

  searchInput.addEventListener("input", (e) => {
    const searchTerm = e.target.value.toLowerCase().trim()

    if (searchTerm === "") {
      // Show all items in current category
      const activeCategory = document.querySelector(".category-btn.active").getAttribute("data-category")
      faqItems.forEach((item) => {
        const itemCategory = item.getAttribute("data-category")
        if (activeCategory === "general" || itemCategory === activeCategory) {
          item.classList.remove("hidden")
          item.style.display = "block"
        } else {
          item.classList.add("hidden")
          item.style.display = "none"
        }
      })
    } else {
      // Filter by search term
      let hasResults = false
      faqItems.forEach((item) => {
        const question = item.querySelector(".faq-question span").textContent.toLowerCase()
        const answer = item.querySelector(".faq-answer p").textContent.toLowerCase()

        if (question.includes(searchTerm) || answer.includes(searchTerm)) {
          item.classList.remove("hidden")
          item.style.display = "block"
          hasResults = true
        } else {
          item.classList.add("hidden")
          item.style.display = "none"
        }
      })

      // Show "no results" message if needed
      if (!hasResults) {
        showNoResultsMessage()
      } else {
        removeNoResultsMessage()
      }
    }

    console.log("[v0] FAQ search performed:", searchTerm)
  })

  function showNoResultsMessage() {
    removeNoResultsMessage() // Remove existing message first

    const noResultsDiv = document.createElement("div")
    noResultsDiv.className = "no-results"
    noResultsDiv.innerHTML = `
            <div style="text-align: center; padding: 2rem; color: var(--text-secondary);">
                <h3>No results found</h3>
                <p>Try searching with different keywords or browse by category.</p>
            </div>
        `
    document.getElementById("faq-list").appendChild(noResultsDiv)
  }

  function removeNoResultsMessage() {
    const existingMessage = document.querySelector(".no-results")
    if (existingMessage) {
      existingMessage.remove()
    }
  }
}

// Popup Notification Functionality
function initializePopup() {
  const popup = document.getElementById("popup-notification")
  const closeBtn = document.getElementById("popup-close")

  console.log("[v0] Popup notification initialized")

  // Close popup functionality
  function closePopup() {
    popup.classList.remove("show")
    console.log("[v0] Popup closed")
  }

  closeBtn.addEventListener("click", closePopup)

  // Close popup when clicking outside
  popup.addEventListener("click", (e) => {
    if (e.target === popup) {
      closePopup()
    }
  })

  // Close popup with Escape key
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && popup.classList.contains("show")) {
      closePopup()
    }
  })

  // Auto-close popup after 10 seconds
  setTimeout(() => {
    if (popup.classList.contains("show")) {
      closePopup()
    }
  }, 10000)
}

function showPopupNotification() {
  const popup = document.getElementById("popup-notification")
  popup.classList.add("show")
  console.log("[v0] Popup notification shown")

  // Add entrance animation
  const popupContent = popup.querySelector(".popup-content")
  popupContent.style.animation = "bounceIn 0.5s ease"
}

// Utility function to add bounce animation
const bounceInStyle = document.createElement("style")
bounceInStyle.textContent = `
    @keyframes bounceIn {
        0% {
            transform: scale(0.3);
            opacity: 0;
        }
        50% {
            transform: scale(1.05);
        }
        70% {
            transform: scale(0.9);
        }
        100% {
            transform: scale(1);
            opacity: 1;
        }
    }
`
document.head.appendChild(bounceInStyle)

// Add intersection observer for FAQ animations
const observerOptions = {
  threshold: 0.1,
  rootMargin: "0px 0px -50px 0px",
}

const faqObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.style.animation = "fadeInUp 0.6s ease forwards"
    }
  })
}, observerOptions)

// Observe all FAQ items
document.querySelectorAll(".faq-item").forEach((item) => {
  faqObserver.observe(item)
})

console.log("[v0] FAQ page fully loaded with all dynamic features")
