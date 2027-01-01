// review.js
// Loads one diagram for the teacher to check, and sends the approved text
// to POST /diagrams/{id}/verify.

// Find the elements on the page
const loadStatus = document.getElementById("load-status");
const reviewArea = document.getElementById("review-area");
const titleEl = document.getElementById("review-title");
const statusEl = document.getElementById("review-status");
const imageEl = document.getElementById("diagram-image");
const textBox = document.getElementById("description");
const textError = document.getElementById("description-error");
const approveButton = document.getElementById("approve-button");
const message = document.getElementById("review-message");

// Read the diagram id from the address, e.g. review.html?id=5 gives "5"
const params = new URLSearchParams(window.location.search);
const diagramId = params.get("id");

// Shows "Verified" or "Unverified" as words, not colour alone
function statusWord(status) {
  return status === "verified" ? "Verified" : "Unverified";
}

// Fills the page with one diagram
function showDiagram(d) {
  titleEl.textContent = d.title;
  document.title = d.title + " - Review - ChitraVani";
  statusEl.textContent = statusWord(d.status);

  // The image is served by the backend at http://127.0.0.1:5000/<image_path>
  imageEl.src = API + "/" + d.image_path;
  imageEl.alt = "Uploaded diagram: " + d.title;

  // Show the teacher-approved text if it exists, otherwise the AI draft.
  // If the AI failed, the draft is a note, and the teacher replaces it by hand.
  textBox.value = d.final_description || d.ai_description || "";

  reviewArea.hidden = false;
  loadStatus.textContent = "";
}

// Asks the backend for this diagram: GET /diagrams/{id}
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

// Sends the teacher's text: POST /diagrams/{id}/verify
async function approve() {
  const text = textBox.value.trim();
  textError.textContent = "";
  message.textContent = "";

  // The contract needs a non-empty final_description
  if (!text) {
    textError.textContent = "The description cannot be empty. Type or edit the text first.";
    textBox.focus();
    return;
  }

  // Stop double clicks while the request runs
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

    // Success: the backend returns the updated diagram with status "verified"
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

// Runs once when the page opens
loadDiagram();