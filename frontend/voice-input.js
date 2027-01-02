// voice-input.js
// Lets the student speak a question instead of typing it.
// The words appear in the question box, where the student can correct them
// before pressing "Get answer". Nothing is sent until the student submits.

const micButton = document.getElementById("mic-button");
const micStatus = document.getElementById("mic-status");
const questionText = document.getElementById("question");
const languageChoice = document.getElementById("language");

// Browsers name the speech feature differently. Chrome and Edge use the "webkit" name.
const SpeechRecognitionClass =
  window.SpeechRecognition || window.webkitSpeechRecognition;

// Same language codes as the brief: English, Hindi, Tamil
const SPEECH_LANGUAGES = { en: "en-IN", hi: "hi-IN", ta: "ta-IN" };

let recognition = null;
let listening = false;

// Turn the microphone off and show a message the student can hear
function stopListening() {
  if (recognition) recognition.stop();
  listening = false;
  micButton.setAttribute("aria-pressed", "false");
  micButton.textContent = "Speak your question";
}

// Shows a clear message when voice input cannot be used
function showMicProblem(message) {
  micStatus.textContent = message;
  micButton.disabled = true;
}

// If the browser has no speech recognition, explain it and keep typing as the option
if (!SpeechRecognitionClass) {
  showMicProblem("Voice input is not supported in this browser. You can type your question instead.");
} else {
  micButton.addEventListener("click", () => {
    // Pressing the button again stops listening
    if (listening) {
      stopListening();
      micStatus.textContent = "Stopped listening.";
      return;
    }

    recognition = new SpeechRecognitionClass();
    recognition.lang = SPEECH_LANGUAGES[languageChoice.value] || "en-IN";
    recognition.interimResults = false; // wait for the final words only
    recognition.maxAlternatives = 1;

    // The browser heard words: put them in the question box
    recognition.onresult = (event) => {
      const words = event.results[0][0].transcript;
      questionText.value = words;
      micStatus.textContent = "Your words are in the question box. Check them, then press Get answer.";
      stopListening();
    };

    // Explain what went wrong, in words
    recognition.onerror = (event) => {
      stopListening();
      if (event.error === "not-allowed" || event.error === "service-not-allowed") {
        micStatus.textContent = "Microphone access was blocked. Allow the microphone in your browser settings, or type your question.";
      } else if (event.error === "no-speech") {
        micStatus.textContent = "No speech was heard. Press the button and try again.";
      } else if (event.error === "audio-capture") {
        micStatus.textContent = "No microphone was found. Connect one, or type your question.";
      } else {
        micStatus.textContent = "Voice input failed. Try again, or type your question.";
      }
    };

    // The browser stopped listening by itself
    recognition.onend = () => {
      if (listening) stopListening();
    };

    try {
      recognition.start();
      listening = true;
      micButton.setAttribute("aria-pressed", "true");
      micButton.textContent = "Stop listening";
      micStatus.textContent = "Listening. Speak your question now.";
    } catch (error) {
      micStatus.textContent = "Voice input could not start. Please try again.";
    }
  });
}