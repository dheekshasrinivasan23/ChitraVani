// teacher.js
// Handles the upload form on teacher.html: preview and validation.
// (Sending the file to the server is added in Step 3b.)

// Allowed image types and the size limit from the API contract
const ALLOWED_EXTENSIONS = ["png", "jpg", "jpeg", "gif", "webp"];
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
    return "Use a PNG, JPG, JPEG, GIF or WEBP image.";
  }
  if (file.size > MAX_BYTES) {
    return "The image is too big. It must be 10 MB or smaller.";
  }
  return "";
}

// Runs when the teacher presses the Upload button
form.addEventListener("submit", (event) => {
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
  status.textContent = "The image and title look good. Upload to the server comes in the next step.";
});