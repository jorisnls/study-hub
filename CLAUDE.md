# StudyHub

Minimal deadline tracker for university students. Next.js 14+ (App Router, TypeScript), Supabase (Auth + Postgres + RLS), Tailwind CSS, shadcn/ui. Deployed on Vercel.

## MVP

- **Auth:** Google OAuth via Supabase. Protected routes.
- **Courses:** CRUD. Name + color.
- **Deadlines:** CRUD. Title, type (übung/klausur/projekt/abgabe/sonstiges), due date, optional notes, done status. Belongs to a course.
- **Dashboard:** Chronological timeline, color-coded by course, "in X days" countdown, overdue highlighted, checkbox to mark done.

## Design

Dark mode default. Linear.app-inspired minimal UI. Course colors are the only accents. Mobile-responsive.

## Out of scope

Grades, ECTS, calendar sync, notifications, Moodle, teams, AI.
