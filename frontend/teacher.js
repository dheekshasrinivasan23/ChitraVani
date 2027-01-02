// teacher.js
// Handles the upload form on teacher.html: preview, validation, and sending to POST /diagrams.

const ALLOWED_EXTENSIONS = ["png", "jpg", "jpeg", "webp"];
const MAX_BYTES = 10 * 1024 * 1024; // 10 MB

const form = document.getElementById("upload-form");
const imageInput = document.getElementById("image");
const preview = document.getElementById("preview");
const titleInput = document.getElementById("title");
const imageError = document.getElementById("image-error");
const titleError = document.getElementById("title-error");
const status = document.getElementById("status");

imageInput.addEventListener("change", () => {
  const file = imageInput.files[0];

  if (!file) {
    preview.hidden = true;
    preview.src = "";
    return;
  }

  preview.src = URL.createObjectURL(file);
  preview.alt = "Preview of " + file.name;
  preview.hidden = false;
});

function checkImage(file) {
  if (!file) return "Please choose an image.";

  const ext = file.name.split(".").pop().toLowerCase();
  if (!ALLOWED_EXTENSIONS.includes(ext)) {
    return "Use a PNG, JPG, JPEG, or WEBP image.";
  }
  if (file.size > MAX_BYTES) {
    return "The image is too big. It must be 10 MB or smaller.";
  }
  return "";
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();

  status.textContent = "";
  imageError.textContent = "";
  titleError.textContent = "";
  imageInput.removeAttribute("aria-invalid");
  titleInput.removeAttribute("aria-invalid");

  const file = imageInput.files[0];
  const title = titleInput.value.trim();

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

  if (imageProblem) {
    imageInput.focus();
    return;
  }
  if (titleProblem) {
    titleInput.focus();
    return;
  }

  const chapter = document.getElementById("chapter").value.trim();
  const submitButton = form.querySelector('button[type="submit"]');

  status.textContent = "Uploading, please wait. The AI is describing the diagram. This can take about a minute.";
  submitButton.disabled = true;
  submitButton.textContent = "Uploading…";

  try {
    const diagram = await uploadDiagram(file, title, chapter);
    if (diagram.warning) {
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

async function uploadDiagram(file, title, chapter) {
  const data = new FormData();
  data.append("image", file);
  data.append("title", title);
  if (chapter) data.append("chapter", chapter);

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
  return result;
}