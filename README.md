# Municipal Complaint Management System

A responsive, accessible, vanilla JavaScript interface for citizens to register municipal complaints and track their status. The app uses semantic HTML, CSS Grid/Flexbox, and localStorage for simple demo persistence.

## Features

- Sticky responsive navigation with mobile menu toggle
- Hero section with a municipal illustration
- Complaint registration form with inline validation
- Auto-generated complaint IDs such as `CMP-2026-001`
- Photo preview and character counter
- Complaint tracking by reference number
- Dashboard with recent complaints and quick stats
- Accessible form labels, focus states, and keyboard-friendly controls

## Tech Stack

- HTML5
- CSS3
- Vanilla JavaScript
- Font Awesome icons
- Google Fonts: Inter

## Project Structure

```text
Decodelab-week1/
├── index.html
├── styles.css
├── script.js
├── README.md
└── assets/
    └── municipal-illustration.svg
```

## How It Works

- Submitted complaints are stored in `localStorage`.
- Each new complaint gets a unique complaint ID.
- The Track Status section can search complaints by their reference number.
- The dashboard shows the stored complaints from the current browser/device.

## How to Run

1. Open the project folder in VS Code or your browser.
2. Open `index.html` directly in a browser, or run it through a local server like XAMPP.
3. Submit a complaint and copy the generated complaint ID.
4. Use the Track Status section to look up the complaint later.

## Notes

- This is a front-end demo only; there is no backend database.
- Complaints persist only in the current browser via `localStorage`.
- If you clear browser storage, saved complaints will be removed.

## License

For educational/demo use within DecodeLabs.
