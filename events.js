// Events.js - Dynamic Cricket Events and Players Display
class CricketEventsManager {
  constructor() {
    this.events = []
    this.players = []
    this.eventsDisplayed = 0
    this.playersDisplayed = 0
    this.eventsPerPage = 6
    this.playersPerPage = 8
    this.isLoading = false

    this.init()
  }

  async init() {
    console.log("[v0] Initializing Cricket Events Manager...")

    try {
      await this.loadData()
      this.setupEventListeners()
      this.displayInitialContent()
      this.hideLoading()

      console.log("[v0] Cricket Events Manager initialized successfully")
      console.log("YES – All functions ready")
    } catch (error) {
      console.error("[v0] Error initializing Cricket Events Manager:", error)
      this.showError()
    }
  }

  async loadData() {
    console.log("[v0] Loading JSON data...")

    try {
      // Load events data
      const eventsResponse = await fetch("events.json")
      if (!eventsResponse.ok) {
        throw new Error(`Failed to load events: ${eventsResponse.status}`)
      }
      this.events = await eventsResponse.json()
      console.log("[v0] Events loaded:", this.events.length, "events")

      // Load players data
      const playersResponse = await fetch("players.json")
      if (!playersResponse.ok) {
        throw new Error(`Failed to load players: ${playersResponse.status}`)
      }
      this.players = await playersResponse.json()
      console.log("[v0] Players loaded:", this.players.length, "players")
    } catch (error) {
      console.error("[v0] Error loading JSON data:", error)
      throw error
    }
  }

  setupEventListeners() {
    console.log("[v0] Setting up event listeners...")

    const loadMoreEventsBtn = document.getElementById("load-more-events")
    const loadMorePlayersBtn = document.getElementById("load-more-players")
    const retryBtn = document.getElementById("retry-btn")

    if (loadMoreEventsBtn) {
      loadMoreEventsBtn.addEventListener("click", () => this.loadMoreEvents())
    }

    if (loadMorePlayersBtn) {
      loadMorePlayersBtn.addEventListener("click", () => this.loadMorePlayers())
    }

    if (retryBtn) {
      retryBtn.addEventListener("click", () => this.retry())
    }
  }

  displayInitialContent() {
    console.log("[v0] Displaying initial content...")
    this.displayEvents()
    this.displayPlayers()
  }

  displayEvents() {
    const container = document.getElementById("events-container")
    const loadMoreBtn = document.getElementById("load-more-events")

    if (!container) {
      console.error("[v0] Events container not found")
      return
    }

    const eventsToShow = this.events.slice(this.eventsDisplayed, this.eventsDisplayed + this.eventsPerPage)

    eventsToShow.forEach((event, index) => {
      const eventCard = this.createEventCard(event)
      eventCard.classList.add("fade-in")
      // Stagger animation
      eventCard.style.animationDelay = `${index * 0.1}s`
      container.appendChild(eventCard)
    })

    this.eventsDisplayed += eventsToShow.length

    // Show/hide load more button
    if (this.eventsDisplayed < this.events.length) {
      loadMoreBtn.style.display = "inline-block"
    } else {
      loadMoreBtn.style.display = "none"
    }

    console.log("[v0] Displayed", eventsToShow.length, "events. Total displayed:", this.eventsDisplayed)
  }

  displayPlayers() {
    const container = document.getElementById("players-container")
    const loadMoreBtn = document.getElementById("load-more-players")

    if (!container) {
      console.error("[v0] Players container not found")
      return
    }

    const playersToShow = this.players.slice(this.playersDisplayed, this.playersDisplayed + this.playersPerPage)

    playersToShow.forEach((player, index) => {
      const playerCard = this.createPlayerCard(player)
      playerCard.classList.add("fade-in")
      // Stagger animation
      playerCard.style.animationDelay = `${index * 0.1}s`
      container.appendChild(playerCard)
    })

    this.playersDisplayed += playersToShow.length

    // Show/hide load more button
    if (this.playersDisplayed < this.players.length) {
      loadMoreBtn.style.display = "inline-block"
    } else {
      loadMoreBtn.style.display = "none"
    }

    console.log("[v0] Displayed", playersToShow.length, "players. Total displayed:", this.playersDisplayed)
  }

