// diagram.js
// Shows one diagram and answers the student's question.
// USE_MOCK = true returns fake answers. Step 4d replaces them with the real call.
const USE_MOCK = false;
// Test-only: pauses for a while so you can see the loading state
function wait(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// Fake diagrams with the same fields as the contract's diagram object
const MOCK_DIAGRAMS = {
  1: { id: 1, title: "Simple circuit", chapter: "Chapter 1" },
  2: { id: 2, title: "Parts of a flower", chapter: "Chapter 1" },
  3: { id: 3, title: "Water cycle", chapter: "Chapter 2" },
};

const titleEl = document.getElementById("diagram-title");
const chapterEl = document.getElementById("diagram-chapter");
const form = document.getElementById("ask-form");
const questionBox = document.getElementById("question-box");
const questionInput = document.getElementById("question");
const languageSelect = document.getElementById("language");
const status = document.getElementById("status");
const answerEl = document.getElementById("answer");

// Read the diagram id from the address, e.g. diagram.html?id=1 gives 1
const diagramId = Number(new URLSearchParams(window.location.search).get("id"));

// Show or hide the question box depending on which mode is selected
function updateQuestionBox() {
  const mode = form.elements["mode"].value;
  questionBox.hidden = mode !== "question";
}

// Fake answer for testing. Summary and In-depth send no question, so the mock ignores it.
function mockAnswer(mode, question, language) {
  return {
    diagram_id: diagramId,
    answer: `[Mock ${mode} answer in ${language}] ` +
      (question ? `You asked: "${question}". ` : "") +
      "This is a placeholder answer. The real AI answer comes from the backend.",
    can_answer: true,
  };
}

// Calls POST /diagrams/{id}/ask. Step 4d uses this when USE_MOCK is false.
// Calls POST /diagrams/{id}/ask.
// The AI can be slow, so we stop waiting after 2 minutes.
async function askBackend(mode, question, language) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 120000); // 120 seconds

  let response;
  try {
    response = await fetch(API + "/diagrams/" + diagramId + "/ask", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ question, language, mode }),
      signal: controller.signal, // lets the timer cancel this request
    });
  } catch (error) {
    if (error.name === "AbortError") {
      throw new Error("The answer is taking too long. Please try again.");
    }
    throw new Error("Cannot reach the server. Check that the backend is running.");
  } finally {
    clearTimeout(timer); // the request finished, so stop the timer
  }

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || data.error || "Could not get an answer. Please try again.");
  }
  return data;
}
// Shows the diagram's title and chapter
function showDiagram(d) {
  titleEl.textContent = d.title;
  chapterEl.textContent = d.chapter || "";
  document.title = d.title + " - ChitraVani";
}

// Runs when the student presses "Get answer"
// Runs when the student presses "Get answer"
const submitButton = form.querySelector('button[type="submit"]');

form.addEventListener("submit", async (event) => {
  event.preventDefault(); // stop the page reloading

  const mode = form.elements["mode"].value;
  const language = languageSelect.value;
  const question = questionInput.value.trim();

  answerEl.textContent = "";

  // Only the Question mode needs typed text
  if (mode === "question" && !question) {
    status.textContent = "Please type your question first.";
    questionInput.focus();
    return;
  }

  // Loading state: say what is happening, and stop repeat clicks
  status.textContent = "Getting answer. This can take up to a minute. Please wait.";
  submitButton.disabled = true;
  submitButton.textContent = "Getting answer…";
  answerEl.setAttribute("aria-busy", "true");

  try {
        if (USE_MOCK) await wait(2000); // test-only delay, remove later
    const result = USE_MOCK
      ? mockAnswer(mode, question, language)
      : await askBackend(mode, question, language);
    answerEl.textContent = result.answer;
    status.textContent = result.can_answer
      ? "Answer ready."
      : "The answer is not in this diagram's description.";
  } catch (error) {
    status.textContent = error.message;
  } finally {
    // Always turn the loading state off, whether it worked or failed
    submitButton.disabled = false;
    submitButton.textContent = "Get answer";
    answerEl.setAttribute("aria-busy", "false");
  }
});

// Turn the question box on and off when the mode changes
form.elements["mode"].forEach((radio) => {
  radio.addEventListener("change", updateQuestionBox);
});

// Load the diagram (mock only for now)
if (USE_MOCK && MOCK_DIAGRAMS[diagramId]) {
  showDiagram(MOCK_DIAGRAMS[diagramId]);
} else if (!USE_MOCK) {
  titleEl.textContent = "Diagram";
} else {
  titleEl.textContent = "This diagram could not be found.";
}
updateQuestionBox();