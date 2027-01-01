# ChitraVani API Contract

Backend: Flask + SQLite. Base URL while developing: `http://127.0.0.1:5000`

All responses are JSON unless stated. Errors look like `{"error": "..."}`.
CORS is enabled, so the frontend can call from any local address.

## Values used everywhere

| Field | Allowed values |
|---|---|
| `status` | `unverified`, `verified` |
| `language` | `en`, `hi`, `ta` |
| `mode` | `summary`, `in-depth`, `question` |

## The diagram object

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

- `ai_description` is only a **draft** written by the AI.
- `final_description` is the **teacher-approved** text. It is `null` until verified.
- Students only ever get answers based on `final_description`.
- To show the image, use `GET /<image_path>`, e.g. `http://127.0.0.1:5000/uploads/3f2a9c.png`.

---

## Teacher endpoints

### POST /diagrams: upload a diagram
Send as **multipart form data** (not JSON):

| Field | Type | Required |
|---|---|---|
| `image` | file (png, jpg, jpeg, webp, max 10 MB) | yes |
| `title` | text | yes |
| `chapter` | text | no |

Success: `201` with the diagram object (`status: "unverified"`, `ai_description` filled in).

If the AI fails, the upload **still succeeds** with `201`. The diagram is saved, `ai_description` holds a short "the AI could not describe this" note, and the response has an extra field `"warning"`. The UI should show the warning and let the teacher type the description by hand before approving.

The AI call can take several seconds (up to about a minute if the AI service is busy), so show a loading message.

Errors (`400`): no image, empty filename, missing title, wrong file type.

### GET /diagrams: list diagrams
Optional query: `?status=unverified` or `?status=verified`.
Success: `200` with a list of diagram objects.
Error (`400`): invalid status value.

Use `?status=unverified` for the teacher's review list.

### POST /diagrams/{id}/verify: approve a description
Send **JSON**:

```json
{ "final_description": "The teacher's edited, approved description." }
```

Success: `200` with the updated diagram object (`status: "verified"`).
Errors: `404` diagram not found, `400` empty `final_description`.

The teacher can edit the AI draft in the text box and send the edited text here.

---

## Student endpoints

### GET /diagrams/{id}: one diagram
Success: `200` with the diagram object. Error: `404` not found.

(For the student index, call `GET /diagrams?status=verified` and show title and chapter.)

### POST /diagrams/{id}/ask: ask a question
Send **JSON**:

```json
{ "question": "What does this show?", "language": "en", "mode": "question" }
```

`language` defaults to `en` and `mode` to `question` if left out.

**`question` is required only when `mode` is `question`.** For `summary` and `in-depth` the question can be empty or left out (any text sent is ignored), and the AI covers the whole approved description.

Success: `200`

```json
{
  "diagram_id": 5,
  "answer": "The answer text to show and read aloud.",
  "can_answer": true
}
```

If `can_answer` is `false`, the AI could not answer from the verified description. The UI should offer to send the question to the teacher.

Errors:

| Code | Body | Meaning |
|---|---|---|
| `403` | `{"error": "unverified", "message": "This diagram has not been verified by a teacher yet, so no answer can be given."}` | Diagram is not verified. Show the `message` to the student. |
| `404` | `{"error": "Diagram not found"}` | Wrong id |
| `400` | `{"error": "..."}` | Empty question (only in `question` mode), bad language or bad mode |
| `502` | `{"error": "The AI service failed. Please try again."}` | AI call crashed |

---

## Forwarding questions to the teacher

Used when `/ask` returns `can_answer: false`. There is no login yet, so the **frontend should remember the `id` of each forwarded question** (for example in memory or `sessionStorage`) and use it to check for the teacher's reply later.

### The question object

```json
{
  "id": 3,
  "diagram_id": 5,
  "question": "Why is the switch drawn open?",
  "language": "en",
  "mode": "question",
  "status": "forwarded",
  "teacher_reply": null,
  "created_at": "2026-12-26 11:00:00",
  "replied_at": null
}
```

`status` is `forwarded` (waiting for the teacher) or `answered` (the teacher replied).

### POST /diagrams/{id}/forward: student sends a question to the teacher
Send **JSON**: `{"question": "...", "language": "en", "mode": "question"}` (`language` and `mode` default as in `/ask`).
Success: `201` with the question object.
Errors: `404` diagram not found, `403` diagram not verified (same body as `/ask`), `400` empty question, bad language or bad mode.

### GET /questions/{id}: student checks for the reply
Success: `200` with the question object. When `status` is `answered`, `teacher_reply` holds the teacher's text. Error: `404`.

### GET /questions: teacher's inbox
Optional query: `?status=forwarded` (waiting) or `?status=answered`.
Success: `200` with a list of question objects. Error `400` for an invalid status.

### POST /questions/{id}/reply: teacher answers
Send **JSON**: `{"reply": "The teacher's answer."}`
Success: `200` with the updated question object (`status: "answered"`).
Errors: `404` not found, `400` empty reply.

---

## For Role 3 (AI)

Implement these two functions in `ai.py`. Keep the names, inputs and return formats exactly as they are:

```python
describe_diagram(image_path) -> str

answer_question(description, question, language, mode) -> {"answer": str, "can_answer": bool}
```

- `describe_diagram` gets the saved image path and returns a description written for a blind student.
- `answer_question` receives only the teacher-approved description. It must answer only from it, and return `can_answer: false` when the answer is not in the description.

## Not built yet

- Login and roles (teacher and student are not separated yet)
- A demo seed script (coming next)