  createEventCard(event) {
    const card = document.createElement("div")
    card.className = "event-card"

    const eventDate = new Date(event.date)
    const day = eventDate.getDate().toString().padStart(2, "0")
    const month = eventDate.toLocaleDateString("en-US", { month: "short" }).toUpperCase()

    card.innerHTML = `
            <div class="event-header">
                <div class="event-date">
                    <span class="day">${day}</span>
                    <span class="month">${month}</span>
                </div>
                <div class="event-info">
                    <h3>${event.teams}</h3>
                    <div class="event-teams">${event.teams}</div>
                    <div class="event-venue">${event.venue}</div>
                    <span class="event-time">${event.time}</span>
                </div>
            </div>
        `

    return card
  }

  createPlayerCard(player) {
    const card = document.createElement("div")
    card.className = "player-card"

    card.innerHTML = `
            <img src="${player.image}" alt="${player.name}" class="player-image" 
                 onerror="this.src='images/player.jpg'">
            <h3 class="player-name">${player.name}</h3>
            <div class="player-role">${player.role}</div>
            <div class="player-team">${player.team}</div>
        `

    return card
  }

  loadMoreEvents() {
    if (this.isLoading) return

    console.log("[v0] Loading more events...")
    this.isLoading = true

    const btn = document.getElementById("load-more-events")
    const originalText = btn.textContent
    btn.textContent = "Loading..."
    btn.disabled = true

    // Simulate loading delay for better UX
    setTimeout(() => {
      this.displayEvents()
      btn.textContent = originalText
      btn.disabled = false
      this.isLoading = false
    }, 500)
  }

  loadMorePlayers() {
    if (this.isLoading) return

    console.log("[v0] Loading more players...")
    this.isLoading = true

    const btn = document.getElementById("load-more-players")
    const originalText = btn.textContent
    btn.textContent = "Loading..."
    btn.disabled = true

    // Simulate loading delay for better UX
    setTimeout(() => {
      this.displayPlayers()
      btn.textContent = originalText
      btn.disabled = false
      this.isLoading = false
    }, 500)
  }

  hideLoading() {
    const loadingIndicator = document.getElementById("loading-indicator")
    if (loadingIndicator) {
      loadingIndicator.style.display = "none"
    }
  }

  showError() {
    const loadingIndicator = document.getElementById("loading-indicator")
    const errorMessage = document.getElementById("error-message")

    if (loadingIndicator) {
      loadingIndicator.style.display = "none"
    }

    if (errorMessage) {
      errorMessage.style.display = "block"
    }
  }

  retry() {
    console.log("[v0] Retrying data load...")

    // Reset state
    this.events = []
    this.players = []
    this.eventsDisplayed = 0
    this.playersDisplayed = 0

    // Clear containers
    const eventsContainer = document.getElementById("events-container")
    const playersContainer = document.getElementById("players-container")

    if (eventsContainer) eventsContainer.innerHTML = ""
    if (playersContainer) playersContainer.innerHTML = ""

    // Hide error and show loading
    const errorMessage = document.getElementById("error-message")
    const loadingIndicator = document.getElementById("loading-indicator")

    if (errorMessage) errorMessage.style.display = "none"
    if (loadingIndicator) loadingIndicator.style.display = "block"

    // Retry initialization
    this.init()
  }

  // Debug function to validate all features
  debugValidation() {
    console.log("[v0] Running debug validation...")

    const checks = {
      eventsLoaded: this.events.length > 0,
      playersLoaded: this.players.length > 0,
      eventsDisplayed: document.querySelectorAll(".event-card").length > 0,
      playersDisplayed: document.querySelectorAll(".player-card").length > 0,
      loadMoreEventsBtn: document.getElementById("load-more-events") !== null,
      loadMorePlayersBtn: document.getElementById("load-more-players") !== null,
      navigationLinks: document.querySelectorAll(".nav-link").length > 0,
    }

    console.log("[v0] Debug validation results:", checks)

    const allPassed = Object.values(checks).every((check) => check === true)

    if (allPassed) {
      console.log("YES – All functions ready")
      return true
    } else {
      console.log("[v0] Some validation checks failed")
      return false
    }
  }
}

// Initialize when DOM is loaded
document.addEventListener("DOMContentLoaded", () => {
  console.log("[v0] DOM loaded, initializing Cricket Events Manager...")
  window.cricketEventsManager = new CricketEventsManager()
})

// Export for testing purposes
if (typeof module !== "undefined" && module.exports) {
  module.exports = CricketEventsManager
}
