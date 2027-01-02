// student.js
// Shows verified diagrams grouped by chapter.
// USE_MOCK = true shows fake data (works with no backend).
// USE_MOCK = false calls the real backend.
const USE_MOCK = false;

const MOCK_DIAGRAMS = [
  { id: 1, title: "Simple circuit", chapter: "Chapter 1", status: "verified" },
  { id: 2, title: "Parts of a flower", chapter: "Chapter 1", status: "verified" },
  { id: 3, title: "Water cycle", chapter: "Chapter 2", status: "verified" },
];

const list = document.getElementById("diagram-list");
const status = document.getElementById("status");

async function fetchVerifiedDiagrams() {
  let response;
  try {
    response = await fetch(API + "/diagrams?status=verified");
  } catch (error) {
    throw new Error("Cannot reach the server. Check that the backend is running.");
  }

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || "Could not load diagrams. Please try again.");
  }
  return data;
}

function groupByChapter(diagrams) {
  const groups = {};
  for (const d of diagrams) {
    const chapter = d.chapter || "Other diagrams";
    if (!groups[chapter]) groups[chapter] = [];
    groups[chapter].push(d);
  }
  return groups;
}

function showDiagrams(diagrams) {
  list.innerHTML = "";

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
      link.href = "diagram.html?id=" + d.id;
      link.textContent = d.title;
      li.appendChild(link);
      ul.appendChild(li);
    }
    list.appendChild(ul);
  }

  status.textContent = `${diagrams.length} verified diagrams found.`;
}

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
    status.textContent = error.message;
  }
}

loadDiagrams();