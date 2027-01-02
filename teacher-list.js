// teacher-list.js
// Loads every diagram from GET /diagrams and shows it as a list.
// The status is written as words ("Verified" or "Unverified"), not only colour.

// Find the elements on the page
const listStatus = document.getElementById("list-status");
const diagramList = document.getElementById("diagram-list");

// Asks the backend for all diagrams and builds the list
async function loadDiagramList() {
  let response;
  try {
    response = await fetch(API + "/diagrams");
  } catch (error) {
    // The server could not be reached at all
    listStatus.textContent = "Cannot reach the server. Check that the backend is running.";
    return;
  }

  const data = await response.json();

  // Show the server's error message if the request failed
  if (!response.ok) {
    listStatus.textContent = data.error || "Could not load diagrams.";
    return;
  }

  // No diagrams yet
  if (data.length === 0) {
    listStatus.textContent = "No diagrams uploaded yet.";
    return;
  }

  listStatus.textContent = `${data.length} diagram(s) found.`;
  diagramList.innerHTML = ""; // clear anything from before

  // One list item per diagram
  for (const d of data) {
    const li = document.createElement("li");

    // The title links to the review screen (built in Step 2)
    const link = document.createElement("a");
    link.href = "review.html?id=" + d.id;
    link.textContent = d.title;

    // The status as words, so it does not rely on colour
    const statusText = document.createElement("span");
    statusText.textContent = d.status === "verified" ? "Verified" : "Unverified";

    const chapterText = d.chapter ? " (" + d.chapter + ")" : "";
    li.append(link, chapterText, " - ", statusText);
    diagramList.appendChild(li);
  }
}

// Runs once when the page opens
loadDiagramList();