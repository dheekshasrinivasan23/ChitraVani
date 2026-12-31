# ChitraVani: Team Briefing Prompts

## How to use this file (for Surya and teammates)

Each teammate starts a NEW chat with their own Claude and pastes TWO things, in one message:

1. **PART A** (the shared project brief, identical for everyone)
2. **The add-on for their role**: PART B1 (Role 1), PART B3 (Role 3) or PART B4 (Role 4)

Before pasting, fill in the four blanks at the top of PART A (name, role, computer, experience).

Tip: if your Claude plan has Projects, create a Project and paste PART A + your role add-on into the Project's instructions. Then every new chat you open for this hackathon already knows everything.

Keep this file updated. When Surya changes the backend or the API contract, send everyone the new `API_CONTRACT.md`, and they paste it into their chat with "The contract changed, here is the new version."

---

# PART A: SHARED PROJECT BRIEF (paste this, filled in)

=== COPY FROM HERE ===

## 0. About me and how I want you to help

- My name: [FILL IN]
- My role in the team: [FILL IN: Role 1 / Role 3 / Role 4]
- My computer: [FILL IN: Windows / Mac / Linux]
- My experience: I am a beginner. [FILL IN anything you already know, e.g. "I know basic Python" or "I have never coded a website"]

I am a first-year (semester 2) student and a complete or near-complete beginner in this area. I am part of a 4-person hackathon team. Each person has a different role, and our parts must plug together without problems at the end, so please follow the plan below exactly and do not redesign it.

Please help me like this:

1. **Small steps.** Give me one clear step at a time, tell me exactly what to type or click, and tell me what I should see when it works. Wait for me to confirm before moving on.
2. **Say where to run things.** Always say which terminal, which folder and which file.
3. **Give complete files, with comments.** When code is needed, give me the full file (not fragments) with comments explaining each part in simple words, so I can understand and explain it myself. I must be able to explain my own code to the judges.
4. **Always give a test.** After every piece of code, give me a way to test it and the exact output I should expect, including a few error cases.
5. **Debug with me.** If something fails, ask me to paste the exact error message and my code, then explain the cause in simple words.
6. **Stick to the agreed stack and contract.** If you think something should change, tell me and tell me to discuss it with the team (Surya owns the backend) BEFORE changing it.
7. **Keep it simple and finishable.** We have very little time. Prefer the simplest approach that works over a fancy one. Tell me what to cut first if I fall behind.
8. **Be honest.** If you are unsure about something (for example whether a Hindi or Tamil voice exists on my device), say so and tell me how to check.

At the start of this chat: reply with a SHORT summary (about 10 lines) of what you understood about the project and my role, ask me any one or two questions you really need (like my computer or what I already know), and then start with Step 1 of my role. Do not dump the whole plan at once.

## 1. The hackathon and the deadlines

- Event: GHCI 27 hackathon, hosted by AnitaB.org India (part of Grace Hopper Celebration India 2027). Theme: "Human-Centered AI: Solving for Scale, Solving for All".
- Our problem statement: **Accessible Learning** (a GenAI tool for learners facing language, ability or resource barriers).
- We were shortlisted for **Round 2**.
- Round 2 prototype creation window: Dec 17, 2026 to Jan 3, 2027. Submission window: Jan 1 to 3, 2027.
- Today is around **Dec 26, 2026**, so we have only about 8 days left.
- Round 2 deliverables:
  1. A presentation (PPT) covering solution overview, key features, technology stack and system architecture.
  2. A prototype demonstration video, 3 to 5 minutes, MP4, maximum 100 MB, showing the WORKING prototype.
  3. A link to the code repository (GitHub or equivalent).
- The submission link is emailed to the Team Lead's registered email on Jan 1, 2027. Only the Team Lead can submit, on behalf of the team. Team Lead: [FILL IN].
- In Round 1 the judging criteria were: problem understanding, innovation, effective use of GenAI, technical feasibility, human-centered design, and impact and scalability. Assume Round 2 is judged similarly.

## 2. The team

Four semester-2 students at Amrita Vishwa Vidyapeetham: Surya Teja, Poojith, Shathrugna, Dheeksha. Everyone is a beginner. Surya Teja has Role 2 (backend and database). The other roles are Role 1 (frontend), Role 3 (AI), Role 4 (integration and submission). Role holders: Role 1 = [FILL IN], Role 3 = [FILL IN], Role 4 = [FILL IN].

