# Leaf restaurant website (sample name: Pandhi)

A website for one South Indian restaurant: a meal served on a banana leaf, dish by dish, as you scroll. Then what is on the stove right now, a dosai you make with a finger, and places in the row.
Pages: home, menu, kitchen, feasts, visit, parcel, booking, and a page for wrong links.

## Run it

Upload the whole folder to any web host (Netlify, Vercel, Hostinger, cPanel). No build step, no database.
On your own computer use `run-all-sites.bat`. Double-clicking `index.html` also opens the site, but browsers block the live 3D parts for files opened from disk, so you see the still version.

## Turn it into the client's site

| What | Where |
|---|---|
| Name, phone, WhatsApp, email, address, hours, colours | `brand.js` |
| Dishes, prices, sittings, the meal, feasts | `content.js` |
| Longer texts on a page | the `.html` file of that page |
| Photos | `media/img`: a big file `name.webp` and, for some, a small one `name-s.webp` |

**Show it under a client's name first.** Add the name and a colour set to the link:
`index.html?name=Annapoorani&palette=indigo`
Colour sets: oxide, indigo, plaster. This works while `demoPanel` in `brand.js` is `true`. Set it to `false` before launch.

`local` in `brand.js` is the name in Tamil (or any script). Leave it empty if there is none.

## Before it goes live

- Prices, hours, sittings, delivery area, feast quantities and phone numbers are samples.
- **No bookings?** Set `takes: false` in `brand.js` and the booking page explains the token instead.
- **No delivery?** Set `delivery: false`.
- Food photos are stock photos. Swap them for the client's own food. A dish without a photo still works in the menu.
- The leaf meal is one photo cut into ten dishes (`media/leaf`). For another meal it has to be cut again.

## How booking, parcels and feasts work

Each one ends in a message that the guest sends on WhatsApp or email, or copies. The site takes no money and never says a table is confirmed.

## Good to know

- Made for a phone first. The wide layout starts at 821 px.
- Visitors who ask their phone for less motion get a still version of every scene. So does a device without 3D graphics.
- Sound is off until someone taps the sound button. The same tap asks iPhones for permission to use tilt.
- Not yet tried on a real phone. Open it on two or three (one of them cheap) before you show it to a client.
- Where the pictures come from is in `CREDITS.md`.
