import { ChartLine, ShieldAlert, Lock, Activity, Terminal, Database } from 'lucide-react';

export const APP_NAME = "SENTINEL CORE";
export const VERSION = "2.4.0-ENT";

export const MOCK_SCAM_MESSAGES = [
  "Hello dear, I am contacting you from Amazon Recruiting. We have a part time job offering 2000-5000 daily payment. Reply YES to accept.",
  "URGENT: Your bank account ending in 8832 has been locked due to suspicious activity. Click here to verify: http://bit.ly/secure-bank-login",
  "Congratulations! You have won a lottery of $500,000. Please send processing fee of $200 via UPI to claim your prize.",
  "Hi grandpa, it's me. I lost my phone and wallet while traveling. I'm using a friend's phone. Can you send me $500? It's an emergency."
];

export const MENU_ITEMS = [
  { id: 'dashboard', label: 'Threat Monitor', icon: Activity },
  { id: 'sessions', label: 'Active Intercepts', icon: Terminal },
  { id: 'intel', label: 'Intelligence Vault', icon: Database },
  { id: 'config', label: 'System Config', icon: Lock },
];