# 4Cs of Civil Discourse — course website

Static website version of the *Introduction to the 4Cs of Civil Discourse* course
(Center for Ethics and Human Values, The Ohio State University).
Plain HTML/CSS/JS — no build step, no server needed.

## Publish on GitHub Pages
1. Create a new repository on GitHub (e.g. `4cs-civil-discourse`).
2. Upload **everything inside this folder** (including `assets/` and `.nojekyll`) to the root of the repository.
3. Go to **Settings → Pages**, set *Source* to **Deploy from a branch**, branch **main**, folder **/ (root)**, and save.
4. After a minute the course is live at `https://<your-username>.github.io/<repository-name>/`.

## Structure
```
index.html                         Home (Welcome, modules, Need Help?, Ready to Begin?)
what-is-civil-discourse.html       Module 1 · Welcome and Get Started
the-4cs-approach.html              … interactive 4Cs chart (hotspots + accessible list view)
how-to-use-this-course.html
about-being-*.html / practice-being-*.html   Modules 2–5 (Curious, Charitable, Conscientious, Constructive)
wrapping-up.html, 4cs-quiz.html, survey.html Module 6 · Wrapping Up
verification-of-completion.html    Module 7
instructor.html                    About the instructor (Kathryn Joyce)
academic-policies.html
assets/css/style.css               All styles (colors per module are CSS variables at the top)
assets/js/main.js                  Menu, progress tracking, chart, PDF viewer, survey, quiz
assets/js/quiz-data.js             Quiz questions (empty until added — see below)
assets/img, assets/docs            Images and PDFs
```

## Editing
- **Survey responses.** GitHub Pages cannot store form data. By default the survey opens the
  visitor's email app with their answers addressed to `cehv@osu.edu`. To collect responses
  automatically instead, put a form endpoint (e.g. Formspree) in `data-endpoint="…"` on the
  `<form class="survey-form">` in `survey.html`.
- **Quiz.** Add questions to `assets/js/quiz-data.js`:
  ```js
  window.QUIZ = [
    { q: "Question text", a: ["Answer A", "Answer B", "Answer C"], correct: 1, pts: 1 },
  ];
  ```
  `correct` is the index of the right answer (0 = first). The pass mark (4 points) is `data-pass` in `4cs-quiz.html`.
- **Instructor photo.** The page currently loads the photo from cehv.osu.edu. To host it here, add `assets/img/kathryn-joyce.jpg` and change `photo` in `instructor.html` (or rebuild).
- **Watch time.** Reading time is calculated per page; video length is read from YouTube when the page loads and is then shown next to it.
- **Progress** (the ring in the header, ticks in the menu) is saved only in each visitor's own browser.

## Settings (`assets/js/config.js`)
- `GA_MEASUREMENT_ID`: paste the Google Analytics 4 ID (looks like `G-XXXXXXXXXX`) to turn on analytics. The site also sends `page_complete`, `module_complete`, `quiz_submit` and `survey_submit` events.
- `SEQUENTIAL_MODULES`: `true` locks each module until all pages of the earlier modules are complete. A page counts as complete when the learner presses **Next** or **Mark as complete**; the quiz counts only with 4/4.
- Reviewers can unlock every module (in the current browser tab only) by adding `?preview=all` to any page address; `?preview=off` turns the lock back on.

## Accessibility (OSU Minimum Digital Accessibility Standards / WCAG 2.1 AA)
- `accessibility.html` is the required accessibility statement; every footer carries the contact sentence. Keep the contact address monitored.
- Videos without captions have a transcript under them (on-page and downloadable from `assets/docs/transcripts/`).
- Module colors used for text are the darker `--accent` values in `style.css`; the bright brand colors (`--brand`) are only for decoration.
- New videos need accurate captions or a transcript; new PDFs must be tagged. Re-test after changes (keyboard, screen reader, 320 px width, an automated checker).
