// review.js
// Loads one diagram for the teacher to check, and sends the approved text
// to POST /diagrams/{id}/verify.

const loadStatus = document.getElementById("load-status");
const reviewArea = document.getElementById("review-area");
const titleEl = document.getElementById("review-title");
const statusEl = document.getElementById("review-status");
const imageEl = document.getElementById("diagram-image");
const textBox = document.getElementById("description");
const textError = document.getElementById("description-error");
const approveButton = document.getElementById("approve-button");
const message = document.getElementById("review-message");

const params = new URLSearchParams(window.location.search);
const diagramId = params.get("id");

function statusWord(status) {
  return status === "verified" ? "Verified" : "Unverified";
}

function showDiagram(d) {
  titleEl.textContent = d.title;
  document.title = d.title + " - Review - ChitraVani";
  statusEl.textContent = statusWord(d.status);

  imageEl.src = API + "/" + d.image_path;
  imageEl.alt = "Uploaded diagram: " + d.title;

  textBox.value = d.final_description || d.ai_description || "";

  reviewArea.hidden = false;
  loadStatus.textContent = "";
}

async function loadDiagram() {
  if (!diagramId) {
    loadStatus.textContent = "No diagram was chosen. Go back to the list and click a title.";
    return;
  }

  let response;
  try {
    response = await fetch(API + "/diagrams/" + encodeURIComponent(diagramId));
  } catch (error) {
    loadStatus.textContent = "Cannot reach the server. Check that the backend is running.";
    return;
  }

  const data = await response.json();

  if (!response.ok) {
    loadStatus.textContent = response.status === 404
      ? "This diagram could not be found."
      : data.error || "Could not load this diagram.";
    return;
  }

  showDiagram(data);
}

async function approve() {
  const text = textBox.value.trim();
  textError.textContent = "";
  message.textContent = "";

  if (!text) {
    textError.textContent = "The description cannot be empty. Type or edit the text first.";
    textBox.focus();
    return;
  }

  approveButton.disabled = true;
  approveButton.textContent = "Approving…";
  message.textContent = "Approving, please wait.";

  try {
    let response;
    try {
      response = await fetch(API + "/diagrams/" + encodeURIComponent(diagramId) + "/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ final_description: text }),
      });
    } catch (error) {
      throw new Error("Cannot reach the server. Check that the backend is running.");
    }

    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.error || "Approval failed. Please try again.");
    }

    statusEl.textContent = statusWord(data.status);
    textBox.value = data.final_description;
    message.textContent = "Description approved. Students can now ask questions about this diagram.";
  } catch (error) {
    message.textContent = "Approval failed: " + error.message;
  } finally {
    approveButton.disabled = false;
    approveButton.textContent = "Approve description";
  }
}

approveButton.addEventListener("click", approve);

loadDiagram();