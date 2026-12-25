/* brand.js: the one file to change for a new client. Name, phone, hours, place. Everything on the site reads from here. */
window.BRAND = {
  id: 'leaf',
  name: 'Pandhi',
  local: 'பந்தி',                         // the name in the local script, or leave it empty
  kind: 'Meals on a banana leaf',
  tagline: 'Sit down. We bring it to you, one spoon at a time.',
  palette: 'oxide',                     // oxide, indigo or plaster
  demoPanel: true,                      // lets a link show the site under another name: index.html?name=Blue%20Palm&palette=indigo   Set to false before launch
  tz: 'Asia/Kolkata',
  currency: { code: 'INR', locale: 'en-IN', rate: 1 },
  contact: { phone: '+91 90000 00000', whatsapp: '+91 90000 00000', email: 'hello@example.com', instagram: 'https://www.instagram.com/' },   // sample numbers
  place: { label: 'T. Nagar, Chennai', address: 'Sample address, T. Nagar, Chennai', map: 'https://www.google.com/maps/dir/?api=1&destination=T+Nagar+Chennai' },
  hours: { Mon: [[6.5, 15.5], [16, 22.5]], Tue: [[6.5, 15.5], [16, 22.5]], Wed: [[6.5, 15.5], [16, 22.5]], Thu: [[6.5, 15.5], [16, 22.5]], Fri: [[6.5, 15.5], [16, 22.5]], Sat: [[6.5, 15.5], [16, 23]], Sun: [[6.5, 15.5], [16, 23]] },   // 24-hour numbers, 6.5 is 6:30
  booking: { seats: 14, max: 14, days: 21, takes: true },   // leaves in one row, most you can book online, how far ahead. takes: false hides booking and shows how the token works
  parcel: { ready: 20, delivery: true, area: 'T. Nagar, Mambalam and Nungambakkam' }
};
