# Shared portfolio data refactor

This branch extracts the portfolio's existing hardcoded content into `src/data/portfolioData.js` and shared renderers in `src/components/portfolioContent.js`.

## What changed

- Projects, experience/certifications, education, profile, social links, and skill data now live in one central data module.
- Desktop content windows use shared content components.
- The mobile layout uses those same shared content components instead of maintaining a second copy of the content.
- The work window is labelled **Experience & Certifications**; certifications remain entries in the same collection, not a separate section.
- The About panel includes a resume download link at `/resume.pdf`.

## Resume file

Put the current PDF at `public/resume.pdf` so the About panel's download link resolves. The link is already wired; no separate resume page or section has been created.

## Next AWS integration step

Keep the exported data shape in `src/data/portfolioData.js` as the compatibility contract. The AWS service layer can later provide records in this shape, allowing the existing UI components to remain presentation-focused.

## Validation

The React production build was not re-run in this environment because dependency installation did not complete. The user has independently confirmed that the original project build succeeds. Run `npm ci` and `npm run build` locally after applying these changes.
