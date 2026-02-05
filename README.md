This project implements an Agentic Honeypot API designed to detect scam intent,
validate malicious interaction patterns, and extract intelligence from attackers.

The system exposes a secured API endpoint that simulates a vulnerable service,
logs interaction behavior, and responds dynamically based on request patterns.

**Prerequisites:**  Node.js
1. Install dependencies:
   `npm install`
2. Set the `GEMINI_API_KEY` in [.env.local](.env.local) to your Gemini API key
3. Run the app:
   `npm run dev`
