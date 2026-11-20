# 🏥 HealthChain — Blockchain-Based Secure IoT Healthcare Monitoring System

A secure IoT-based healthcare monitoring system that leverages blockchain concepts for data integrity, privacy and real-time patient monitoring. Health data streamed from IoT devices is presented through a secure login and a rich monitoring dashboard, with records protected against tampering.

## ✨ Highlights

- **Secure login** — dedicated authentication page (`index.html` + `js/auth.js`) guarding access to patient data
- **Real-time dashboard** — `dashboard.html` presents live patient health monitoring in one view
- **Data integrity & privacy** — blockchain-based approach so health records stay tamper-evident and access-controlled
- **IoT-ready** — designed around continuous data from connected health devices

## 🛠️ Tech Stack

| Layer | Technology |
| --- | --- |
| Frontend | HTML5, CSS3, JavaScript |
| Pages | Secure login (`index.html`), monitoring dashboard (`dashboard.html`) |
| Concepts | Blockchain data integrity, IoT data streams, authentication |

## 🚀 How to Run

This is a static front-end project — no build step needed.

1. Clone the repository
2. Open `index.html` in a browser, or serve the folder with any static server (e.g. `npx serve .`)
3. Sign in to reach the monitoring dashboard

## 📂 Project Structure

```
├── index.html      # HealthChain secure login page
├── dashboard.html  # Real-time patient monitoring dashboard
├── css/            # Stylesheets (incl. auth.css)
└── js/
    └── auth.js     # Login / authentication logic
```

## 👤 Author

**Ishan Timalsina** — [GitHub](https://github.com/itsmeishan14-bit)
