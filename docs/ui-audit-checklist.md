# UI audit checklist

Status: pending unless noted. A route is complete only after visual, interaction, and regression checks.

- [ ] `src/app/admin/index.tsx`
- [ ] `src/app/admin/manage.tsx`
- [ ] `src/app/admin/people.tsx`
- [ ] `src/app/admin/pipeline.tsx`
- [ ] `src/app/admin/reports.tsx`
- [ ] `src/app/application/[id].tsx` — initial screenshot inspected; further states pending
- [ ] `src/app/application/new.tsx` — program picker and steps through review inspected; submission pending
- [ ] `src/app/calendar.tsx`
- [ ] `src/app/chat/[id].tsx` — student keyboard open/dismiss and incoming avatar checked; further states pending
- [ ] `src/app/compare.tsx`
- [ ] `src/app/config/agency.tsx`
- [ ] `src/app/config/audit.tsx`
- [ ] `src/app/config/programs.tsx`
- [ ] `src/app/config/requirements.tsx`
- [ ] `src/app/config/roles.tsx`
- [ ] `src/app/config/statuses.tsx`
- [ ] `src/app/config/universities.tsx`
- [ ] `src/app/demo.tsx`
- [ ] `src/app/document/[id].tsx` — missing state and upload sheet checked; further states pending
- [ ] `src/app/forgot-password.tsx`
- [ ] `src/app/help.tsx`
- [ ] `src/app/index.tsx`
- [ ] `src/app/notifications.tsx`
- [ ] `src/app/onboarding.tsx`
- [ ] `src/app/people/[id].tsx` — overview, documents and task sheet inspected; further states pending
- [ ] `src/app/saved.tsx`
- [ ] `src/app/settings.tsx`
- [ ] `src/app/sign-in.tsx`
- [ ] `src/app/sign-up.tsx`
- [ ] `src/app/staff/index.tsx` — dashboard empty state and summary corrected; further states pending
- [ ] `src/app/staff/messages.tsx` — inbox participant checked; further states pending
- [ ] `src/app/staff/pipeline.tsx` — layout, filter and search tap checked; further states pending
- [ ] `src/app/staff/students.tsx` — student list screenshot; labels corrected; further states pending
- [ ] `src/app/staff/tasks.tsx`
- [ ] `src/app/student/applications.tsx`
- [ ] `src/app/student/documents.tsx` — list, filter count and missing file fixed and checked; further states pending
- [ ] `src/app/student/index.tsx` — dashboard screenshot inspected; summary labels fixed
- [ ] `src/app/student/messages.tsx` — inbox participant fixed and checked; further states pending
- [ ] `src/app/student/universities.tsx` — program search and keyboard result tap fixed and checked
- [ ] `src/app/tasks.tsx`
- [ ] `src/app/team/[id].tsx`
- [ ] `src/app/university/[id].tsx` — initial screenshot; duration and tuition note corrected
- [ ] `src/app/welcome.tsx` — entry screenshot inspected

## Cross-cutting states

- [ ] Sheets, pickers and menus — program picker search and selection checked
- [ ] Keyboard, validation and dismissal
- [ ] Loading, empty, error and success
- [ ] Smaller screen, large text and Arabic
- [ ] Revisit fixes and shared-component callers
