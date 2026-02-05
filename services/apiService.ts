import { Session } from "../types";

const CALLBACK_URL = "https://hackathon.guvi.in/api/updateHoneyPotFinalResult";

export const sendFinalCallback = async (session: Session) => {
  const payload = {
    sessionId: session.id,
    scamDetected: session.status === 'flagged' || session.status === 'completed',
    totalMessagesExchanged: session.messages.length,
    extractedIntelligence: session.intelligence,
    agentNotes: session.notes || "Automated session completion."
  };

  console.log("🚀 SENDING CALLBACK PAYLOAD:", payload);

  try {
    const response = await fetch(CALLBACK_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();
    console.log("✅ Callback Success:", data);
    return { success: true, data };
  } catch (error) {
    console.warn("⚠️ Callback failed (Simulated Environment or CORS). Logging payload instead.", error);
    // In a production backend, this would go to a queue.
    return { success: false, error };
  }
};
