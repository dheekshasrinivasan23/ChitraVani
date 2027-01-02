// teacher-list.js
// Loads every diagram from GET /diagrams and shows it as a list.
// The status is written as words ("Verified" or "Unverified"), not only colour.

const listStatus = document.getElementById("list-status");
const diagramList = document.getElementById("diagram-list");

async function loadDiagramList() {
  let response;
  try {
    response = await fetch(API + "/diagrams");
  } catch (error) {
    listStatus.textContent = "Cannot reach the server. Check that the backend is running.";
    return;
  }

  const data = await response.json();

  if (!response.ok) {
    listStatus.textContent = data.error || "Could not load diagrams.";
    return;
  }

  if (data.length === 0) {
    listStatus.textContent = "No diagrams uploaded yet.";
    return;
  }

  listStatus.textContent = `${data.length} diagram(s) found.`;
  diagramList.innerHTML = "";

  for (const d of data) {
    const li = document.createElement("li");

    const link = document.createElement("a");
    link.href = "review.html?id=" + d.id;
    link.textContent = d.title;

    const statusText = document.createElement("span");
    statusText.textContent = d.status === "verified" ? "Verified" : "Unverified";

    const chapterText = d.chapter ? " (" + d.chapter + ")" : "";
    li.append(link, chapterText, " - ", statusText);
    diagramList.appendChild(li);
  }
}

loadDiagramList();