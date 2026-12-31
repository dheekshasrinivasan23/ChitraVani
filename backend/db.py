"""
db.py - database setup for the ChitraVani backend.

SQLite stores everything in ONE file (chitravani.db) next to this script.
No installation needed: the sqlite3 module comes with Python.

Run this file once to create the database:
    python db.py
"""

import sqlite3

DB_NAME = "chitravani.db"


def get_connection():
    """Open a connection to the database file.

    row_factory lets us read columns by name (row["title"])
    instead of by position (row[1]).
    """
    conn = sqlite3.connect(DB_NAME)
    conn.row_factory = sqlite3.Row
    return conn


def init_db():
    """Create the diagrams table if it does not exist yet."""
    conn = get_connection()
    conn.execute(
        """
        CREATE TABLE IF NOT EXISTS diagrams (
            id                 INTEGER PRIMARY KEY AUTOINCREMENT,
            title              TEXT NOT NULL,
            chapter            TEXT,
            image_path         TEXT NOT NULL,
            ai_description     TEXT,
            final_description  TEXT,
            status             TEXT NOT NULL DEFAULT 'unverified',
            created_at         TEXT DEFAULT CURRENT_TIMESTAMP
        )
        """
    )
    # Questions the AI could not answer, passed on to the teacher.
    conn.execute(
        """
        CREATE TABLE IF NOT EXISTS questions (
            id            INTEGER PRIMARY KEY AUTOINCREMENT,
            diagram_id    INTEGER NOT NULL,
            question      TEXT NOT NULL,
            language      TEXT NOT NULL DEFAULT 'en',
            mode          TEXT NOT NULL DEFAULT 'question',
            status        TEXT NOT NULL DEFAULT 'forwarded',
            teacher_reply TEXT,
            created_at    TEXT DEFAULT CURRENT_TIMESTAMP,
            replied_at    TEXT,
            FOREIGN KEY (diagram_id) REFERENCES diagrams (id)
        )
        """
    )
    conn.commit()
    conn.close()


def add_diagram(title, chapter, image_path, ai_description=None):
    """Insert a new diagram (always starts as 'unverified'). Returns its id."""
    conn = get_connection()
    cursor = conn.execute(
        "INSERT INTO diagrams (title, chapter, image_path, ai_description) "
        "VALUES (?, ?, ?, ?)",
        (title, chapter, image_path, ai_description),
    )
    conn.commit()
    new_id = cursor.lastrowid
    conn.close()
    return new_id


def get_diagram(diagram_id):
    """Return one diagram as a dict, or None if it does not exist."""
    conn = get_connection()
    row = conn.execute(
        "SELECT * FROM diagrams WHERE id = ?", (diagram_id,)
    ).fetchone()
    conn.close()
    return dict(row) if row else None


def list_diagrams(status=None):
    """Return all diagrams as a list of dicts. Optionally filter by status."""
    conn = get_connection()
    if status:
        rows = conn.execute(
            "SELECT * FROM diagrams WHERE status = ? ORDER BY id", (status,)
        ).fetchall()
    else:
        rows = conn.execute("SELECT * FROM diagrams ORDER BY id").fetchall()
    conn.close()
    return [dict(r) for r in rows]


def verify_diagram(diagram_id, final_description):
    """Save the teacher-approved text and mark the diagram as verified."""
    conn = get_connection()
    conn.execute(
        "UPDATE diagrams SET final_description = ?, status = 'verified' "
        "WHERE id = ?",
        (final_description, diagram_id),
    )
    conn.commit()
    conn.close()


def add_question(diagram_id, question, language, mode):
    """Save a question forwarded to the teacher. Returns its id."""
    conn = get_connection()
    cursor = conn.execute(
        "INSERT INTO questions (diagram_id, question, language, mode) "
        "VALUES (?, ?, ?, ?)",
        (diagram_id, question, language, mode),
    )
    conn.commit()
    new_id = cursor.lastrowid
    conn.close()
    return new_id


def get_question(question_id):
    """Return one question as a dict, or None if it does not exist."""
    conn = get_connection()
    row = conn.execute(
        "SELECT * FROM questions WHERE id = ?", (question_id,)
    ).fetchone()
    conn.close()
    return dict(row) if row else None


def list_questions(status=None):
    """Return questions as a list of dicts. Optionally filter by status
    ('forwarded' = waiting for the teacher, 'answered' = teacher replied)."""
    conn = get_connection()
    if status:
        rows = conn.execute(
            "SELECT * FROM questions WHERE status = ? ORDER BY id", (status,)
        ).fetchall()
    else:
        rows = conn.execute("SELECT * FROM questions ORDER BY id").fetchall()
    conn.close()
    return [dict(r) for r in rows]


def reply_to_question(question_id, teacher_reply):
    """Save the teacher's reply and mark the question as answered."""
    conn = get_connection()
    conn.execute(
        "UPDATE questions SET teacher_reply = ?, status = 'answered', "
        "replied_at = CURRENT_TIMESTAMP WHERE id = ?",
        (teacher_reply, question_id),
    )
    conn.commit()
    conn.close()


if __name__ == "__main__":
    # Running "python db.py" creates the table and does a quick self-test.
    init_db()
    print("Database created: chitravani.db")

    test_id = add_diagram("Test diagram", "Chapter 1", "uploads/test.png", "Fake AI text")
    print("Added diagram with id:", test_id)
    print("Status before verify:", get_diagram(test_id)["status"])

    verify_diagram(test_id, "Teacher-approved description")
    print("Status after verify:", get_diagram(test_id)["status"])

    print("All diagrams:", list_diagrams())
