"use client";

import { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  Mic, 
  MicOff, 
  Video, 
  VideoOff, 
  Phone, 
  PhoneOff, 
  Monitor,
  MonitorOff,
  Settings,
  Users,
  MessageSquare,
  Edit3,
  MoreVertical
} from 'lucide-react';

interface CallControlsProps {
  isMuted: boolean;
  isVideoOn: boolean;
  isScreenSharing: boolean;
  isInCall: boolean;
  canEndCall: boolean;
  onToggleMute: () => void;
  onToggleVideo: () => void;
  onToggleScreenShare: () => void;
  onLeave: () => void;
  onEnd: () => void;
  onShowParticipants: () => void;
  onShowSettings: () => void;
  onShowChat: () => void;
  onShowNotes: () => void;
  participantCount: number;
}

export function CallControls({
  isMuted,
  isVideoOn,
  isScreenSharing,
  isInCall,
  canEndCall,
  onToggleMute,
  onToggleVideo,
  onToggleScreenShare,
  onLeave,
  onEnd,
  onShowParticipants,
  onShowSettings,
  onShowChat,
  onShowNotes,
  participantCount
}: CallControlsProps) {
  const [showMoreOptions, setShowMoreOptions] = useState(false);

  return (
    <div className="bg-gray-800 p-4 flex items-center justify-center gap-4 relative">
      {/* Primary Controls */}
      {/* Mute Button */}
      <motion.button
        onClick={onToggleMute}
        className="p-4 bg-gray-600 hover:bg-gray-700 rounded-full transition-colors"
        title={isMuted ? "Unmute" : "Mute"}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
      >
        {isMuted ? <MicOff className="w-6 h-6 text-white" /> : <Mic className="w-6 h-6 text-white" />}
      </motion.button>

      {/* Video Button */}
      <motion.button
        onClick={onToggleVideo}
        className="p-4 bg-gray-600 hover:bg-gray-700 rounded-full transition-colors"
        title={isVideoOn ? "Turn off video" : "Turn on video"}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
      >
        {isVideoOn ? <Video className="w-6 h-6 text-white" /> : <VideoOff className="w-6 h-6 text-white" />}
      </motion.button>

      {/* Screen Share Button */}
      <motion.button
        onClick={onToggleScreenShare}
        className="p-4 bg-gray-600 hover:bg-gray-700 rounded-full transition-colors"
        title={isScreenSharing ? "Stop sharing" : "Share screen"}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
      >
        {isScreenSharing ? <MonitorOff className="w-6 h-6 text-white" /> : <Monitor className="w-6 h-6 text-white" />}
      </motion.button>

      {/* Secondary Controls */}
      {/* Participants Button */}
      <motion.button
        onClick={onShowParticipants}
        className="p-4 bg-gray-600 hover:bg-gray-700 rounded-full transition-colors"
        title="Participants"
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
      >
        <Users className="w-6 h-6 text-white" />
      </motion.button>

      {/* Chat Button */}
      <motion.button
        onClick={onShowChat}
        className="p-4 bg-gray-600 hover:bg-gray-700 rounded-full transition-colors"
        title="Chat"
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
      >
        <MessageSquare className="w-6 h-6 text-white" />
      </motion.button>

      {/* Notes Button */}
      <motion.button
        onClick={onShowNotes}
        className="p-4 bg-gray-600 hover:bg-gray-700 rounded-full transition-colors"
        title="Notes"
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
      >
        <Edit3 className="w-6 h-6 text-white" />
      </motion.button>

      {/* Settings Button */}
      <motion.button
        onClick={onShowSettings}
        className="p-4 bg-gray-600 hover:bg-gray-700 rounded-full transition-colors"
        title="Settings"
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
      >
        <Settings className="w-6 h-6 text-white" />
      </motion.button>

      {/* More Options */}
      <div className="relative">
        <motion.button
          onClick={() => setShowMoreOptions(!showMoreOptions)}
          className="p-4 bg-gray-600 hover:bg-gray-700 rounded-full transition-colors"
          title="More options"
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          <MoreVertical className="w-6 h-6 text-white" />
        </motion.button>

        {/* More Options Dropdown */}
        {showMoreOptions && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: -10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: -10 }}
            transition={{ duration: 0.15 }}
            className="absolute bottom-full right-0 mb-2 bg-gray-800 rounded-lg shadow-lg border border-gray-700 min-w-[200px] z-50"
          >
            <div className="p-2">
              <button
                onClick={() => {
                  // TODO: Implement recording functionality
                  setShowMoreOptions(false);
                }}
                className="w-full text-left px-3 py-2 text-white hover:bg-gray-600 rounded text-sm flex items-center gap-2"
              >
                <div className="w-3 h-3 bg-red-500 rounded-full"></div>
                Start Recording
              </button>
              <button
                onClick={() => {
                  // TODO: Implement background blur
                  setShowMoreOptions(false);
                }}
                className="w-full text-left px-3 py-2 text-white hover:bg-gray-600 rounded text-sm flex items-center gap-2"
              >
                <div className="w-4 h-4 bg-blue-500 rounded"></div>
                Background Blur
              </button>
              <button
                onClick={() => {
                  // TODO: Implement virtual background
                  setShowMoreOptions(false);
                }}
                className="w-full text-left px-3 py-2 text-white hover:bg-gray-600 rounded text-sm flex items-center gap-2"
              >
                <div className="w-4 h-4 bg-green-500 rounded"></div>
                Virtual Background
              </button>
              <hr className="border-gray-600 my-1" />
              <button
                onClick={() => {
                  // TODO: Implement raise hand
                  setShowMoreOptions(false);
                }}
                className="w-full text-left px-3 py-2 text-white hover:bg-gray-600 rounded text-sm"
              >
                Raise Hand
              </button>
              <button
                onClick={() => {
                  // TODO: Implement reactions
                  setShowMoreOptions(false);
                }}
                className="w-full text-left px-3 py-2 text-white hover:bg-gray-600 rounded text-sm"
              >
                Reactions
              </button>
            </div>
          </motion.div>
        )}
      </div>

      {/* Leave Call Button */}
      <motion.button
        onClick={onLeave}
        className="p-4 bg-gray-600 hover:bg-gray-700 rounded-full transition-colors"
        title="Leave call"
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
      >
        <PhoneOff className="w-6 h-6 text-white" />
      </motion.button>

      {/* End Call Button (only for authorized users) */}
      {canEndCall && (
        <motion.button
          onClick={onEnd}
          className="p-4 bg-red-600 hover:bg-red-700 rounded-full transition-colors"
          title="End call for everyone"
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          <PhoneOff className="w-6 h-6 text-white" />
        </motion.button>
      )}
    </div>
  );
} 