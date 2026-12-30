# Rendering decisions

| Page | Strategy | Reason |
|---|---|---|
| `/` | SSG | The landing page is only a description and links. It uses no API or request data, so it is built once and served as a static file. |
| `/resources` | SSR (dynamic, not cached) | Results depend on the `q` and `page` in the URL, and seat counts change with every reservation, so students must see current numbers. |
| `/resources/[id]` | ISR, `revalidate = 60` | An event's title, venue and time rarely change, so a prebuilt page is fast. The seat count may be up to 60 seconds old; bookings and status changes made through this app will revalidate the page at once. |
| `/dashboard` | Client Component (static shell) | The reservation list is private and changes while the user is on the page. TanStack Query loads it in the browser and shows optimistic updates and rollback. |
| `/login` | Static shell with a Client Component form | The page has no data of its own. Only the form needs the browser, to call `signIn` and show an error without leaving the page. |
| `/staff` | SSR | It shows every user's reservations to staff only. The server checks the role on each request and the result must never be cached. |
| `/forbidden` | SSG | A fixed message for a logged-in student who opens a staff page. No data. |

The exam asks for each of SSG, ISR, SSR and a Client Component: `/`, `/resources/[id]`, `/resources` and `/dashboard` cover them.
