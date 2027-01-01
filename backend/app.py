"""
app.py - ChitraVani backend (Step 4: verify + ask, with the stub AI).

Run with:  flask run
"""

import os
import uuid

from flask import Flask, jsonify, request, send_from_directory
from flask_cors import CORS
from werkzeug.utils import secure_filename

import ai
import db

app = Flask(__name__)
CORS(app)  # lets the frontend (a different address) call this backend

UPLOAD_FOLDER = "uploads"
ALLOWED_EXTENSIONS = {"png", "jpg", "jpeg", "webp"}
ALLOWED_LANGUAGES = {"en", "hi", "ta"}
ALLOWED_MODES = {"summary", "in-depth", "question"}
app.config["MAX_CONTENT_LENGTH"] = 10 * 1024 * 1024  # max upload size: 10 MB

UNVERIFIED_MESSAGE = (
    "This diagram has not been verified by a teacher yet, "
    "so no answer can be given."
)

AI_FAILED_DRAFT = (
    "The AI could not describe this diagram. "
    "The teacher needs to write the description."
)
AI_FAILED_WARNING = (
    "The AI could not describe this diagram. "
    "Please write the description yourself before approving."
)

os.makedirs(UPLOAD_FOLDER, exist_ok=True)  # create uploads/ if missing
db.init_db()                               # create the table if missing


def allowed_file(filename):
    """True if the filename ends with an allowed image extension."""
    return "." in filename and filename.rsplit(".", 1)[1].lower() in ALLOWED_EXTENSIONS


@app.route("/")
def home():
    return "ChitraVani backend is running!"


# ---------- POST /diagrams : teacher uploads a diagram ----------
@app.route("/diagrams", methods=["POST"])
def upload_diagram():
    if "image" not in request.files:
        return jsonify({"error": "No image file was sent (field name must be 'image')"}), 400

    image = request.files["image"]
    title = request.form.get("title", "").strip()
    chapter = request.form.get("chapter", "").strip()

    if image.filename == "":
        return jsonify({"error": "No file was selected"}), 400
    if not title:
        return jsonify({"error": "A title is required"}), 400
    if not allowed_file(image.filename):
        return jsonify({"error": "Only png, jpg, jpeg or webp images are allowed"}), 400

    # Save the image under a unique name so two files never collide
    extension = secure_filename(image.filename).rsplit(".", 1)[1].lower()
    saved_name = f"{uuid.uuid4().hex}.{extension}"
    save_path = os.path.join(UPLOAD_FOLDER, saved_name)
    image.save(save_path)

    # Ask the AI to describe the diagram.
    # The result is only a DRAFT: the diagram stays 'unverified' until a teacher approves it.
    # If the AI fails (no key, no internet, busy), we still save the diagram so the
    # teacher can write the description by hand and approve it.
    warning = None
    try:
        ai_description = ai.describe_diagram(save_path)
    except Exception:
        app.logger.exception("describe_diagram failed")  # full error shows in the terminal
        ai_description = AI_FAILED_DRAFT
        warning = AI_FAILED_WARNING

    new_id = db.add_diagram(title, chapter, save_path, ai_description)
    result = db.get_diagram(new_id)
    if warning:
        result["warning"] = warning
    return jsonify(result), 201


# ---------- GET /diagrams : list diagrams (optional ?status=...) ----------
@app.route("/diagrams", methods=["GET"])
def list_all_diagrams():
    status = request.args.get("status")  # e.g. /diagrams?status=unverified
    if status and status not in ("unverified", "verified"):
        return jsonify({"error": "status must be 'unverified' or 'verified'"}), 400
    return jsonify(db.list_diagrams(status))


# ---------- GET /diagrams/<id> : one diagram ----------
@app.route("/diagrams/<int:diagram_id>", methods=["GET"])
def get_one_diagram(diagram_id):
    diagram = db.get_diagram(diagram_id)
    if diagram is None:
        return jsonify({"error": "Diagram not found"}), 404
    return jsonify(diagram)


# ---------- POST /diagrams/<id>/verify : teacher approves the description ----------
# Body (JSON): {"final_description": "the teacher's edited, approved text"}
@app.route("/diagrams/<int:diagram_id>/verify", methods=["POST"])
def verify_one_diagram(diagram_id):
    if db.get_diagram(diagram_id) is None:
        return jsonify({"error": "Diagram not found"}), 404

    data = request.get_json(silent=True) or {}
    final_description = (data.get("final_description") or "").strip()
    if not final_description:
        return jsonify({"error": "final_description is required"}), 400

    db.verify_diagram(diagram_id, final_description)
    return jsonify(db.get_diagram(diagram_id))


