"""
ai.py - STUB (fake) AI functions for the ChitraVani backend.

Role 3 will later replace the inside of these two functions with real
calls to a vision LLM. Keep the function names, the inputs and the
return format exactly the same, so app.py never has to change.
"""


def describe_diagram(image_path):
    """Return an AI-written description of the diagram image.

    REAL VERSION (Role 3): send the image to a vision model and return
    a structured description written for a blind student.
    """
    return (
        "PLACEHOLDER AI DESCRIPTION: this is fake text. "
        f"The real AI will describe the image at {image_path}."
    )


def answer_question(description, question, language, mode):
    """Answer a student's question using ONLY the teacher-verified description.

    Must return a dict: {"answer": "<text>", "can_answer": True or False}
    When can_answer is False, the question should be forwarded to the teacher.

    REAL VERSION (Role 3): call the LLM with the description as context and
    an instruction to answer only from it.
    """
    # Stub-only test trick: a question containing "forward test" pretends the
    # AI could not answer, so you can test the can_answer=False path later.
    if "forward test" in question.lower():
        return {
            "answer": "I cannot answer this from the verified description.",
            "can_answer": False,
        }

    return {
        "answer": (
            f"PLACEHOLDER ANSWER ({language}, {mode} mode) to your question "
            f"'{question}'. Based on the verified description: {description}"
        ),
        "can_answer": True,
    }
