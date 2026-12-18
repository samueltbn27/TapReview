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
- Use a compact white identity panel with the business logo or fallback icon, name, visit type, and access-point label. Put that panel above the form on mobile and beside it on desktop. Use one heading and a short, labeled progress indicator for each step.
- Put the overall score in a light teal panel with five numbered stars. Fill the stars up to the selected score and outline the chosen option. Show the selected value and its meaning in text. Use compact rows with five numeric options for aspect ratings and stack the label above the options below 375 px. Let long labels wrap and show a check beside the selected number for aspect and menu ratings.
- Use outlined chips for menu choices, with real checkboxes, wrapping names, and visible selection marks. Place ratings for chosen menus under the chips in the same order as the catalogue. When a choice is cleared, remove its rating row.
- On the success page, lead with confirmation. Put the optional Google Review link in a separate light teal panel with a clear action label.
- Use neutral guidance in Bahasa Indonesia. Keep the business name, visit type, and location label easy to identify. Give fictional records a small “Data uji” label in test environments. Show real business context when the source is the shared API.

## Interaction and QA

- Ratings use native radio groups with five visible values and accessible names. Keep each option at least 44 × 44 px in M01. Keep back and next controls in a consistent order, move focus when a step or success state changes, and place correction guidance beside the relevant input.
- Keep the mobile primary button visible in a sticky action area when there is sufficient screen height. Leave space for focused inputs above it. Let the actions flow with the form when the comment field is focused.
- Walk loading, empty, invalid, selected, submitting, retry, and confirmed states. Show the optional Google Review action only after confirmed submission when a valid URL is available, using the same action at every score.
- Check layout at 320, 390, 768, 1024, and 1440 px, including long business and menu names. Verify keyboard, focus, touch, contrast, and reduced motion. Save screenshots of representative mobile and desktop states, and record which checks actually ran.

## Summary and detail

- For M01, keep the customer's current task visible. If customers need to verify their ratings before sending, place a compact summary in the existing Kirim step. Let them open the aspect and menu details on demand, then use the existing Kembali action to edit their answers. Keep Kirim umpan balik visible on mobile.
- For the signed-in M02 merchant inbox, lead with the average, feedback count, and active filters. Use aligned rows with numeric values when showing aspect averages. Give long comments a clear Baca selengkapnya action and show visit type, date, and access point as secondary information. Search and filters belong with the merchant's list.