# ---------- POST /diagrams/<id>/ask : student asks a question ----------
# Body (JSON): {"question": "...", "language": "en", "mode": "question"}
# "question" is required only when mode is "question" (summary / in-depth need none).
@app.route("/diagrams/<int:diagram_id>/ask", methods=["POST"])
def ask_about_diagram(diagram_id):
    diagram = db.get_diagram(diagram_id)
    if diagram is None:
        return jsonify({"error": "Diagram not found"}), 404

    # THE KEY RULE: never call the AI unless a teacher has verified this diagram.
    if diagram["status"] != "verified":
        return jsonify({
            "error": "unverified",
            "message": UNVERIFIED_MESSAGE,
        }), 403

    data = request.get_json(silent=True) or {}
    question = (data.get("question") or "").strip()
    language = data.get("language", "en")
    mode = data.get("mode", "question")

    if language not in ALLOWED_LANGUAGES:
        return jsonify({"error": "language must be one of: en, hi, ta"}), 400
    if mode not in ALLOWED_MODES:
        return jsonify({"error": "mode must be one of: summary, in-depth, question"}), 400

    if mode == "question":
        # Question mode needs a real question.
        if not question:
            return jsonify({"error": "question is required"}), 400
    else:
        # Summary and in-depth cover the whole description, so no question is needed.
        # Any text sent is ignored: the AI gets an empty question.
        question = ""

    # Only the TEACHER-APPROVED text is given to the AI, never the raw AI draft.
    try:
        result = ai.answer_question(diagram["final_description"], question, language, mode)
    except Exception:
        app.logger.exception("answer_question failed")  # full error shows in the terminal
        return jsonify({"error": "The AI service failed. Please try again."}), 502

    return jsonify({
        "diagram_id": diagram_id,
        "answer": result["answer"],
        "can_answer": result["can_answer"],
    })


# ---------- POST /diagrams/<id>/forward : student sends a question to the teacher ----------
# Body (JSON): {"question": "...", "language": "en", "mode": "question"}
# Used when the AI said can_answer = false.
@app.route("/diagrams/<int:diagram_id>/forward", methods=["POST"])
def forward_question(diagram_id):
    diagram = db.get_diagram(diagram_id)
    if diagram is None:
        return jsonify({"error": "Diagram not found"}), 404

    # Students can only reach verified diagrams, so only those can be forwarded.
    if diagram["status"] != "verified":
        return jsonify({
            "error": "unverified",
            "message": UNVERIFIED_MESSAGE,
        }), 403

    data = request.get_json(silent=True) or {}
    question = (data.get("question") or "").strip()
    language = data.get("language", "en")
    mode = data.get("mode", "question")

    if not question:
        return jsonify({"error": "question is required"}), 400
    if language not in ALLOWED_LANGUAGES:
        return jsonify({"error": "language must be one of: en, hi, ta"}), 400
    if mode not in ALLOWED_MODES:
        return jsonify({"error": "mode must be one of: summary, in-depth, question"}), 400

    new_id = db.add_question(diagram_id, question, language, mode)
    return jsonify(db.get_question(new_id)), 201


# ---------- GET /questions : teacher lists questions (optional ?status=...) ----------
# status = forwarded (waiting for the teacher) or answered (teacher replied)
@app.route("/questions", methods=["GET"])
def list_all_questions():
    status = request.args.get("status")
    if status and status not in ("forwarded", "answered"):
        return jsonify({"error": "status must be 'forwarded' or 'answered'"}), 400
    return jsonify(db.list_questions(status))


# ---------- GET /questions/<id> : one question (student checks for the teacher's reply) ----------
@app.route("/questions/<int:question_id>", methods=["GET"])
def get_one_question(question_id):
    question = db.get_question(question_id)
    if question is None:
        return jsonify({"error": "Question not found"}), 404
    return jsonify(question)


# ---------- POST /questions/<id>/reply : teacher answers a forwarded question ----------
# Body (JSON): {"reply": "the teacher's answer"}
@app.route("/questions/<int:question_id>/reply", methods=["POST"])
def reply_to_one_question(question_id):
    if db.get_question(question_id) is None:
        return jsonify({"error": "Question not found"}), 404

    data = request.get_json(silent=True) or {}
    reply = (data.get("reply") or "").strip()
    if not reply:
        return jsonify({"error": "reply is required"}), 400

    db.reply_to_question(question_id, reply)
    return jsonify(db.get_question(question_id))


# ---------- GET /uploads/<filename> : lets the frontend show the image ----------
@app.route("/uploads/<path:filename>", methods=["GET"])
def serve_upload(filename):
    return send_from_directory(UPLOAD_FOLDER, filename)
