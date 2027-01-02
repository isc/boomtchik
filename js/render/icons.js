// The few pictograms the buttons carry, drawn in the same hand as the rest.
const icon = (paths) =>
  `<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths}</svg>`

export const ICONS = {
  home: icon('<path d="M3 11.5 12 4l9 7.5"/><path d="M5.5 10v9.5h13V10"/>'),
  speaker: icon('<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" fill="currentColor"/><path d="M15.5 9q2 3 0 6M18.5 6.5q4 5.5 0 11"/>'),
  gear: icon('<circle cx="12" cy="12" r="3.2"/><path d="M12 3v2.5M12 18.5V21M3 12h2.5M18.5 12H21M5.6 5.6l1.8 1.8M16.6 16.6l1.8 1.8M5.6 18.4l1.8-1.8M16.6 7.4l1.8-1.8"/>'),
  again: icon('<path d="M4.5 12a7.5 7.5 0 1 0 2.5-5.6"/><path d="M4 4.5v4.5h4.5"/>'),
  next: icon('<path d="M5 12h13M12.5 6l6 6-6 6"/>'),
  lock: icon('<rect x="5.5" y="11" width="13" height="9" rx="2.5" fill="currentColor"/><path d="M8.5 11V8a3.5 3.5 0 0 1 7 0v3"/>'),
  // what a challenge plays on, on its menu card
  repeat: icon('<path d="M4 9h13M13.5 5.5 17 9l-3.5 3.5"/><path d="M20 15H7M10.5 11.5 7 15l3.5 3.5"/>'),
  force: icon('<circle cx="4" cy="12" r="1" fill="currentColor"/><circle cx="15.5" cy="12" r="5.5" fill="currentColor"/>'),
  march: icon('<path d="M4 19h4v-5h5V9h5V4"/>'),
  echo: icon('<path d="M4 10v4M8.5 6.5v11"/><path d="M14 9.5v5M18.5 6.5v11" stroke-dasharray="1 4"/>'),
  duo: icon('<circle cx="8" cy="12" r="4.5" fill="currentColor"/><circle cx="17" cy="12" r="4.5"/>'),
  tunnel: icon('<path d="M3.5 19v-6a8.5 8.5 0 0 1 17 0v6z" fill="currentColor"/>'),
  ladder: icon('<path d="M8 3.5v17M16 3.5v17M8 8h8M8 12.5h8M8 17h8"/>'),
  grid: icon('<path d="M3.5 7h17M3.5 12h17M3.5 17h17"/><circle cx="8" cy="7" r="2" fill="currentColor"/><circle cx="15" cy="12" r="2" fill="currentColor"/><circle cx="8" cy="17" r="2" fill="currentColor"/>'),
  place: icon('<path d="M3.5 8h17M3.5 16h17"/><circle cx="12" cy="12" r="3.4" fill="currentColor"/>'),
  read: icon('<path d="M2.5 12S6 6 12 6s9.5 6 9.5 6-3.5 6-9.5 6-9.5-6-9.5-6z"/><circle cx="12" cy="12" r="2.4" fill="currentColor"/>'),
  score: icon('<circle cx="7" cy="17.5" r="2.6" fill="currentColor"/><circle cx="17" cy="15.5" r="2.6" fill="currentColor"/><path d="M9.6 17.5V6.5l10-2v11"/>'),
  rock: icon('<ellipse cx="12" cy="12" rx="7.5" ry="2.8"/><path d="M4.5 12v5.5c0 1.6 3.4 2.8 7.5 2.8s7.5-1.2 7.5-2.8V12M3.5 3.5 10 9.5M20.5 3.5 14 9.5"/>'),
  concert: icon('<rect x="8.5" y="2.5" width="7" height="11" rx="3.5" fill="currentColor"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3.5M8.5 21.5h7"/>'),
  song: icon('<path d="M14.5 9.5 20 4M18 3l3 3"/><path d="M14 10a4 4 0 0 1-1 4.5c-1 1-1.200 1.500-1.500 2.500a5 5 0 1 1-5-6c1-.2 1.700-.5 2.500-1.500a4 4 0 0 1 5 .5z" fill="currentColor"/>'),
  tune: icon('<path d="M7 3.500v17M12 3.500v17M17 3.500v17"/><path d="M4.800 14.500h4.400M9.800 8h4.400M14.800 12.500h4.400" stroke-width="4.500"/>'),
  edit: icon('<path d="M4 20l1-4.5L16 4.5l3.5 3.5L8.5 19z"/>'),
  close: icon('<path d="M6 6l12 12M18 6L6 18"/>'),
}
