// voice-output.js
// Reads #answer aloud reliably in short sentence chunks.
// Fixes Chrome's 15-second cutoff/stutter and broken Pause/Resume state.
// Keeps aria-disabled so buttons stay in the keyboard Tab order.

(function () {
  const answerBox = document.getElementById("answer");
  const speakButton = document.getElementById("speak-button");
  const pauseButton = document.getElementById("pause-button");
  const stopButton = document.getElementById("stop-button");
  const speechStatus = document.getElementById("speech-status");
  const languageChoice = document.getElementById("language");

  const VOICE_LANGUAGES = { en: "en-IN", hi: "hi-IN", ta: "ta-IN" };
  const MAX_CHUNK_CHARS = 180;

  const speechSupported =
    "speechSynthesis" in window && "SpeechSynthesisUtterance" in window;

  let voices = [];
  let chunks = [];
  let currentChunkIndex = 0;
  let isSpeaking = false;
  let isPaused = false;
  let playbackSession = 0; // Prevents stale onend/onerror events from old utterances
  let currentUtterance = null; // Held in module scope to prevent GC mid-speech
  let resumeCheckTimer = null;

  function loadVoices() {
    if (speechSupported) {
      voices = window.speechSynthesis.getVoices();
    }
  }
  if (speechSupported) {
    loadVoices();
    window.speechSynthesis.onvoiceschanged = loadVoices;
  }

  function setEnabled(button, enabled) {
    button.setAttribute("aria-disabled", enabled ? "false" : "true");
  }

  function isEnabled(button) {
    return button.getAttribute("aria-disabled") !== "true";
  }

  function updateButtons(speaking, paused) {
    setEnabled(speakButton, !speaking && answerBox.textContent.trim() !== "");
    setEnabled(pauseButton, speaking);
    setEnabled(stopButton, speaking);
    pauseButton.textContent = paused ? "Resume" : "Pause";
  }

  // Prefer local/on-device voices first (no network stuttering), then fallback
  function findVoice(langCode) {
    if (!voices.length) loadVoices();
    const wanted = langCode.toLowerCase();
    const baseLang = wanted.slice(0, 2);

    return (
      voices.find((v) => v.lang.toLowerCase() === wanted && v.localService) ||
      voices.find((v) => v.lang.toLowerCase() === wanted) ||
      voices.find((v) => v.lang.toLowerCase().startsWith(baseLang) && v.localService) ||
      voices.find((v) => v.lang.toLowerCase().startsWith(baseLang)) ||
      null
    );
  }

  // Split long answers into natural sentence chunks under MAX_CHUNK_CHARS
  function splitIntoChunks(text) {
    const clean = text.replace(/\s+/g, " ").trim();
    if (!clean) return [];

    // Split on English/Hindi/Tamil sentence endings while keeping punctuation
    const rawSentences = clean.match(/[^.!?।\n]+[.!?।]*\s*/g) || [clean];
    const result = [];

    for (let sentence of rawSentences) {
      sentence = sentence.trim();
      if (!sentence) continue;

      while (sentence.length > MAX_CHUNK_CHARS) {
        let cut = sentence.lastIndexOf(", ", MAX_CHUNK_CHARS);
        if (cut < 40) cut = sentence.lastIndexOf(" ", MAX_CHUNK_CHARS);
        if (cut < 40) cut = MAX_CHUNK_CHARS;

        result.push(sentence.slice(0, cut + 1).trim());
        sentence = sentence.slice(cut + 1).trim();
      }

      if (sentence) result.push(sentence);
    }

    return result;
  }

  function clearTimers() {
    if (resumeCheckTimer) {
      clearTimeout(resumeCheckTimer);
      resumeCheckTimer = null;
    }
  }

  function stopPlayback(silent) {
    playbackSession++;
    clearTimers();
    isSpeaking = false;
    isPaused = false;
    chunks = [];
    currentChunkIndex = 0;
    currentUtterance = null;

    if (speechSupported) {
      window.speechSynthesis.cancel();
    }
    updateButtons(false, false);

    if (!silent) {
      speechStatus.textContent = "Stopped.";
    }
  }

  function speakChunk(index, session) {
    if (session !== playbackSession || isPaused) return;

    if (index >= chunks.length) {
      isSpeaking = false;
      isPaused = false;
      currentUtterance = null;
      updateButtons(false, false);
      speechStatus.textContent = "Finished reading.";
      return;
    }

    currentChunkIndex = index;

    const langCode = VOICE_LANGUAGES[languageChoice.value] || "en-IN";
    const voice = findVoice(langCode);
    const utterance = new SpeechSynthesisUtterance(chunks[index]);
    utterance.lang = langCode;
    utterance.rate = 1;

    if (voice) {
      utterance.voice = voice;
    }

    currentUtterance = utterance;

    utterance.onend = () => {
      if (session !== playbackSession || isPaused) return;
      speakChunk(index + 1, session);
    };

    utterance.onerror = (event) => {
      if (session !== playbackSession) return;
      // "canceled" / "interrupted" happen normally when pausing, stopping, or restarting
      if (event.error === "canceled" || event.error === "interrupted") {
        return;
      }
      isSpeaking = false;
      isPaused = false;
      currentUtterance = null;
      updateButtons(false, false);
      speechStatus.textContent =
        "Reading failed (" + event.error + "). The answer is still shown on screen.";
    };

    window.speechSynthesis.speak(utterance);
  }

  function speakAnswer() {
    if (!speechSupported) {
      speechStatus.textContent =
        "Read aloud is not supported in this browser. You can read the answer on screen.";
      return;
    }

    const text = answerBox.textContent.trim();
    if (!text) {
      speechStatus.textContent = "There is no answer to read yet. Ask a question first.";
      return;
    }

    stopPlayback(true);

    const langCode = VOICE_LANGUAGES[languageChoice.value] || "en-IN";
    const voice = findVoice(langCode);
    const languageName = languageChoice.options[languageChoice.selectedIndex].text;

    chunks = splitIntoChunks(text);
    currentChunkIndex = 0;
    isSpeaking = true;
    isPaused = false;
    const session = ++playbackSession;

    updateButtons(true, false);

    if (voice) {
      speechStatus.textContent = "Reading the answer aloud.";
    } else {
      speechStatus.textContent =
        `No ${languageName} voice was found on this device, so the default voice is reading. ` +
        "Hindi and Tamil may sound wrong.";
    }

    // Small delay after cancel() avoids a Chrome bug where speak() immediately after cancel() gets dropped
    setTimeout(() => {
      if (session === playbackSession && isSpeaking && !isPaused) {
        speakChunk(0, session);
      }
    }, 60);
  }

  speakButton.addEventListener("click", () => {
    if (!isEnabled(speakButton)) {
      speechStatus.textContent = "Read aloud is available after an answer appears.";
      return;
    }
    speakAnswer();
  });

  pauseButton.addEventListener("click", () => {
    if (!isEnabled(pauseButton)) {
      speechStatus.textContent = "Pause is available while the answer is being read.";
      return;
    }

    if (!isPaused) {
      // PAUSE
      isPaused = true;
      clearTimers();
      window.speechSynthesis.pause();
      updateButtons(true, true);
      speechStatus.textContent = "Paused.";
    } else {
      // RESUME
      isPaused = false;
      updateButtons(true, false);
      speechStatus.textContent = "Reading the answer aloud.";
      const session = playbackSession;

      // If the browser actually kept it paused, try native resume() first
      if (window.speechSynthesis.speaking && window.speechSynthesis.paused) {
        window.speechSynthesis.resume();

        // Fallback: if native resume() freezes (common Chrome/Android bug), restart current sentence
        clearTimers();
        resumeCheckTimer = setTimeout(() => {
          if (session !== playbackSession || isPaused || !isSpeaking) return;
          if (!window.speechSynthesis.speaking || window.speechSynthesis.paused) {
            window.speechSynthesis.cancel();
            setTimeout(() => {
              if (session === playbackSession && !isPaused && isSpeaking) {
                speakChunk(currentChunkIndex, session);
              }
            }, 60);
          }
        }, 300);
      } else {
        // Browser dropped/ended the utterance while paused -> cleanly replay from current sentence
        window.speechSynthesis.cancel();
        setTimeout(() => {
          if (session === playbackSession && !isPaused && isSpeaking) {
            speakChunk(currentChunkIndex, session);
          }
        }, 60);
      }
    }
  });

  stopButton.addEventListener("click", () => {
    if (!isEnabled(stopButton)) {
      speechStatus.textContent = "Stop is available while the answer is being read.";
      return;
    }
    stopPlayback(false);
  });

  // When a new answer appears, stop any old audio and enable Read aloud
  const observer = new MutationObserver(() => {
    stopPlayback(true);
    updateButtons(false, false);
  });
  observer.observe(answerBox, { childList: true, characterData: true, subtree: true });

  updateButtons(false, false);
  if (!speechSupported) {
    speechStatus.textContent =
      "Read aloud is not supported in this browser. You can read the answer on screen.";
  }
})();