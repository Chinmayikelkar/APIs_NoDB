// ============================================
// STUDENT STUDY HUB - Frontend JavaScript
// ============================================

// API Base URL
const API_BASE = "/api";

// ===== 1. FETCH QUOTE =====
async function fetchQuote() {
  try {
    const response = await fetch(`${API_BASE}/quotes/random`);
    const data = await response.json();

    if (data.success) {
      document.getElementById("quoteText").textContent = `"${data.data.text}"`;
      document.getElementById("quoteAuthor").textContent =
        `- ${data.data.author}`;
    }
  } catch (error) {
    console.error("Error fetching quote:", error);
  }
}

// Load initial quote
fetchQuote();

// ===== 2. FETCH RESOURCES =====
async function fetchResources() {
  try {
    const response = await fetch(`${API_BASE}/resources`);
    const data = await response.json();

    if (data.success) {
      renderResources(data.data);
      updateStats();
    }
  } catch (error) {
    console.error("Error fetching resources:", error);
  }
}

function renderResources(resources) {
  const container = document.getElementById("resourcesList");

  if (resources.length === 0) {
    container.innerHTML =
      '<p style="text-align:center;color:#888;">No resources yet. Add one above!</p>';
    return;
  }

  container.innerHTML = resources
    .map(
      (resource) => `
        <div class="resource-card" data-id="${resource.id}">
            <h3>${resource.title}</h3>
            <p>${resource.description}</p>
            <div class="meta">
                <span><i class="fas fa-tag"></i> ${resource.category}</span>
                <span><i class="fas fa-heart" style="color:#e53e3e;"></i> ${resource.likes}</span>
                <span><i class="fas fa-clock"></i> ${new Date(resource.createdAt).toLocaleDateString()}</span>
            </div>
            <div class="actions">
                <button onclick="likeResource('${resource.id}')" class="btn btn-primary btn-small">
                    <i class="fas fa-heart"></i> Like
                </button>
                <button onclick="deleteResource('${resource.id}')" class="btn btn-danger btn-small">
                    <i class="fas fa-trash"></i> Delete
                </button>
            </div>
        </div>
    `,
    )
    .join("");
}

// ===== 3. ADD RESOURCE =====
document
  .getElementById("resourceForm")
  .addEventListener("submit", async (e) => {
    e.preventDefault();

    const title = document.getElementById("resourceTitle").value;
    const description = document.getElementById("resourceDescription").value;
    const category = document.getElementById("resourceCategory").value;

    try {
      const response = await fetch(`${API_BASE}/resources`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ title, description, category }),
      });

      const data = await response.json();

      if (data.success) {
        document.getElementById("resourceForm").reset();
        fetchResources();
        showNotification("Resource added successfully! ✅");
      } else {
        showNotification("Error: " + data.message, "error");
      }
    } catch (error) {
      console.error("Error adding resource:", error);
      showNotification("Failed to add resource", "error");
    }
  });

// ===== 4. LIKE RESOURCE =====
async function likeResource(id) {
  try {
    const response = await fetch(`${API_BASE}/resources/${id}/like`, {
      method: "PATCH",
    });

    const data = await response.json();

    if (data.success) {
      fetchResources();
      showNotification("Resource liked! ❤️");
    }
  } catch (error) {
    console.error("Error liking resource:", error);
  }
}

// ===== 5. DELETE RESOURCE =====
async function deleteResource(id) {
  if (!confirm("Are you sure you want to delete this resource?")) return;

  try {
    const response = await fetch(`${API_BASE}/resources/${id}`, {
      method: "DELETE",
    });

    const data = await response.json();

    if (data.success) {
      fetchResources();
      showNotification("Resource deleted successfully 🗑️");
    }
  } catch (error) {
    console.error("Error deleting resource:", error);
  }
}

// ===== 6. STUDY SESSION =====
let sessionId = null;
let timerInterval = null;
let minutes = 25;
let seconds = 0;

