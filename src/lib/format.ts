// A fixed locale and time zone give the same text on every server.
const formatter = new Intl.DateTimeFormat('en-GB', {
  dateStyle: 'medium',
  timeStyle: 'short',
  timeZone: 'Asia/Karachi',
})

export const formatDate = (iso: string) => formatter.format(new Date(iso))
