// diagram.js
// Shows one diagram, answers the student's question, and lets the student
// send a question to the teacher when the AI cannot answer it.

// false = talk to the real backend. true = use fake answers (for offline work).
const USE_MOCK = false;

// Fake diagrams, used only when USE_MOCK is true
const MOCK_DIAGRAMS = {
  1: { id: 1, title: "Simple circuit", chapter: "Chapter 1" },
  2: { id: 2, title: "Parts of a flower", chapter: "Chapter 1" },
  3: { id: 3, title: "Water cycle", chapter: "Chapter 2" },
};

// Page elements
const titleEl = document.getElementById("diagram-title");
const chapterEl = document.getElementById("diagram-chapter");
const form = document.getElementById("ask-form");
const questionBox = document.getElementById("question-box");
const questionInput = document.getElementById("question");
const languageSelect = document.getElementById("language");
const status = document.getElementById("status");
const answerEl = document.getElementById("answer");
const submitButton = form.querySelector('button[type="submit"]');
const forwardArea = document.getElementById("forward-area");
const forwardButton = document.getElementById("forward-button");
const checkReplyButton = document.getElementById("check-reply-button");
const forwardStatus = document.getElementById("forward-status");

// Read the diagram id from the address, e.g. diagram.html?id=1 gives 1
const diagramId = Number(new URLSearchParams(window.location.search).get("id"));

// The question the student last asked and could not get an answer to
let pendingQuestion = null;

// The id of the question we sent to the teacher. Saved in sessionStorage,
// so it survives a page refresh during the same visit.
const STORED_ID_KEY = "chitravani.forwardedQuestionId";

// Shows the question box only in Question mode
function updateQuestionBox() {
  const mode = form.elements["mode"].value;
  questionBox.hidden = mode !== "question";
}

// Sends a request to the backend and returns the JSON reply.
// Throws an Error with a friendly message if something fails.
async function callApi(path, options = {}) {
  // Stop waiting after 2 minutes, because the AI can be slow
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 120000);

  let response;
  try {
    response = await fetch(API + path, { ...options, signal: controller.signal });
  } catch (error) {
    if (error.name === "AbortError") {
      throw new Error("The request is taking too long. Please try again.");
    }
    throw new Error("Cannot reach the server. Check that the backend is running.");
  } finally {
    clearTimeout(timer);
  }

  // Every reply is JSON, and errors look like {"error": "..."} or {"error", "message"}
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(data.message || data.error || "Something went wrong. Please try again.");
    error.status = response.status;
    throw error;
  }
  return data;
}

// Fake answer, used only when USE_MOCK is true
function mockAnswer(mode, question, language) {
  return {
    diagram_id: diagramId,
    answer: `[Mock ${mode} answer in ${language}] ` +
      (question ? `You asked: "${question}". ` : "") +
      "This is a placeholder answer.",
    can_answer: true,
  };
}

// Shows the "Ask the teacher" section after the AI could not answer
function showForwardArea(mode, question, language) {
  forwardArea.hidden = false;
  forwardStatus.textContent = "";
  checkReplyButton.hidden = true;

  if (mode !== "question" || !question) {
    // The server only accepts forwarded questions that have typed text
    forwardButton.hidden = true;
    forwardStatus.textContent = "To send this to your teacher, choose Question mode and type your question.";
    return;
  }

  pendingQuestion = { question, language, mode };
  forwardButton.hidden = false;
  forwardButton.disabled = false;
}

// Sends the pending question to the teacher: POST /diagrams/{id}/forward
async function forwardQuestion() {
  if (!pendingQuestion) return;

  forwardButton.disabled = true;
  forwardStatus.textContent = "Sending your question to your teacher…";

  try {
    const saved = await callApi(`/diagrams/${diagramId}/forward`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(pendingQuestion),
    });

    // Remember the question id so we can check for the reply later
    sessionStorage.setItem(STORED_ID_KEY, String(saved.id));
    forwardStatus.textContent =
      `Sent to your teacher. Your question number is ${saved.id}. Use "Check for teacher's reply" later.`;
    checkReplyButton.hidden = false;
    pendingQuestion = null;
  } catch (error) {
    forwardButton.disabled = false;
    forwardStatus.textContent = "Could not send your question: " + error.message;
  }
}

// Checks whether the teacher has replied: GET /questions/{id}
async function checkReply() {
  const savedId = sessionStorage.getItem(STORED_ID_KEY);
  if (!savedId) {
    forwardStatus.textContent = "No question has been sent from this visit yet.";
    return;
  }

  forwardStatus.textContent = "Checking for a reply…";
  try {
    const question = await callApi(`/questions/${savedId}`);
    if (question.status === "answered") {
      forwardStatus.textContent = `The teacher replied: ${question.teacher_reply}`;
    } else {
      forwardStatus.textContent = "Your teacher has not replied yet. Please check again later.";
    }
  } catch (error) {
    forwardStatus.textContent = "Could not check for a reply: " + error.message;
  }
}

// Runs when the student presses "Get answer"
form.addEventListener("submit", async (event) => {
  event.preventDefault();

  const mode = form.elements["mode"].value;
  const language = languageSelect.value;
  // Only Question mode uses typed text. Summary and In-depth send nothing.
  const question = mode === "question" ? questionInput.value.trim() : "";

  answerEl.textContent = "";
  forwardArea.hidden = true;
  pendingQuestion = null;

  if (mode === "question" && !question) {
    status.textContent = "Please type your question first.";
    questionInput.focus();
    return;
  }

  // Loading state
  status.textContent = "Getting answer. This can take up to a minute. Please wait.";
  submitButton.disabled = true;
  submitButton.textContent = "Getting answer…";
  answerEl.setAttribute("aria-busy", "true");

  try {
    const result = USE_MOCK
      ? mockAnswer(mode, question, language)
      : await callApi(`/diagrams/${diagramId}/ask`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ question, language, mode }),
        });

    answerEl.textContent = result.answer;

    if (result.can_answer) {
      status.textContent = "Answer ready.";
    } else {
      status.textContent = "The answer is not in this diagram's description.";
      showForwardArea(mode, question, language);
    }
  } catch (error) {
    status.textContent = error.message;
  } finally {
    submitButton.disabled = false;
    submitButton.textContent = "Get answer";
    answerEl.setAttribute("aria-busy", "false");
  }
});

// Button handlers
forwardButton.addEventListener("click", forwardQuestion);
checkReplyButton.addEventListener("click", checkReply);

// Turn the question box on and off when the mode changes
form.elements["mode"].forEach((radio) => {
  radio.addEventListener("change", updateQuestionBox);
});

// Show the diagram's title and chapter
function showDiagram(d) {
  titleEl.textContent = d.title;
  chapterEl.textContent = d.chapter || "";
  document.title = d.title + " - ChitraVani";
}

// Load the diagram
if (USE_MOCK) {
  if (MOCK_DIAGRAMS[diagramId]) {
    showDiagram(MOCK_DIAGRAMS[diagramId]);
  } else {
    titleEl.textContent = "This diagram could not be found.";
  }
} else {
  // Real backend: GET /diagrams/{id}
  callApi(`/diagrams/${diagramId}`)
    .then(showDiagram)
    .catch((error) => {
      titleEl.textContent = error.status === 404
        ? "This diagram could not be found."
        : "Could not load this diagram.";
      status.textContent = error.message;
    });
}

updateQuestionBox();