async function startStudySession() {
  const subject = prompt("What subject are you studying?");
  if (!subject) return;

  const duration = prompt("How many minutes? (default: 25)", "25");

  try {
    const response = await fetch(`${API_BASE}/sessions/start`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        subject,
        duration: parseInt(duration) || 25,
      }),
    });

    const data = await response.json();

    if (data.success) {
      sessionId = data.data.id;
      minutes = parseInt(duration) || 25;
      seconds = 0;
      updateTimerDisplay();
      document.getElementById("sessionStatus").textContent =
        `📚 Studying ${subject}...`;
      document.getElementById("sessionStatus").style.background = "#c6f6d5";

      // Start countdown
      if (timerInterval) clearInterval(timerInterval);
      timerInterval = setInterval(() => {
        if (seconds === 0) {
          if (minutes === 0) {
            clearInterval(timerInterval);
            endStudySession();
            return;
          }
          minutes--;
          seconds = 59;
        } else {
          seconds--;
        }
        updateTimerDisplay();
      }, 1000);

      showNotification(`Started studying ${subject}! 📚`);
    }
  } catch (error) {
    console.error("Error starting session:", error);
    showNotification("Failed to start session", "error");
  }
}

async function endStudySession() {
  if (!sessionId) {
    showNotification("No active session", "error");
    return;
  }

  try {
    const response = await fetch(`${API_BASE}/sessions/${sessionId}/end`, {
      method: "PATCH",
    });

    const data = await response.json();

    if (data.success) {
      clearInterval(timerInterval);
      document.getElementById("sessionStatus").textContent =
        `✅ Session completed! Duration: ${data.data.actualDuration} minutes`;
      document.getElementById("sessionStatus").style.background = "#c6f6d5";

      showNotification(`Session completed! 🎉`);
      sessionId = null;
      minutes = 0;
      seconds = 0;
      updateTimerDisplay();

      // Reset timer after 3 seconds
      setTimeout(() => {
        minutes = 25;
        seconds = 0;
        updateTimerDisplay();
        document.getElementById("sessionStatus").textContent = "";
        document.getElementById("sessionStatus").style.background =
          "transparent";
      }, 5000);
    }
  } catch (error) {
    console.error("Error ending session:", error);
    showNotification("Failed to end session", "error");
  }
}

function updateTimerDisplay() {
  document.getElementById("timerMinutes").textContent = String(
    minutes,
  ).padStart(2, "0");
  document.getElementById("timerSeconds").textContent = String(
    seconds,
  ).padStart(2, "0");
}

// ===== 7. UPDATE STATS =====
async function updateStats() {
  try {
    const response = await fetch(`${API_BASE}/stats`);
    const data = await response.json();

    if (data.success) {
      document.getElementById("resourceCount").textContent =
        data.data.totalResources;
      document.getElementById("sessionCount").textContent =
        data.data.totalSessions;
      document.getElementById("likeCount").textContent = data.data.totalLikes;
    }
  } catch (error) {
    console.error("Error fetching stats:", error);
  }
}

// ===== 8. TEST API =====
async function testAPI(endpoint, method) {
  const responseElement = document.getElementById("apiResponse");
  responseElement.textContent = "Loading...";

  try {
    const response = await fetch(endpoint);
    const data = await response.json();

    responseElement.textContent = JSON.stringify(data, null, 2);
  } catch (error) {
    responseElement.textContent = "Error: " + error.message;
  }
}

// ===== 9. NOTIFICATION SYSTEM =====
function showNotification(message, type = "success") {
  const existing = document.querySelector(".notification");
  if (existing) existing.remove();

  const notification = document.createElement("div");
  notification.className = "notification";
  notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 1rem 1.5rem;
        background: ${type === "success" ? "#48bb78" : "#fc8181"};
        color: white;
        border-radius: 8px;
        font-weight: 600;
        z-index: 1000;
        animation: slideIn 0.3s ease;
        box-shadow: 0 4px 12px rgba(0,0,0,0.2);
    `;
  notification.textContent = message;
  document.body.appendChild(notification);

  setTimeout(() => {
    notification.style.animation = "slideOut 0.3s ease";
    setTimeout(() => notification.remove(), 300);
  }, 3000);
}

// ===== 10. LOAD INITIAL DATA =====
fetchResources();
updateStats();

// ===== 11. KEYBOARD SHORTCUTS =====
document.addEventListener("keydown", (e) => {
  // Ctrl + Q: New Quote
  if (e.ctrlKey && e.key === "q") {
    e.preventDefault();
    fetchQuote();
  }
  // Ctrl + S: Start Session
  if (e.ctrlKey && e.key === "s") {
    e.preventDefault();
    startStudySession();
  }
});

console.log("🚀 Student Study Hub loaded!");
console.log("📚 Use Ctrl+Q for new quote, Ctrl+S to start session");