## 3. The project: ChitraVani

**The problem.** Screen readers can read textbook text aloud, but they cannot describe diagrams. Blind and low-vision students therefore lose a large part of their textbooks.

**The idea.** A teacher uploads a diagram from the textbook. A vision AI writes a draft description. The teacher checks and edits it and approves it ("verifies" it). Only then can blind and low-vision students open that diagram and ask questions about it, by typing or by voice, and get answers they can listen to.

**The most important rules (the trust model):**
1. The AI's description is only a DRAFT until a teacher verifies it.
2. A student can only get answers about a VERIFIED diagram. For an unverified diagram, the student only gets an "unverified" reply and the AI is never called. This is enforced in the backend, not just in the screen.
3. When answering a student, the AI only sees the teacher-approved text (never the raw AI draft, and in the prototype not the image), and must answer ONLY from it.
4. If the AI cannot answer from the verified description, it says so (`can_answer: false`) and the question should be passed on to the teacher.
5. The app must be accessible to all kinds of users (keyboard use, screen readers, high contrast, large text, voice).

**Features in the full vision:** an index matching the textbook (subject, chapter, diagram); typing and voice input; three answer modes (summary, in-depth, question); three languages (English, Hindi, Tamil); teacher verification; forwarding unanswered questions to the teacher; used institution-wide so students can get help at night when teachers are unavailable.

**Prototype scope (MVP) decisions already made:**
- Teachers upload each diagram manually (no whole-textbook scanning).
- Languages: English, Hindi, Tamil. If time runs short, drop Hindi or Tamil before dropping anything else important.
- If we run short on time, cut in this order: polish, textbook index, in-depth mode, third language, forwarding. NEVER cut: diagram upload, teacher verification, the "unverified" rule, student Q&A, and basic accessibility.

## 4. Tech stack (decided, please do not change)

| Part | Choice |
|---|---|
| Frontend | Plain HTML, CSS and JavaScript (no React, to keep it simple for beginners) |
| Backend | Python with Flask |
| Database | SQLite (one file, `chitravani.db`) |
| AI | A vision-capable LLM called through its API from Python (Role 3 picks the model after testing a few; undecided) |
| Voice | The browser's built-in Web Speech API (speech recognition for input, speechSynthesis for reading answers aloud). Hindi and Tamil voice support varies by device and must be tested early |
| Version control | GitHub, one shared repo |

**Repo layout:**
```
ChitraVani/
  backend/   app.py, db.py, ai.py, requirements.txt, .gitignore   (Surya owns this; Role 3 edits only ai.py)
  frontend/  HTML, CSS, JS files                                   (Role 1 owns this)
  docs/      API_CONTRACT.md, architecture diagram                 (Role 4 keeps it tidy)
  test_diagrams/  8-10 real textbook diagrams for testing          (Role 4 collects)
  README.md                                                        (Role 4 owns this)
```

## 5. The four roles

**Role 1: Frontend and accessibility.** Builds the teacher screens (upload, review and approve, list of diagrams with status) and the student screens (diagram list, language and mode selectors, question box with microphone, answer area with read-aloud button, "unverified" message). Owns keyboard and screen-reader accessibility and voice input and output in the browser. Estimated 35 to 50 hours for a beginner.

**Role 2: Backend and database (Surya).** Flask server, SQLite, upload, list, verify and ask endpoints, the verification rule, and later forwarding and demo seed data. Mostly done (see section 6).

**Role 3: AI and prompts.** Chooses and connects the vision LLM, writes the prompt that describes diagrams for blind students, writes the question-answering prompt that answers only from the verified description, builds the three modes, tests English, Hindi and Tamil, and measures accuracy on real diagrams. Estimated 25 to 35 hours.

**Role 4: Integration, documentation and submission.** Owns the GitHub repo and README, collects test diagrams, tests the whole app as a user and reports bugs, draws the architecture diagram, builds the PPT, plans and records the demo video, and handles submission logistics. Estimated 25 to 35 hours.

## 6. How the parts connect: the backend and API contract (already built and tested)

The backend runs at `http://127.0.0.1:5000` while developing (on a Mac, port 5000 may be taken by AirPlay Receiver; then run with `flask run --port 5001`). CORS is enabled so the frontend can call it from any local address. All responses are JSON. Errors look like `{"error": "..."}`.

Allowed values: `status` is `unverified` or `verified`; `language` is `en`, `hi` or `ta`; `mode` is `summary`, `in-depth` or `question`.

