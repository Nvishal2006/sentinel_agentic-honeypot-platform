import React, { useEffect, useRef } from 'react';
import { Message, Session } from '../types';
import { Send, Bot, User, AlertTriangle } from 'lucide-react';

interface ChatInterfaceProps {
  session: Session | null;
  onSendMessage: (text: string) => void;
  isProcessing: boolean;
}

const ChatInterface: React.FC<ChatInterfaceProps> = ({ session, onSendMessage, isProcessing }) => {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [input, setInput] = React.useState('');

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [session?.messages]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (input.trim()) {
      onSendMessage(input);
      setInput('');
    }
  };

  if (!session) {
    return (
      <div className="h-full flex items-center justify-center text-gray-500 bg-cyber-800 rounded-lg border border-cyber-600">
        <div className="text-center">
          <AlertTriangle className="w-12 h-12 mx-auto mb-2 opacity-50" />
          <p>Select a session or start a simulation</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full bg-cyber-800 rounded-lg border border-cyber-600 overflow-hidden">
      {/* Chat Header */}
      <div className="p-4 border-b border-cyber-600 bg-cyber-700/50 flex justify-between items-center">
        <div>
          <h2 className="font-bold text-white flex items-center gap-2">
            Target: {session.scammerId}
            {session.status === 'flagged' && <span className="text-xs bg-red-500 text-white px-2 py-0.5 rounded">SCAMMER</span>}
          </h2>
          <p className="text-xs text-gray-400">Score: {session.riskScore}/100 • Type: {session.scamType || 'Unknown'}</p>
        </div>
        <div className="text-xs font-mono text-cyber-accent">
          {session.messages.length} msgs
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4" ref={scrollRef}>
        {session.messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex ${msg.role === 'scammer' ? 'justify-start' : msg.role === 'agent' ? 'justify-end' : 'justify-center'}`}
          >
            {msg.role !== 'system' && (
              <div className={`flex max-w-[80%] ${msg.role === 'agent' ? 'flex-row-reverse' : 'flex-row'} gap-3`}>
                <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
                  msg.role === 'scammer' ? 'bg-red-900/50 text-red-200' : 'bg-cyber-accent/20 text-cyber-accent'
                }`}>
                  {msg.role === 'scammer' ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
                </div>
                
                <div className={`p-3 rounded-lg text-sm ${
                  msg.role === 'scammer' 
                    ? 'bg-cyber-700 text-gray-100 rounded-tl-none border border-cyber-600' 
                    : 'bg-cyber-600 text-white rounded-tr-none border border-cyber-500'
                }`}>
                  <p>{msg.content}</p>
                  <span className="text-[10px] text-gray-400 mt-1 block opacity-70">
                    {new Date(msg.timestamp).toLocaleTimeString()}
                  </span>
                </div>
              </div>
            )}
            
            {msg.role === 'system' && (
              <div className="text-xs text-gray-500 bg-cyber-900/50 px-3 py-1 rounded-full border border-cyber-700/50">
                System: {msg.content}
              </div>
            )}
          </div>
        ))}
        {isProcessing && (
          <div className="flex justify-end">
             <div className="bg-cyber-600/50 text-cyber-accent text-xs px-3 py-2 rounded-lg rounded-tr-none flex items-center gap-2">
               <span className="w-2 h-2 bg-cyber-accent rounded-full animate-bounce"></span>
               Agent thinking...
             </div>
          </div>
        )}
      </div>

      {/* Input Area (Simulation Mode) */}
      <div className="p-4 border-t border-cyber-600 bg-cyber-700/30">
        <form onSubmit={handleSubmit} className="flex gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Simulate incoming scammer message..."
            className="flex-1 bg-cyber-900 border border-cyber-600 rounded-lg px-4 py-2 text-white placeholder-gray-500 focus:outline-none focus:border-cyber-accent"
          />
          <button
            type="submit"
            disabled={!input.trim() || isProcessing}
            className="bg-cyber-accent text-cyber-900 font-bold px-4 py-2 rounded-lg hover:bg-cyan-300 disabled:opacity-50 transition-colors flex items-center gap-2"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
        <p className="text-[10px] text-gray-500 mt-2 text-center">
          * Type here to act as the scammer for testing purposes. The Agent will reply automatically.
        </p>
      </div>
    </div>
  );
};

export default ChatInterface;
