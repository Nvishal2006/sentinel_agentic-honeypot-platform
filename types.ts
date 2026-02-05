export interface Message {
  id: string;
  role: 'scammer' | 'agent' | 'system';
  content: string;
  timestamp: number;
  metadata?: Record<string, any>;
}

export interface ExtractedEntity {
  type: 'UPI' | 'PHONE' | 'URL' | 'BANK_ACCOUNT' | 'LOCATION' | 'KEYWORD';
  value: string;
  confidence: number;
  context: string;
}

export interface Session {
  id: string;
  scammerId: string; // Simulated phone number or ID
  status: 'monitoring' | 'active_engagement' | 'completed' | 'flagged';
  riskScore: number; // 0-100
  scamType?: string; // e.g., "Phishing", "Crypto", "Tech Support"
  startTime: number;
  lastActivity: number;
  messages: Message[];
  intelligence: ExtractedEntity[];
  notes: string;
}

export interface SystemStats {
  activeSessions: number;
  threatsBlocked: number;
  intelligenceItems: number;
  systemHealth: 'HEALTHY' | 'DEGRADED' | 'CRITICAL';
}

export enum DetectionStatus {
  SAFE = 'safe',
  SUSPICIOUS = 'suspicious',
  SCAM = 'scam',
}