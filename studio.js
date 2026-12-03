const forms = {
  free: {
    title: "Follow your ear",
    guide: "Write about a small moment. Start a new line where you want the reader to pause.",
    prompt: "Try the moment the rain stopped.",
  },
  acrostic: {
    title: "Hide a word down the side",
    guide: "Pick a word for your poem. Start each line with the next letter of that word.",
    prompt: "Try RAIN. Your lines start with R, A, I, and N.",
  },
  haiku: {
    title: "Catch a tiny moment",
    guide: "Write three short lines about one small moment in nature. Try five, seven, and five syllables, like the example in Read.",
    prompt: "Try a bird landing, a leaf turning, or a drop on a window.",
  },
};

export function mountStudio(root) {
  root.innerHTML = `
    <div class="studio-grid">
      <div class="studio-editor">
        <div class="studio-formats" role="group" aria-label="Poem form">
          <button type="button" class="studio-format" data-format="free" aria-pressed="true">Free verse</button>
          <button type="button" class="studio-format" data-format="acrostic" aria-pressed="false">Acrostic</button>
          <button type="button" class="studio-format" data-format="haiku" aria-pressed="false">Haiku</button>
        </div>

        <div class="studio-guide" aria-live="polite">
          <h2 data-guide-title></h2>
          <p data-guide-text></p>
          <p class="studio-prompt" data-guide-prompt></p>
        </div>

        <div class="studio-suggestion" hidden>
          <p>Spark from the playground</p>
          <p class="studio-suggestion-line"></p>
          <button type="button" data-add-line>Add this line</button>
        </div>

        <div class="studio-fields">
          <label for="poetry-studio-title">Title <span>(optional)</span></label>
          <input class="studio-input" id="poetry-studio-title" type="text" placeholder="Give your poem a name" autocomplete="off">
          <label for="poetry-studio-poem">Your poem</label>
          <textarea class="studio-textarea" id="poetry-studio-poem" rows="8" placeholder="Start with a word, a sound, or something you noticed…"></textarea>
        </div>

        <p class="studio-revision"><strong>Try a revision.</strong> Find one plain word and swap it for a word that helps the reader see or hear more.</p>
      </div>

      <div class="studio-output">
        <p class="studio-preview-label">Poem preview</p>
        <section class="studio-preview" aria-labelledby="poetry-studio-preview-title">
          <h2 class="studio-preview-title" id="poetry-studio-preview-title">Untitled poem</h2>
          <p class="studio-preview-lines"></p>
        </section>
        <div class="studio-exports" role="group" aria-label="Keep your poem">
          <button type="button" class="studio-export-primary" data-export="download" disabled>Download poem</button>
          <button type="button" data-export="print" disabled>Print</button>
          <button type="button" data-export="copy" disabled>Copy</button>
        </div>
        <p class="studio-keep-note">Take a copy before you close this page.</p>
        <p class="studio-status" role="status"></p>
        <div class="studio-copy-fallback" hidden>
          <label for="poetry-studio-copy">Text to copy</label>
          <textarea id="poetry-studio-copy" rows="5" readonly></textarea>
          <button type="button" data-close-copy>Done</button>
        </div>
      </div>
    </div>
  `;

  const title = root.querySelector(".studio-input");
  const poem = root.querySelector(".studio-textarea");
  const previewTitle = root.querySelector(".studio-preview-title");
  const previewPoem = root.querySelector(".studio-preview-lines");
  const formatButtons = root.querySelectorAll(".studio-format");
  const guideTitle = root.querySelector("[data-guide-title]");
  const guideText = root.querySelector("[data-guide-text]");
  const guidePrompt = root.querySelector("[data-guide-prompt]");
  const suggestion = root.querySelector(".studio-suggestion");
  const suggestedLine = root.querySelector(".studio-suggestion-line");
  const exportButtons = root.querySelectorAll("[data-export]");
  const copyButton = root.querySelector('[data-export="copy"]');
  const copyFallback = root.querySelector(".studio-copy-fallback");
  const copyText = copyFallback.querySelector("textarea");
  const status = root.querySelector(".studio-status");
  let copyAttempt = 0;

  const poemTitle = () => title.value.trim() || "Untitled poem";
  const plainText = () => `${poemTitle()}\n\n${poem.value}`;

  function updatePreview() {
    const hasPoem = Boolean(poem.value.trim());
    previewTitle.textContent = poemTitle();
    previewPoem.textContent = hasPoem ? poem.value : "Your poem will appear here.";
    previewPoem.classList.toggle("is-empty", !hasPoem);
    exportButtons.forEach((button) => { button.disabled = !hasPoem; });
    if (!copyFallback.hidden) copyText.value = plainText();
  }

  function chooseForm(formName) {
    const form = forms[formName];
    formatButtons.forEach((button) => {
      button.setAttribute("aria-pressed", String(button.dataset.format === formName));
    });
    guideTitle.textContent = form.title;
    guideText.textContent = form.guide;
    guidePrompt.textContent = form.prompt;
  }

  function editDraft() {
    copyAttempt += 1;
    status.textContent = "";
    updatePreview();
  }

  function downloadPoem() {
    const file = new Blob([plainText()], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(file);
    const name = poemTitle().replace(/[<>:"/\\|?*\u0000-\u001f]/g, "").replace(/[. ]+$/, "").slice(0, 80);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${name || "Untitled"} - poem.txt`;
    document.body.append(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 10000);
    status.textContent = "Your poem is ready to download.";
  }

  function closeCopy() {
    copyFallback.hidden = true;
    copyText.value = "";
  }

  async function copyPoem() {
    const attempt = ++copyAttempt;
    const text = plainText();
    try {
      await navigator.clipboard.writeText(text);
      if (attempt !== copyAttempt) return;
      if (document.activeElement === copyText) copyButton.focus();
      closeCopy();
      status.textContent = "Poem copied.";
    } catch {
      if (attempt !== copyAttempt) return;
      copyText.value = text;
      copyFallback.hidden = false;
      copyText.focus();
      copyText.select();
      copyText.setSelectionRange(0, text.length);
      status.textContent = "Your poem is selected. Use your device’s Copy command.";
    }
  }

  title.addEventListener("input", editDraft);
  poem.addEventListener("input", editDraft);
  formatButtons.forEach((button) => {
    button.addEventListener("click", () => chooseForm(button.dataset.format));
  });

  root.querySelector("[data-add-line]").addEventListener("click", () => {
    const needsLineBreak = poem.value && !poem.value.endsWith("\n");
    poem.value += (needsLineBreak ? "\n" : "") + suggestedLine.textContent;
    suggestion.hidden = true;
    editDraft();
    status.textContent = "Line added to your poem.";
    poem.focus();
    poem.setSelectionRange(poem.value.length, poem.value.length);
  });

  root.querySelector('[data-export="download"]').addEventListener("click", downloadPoem);
  root.querySelector('[data-export="print"]').addEventListener("click", () => {
    status.textContent = "Opening print preview.";
    window.print();
  });
  copyButton.addEventListener("click", copyPoem);
  root.querySelector("[data-close-copy]").addEventListener("click", () => {
    closeCopy();
    status.textContent = "";
    if (copyButton.disabled) poem.focus();
    else copyButton.focus();
  });

  chooseForm("free");
  updatePreview();

  return {
    useLine(line) {
      if (typeof line !== "string" || !line.trim()) return;
      suggestedLine.textContent = line.trim();
      suggestion.hidden = false;
    },
  };
}
