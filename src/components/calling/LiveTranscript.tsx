"use client";

import { useEffect, useRef, useState } from 'react';
import { Copy, Download, Settings, Search } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface TranscriptEntry {
  id: string;
  speaker: string;
  text: string;
  timestamp: Date;
  confidence: number;
  isInterim?: boolean;
  speakerId?: string;
}

interface LiveTranscriptProps {
  transcript: TranscriptEntry[];
  onCopyTranscript: () => void;
  onDownloadTranscript: () => void;
  isAutoScroll: boolean;
  onToggleAutoScroll: () => void;
  searchTerm: string;
  onSearchChange: (term: string) => void;
  showConfidence: boolean;
  onToggleConfidence: () => void;
}

export function LiveTranscript({
  transcript,
  onCopyTranscript,
  onDownloadTranscript,
  isAutoScroll,
  onToggleAutoScroll,
  searchTerm,
  onSearchChange,
  showConfidence,
  onToggleConfidence
}: LiveTranscriptProps) {
  const transcriptRef = useRef<HTMLDivElement>(null);
  const [filteredTranscript, setFilteredTranscript] = useState<TranscriptEntry[]>(transcript);
  const [selectedSpeaker, setSelectedSpeaker] = useState<string | null>(null);
  const [showSettings, setShowSettings] = useState(false);
  const [newEntryId, setNewEntryId] = useState<string | null>(null);

  // Auto-scroll to bottom when new entries are added
  useEffect(() => {
    if (isAutoScroll && transcriptRef.current) {
      transcriptRef.current.scrollTop = transcriptRef.current.scrollHeight;
    }
  }, [transcript, isAutoScroll]);

  // Track new entries for animation
  useEffect(() => {
    if (transcript.length > 0) {
      const latestEntry = transcript[transcript.length - 1];
      setNewEntryId(latestEntry.id);
      setTimeout(() => setNewEntryId(null), 2000);
    }
  }, [transcript]);

  // Filter transcript based on search term and selected speaker
  useEffect(() => {
    let filtered = transcript;
    
    if (searchTerm) {
      filtered = filtered.filter(entry => 
        entry.text.toLowerCase().includes(searchTerm.toLowerCase()) ||
        entry.speaker.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
    
    if (selectedSpeaker) {
      filtered = filtered.filter(entry => entry.speaker === selectedSpeaker);
    }
    
    setFilteredTranscript(filtered);
  }, [transcript, searchTerm, selectedSpeaker]);

  // Get unique speakers for filtering
  const speakers = Array.from(new Set(transcript.map(entry => entry.speaker)));

  const getConfidenceColor = (confidence: number) => {
    if (confidence >= 0.9) return 'text-green-400';
    if (confidence >= 0.7) return 'text-yellow-400';
    return 'text-red-400';
  };

  const getConfidenceText = (confidence: number) => {
    if (confidence >= 0.9) return 'High';
    if (confidence >= 0.7) return 'Medium';
    return 'Low';
  };

  const formatTimestamp = (timestamp: Date) => {
    return timestamp.toLocaleTimeString([], { 
      hour: '2-digit', 
      minute: '2-digit', 
      second: '2-digit' 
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
      {/* Header */}
      <div className="p-4 border-b border-gray-700">
        <div className="flex items-center justify-between mb-3">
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
            Live Transcript
          </motion.h3>
          <motion.div 
            className="flex items-center gap-2"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
          >
            <motion.button
              onClick={onCopyTranscript}
              className="p-2 hover:bg-gray-700 rounded transition-colors"
              title="Copy transcript"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <Copy className="w-4 h-4 text-gray-300" />
            </motion.button>
            <motion.button
              onClick={onDownloadTranscript}
              className="p-2 hover:bg-gray-700 rounded transition-colors"
              title="Download transcript"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <Download className="w-4 h-4 text-gray-300" />
            </motion.button>
            <motion.button
              onClick={() => setShowSettings(!showSettings)}
              className="p-2 hover:bg-gray-700 rounded transition-colors"
              title="Settings"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <Settings className="w-4 h-4 text-gray-300" />
            </motion.button>
          </motion.div>
        </div>

        {/* Search and Filters */}
        <motion.div 
          className="space-y-2"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
        >
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search transcript..."
              value={searchTerm}
              onChange={(e) => onSearchChange(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-gray-700 text-white rounded-lg border border-gray-600 focus:border-blue-500 focus:outline-none text-sm"
            />
          </div>

          {/* Speaker Filter */}
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-gray-400 text-sm">Speakers:</span>
            <motion.button
              onClick={() => setSelectedSpeaker(null)}
              className={`px-2 py-1 rounded text-xs ${
                selectedSpeaker === null 
                  ? 'bg-blue-600 text-white' 
                  : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
              }`}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              All
            </motion.button>
            {speakers.map((speaker, index) => (
              <motion.button
                key={speaker}
                onClick={() => setSelectedSpeaker(selectedSpeaker === speaker ? null : speaker)}
                className={`px-2 py-1 rounded text-xs flex items-center gap-1 ${
                  selectedSpeaker === speaker 
                    ? 'bg-blue-600 text-white' 
                    : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                }`}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.3, delay: index * 0.1 }}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <motion.div 
                  className={`w-2 h-2 rounded-full ${getSpeakerColor(speaker)}`}
                  animate={selectedSpeaker === speaker ? { scale: [1, 1.2, 1] } : {}}
                  transition={{ duration: 0.5 }}
                />
                {speaker}
              </motion.button>
            ))}
          </div>
        </motion.div>

        {/* Settings Panel */}
        <AnimatePresence>
          {showSettings && (
            <motion.div 
              className="mt-3 p-3 bg-gray-700 rounded-lg"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.3 }}
            >
              <div className="space-y-2">
                <motion.label 
                  className="flex items-center gap-2 text-white text-sm"
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.3, delay: 0.1 }}
                >
                  <input
                    type="checkbox"
                    checked={isAutoScroll}
                    onChange={onToggleAutoScroll}
                    className="rounded"
                  />
                  Auto-scroll to latest
                </motion.label>
                <motion.label 
                  className="flex items-center gap-2 text-white text-sm"
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.3, delay: 0.2 }}
                >
                  <input
                    type="checkbox"
                    checked={showConfidence}
                    onChange={onToggleConfidence}
                    className="rounded"
                  />
                  Show confidence levels
                </motion.label>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Transcript Content */}
      <div 
        ref={transcriptRef}
        className="flex-1 overflow-y-auto p-4 space-y-3"
      >
        {filteredTranscript.length === 0 ? (
          <motion.div 
            className="text-center py-8"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5 }}
          >
            <div className="text-gray-400 text-sm">
              {searchTerm || selectedSpeaker 
                ? 'No matching transcript entries found.' 
                : 'Transcript will appear here as people speak...'
              }
            </div>
          </motion.div>
        ) : (
          <AnimatePresence>
            {filteredTranscript.map((entry, index) => {
              const isNewEntry = newEntryId === entry.id;
              
              return (
                <motion.div 
                  key={entry.id} 
                  className={`bg-gray-700 rounded-lg p-3 transition-all ${
                    entry.isInterim ? 'opacity-70 border-l-4 border-yellow-500' : ''
                  } ${isNewEntry ? 'border-l-4 border-green-500 bg-green-900/20' : ''}`}
                  initial={{ 
                    opacity: 0, 
                    x: -20, 
                    scale: 0.95,
                    borderColor: isNewEntry ? 'rgb(34 197 94)' : undefined,
                    backgroundColor: isNewEntry ? 'rgba(34, 197, 94, 0.1)' : undefined,
                  }}
                  animate={{ 
                    opacity: 1, 
                    x: 0, 
                    scale: 1,
                    borderColor: isNewEntry ? 'rgb(34 197 94)' : undefined,
                    backgroundColor: isNewEntry ? 'rgba(34, 197, 94, 0.1)' : undefined,
                  }}
                  exit={{ opacity: 0, x: 20, scale: 0.95 }}
                  transition={{ 
                    duration: 0.5, 
                    delay: isNewEntry ? 0 : index * 0.05,
                    type: "spring",
                    stiffness: 100
                  }}
                  layout
                >
                  <div className="flex items-start gap-3">
                    {/* Speaker Avatar */}
                    <div className="flex-shrink-0">
                      <motion.div 
                        className={`w-8 h-8 rounded-full flex items-center justify-center text-white text-sm font-semibold ${getSpeakerColor(entry.speaker)}`}
                        animate={isNewEntry ? { scale: [1, 1.2, 1] } : {}}
                        transition={{ duration: 0.5 }}
                      >
                        {getSpeakerInitials(entry.speaker)}
                      </motion.div>
                    </div>

                    {/* Content */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-blue-400 font-semibold text-sm">{entry.speaker}</span>
                        <span className="text-gray-400 text-xs">
                          {formatTimestamp(entry.timestamp)}
                        </span>
                        {entry.isInterim && (
                          <motion.span 
                            className="text-yellow-400 text-xs"
                            animate={{ opacity: [1, 0.5, 1] }}
                            transition={{ duration: 1, repeat: Infinity }}
                          >
                            (typing...)
                          </motion.span>
                        )}
                        {showConfidence && (
                          <motion.span 
                            className={`text-xs ${getConfidenceColor(entry.confidence)}`}
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ delay: 0.3 }}
                          >
                            {getConfidenceText(entry.confidence)} ({Math.round(entry.confidence * 100)}%)
                          </motion.span>
                        )}
                      </div>
                      <motion.p 
                        className="text-white text-sm leading-relaxed"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.1 }}
                      >
                        {entry.text}
                      </motion.p>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        )}
      </div>

      {/* Footer Stats */}
      <motion.div 
        className="p-4 border-t border-gray-700"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.5 }}
      >
        <div className="flex items-center justify-between text-xs text-gray-400">
          <div>
            {filteredTranscript.length} of {transcript.length} entries
            {searchTerm && ` matching "${searchTerm}"`}
          </div>
          <div className="flex items-center gap-4">
            <span>
              {transcript.filter(entry => entry.confidence >= 0.9).length} high confidence
            </span>
            <span>
              {speakers.length} speakers
            </span>
          </div>
        </div>
      </motion.div>
    </div>
  );
} 