**To run the backend locally:** clone the repo, open a terminal in `backend/`, create and activate a virtual environment (`python -m venv venv`, then `source venv/bin/activate` on Mac/Linux or `venv\Scripts\activate` on Windows), run `pip install -r requirements.txt`, then `flask run`. Open `http://127.0.0.1:5000/` and you should see "ChitraVani backend is running!". Run `flask run` from inside the `backend/` folder.

**The diagram object:**
```json
{
  "id": 5,
  "title": "Simple circuit",
  "chapter": "Chapter 1",
  "image_path": "uploads/3f2a9c.png",
  "ai_description": "AI draft text (teacher reviews this)",
  "final_description": null,
  "status": "unverified",
  "created_at": "2026-12-26 10:15:00"
}
```
`ai_description` is only a draft. `final_description` is the teacher-approved text and is `null` until verified. To show the image use `GET http://127.0.0.1:5000/<image_path>`, for example `http://127.0.0.1:5000/uploads/3f2a9c.png`.

**Teacher endpoints**

- `POST /diagrams`: upload a diagram. Sent as multipart form data (NOT JSON) with fields `image` (file: png, jpg, jpeg, gif or webp, max 10 MB, required), `title` (required), `chapter` (optional). Success: `201` with the diagram object, `status: "unverified"`, `ai_description` filled in by the AI. Errors `400`: no image, empty filename, missing title, wrong file type.
- `GET /diagrams`: list diagrams. Optional `?status=unverified` or `?status=verified`. Success `200` with a list of diagram objects. Error `400` for an invalid status. Use `?status=unverified` for the teacher's review list and `?status=verified` for the student's list.
- `POST /diagrams/{id}/verify`: approve. Send JSON `{"final_description": "the teacher's edited, approved text"}`. Success `200` with the updated diagram object (`status: "verified"`). Errors: `404` not found, `400` empty `final_description`.

**Student endpoints**

- `GET /diagrams/{id}`: one diagram. `200`, or `404` if not found.
- `POST /diagrams/{id}/ask`: ask a question. Send JSON `{"question": "What does this show?", "language": "en", "mode": "question"}` (`language` defaults to `en`, `mode` to `question`). Success `200`:
```json
{ "diagram_id": 5, "answer": "The answer text to show and read aloud.", "can_answer": true }
```
If `can_answer` is `false`, the AI could not answer from the verified description, and the screen should offer to send the question to the teacher.
Errors: `403` `{"error": "unverified", "message": "This diagram has not been verified by a teacher yet, so no answer can be given."}` (show the message to the student); `404` diagram not found; `400` empty question, bad language or bad mode; `502` `{"error": "The AI service failed. Please try again."}`.

**The AI interface (Role 3 implements, inside `backend/ai.py`).** Currently these are fake placeholder functions. Keep the names, inputs and return formats EXACTLY:
```python
describe_diagram(image_path) -> str
answer_question(description, question, language, mode) -> {"answer": str, "can_answer": bool}
```
`describe_diagram` is called once at upload time with the saved image path (like `uploads/3f2a9c.png`, relative to the `backend/` folder) and its result is stored as the draft. `answer_question` is called with ONLY the teacher-approved description. If either function raises an error, the backend returns `502`.

