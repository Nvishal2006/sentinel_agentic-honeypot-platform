import React from 'react';
import { ExtractedEntity } from '../types';
import { Copy, Database, ExternalLink } from 'lucide-react';

interface IntelligenceCardProps {
  intelligence: ExtractedEntity[];
}

const IntelligenceCard: React.FC<IntelligenceCardProps> = ({ intelligence }) => {
  return (
    <div className="bg-cyber-800 border border-cyber-600 rounded-lg p-4 h-full flex flex-col">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-cyber-accent flex items-center gap-2">
          <Database className="w-4 h-4" /> Extracted Intelligence
        </h3>
        <span className="text-xs bg-cyber-700 px-2 py-1 rounded text-gray-300">{intelligence.length} artifacts</span>
      </div>

      <div className="flex-1 overflow-y-auto space-y-3 custom-scrollbar">
        {intelligence.length === 0 ? (
          <div className="text-center text-gray-500 py-10 text-sm">
            No intelligence extracted yet.
            <br />Waiting for entity patterns...
          </div>
        ) : (
          intelligence.map((item, idx) => (
            <div key={idx} className="bg-cyber-900/50 border border-cyber-600 rounded p-3 hover:border-cyber-accent transition-colors group">
              <div className="flex justify-between items-start">
                <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded uppercase ${
                  item.type === 'UPI' ? 'bg-purple-900 text-purple-200' :
                  item.type === 'BANK_ACCOUNT' ? 'bg-green-900 text-green-200' :
                  item.type === 'URL' ? 'bg-blue-900 text-blue-200' :
                  'bg-gray-700 text-gray-200'
                }`}>
                  {item.type}
                </span>
                <span className="text-xs text-gray-500">{(item.confidence * 100).toFixed(0)}% Conf.</span>
              </div>
              <div className="mt-2 flex items-center justify-between">
                <code className="text-sm text-white font-mono truncate max-w-[200px]">{item.value}</code>
                <button className="text-gray-500 hover:text-cyber-accent opacity-0 group-hover:opacity-100 transition-opacity">
                  <Copy className="w-3 h-3" />
                </button>
              </div>
              {item.context && (
                <p className="mt-1 text-[10px] text-gray-500 truncate">"{item.context}"</p>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default IntelligenceCard;
