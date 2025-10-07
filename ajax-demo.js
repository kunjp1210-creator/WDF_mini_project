;(() => {
  const loadBtn = document.getElementById("load-players")
  const updateBtn = document.getElementById("update-score")
  const playerIdEl = document.getElementById("player-id")
  const scoreEl = document.getElementById("new-score")
  const statusEl = document.getElementById("status")
  const container = document.getElementById("player-data")

  function setStatus(message, type = "") {
    statusEl.textContent = message
    statusEl.className = `msg ${type}`.trim()
  }

  function setLoading(isLoading) {
    container.setAttribute("aria-busy", isLoading ? "true" : "false")
    container.classList.toggle("loading", isLoading)
    if (loadBtn) loadBtn.disabled = isLoading
    if (updateBtn) updateBtn.disabled = isLoading
  }

  function validateJSON(obj) {
    return obj && typeof obj === "object"
  }

  function renderTable(players) {
    if (!Array.isArray(players) || players.length === 0) {
      container.innerHTML = "<div class='msg'>No players found.</div>"
      return
    }
    const headers = ["ID", "Name", "Role", "Team", "Score"]
    const thead = `<thead><tr>${headers.map((h) => `<th>${h}</th>`).join("")}</tr></thead>`
    const rows = players
      .map((p) => {
        const id = "id" in p ? p.id : ""
        const name = "name" in p ? p.name : ""
        const role = "role" in p ? p.role : ""
        const team = "team" in p ? p.team : ""
        const score = "score" in p ? p.score : ""
        return `<tr><td>${id}</td><td>${name}</td><td>${role}</td><td>${team}</td><td>${score}</td></tr>`
      })
      .join("")
    container.innerHTML = `<table>${thead}<tbody>${rows}</tbody></table>`
  }

  async function loadPlayers() {
    setStatus("")
    setLoading(true)
    try {
      const res = await fetch("ajax_players.php", { headers: { Accept: "application/json" } })
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      const data = await res.json()
      if (!validateJSON(data)) throw new Error("Invalid JSON")
      if (data.status !== "success" || !Array.isArray(data.data)) {
        throw new Error(data.message || "Unexpected response")
      }
      renderTable(data.data)
      setStatus("Players loaded successfully.", "success")
    } catch (err) {
      setStatus(`Error loading players: ${err.message}`, "error")
      container.innerHTML = ""
    } finally {
      setLoading(false)
    }
  }

  async function updateScore() {
    setStatus("")
    const pid = Number.parseInt((playerIdEl.value || "").trim(), 10)
    const score = Number.parseInt((scoreEl.value || "").trim(), 10)
    if (!Number.isInteger(pid) || pid <= 0) {
      setStatus("Enter a valid Player ID.", "error")
      return
    }
    if (!Number.isInteger(score) || score < 0) {
      setStatus("Enter a valid non-negative score.", "error")
      return
    }
    setLoading(true)
    try {
      const res = await fetch("ajax_update.php", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ id: pid, score }),
      })
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      const data = await res.json()
      if (!validateJSON(data)) throw new Error("Invalid JSON")
      if (data.status !== "success") throw new Error(data.message || "Update failed")
      setStatus("Score updated successfully.", "success")
      await loadPlayers()
    } catch (err) {
      setStatus(`Error updating score: ${err.message}`, "error")
    } finally {
      setLoading(false)
    }
  }

  if (loadBtn) loadBtn.addEventListener("click", loadPlayers)
  if (updateBtn) updateBtn.addEventListener("click", updateScore)

  // After debugging only: print success when everything works end-to-end
  // console.log("YES – All functions ready");
})()
