import React, { useState, useEffect } from 'react';
import { Session, Message, DetectionStatus } from '../types';
import ChatInterface from './ChatInterface';
import IntelligenceCard from './IntelligenceCard';
import { MOCK_SCAM_MESSAGES } from '../constants';
import { detectScamIntent, generateAgentResponse, extractIntelligence } from '../services/geminiService';
import { sendFinalCallback } from '../services/apiService';
import { Play, RotateCcw, ShieldCheck, Activity, Globe, Wifi } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';

const INITIAL_SESSION: Session = {
  id: 'sess-8821-alpha',
  scammerId: '+1 (555) 019-2834',
  status: 'monitoring',
  riskScore: 0,
  startTime: Date.now(),
  lastActivity: Date.now(),
  messages: [],
  intelligence: [],
  notes: ''
};

const Dashboard: React.FC = () => {
  const [session, setSession] = useState<Session>(INITIAL_SESSION);
  const [isProcessing, setIsProcessing] = useState(false);
  const [callbackStatus, setCallbackStatus] = useState<'idle' | 'success' | 'error'>('idle');

  // Stats for the chart
  const data = [
    { name: '00:00', risk: 10 },
    { name: '04:00', risk: 25 },
    { name: '08:00', risk: 40 },
    { name: '12:00', risk: 30 },
    { name: '16:00', risk: 85 },
    { name: '20:00', risk: 55 },
    { name: '24:00', risk: 65 },
  ];

  const handleIncomingMessage = async (text: string) => {
    if (!text.trim()) return;

    // 1. Add User Message
    const userMsg: Message = {
      id: Date.now().toString(),
      role: 'scammer',
      content: text,
      timestamp: Date.now()
    };

    const updatedSession = {
      ...session,
      messages: [...session.messages, userMsg],
      lastActivity: Date.now()
    };
    setSession(updatedSession);
    setIsProcessing(true);

    // 2. Parallel Processing: Detect & Extract
    const [detection, entities] = await Promise.all([
      detectScamIntent(text, updatedSession.messages),
      extractIntelligence(text)
    ]);

    // 3. Update Intelligence & Risk
    const newSessionState = {
      ...updatedSession,
      riskScore: detection.score,
      scamType: detection.type,
      status: detection.status === 'scam' ? 'flagged' as const : updatedSession.status,
      intelligence: [...updatedSession.intelligence, ...entities]
    };
    
    // De-duplicate intelligence
    const uniqueIntel = newSessionState.intelligence.filter((v, i, a) => a.findIndex(t => (t.value === v.value)) === i);
    newSessionState.intelligence = uniqueIntel;

    setSession(newSessionState);

    // 4. Agent Response logic
    if (detection.score > 40) { // Threshold to engage
        const agentRes = await generateAgentResponse(newSessionState.messages, detection.type);
        
        const agentMsg: Message = {
            id: (Date.now() + 1).toString(),
            role: 'agent',
            content: agentRes.text,
            timestamp: Date.now(),
            metadata: { strategy: agentRes.strategy }
        };

        setSession(prev => ({
            ...prev,
            status: 'active_engagement',
            messages: [...prev.messages, agentMsg]
        }));
    }

    setIsProcessing(false);
  };

  const startSimulation = () => {
    const randomMsg = MOCK_SCAM_MESSAGES[Math.floor(Math.random() * MOCK_SCAM_MESSAGES.length)];
    handleIncomingMessage(randomMsg);
  };

  const resetSession = () => {
    setSession({ ...INITIAL_SESSION, id: `sess-${Math.floor(Math.random()*10000)}` });
    setCallbackStatus('idle');
  };

  const triggerCallback = async () => {
    const res = await sendFinalCallback(session);
    setCallbackStatus(res.success ? 'success' : 'error');
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 h-[calc(100vh-140px)]">
      
      {/* LEFT: Stats & Control */}
      <div className="lg:col-span-1 space-y-6 flex flex-col">
        {/* Status Card */}
        <div className="bg-cyber-800 border border-cyber-600 rounded-lg p-5">
           <div className="flex justify-between items-start mb-4">
             <div>
               <h2 className="text-gray-400 text-xs uppercase tracking-wider">Target Status</h2>
               <div className={`text-xl font-bold mt-1 ${
                 session.status === 'flagged' ? 'text-cyber-danger' : 
                 session.status === 'active_engagement' ? 'text-cyber-warning' : 'text-cyber-success'
               }`}>
                 {session.status.toUpperCase().replace('_', ' ')}
               </div>
             </div>
             <ShieldCheck className={`w-8 h-8 ${session.riskScore > 70 ? 'text-cyber-danger' : 'text-cyber-accent'}`} />
           </div>
           
           <div className="space-y-3">
             <div className="w-full bg-cyber-900 rounded-full h-2">
               <div 
                 className="bg-gradient-to-r from-green-500 to-red-500 h-2 rounded-full transition-all duration-1000"
                 style={{ width: `${session.riskScore}%` }}
               ></div>
             </div>
             <div className="flex justify-between text-xs text-gray-500">
               <span>Risk Level</span>
               <span>{session.riskScore}/100</span>
             </div>
           </div>
        </div>

        {/* Analytics Mini Chart */}
        <div className="bg-cyber-800 border border-cyber-600 rounded-lg p-5 flex-1 min-h-[200px] flex flex-col">
            <h3 className="text-sm font-semibold text-gray-300 mb-4 flex items-center gap-2">
              <Activity className="w-4 h-4" /> Risk Velocity
            </h3>
            <div className="flex-1 w-full h-full min-h-[150px]">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={data}>
                  <XAxis dataKey="name" hide />
                  <YAxis hide domain={[0, 100]} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#13131f', borderColor: '#2a2a40' }}
                    itemStyle={{ color: '#00f0ff' }}
                  />
                  <Line type="monotone" dataKey="risk" stroke="#00f0ff" strokeWidth={2} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
        </div>

        {/* Actions */}
        <div className="bg-cyber-800 border border-cyber-600 rounded-lg p-4 space-y-3">
            <button 
                onClick={startSimulation}
                className="w-full bg-cyber-700 hover:bg-cyber-600 text-white py-2 px-4 rounded border border-cyber-500 flex items-center justify-center gap-2 text-sm transition-all"
            >
                <Play className="w-4 h-4" /> Inject Scam Trigger
            </button>
            <button 
                onClick={resetSession}
                className="w-full bg-transparent hover:bg-cyber-700 text-gray-400 py-2 px-4 rounded border border-gray-700 flex items-center justify-center gap-2 text-sm transition-all"
            >
                <RotateCcw className="w-4 h-4" /> Reset Session
            </button>
            
            <div className="pt-2 border-t border-cyber-700 mt-2">
              <button 
                onClick={triggerCallback}
                disabled={session.messages.length < 2 || callbackStatus === 'success'}
                className={`w-full py-2 px-4 rounded flex items-center justify-center gap-2 text-sm font-bold transition-all ${
                  callbackStatus === 'success' ? 'bg-green-900 text-green-400 border border-green-700' :
                  'bg-cyber-danger/20 hover:bg-cyber-danger/40 text-cyber-danger border border-cyber-danger'
                }`}
              >
                <Wifi className="w-4 h-4" /> 
                {callbackStatus === 'success' ? 'Report Sent' : 'Transmit Final Report'}
              </button>
            </div>
        </div>
      </div>

      {/* CENTER: Chat */}
      <div className="lg:col-span-2 h-full">
        <ChatInterface 
          session={session} 
          onSendMessage={handleIncomingMessage}
          isProcessing={isProcessing}
        />
      </div>

      {/* RIGHT: Intelligence */}
      <div className="lg:col-span-1 h-full">
        <IntelligenceCard intelligence={session.intelligence} />
      </div>

    </div>
  );
};

export default Dashboard;