**Not built yet** (Surya is doing these next): the forwarding feature (a questions table, endpoints for forwarding a question to the teacher, listing forwarded questions, and saving the teacher's reply), and a seed script that fills the database with demo diagrams. Until those exist, do not build screens that depend on them except as placeholders. Login is also not built: the frontend simply has separate teacher and student screens.

## 7. Timeline (compressed, 8 days)

- **Dec 26-27:** setup; everyone has a "hello world" running; frontend builds screens with mock data; AI person tests models on sample diagrams; Role 4 sets up the repo, README skeleton and test diagrams.
- **Dec 28-29:** build the core flow; connect the real backend; plug in the real AI functions. **First full end-to-end test (upload, describe, verify, ask, answer) must work by Dec 29.**
- **Dec 30:** feature freeze. Only bug fixes, accessibility testing and Hindi/Tamil checks after this.
- **Dec 31:** finalize the PPT, record the demo video on the stable build.
- **Jan 1-2:** the submission link arrives on Jan 1. SUBMIT EARLY.
- **Jan 3:** emergency buffer only.

Check-in with the team every 2 to 3 days: what I finished, what I am blocked on, what contract change I need.

## 8. Team working rules

- Use git branches and merge often. Pull before you push. Commit small and often.
- NEVER commit API keys. Keys go in a `.env` file, which is listed in `.gitignore`. Provide a `.env.example` with fake values so others know which variables exist.
- Use stubs and mock data so nobody waits for anybody. Replace them with real parts one at a time.
- If anyone needs the API contract changed, tell Surya first, then update `docs/API_CONTRACT.md`, then tell everyone.
- Use simple filenames without spaces for test diagrams (for example `circuit1.png`).

=== COPY TO HERE ===

---

# PART B1: ROLE 1 ADD-ON (Frontend and accessibility). Paste after Part A.

=== COPY FROM HERE ===

## My role: Role 1, Frontend and accessibility

I own everything the user sees and touches. The main users are blind and low-vision students, so the interface itself must be accessible. Please guide me through the following, in order, one step at a time, using plain HTML, CSS and JavaScript only.

**Step 1: Project setup.** A `frontend/` folder with `index.html` (landing page with "I am a teacher" and "I am a student" links), `teacher.html`, `student.html`, `style.css` and JS files. Show me how to open and test pages locally (for example with the VS Code Live Server extension or `python -m http.server`). Put all backend addresses in ONE constant at the top of a JS file (`const API = "http://127.0.0.1:5000"`) so they are easy to change.

**Step 2: Skeleton screens with MOCK data** (so I am not blocked while the backend is being finished): build both screens using fake JSON in the same shape as the real diagram object from the contract. Then later swap the mock data for real `fetch` calls.

**Step 3: Teacher screens.**
- Upload form: choose image, title, chapter, image preview. It must send `multipart/form-data` using `FormData` (field names exactly `image`, `title`, `chapter`), NOT JSON.
- Review screen: show the image next to the `ai_description` in an EDITABLE text box. An "Approve" button sends the edited text to `POST /diagrams/{id}/verify` as JSON `{"final_description": "..."}`.
- Diagram list with a clear status for each (text "Verified" or "Unverified", never colour alone), loaded from `GET /diagrams` (the review list uses `?status=unverified`).

**Step 4: Student screens.**
- List of verified diagrams (`GET /diagrams?status=verified`) showing title and chapter. A textbook-style index grouped by chapter is a nice-to-have.
- Language selector (en, hi, ta) and mode selector (summary, in-depth, question).
- Question text box with a Submit button and a microphone button.
- Answer area showing the answer returned by `POST /diagrams/{id}/ask`, plus a "Read aloud" button.
- Handle every response: `403 unverified` (show the returned `message`), `can_answer: false` (show the answer and an "Ask the teacher" button, a placeholder until forwarding exists), `400`, `404`, `502` and network failures, each with a friendly readable message. Never show a blank screen.

**Step 5: Accessibility (this is what the judges will care about most).**
- Semantic HTML: real `<button>`, `<nav>`, `<main>`, headings `<h1>` to `<h3>`, a `<label>` for every input. No clickable `<div>`s.
- Everything usable with the keyboard only; visible focus outline; logical tab order; a "skip to main content" link.
- Put new answers and status messages in an `aria-live="polite"` region so screen readers announce them.
- Move focus sensibly after actions (to the answer after asking, to the confirmation after uploading).
- High contrast, resizable text, large tap targets, `aria-label` on icon-only buttons such as the microphone, and the page `lang` attribute set correctly.
- Test with a real screen reader (VoiceOver on Mac or iPhone, NVDA on Windows, TalkBack on Android), and also try using the whole app with eyes closed and no mouse.

**Step 6: Voice.** Voice input with the Web Speech API `SpeechRecognition` (works in Chrome; language codes `en-IN`, `hi-IN`, `ta-IN`). Voice output with `speechSynthesis`. IMPORTANT: check on day 1 whether Hindi and Tamil voices exist on the device we will use for the demo video, and tell the team if not. Show "Listening..." feedback and handle permission denied and unsupported browsers gracefully.

**Step 7: Connect to the real backend, then polish.** Make it responsive for phones and keep the layout simple and uncluttered, because it will be shown in a short video.

Rules for me: use mock data until the backend runs on my computer; when the backend is ready, help me run it locally using the instructions in the brief; follow the API contract exactly; if the contract does not give me something I need, tell me to ask Surya. Estimated time for me is 35 to 50 hours, so if time is short, cut polish first and never the accessibility basics, the verify flow or student Q&A.

Start by asking me anything you need, then give me Step 1.

=== COPY TO HERE ===

---

# PART B3: ROLE 3 ADD-ON (AI and prompts). Paste after Part A.

=== COPY FROM HERE ===

## My role: Role 3, AI and prompts

I own the GenAI layer, which the judges score directly ("effective use of GenAI"). It has two jobs: describe diagrams for blind students, and answer questions about them WITHOUT inventing anything. My code goes inside `backend/ai.py`, replacing the fake functions. Please guide me through the following, in order, one step at a time, using Python.

**Step 1: Choose the model.** Help me pick a vision-capable LLM that accepts an image plus text through an API. Consider API access, free tiers or student credits, cost, and quality in Hindi and Tamil. Get my API key set up safely in a `.env` file (add `python-dotenv` and the key name to `.env.example`; tell Surya so he can add the package to `requirements.txt`). Never put a key in code or on GitHub.

**Step 2: Quick comparison.** Show me how to write a small standalone script that sends the same 5 textbook diagrams to two candidate models and prints the descriptions, so we choose with evidence. Our results can go in the PPT.

**Step 3: `describe_diagram(image_path) -> str`.** Write the prompt and function. The prompt should tell the model: it is writing for a blind student who cannot see the image; state what type of diagram it is; give the title and every label EXACTLY as written; describe the components and their relationships in a logical reading order, spelling out spatial relationships ("arrow from X to Y", "X is above Y"); give a short summary; list anything unclear or unreadable instead of guessing; and not add outside knowledge. The function receives a path like `uploads/abc.png` (relative to the `backend/` folder), reads the image, calls the model, and returns the description as a plain string. It is called once at upload time and the result is stored as a draft for the teacher to edit.

**Step 4: `answer_question(description, question, language, mode) -> {"answer": str, "can_answer": bool}`.** The model receives ONLY the teacher-approved description (never the image in the prototype) and must answer only from it. If the answer is not in the description, return `can_answer: false` with a short polite message. The prompt should also make the model refuse unrelated questions, and make the model return a strict structure we can parse safely (handle malformed output without crashing). The return format must be exactly the dict above, because the backend reads `result["answer"]` and `result["can_answer"]`.

**Step 5: The three modes**, as different instructions on the same function: `summary` (3 to 4 sentences, the main idea), `in-depth` (step-by-step explanation of every part and how they connect, written to be listened to), `question` (a short direct answer to the specific question). Answers must be friendly to screen readers and speech: short sentences, no tables, no "see the arrow on the right", no heavy symbols.

**Step 6: Languages `en`, `hi`, `ta`.** The answer must come back in the selected language. Technical terms may keep the English word in brackets. Help me test each mode in each language, and help me get a native speaker on the team to check the Hindi and Tamil. Simplest approach: the description is written once (in English) and verified once by the teacher; answers are generated in the requested language at question time.

**Step 7: Reliability.** Timeouts, empty or malformed responses, rate limits, and clear exceptions (the backend turns any exception from my functions into a friendly `502`). Do not regenerate the description on every request.

**Step 8: Measure quality.** With Role 4's test diagrams (8 to 10 real textbook diagrams), write 3 to 4 test questions per diagram with known answers, including questions whose answers are NOT in the description. Record how often the draft description needed teacher edits, how often answers were correct, and how often `can_answer` was correctly `false`. A simple results table will go in the PPT as evidence of feasibility.

**Step 9: Voice help for Role 1 if needed.** If browser Hindi or Tamil voices turn out to be missing, discuss a simple server-side text-to-speech fallback with the team before building it.

Rules for me: develop and test my functions in a separate standalone script first, then move them into `ai.py` keeping the exact function names, inputs and return formats; the backend must keep working at every moment (if I break `ai.py`, upload and ask break for everyone); tell Surya before changing anything outside `ai.py`. Estimated time for me is 25 to 35 hours. If time is short, the must-keep items are accurate descriptions, answers grounded ONLY in the verified text, and the `can_answer` flag; the three modes and the third language can be simplified.

Start by asking me anything you need, then give me Step 1.

=== COPY TO HERE ===

---

# PART B4: ROLE 4 ADD-ON (Integration, documentation and submission). Paste after Part A.

=== COPY FROM HERE ===

## My role: Role 4, Integration, documentation and submission

I own what the judges see first: the repo, the PPT and the demo video, plus testing and keeping the team coordinated. Little coding is needed, but the work is time-heavy. Please guide me through the following, one step at a time.

**Step 1: GitHub repo (day 1).** Create the repo (name: `ChitraVani`), add all four teammates as collaborators, and create the folders `backend/`, `frontend/`, `docs/`, `test_diagrams/` and a `README.md`. Teach me the basic git workflow: clone, branch, commit, push, pull, pull request, and how to resolve a simple merge conflict. Each teammate works on their own branch and merges regularly. Check that `chitravani.db`, `uploads/`, `venv/` and `.env` are NOT on GitHub (the backend folder contains a `.gitignore` for this). A leaked API key in git history is hard to undo.

**Step 2: README.** Write it with: what ChitraVani is, the problem it solves, a screenshot, the tech stack, step-by-step setup instructions that really work from scratch (I will test them on a teammate's computer), demo usage steps, and the team names. Judges will try to run it.

**Step 3: Test data.** Collect 8 to 10 real textbook diagrams from different subjects and types (flowchart, circuit, biology, graph), saved with simple filenames in `test_diagrams/`. Pick 1 to 2 clean "hero" diagrams for the video. Role 3 uses these for accuracy testing.

**Step 4: Act as the first real user.** After the first end-to-end version works (target Dec 29), go through the whole flow as teacher and as student, keep a bug list with steps to reproduce, and send each bug to the right person. If possible, have a teacher try the verification screen and a screen-reader user (or at least a screen reader) try the student screen. One real observation is valuable for the PPT.

**Step 5: Architecture diagram.** Draw it (draw.io, Excalidraw or Canva): Teacher UI, Student UI, Backend API (Flask), Database (SQLite), File storage (uploads), Vision LLM, Speech-to-text and text-to-speech (browser). Label the arrows and clearly mark the teacher-verification checkpoint, which is our key design decision. Ask Roles 1 to 3 to check it for accuracy.

**Step 6: The PPT (about 10 to 12 slides, large readable fonts, high contrast, since our topic is accessibility).** Required content: solution overview, key features, technology stack, system architecture. Suggested outline: 1) title and team; 2) the problem; 3) solution overview; 4) how it works (flow with screenshots); 5) key features; 6) system architecture; 7) technology stack and why; 8) why GenAI and how we keep it trustworthy (teacher verification, answers only from verified text, "I can't answer" fallback); 9) human-centered design and accessibility; 10) testing results (accuracy numbers from Role 3); 11) impact and scalability and roadmap (institution-wide, any subject, more languages, available at night); 12) team and thank you.

