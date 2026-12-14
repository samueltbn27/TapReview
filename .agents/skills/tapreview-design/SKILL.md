---
name: tapreview-design
description: Design or review TapReview screens with a consistent Indonesian interface, teal visual identity, mobile-first form patterns, and accessible states. Use for customer feedback and when extending TapReview to other modules.
---

# TapReview Design

Read the relevant sections of `MASTER-PRD.md` first. Use approved shared primitives and tokens where available. The M01 reference lives in `m01-preview/app/globals.css`, `m01-preview/components/customer/`, and `m01-preview/evidence/` before integration. In an M01 checkout where those folders are top-level, resolve their paths from that checkout. Borrow the styling and state patterns for other modules while keeping their own data, navigation, and workflows.

## Visual language

- Put the task in the strongest position through spacing, heading weight, and one primary action. Use generous spacing between phases and compact spacing within each field. Mobile reads in one column. On a wide customer screen, keep visit context beside the active form.
- Use TapReview teal `#0D9488` for identity and progress, deep teal `#0F766E` for white-text actions, ink `#0F172A`, backdrop `#F8FAFC`, and white panels. Distinguish muted text, dividers, field boundaries, and focus with separate tokens. Check actual contrast when colors meet.
- Use the project font or Geist. Keep labels and helper text readable at normal mobile zoom. Use Lucide outline icons with consistent stroke. Pair action icons with text and use visual fill alongside a visible value or label for selected ratings.
- The M01 visual reference uses a dark teal identity card with a subtle ring motif, a white panel for the task, and a segmented progress indicator. Reserve the motif for identity surfaces. Prefer borders for controls and light layered shadows for panels.
- Use neutral guidance in Bahasa Indonesia. Keep the business name, visit type, and location label easy to identify. Give fictional records a small “Data uji” label in test environments. Show real business context when the source is the shared API.

## Interaction and QA

- Ratings use native radio groups with five visible values and accessible names. Keep each option at least 44 × 44 px in M01. Keep back and next controls in a consistent order, move focus when a step or success state changes, and place correction guidance beside the relevant input.
- Walk loading, empty, invalid, selected, submitting, retry, and confirmed states. Show the optional Google Review action only after confirmed submission when a valid URL is available, using the same action at every score.
- Check layout at 320, 390, 768, 1024, and 1440 px, including long business and menu names. Verify keyboard, focus, touch, contrast, and reduced motion. Save screenshots of representative mobile and desktop states, and record which checks actually ran.
