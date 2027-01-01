// student.js
// Shows verified diagrams grouped by chapter.
// USE_MOCK = true shows fake data (works with no backend).
// USE_MOCK = false calls the real backend.
const USE_MOCK = false;

// Fake data in the same shape as the contract's diagram object
const MOCK_DIAGRAMS = [
  { id: 1, title: "Simple circuit", chapter: "Chapter 1", status: "verified" },
  { id: 2, title: "Parts of a flower", chapter: "Chapter 1", status: "verified" },
  { id: 3, title: "Water cycle", chapter: "Chapter 2", status: "verified" },
];

const list = document.getElementById("diagram-list");
const status = document.getElementById("status");

// Asks the backend for verified diagrams: GET /diagrams?status=verified
async function fetchVerifiedDiagrams() {
  let response;
  try {
    response = await fetch(API + "/diagrams?status=verified");
  } catch (error) {
    // fetch() throws this when the server cannot be reached at all
    throw new Error("Cannot reach the server. Check that the backend is running.");
  }

  // Every reply is JSON. Errors look like {"error": "..."}
  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || "Could not load diagrams. Please try again.");
  }
  return data; // a list of diagram objects
}

// Groups diagrams by chapter, e.g. { "Chapter 1": [...], "Chapter 2": [...] }
function groupByChapter(diagrams) {
  const groups = {};
  for (const d of diagrams) {
    const chapter = d.chapter || "Other diagrams";
    if (!groups[chapter]) groups[chapter] = [];
    groups[chapter].push(d);
  }
  return groups;
}

// Builds the page: one heading per chapter, then a list of links
function showDiagrams(diagrams) {
  list.innerHTML = ""; // clear anything from before

  if (diagrams.length === 0) {
    status.textContent = "No verified diagrams are available yet.";
    return;
  }

  const groups = groupByChapter(diagrams);

  for (const chapter of Object.keys(groups)) {
    const heading = document.createElement("h2");
    heading.textContent = chapter;
    list.appendChild(heading);

    const ul = document.createElement("ul");
    for (const d of groups[chapter]) {
      const li = document.createElement("li");
      const link = document.createElement("a");
            link.href = "diagram.html?id=" + d.id; // open this diagram's page
      link.textContent = d.title;
      li.appendChild(link);
      ul.appendChild(li);
    }
    list.appendChild(ul);
  }

  status.textContent = `${diagrams.length} verified diagrams found.`;
}

// Runs once when the page opens
async function loadDiagrams() {
  if (USE_MOCK) {
    showDiagrams(MOCK_DIAGRAMS);
    return;
  }

  status.textContent = "Loading diagrams…";
  try {
    const diagrams = await fetchVerifiedDiagrams();
    showDiagrams(diagrams);
  } catch (error) {
    // Show the friendly message in the live status area
    status.textContent = error.message;
  }
}

loadDiagrams();