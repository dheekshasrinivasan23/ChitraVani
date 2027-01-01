// teacher.js
// Handles the upload form on teacher.html: preview and validation.
// (Sending the file to the server is added in Step 3b.)

// Allowed image types and the size limit from the API contract
const ALLOWED_EXTENSIONS = ["png", "jpg", "jpeg", , "webp"];
const MAX_BYTES = 10 * 1024 * 1024; // 10 MB

// Find the elements we need once, at the start
const form = document.getElementById("upload-form");
const imageInput = document.getElementById("image");
const preview = document.getElementById("preview");
const titleInput = document.getElementById("title");
const imageError = document.getElementById("image-error");
const titleError = document.getElementById("title-error");
const status = document.getElementById("status");

// Show the chosen image as a preview
imageInput.addEventListener("change", () => {
  const file = imageInput.files[0];

  // No file chosen (for example, the user cancelled): hide the preview
  if (!file) {
    preview.hidden = true;
    preview.src = "";
    return;
  }

  // Show the picture. createObjectURL makes a temporary address for the file.
  preview.src = URL.createObjectURL(file);
  preview.alt = "Preview of " + file.name;
  preview.hidden = false;
});

// Returns an error message for the file, or "" if it is fine
function checkImage(file) {
  if (!file) return "Please choose an image.";

  // Take the text after the last dot, in lowercase, e.g. "png"
  const ext = file.name.split(".").pop().toLowerCase();
  if (!ALLOWED_EXTENSIONS.includes(ext)) {
    return "Use a PNG, JPG, JPEG,  or WEBP image.";
  }
  if (file.size > MAX_BYTES) {
    return "The image is too big. It must be 10 MB or smaller.";
  }
  return "";
}

// Runs when the teacher presses the Upload button
form.addEventListener("submit", async (event) => {
  // Stop the browser from reloading the page
  event.preventDefault();

  // Clear old messages
  status.textContent = "";
  imageError.textContent = "";
  titleError.textContent = "";
  imageInput.removeAttribute("aria-invalid");
  titleInput.removeAttribute("aria-invalid");

  const file = imageInput.files[0];
  const title = titleInput.value.trim();

  // Check every field, so the teacher sees all problems at once
  const imageProblem = checkImage(file);
  const titleProblem = title ? "" : "Please enter a title.";

  if (imageProblem) {
    imageError.textContent = imageProblem;
    imageInput.setAttribute("aria-invalid", "true");
  }
  if (titleProblem) {
    titleError.textContent = titleProblem;
    titleInput.setAttribute("aria-invalid", "true");
  }

  // Stop here if anything is wrong. Move focus to the first problem.
  if (imageProblem) {
    imageInput.focus();
    return;
  }
  if (titleProblem) {
    titleInput.focus();
    return;
  }

  // Everything is valid. Sending to the server is added in Step 3b.
    // Everything is valid: send it to the server
  const chapter = document.getElementById("chapter").value.trim();
  const submitButton = form.querySelector('button[type="submit"]');

  // Loading state: the AI can be slow, so tell the teacher and stop double clicks
  status.textContent = "Uploading, please wait. The AI is describing the diagram. This can take about a minute.";
  submitButton.disabled = true;
  submitButton.textContent = "Uploading…";

  try {
    const diagram = await uploadDiagram(file, title, chapter);
    if (diagram.warning) {
      // The AI failed, but the diagram is saved. The teacher types the description.
      status.textContent = `"${diagram.title}" was saved, but the AI could not describe it. ${diagram.warning} Please type the description by hand on the review screen.`;
    } else {
      status.textContent = `"${diagram.title}" uploaded. The AI draft is ready for review.`;
    }
    form.reset();
    preview.hidden = true;
    preview.src = "";
  } catch (error) {
    status.textContent = "Upload failed: " + error.message;
  } finally {
    submitButton.disabled = false;
    submitButton.textContent = "Upload diagram";
  }
});
// Sends the image, title and chapter to POST /diagrams.
// Uses FormData (not JSON) because the contract requires multipart form data.
async function uploadDiagram(file, title, chapter) {
  const data = new FormData();
  data.append("image", file);    // field name must be exactly "image"
  data.append("title", title);   // field name must be exactly "title"
  if (chapter) data.append("chapter", chapter); // chapter is optional

  // Do not set Content-Type yourself. The browser does it for FormData.
  // The AI can take up to about a minute, so we allow 90 seconds before giving up.
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 90000);

  let response;
  try {
    response = await fetch(API + "/diagrams", {
      method: "POST",
      body: data,
      signal: controller.signal,
    });
  } catch (error) {
    if (error.name === "AbortError") {
      throw new Error("The upload is taking too long. Please try again.");
    }
    throw new Error("Cannot reach the server. Check that the backend is running.");
  } finally {
    clearTimeout(timer);
  }

  const result = await response.json();
  if (!response.ok) {
    throw new Error(result.error || "Upload failed. Please try again.");
  }
  return result; // the new diagram, which may include a "warning" field
}