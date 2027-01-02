// inbox.js
// Shows questions students forwarded to the teacher, and sends replies.
// Uses GET /questions, GET /diagrams/{id} (for the title), and POST /questions/{id}/reply.

const inboxStatus = document.getElementById("inbox-status");
const questionList = document.getElementById("question-list");

// Remember diagram titles so each diagram is fetched only once
const titleCache = {};

// Calls the backend and returns the JSON reply, or throws a friendly Error
async function callApi(path, options = {}) {
  let response;
  try {
    response = await fetch(API + path, options);
  } catch (error) {
    throw new Error("Cannot reach the server. Check that the backend is running.");
  }
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.error || "Something went wrong. Please try again.");
  }
  return data;
}

// Returns the diagram title, or a fallback if it cannot be loaded
async function getDiagramTitle(diagramId) {
  if (!titleCache[diagramId]) {
    try {
      const d = await callApi("/diagrams/" + diagramId);
      titleCache[diagramId] = d.title;
    } catch (error) {
      titleCache[diagramId] = "Diagram " + diagramId;
    }
  }
  return titleCache[diagramId];
}

// Builds one question block: the question, its status, and the reply form
async function buildQuestion(q) {
  const item = document.createElement("article");
  item.className = "question-item";
  item.id = "question-" + q.id;

  const heading = document.createElement("h2");
  heading.textContent = await getDiagramTitle(q.diagram_id);

  const asked = document.createElement("p");
  asked.textContent = "Student's question: " + q.question;

  const statusLine = document.createElement("p");
  statusLine.textContent = q.status === "answered" ? "Status: Answered" : "Status: Waiting for reply";

  item.append(heading, asked, statusLine);

  if (q.status === "answered") {
    // Already answered: show the reply, no form
    const reply = document.createElement("p");
    reply.textContent = "Your reply: " + q.teacher_reply;
    item.appendChild(reply);
  } else {
    // Not answered yet: a labelled box and a Send reply button
    const form = document.createElement("form");
    form.noValidate = true;

    const label = document.createElement("label");
    label.htmlFor = "reply-" + q.id;
    label.textContent = "Your reply";

    const textarea = document.createElement("textarea");
    textarea.id = "reply-" + q.id;
    textarea.rows = 4;

    const errorText = document.createElement("p");
    errorText.id = "reply-error-" + q.id;
    errorText.setAttribute("role", "alert");

    const button = document.createElement("button");
    button.type = "submit";
    button.textContent = "Send reply";

    form.append(label, textarea, errorText, button);
    form.addEventListener("submit", (event) => sendReply(event, q.id, form));
    item.appendChild(form);
  }

  return item;
}

// Sends the teacher's reply: POST /questions/{id}/reply
async function sendReply(event, questionId, form) {
  event.preventDefault();

  const textarea = document.getElementById("reply-" + questionId);
  const errorText = document.getElementById("reply-error-" + questionId);
  const button = form.querySelector("button");
  const reply = textarea.value.trim();

  errorText.textContent = "";
  if (!reply) {
    errorText.textContent = "Error: type a reply before sending.";
    textarea.focus();
    return;
  }

  button.disabled = true;
  button.textContent = "Sending…";

  try {
    await callApi("/questions/" + questionId + "/reply", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ reply: reply }),
    });
    // Reload the list so the question shows as answered
    inboxStatus.textContent = "Reply sent.";
    loadQuestions();
  } catch (error) {
    errorText.textContent = "Error: " + error.message;
    button.disabled = false;
    button.textContent = "Send reply";
  }
}

// Loads all questions: GET /questions
async function loadQuestions() {
  inboxStatus.textContent = "Loading questions…";
  questionList.innerHTML = "";

  try {
    const questions = await callApi("/questions");

    if (questions.length === 0) {
      inboxStatus.textContent = "No student questions yet.";
      return;
    }

    // Show questions still waiting for a reply first
    questions.sort((a, b) => (a.status === "answered") - (b.status === "answered"));

    const waiting = questions.filter((q) => q.status !== "answered").length;
    inboxStatus.textContent = `${questions.length} question(s), ${waiting} waiting for a reply.`;

    for (const q of questions) {
      questionList.appendChild(await buildQuestion(q));
    }
  } catch (error) {
    inboxStatus.textContent = error.message;
  }
}

loadQuestions();