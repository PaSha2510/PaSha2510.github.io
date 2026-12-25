# Shuaib Pasha — Personal Portfolio

A fast, responsive, zero-dependency portfolio website built with pure HTML, CSS, and JavaScript using the details from your resume.

## Files
- `index.html` — Semantic page structure, resume content, interactive previews, modals, and command palette.
- `styles.css` — Dark/light themes, responsive grid layout, subtle computer-vision motifs, and print styling.
- `script.js` — Hero tracking-frame canvas, interactive project logic previews, skill filtering, modals, copy-to-clipboard phone, and `Ctrl+K` quick jump palette.
- `Shuaib_Pasha_CV.pdf` — Updated A4 CV with your profile portrait, portfolio link, skills, projects, education, and experience.
- `print-view.pdf` — A generated A4 PDF version of the website's print stylesheet, opened directly from the footer's **Open Print View PDF** link.

## Before Publishing (Update 3 Placeholders)
Your resume PDF only printed your GitHub URL (`github.com/PaSha2510`) in plain text, so please replace these three placeholders:

1. **Email address**
   - In `index.html`: search for `your-email@example.com` (appears twice in the Contact section) and replace with your real email.
   - In `script.js`: update `TARGET_EMAIL = "your-email@example.com"`.
2. **LinkedIn URL**
   - In `index.html`: search for `linkedin.com/in/your-handle` and `https://www.linkedin.com/in/your-linkedin-handle` and replace with your real LinkedIn link.
3. **Direct Project Repository URLs**
   - Both project buttons currently link to `https://github.com/PaSha2510`. Update them in `index.html` and `projectData` inside `script.js` once you want them pointing straight to the individual repositories.

## How to Preview Locally
Double-click `index.html` to open it directly in your browser. No build tools or `npm install` required.

## How to Host Free on GitHub Pages
1. Create a new public repository on GitHub named **`PaSha2510.github.io`**.
2. Push `index.html`, `styles.css`, and `script.js` to the `main` branch.
3. In the repository, go to **Settings → Pages** and make sure **Deploy from a branch** (`main` / `/root`) is selected.
4. Your portfolio will be live at `https://pasha2510.github.io/`.