**Step 7: The demo video (3 to 5 minutes, MP4, max 100 MB).** Script first, record second. Suggested structure: 0:00-0:30 the problem; 0:30-1:30 teacher flow (upload, AI description, edit, approve); 1:30-3:00 student flow (pick diagram, ask by voice, hear the answer, switch language, try another mode); 3:00-3:45 safety features (an unverified diagram gives the "unverified" reply; an out-of-scope question is forwarded to the teacher); 3:45-4:30 architecture, impact and next steps. Use seeded demo data and rehearse several times. Record the screen with OBS Studio or a built-in recorder, record the voiceover separately in a quiet room, add captions (the video is about accessibility), edit with CapCut, DaVinci Resolve or Clipchamp, export MP4, and if over 100 MB reduce resolution to 1080p or 720p or lower the bitrate (HandBrake). Aim for about 4 minutes and watch the final file on another device.

**Step 8: Submission logistics.** Confirm who the Team Lead is: only that person receives the link on Jan 1 and can submit, so they must check their registered email. Have all three deliverables ready a day or two early (PPT file, MP4 under 100 MB, repo link). Open the repo in a private browser window to check it is accessible and the README renders. After submitting, screenshot the confirmation and keep copies of everything.

**Also my job:** keep the shared task list and run the check-ins every 2 to 3 days; keep `docs/API_CONTRACT.md` updated when anything changes; run the integration checkpoints in the timeline (end-to-end working by Dec 29, feature freeze Dec 30, video Dec 31, submit Jan 1-2). Estimated time for me is 25 to 35 hours. If time is short, the must-keep items are a working README, a clear 3 to 5 minute video of the main flow, and a PPT covering the four required topics. Fancy editing and extra slides can be cut.

Start by asking me anything you need, then give me Step 1.

=== COPY TO HERE ===
