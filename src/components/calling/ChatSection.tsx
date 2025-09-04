"use client";

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Send } from 'lucide-react';
import { AnimatePresence } from 'framer-motion';

interface ChatMessage {
  id: string;
  speaker: string;
  text: string;
  timestamp: Date;
  speakerId?: string;
}

interface ChatSectionProps {
  messages: ChatMessage[];
  onSendMessage?: (message: string) => void;
  currentUserName?: string;
}

export function ChatSection({
  messages,
  onSendMessage,
  currentUserName
}: ChatSectionProps) {
  const [chatMessage, setChatMessage] = useState('');
  const [isSending, setIsSending] = useState(false);

  const handleSendMessage = async () => {
    if (!chatMessage.trim() || !onSendMessage) return;
    
    setIsSending(true);
    try {
      await onSendMessage(chatMessage.trim());
      setChatMessage('');
    } catch (error) {
      console.error('Failed to send message:', error);
    } finally {
      setIsSending(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const formatTimestamp = (timestamp: Date) => {
    return timestamp.toLocaleTimeString([], { 
      hour: '2-digit', 
      minute: '2-digit'
    });
  };

  const getSpeakerInitials = (speaker: string) => {
    return speaker.split(' ').map(n => n[0]).join('').toUpperCase();
  };

  const getSpeakerColor = (speaker: string) => {
    const colors = [
      'bg-blue-500', 'bg-green-500', 'bg-purple-500', 'bg-orange-500', 
      'bg-pink-500', 'bg-indigo-500', 'bg-teal-500', 'bg-red-500'
    ];
    const index = speaker.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
    return colors[index % colors.length];
  };

  return (
    <div className="bg-gray-800 h-full flex flex-col">
      {/* Chat Header */}
      <div className="p-4 border-b border-gray-700">
        <motion.h3 
          className="text-white font-semibold flex items-center gap-2"
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <motion.div 
            className="w-2 h-2 bg-green-400 rounded-full"
            animate={{ 
              scale: [1, 1.2, 1],
              opacity: [1, 0.7, 1]
            }}
            transition={{ 
              duration: 2,
              repeat: Infinity,
              ease: "easeInOut"
            }}
          />
          Chat Messages
        </motion.h3>
      </div>

      {/* Chat Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {messages.length === 0 ? (
          <motion.div 
            className="text-center py-8"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5 }}
          >
            <div className="text-gray-400 text-sm">
              No messages yet. Start the conversation!
            </div>
          </motion.div>
        ) : (
          <AnimatePresence>
            {messages.map((message, index) => (
              <motion.div 
                key={message.id} 
                className="bg-gray-700 rounded-lg p-3"
                initial={{ opacity: 0, x: -20, scale: 0.95 }}
                animate={{ opacity: 1, x: 0, scale: 1 }}
                exit={{ opacity: 0, x: 20, scale: 0.95 }}
                transition={{ 
                  duration: 0.5, 
                  delay: index * 0.05,
                  type: "spring",
                  stiffness: 100
                }}
                layout
              >
                <div className="flex items-start gap-3">
                  {/* Speaker Avatar */}
                  <div className="flex-shrink-0">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center text-white text-sm font-semibold ${getSpeakerColor(message.speaker)}`}>
                      {getSpeakerInitials(message.speaker)}
                    </div>
                  </div>

                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-green-400 font-semibold text-sm">{message.speaker}</span>
                      <span className="text-gray-400 text-xs">
                        {formatTimestamp(message.timestamp)}
                      </span>
                    </div>
                    <p className="text-white text-sm leading-relaxed">
                      {message.text}
                    </p>
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        )}
      </div>

      {/* Chat Input */}
      {onSendMessage && (
        <motion.div 
          className="p-4 border-t border-gray-700"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.4 }}
        >
          <div className="flex items-end gap-2">
            <div className="flex-1">
              <textarea
                value={chatMessage}
                onChange={(e) => setChatMessage(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder={`Type a message as ${currentUserName || 'You'}...`}
                className="w-full px-3 py-2 bg-gray-700 text-white rounded-lg border border-gray-600 focus:border-green-500 focus:outline-none text-sm resize-none"
                rows={1}
                style={{ minHeight: '40px', maxHeight: '120px' }}
                disabled={isSending}
              />
            </div>
            <motion.button
              onClick={handleSendMessage}
              disabled={!chatMessage.trim() || isSending}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-2 ${
                chatMessage.trim() && !isSending
                  ? 'bg-green-600 text-white hover:bg-green-700'
                  : 'bg-gray-600 text-gray-400 cursor-not-allowed'
              }`}
              whileHover={chatMessage.trim() && !isSending ? { scale: 1.05 } : {}}
              whileTap={chatMessage.trim() && !isSending ? { scale: 0.95 } : {}}
            >
              <Send className="w-4 h-4" />
              {isSending ? 'Sending...' : 'Send'}
            </motion.button>
          </div>
        </motion.div>
      )}

      {/* Footer Stats */}
      <motion.div 
        className="p-4 border-t border-gray-700"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.5 }}
      >
        <div className="flex items-center justify-between text-xs text-gray-400">
          <div>
            {messages.length} message{messages.length !== 1 ? 's' : ''}
          </div>
          <div className="flex items-center gap-4">
            <span>
              {new Set(messages.map(m => m.speaker)).size} participants
            </span>
          </div>
        </div>
      </motion.div>
    </div>
  );
} 