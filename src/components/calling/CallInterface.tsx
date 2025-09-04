"use client";

import { useState, useEffect, useRef } from 'react';
import { 
  Mic, 
  MicOff, 
  Video, 
  VideoOff, 
  Phone, 
  PhoneOff, 
  Users, 
  Settings, 
  MessageSquare,
  Monitor,
  MonitorOff,
  Copy,
  Download
} from 'lucide-react';
import { motion } from "framer-motion";

interface Participant {
  id: string;
  name: string;
  email?: string;
  isMuted: boolean;
  isVideoOn: boolean;
  isScreenSharing: boolean;
  isSpeaking: boolean;
  role: 'host' | 'participant';
}

interface CallTranscript {
  id: string;
  speaker: string;
  text: string;
  timestamp: Date;
  confidence: number;
}

interface CallInterfaceProps {
  callId: string;
  callTitle: string;
  onLeave: () => void;
  onEnd: () => void;
}

export function CallInterface({ callId, callTitle, onLeave, onEnd }: CallInterfaceProps) {
  const [isMuted, setIsMuted] = useState(false);
  const [isVideoOn, setIsVideoOn] = useState(true);
  const [isScreenSharing, setIsScreenSharing] = useState(false);
  const [isInCall, setIsInCall] = useState(true);
  const [participants, setParticipants] = useState<Participant[]>([]);
  const [transcript, setTranscript] = useState<CallTranscript[]>([]);
  const [showParticipants, setShowParticipants] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [callDuration, setCallDuration] = useState(0);
  const [isRecording, setIsRecording] = useState(false);
  const [insights, setInsights] = useState<string[]>([]);
  
  const videoRef = useRef<HTMLVideoElement>(null);
  const screenShareRef = useRef<HTMLVideoElement>(null);
  const transcriptRef = useRef<HTMLDivElement>(null);

  // Mock participants for demo
  useEffect(() => {
    setParticipants([
      {
        id: '1',
        name: 'John Doe',
        email: 'john@example.com',
        isMuted: false,
        isVideoOn: true,
        isScreenSharing: false,
        isSpeaking: true,
        role: 'host'
      },
      {
        id: '2',
        name: 'Jane Smith',
        email: 'jane@example.com',
        isMuted: true,
        isVideoOn: false,
        isScreenSharing: false,
        isSpeaking: false,
        role: 'participant'
      }
    ]);
  }, []);

  // Call duration timer
  useEffect(() => {
    const interval = setInterval(() => {
      setCallDuration(prev => prev + 1);
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  // Auto-scroll transcript
  useEffect(() => {
    if (transcriptRef.current) {
      transcriptRef.current.scrollTop = transcriptRef.current.scrollHeight;
    }
  }, [transcript]);

  // Mock transcript updates
  useEffect(() => {
    const mockTranscripts = [
      { speaker: 'John Doe', text: 'Welcome everyone to our quarterly review meeting.' },
      { speaker: 'Jane Smith', text: 'Thank you, John. I have some updates to share.' },
      { speaker: 'John Doe', text: 'Great, please go ahead with your presentation.' },
      { speaker: 'Jane Smith', text: 'Our Q3 results show a 15% increase in revenue.' },
      { speaker: 'John Doe', text: 'That\'s excellent news. What were the key drivers?' }
    ];

    const interval = setInterval(() => {
      if (transcript.length < mockTranscripts.length) {
        const newEntry: CallTranscript = {
          id: Date.now().toString(),
          speaker: mockTranscripts[transcript.length].speaker,
          text: mockTranscripts[transcript.length].text,
          timestamp: new Date(),
          confidence: 0.95
        };
        setTranscript(prev => [...prev, newEntry]);
      }
    }, 3000);

    return () => clearInterval(interval);
  }, [transcript]);

  // Mock insights generation
  useEffect(() => {
    const mockInsights = [
      'High engagement detected - participants actively contributing',
      'Key topic identified: Q3 revenue performance',
      'Action item detected: Follow up on revenue drivers',
      'Positive sentiment throughout the discussion'
    ];

    const interval = setInterval(() => {
      if (insights.length < mockInsights.length) {
        setInsights(prev => [...prev, mockInsights[insights.length]]);
      }
    }, 5000);

    return () => clearInterval(interval);
  }, [insights]);

  const toggleMute = () => {
    setIsMuted(!isMuted);
    // TODO: Implement actual mute functionality with backend
  };

  const toggleVideo = () => {
    setIsVideoOn(!isVideoOn);
    // TODO: Implement actual video toggle with backend
  };

  const toggleScreenShare = () => {
    setIsScreenSharing(!isScreenSharing);
    // TODO: Implement actual screen sharing with backend
  };

  const toggleRecording = () => {
    setIsRecording(!isRecording);
    // TODO: Implement actual recording with backend
  };

  const formatDuration = (seconds: number) => {
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    return `${hrs.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const copyTranscript = () => {
    const transcriptText = transcript.map(t => `${t.speaker}: ${t.text}`).join('\n');
    navigator.clipboard.writeText(transcriptText);
    // TODO: Show toast notification
  };

  const downloadTranscript = () => {
    const transcriptText = transcript.map(t => `${t.speaker}: ${t.text}`).join('\n');
    const blob = new Blob([transcriptText], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `transcript-${callId}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="h-screen bg-gray-900 flex flex-col">
      {/* Header */}
      <div className="bg-gray-800 p-4 flex items-center justify-between text-white">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 bg-red-500 rounded-full animate-pulse"></div>
            <span className="font-semibold">Live Call</span>
          </div>
          <div className="text-sm text-gray-300">
            {formatDuration(callDuration)}
          </div>
          <div className="text-sm text-gray-300">
            {participants.length} participants
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowSettings(!showSettings)}
            className="p-2 hover:bg-gray-700 rounded-lg transition-colors"
          >
            <Settings className="w-5 h-5" />
          </button>
          <button
            onClick={() => setShowParticipants(!showParticipants)}
            className="p-2 hover:bg-gray-700 rounded-lg transition-colors"
          >
            <Users className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex">
        {/* Video Area */}
        <div className="flex-1 flex flex-col">
          {/* Main Video */}
          <div className="flex-1 bg-gray-800 relative">
            <video
              ref={videoRef}
              className="w-full h-full object-cover"
              autoPlay
              muted
              playsInline
            />
            {!isVideoOn && (
              <div className="absolute inset-0 flex items-center justify-center bg-gray-700">
                <div className="text-center text-white">
                  <div className="w-24 h-24 bg-gray-600 rounded-full flex items-center justify-center mx-auto mb-4">
                    <span className="text-2xl font-bold">JD</span>
                  </div>
                  <p className="text-lg font-semibold">John Doe</p>
                  <p className="text-sm text-gray-300">Camera Off</p>
                </div>
              </div>
            )}
            
            {/* Screen Share Overlay */}
            {isScreenSharing && (
              <div className="absolute top-4 left-4 right-4 bottom-4 bg-white rounded-lg overflow-hidden">
                <video
                  ref={screenShareRef}
                  className="w-full h-full object-contain"
                  autoPlay
                  muted
                  playsInline
                />
                <div className="absolute top-2 left-2 bg-blue-600 text-white px-2 py-1 rounded text-sm">
                  Screen Sharing
                </div>
              </div>
            )}

            {/* Call Title Overlay */}
            <div className="absolute top-4 left-4 bg-black/50 text-white px-3 py-1 rounded">
              {callTitle}
            </div>

            {/* Recording Indicator */}
            {isRecording && (
              <div className="absolute top-4 right-4 bg-red-600 text-white px-3 py-1 rounded flex items-center gap-2">
                <div className="w-2 h-2 bg-white rounded-full animate-pulse"></div>
                Recording
              </div>
            )}
          </div>

          {/* Controls */}
          <div className="bg-gray-800 p-4 flex items-center justify-center gap-4">
            <button
              onClick={toggleMute}
              className={`p-4 rounded-full transition-colors ${
                isMuted ? 'bg-red-600 hover:bg-red-700' : 'bg-gray-600 hover:bg-gray-700'
              }`}
            >
              {isMuted ? <MicOff className="w-6 h-6 text-white" /> : <Mic className="w-6 h-6 text-white" />}
            </button>

            <button
              onClick={toggleVideo}
              className={`p-4 rounded-full transition-colors ${
                !isVideoOn ? 'bg-red-600 hover:bg-red-700' : 'bg-gray-600 hover:bg-gray-700'
              }`}
            >
              {!isVideoOn ? <VideoOff className="w-6 h-6 text-white" /> : <Video className="w-6 h-6 text-white" />}
            </button>

            <button
              onClick={toggleScreenShare}
              className={`p-4 rounded-full transition-colors ${
                isScreenSharing ? 'bg-blue-600 hover:bg-blue-700' : 'bg-gray-600 hover:bg-gray-700'
              }`}
            >
              {isScreenSharing ? <MonitorOff className="w-6 h-6 text-white" /> : <Monitor className="w-6 h-6 text-white" />}
            </button>

            <button
              onClick={toggleRecording}
              className={`p-4 rounded-full transition-colors ${
                isRecording ? 'bg-red-600 hover:bg-red-700' : 'bg-gray-600 hover:bg-gray-700'
              }`}
            >
              <div className="w-6 h-6 text-white">●</div>
            </button>

            <button
              onClick={onLeave}
              className="p-4 bg-red-600 hover:bg-red-700 rounded-full transition-colors"
            >
              <PhoneOff className="w-6 h-6 text-white" />
            </button>
          </div>
        </div>

        {/* Sidebar */}
        <div className="w-80 bg-gray-800 border-l border-gray-700 flex flex-col">
          {/* Participants */}
          {showParticipants && (
            <div className="p-4 border-b border-gray-700">
              <h3 className="text-white font-semibold mb-3 flex items-center gap-2">
                <Users className="w-4 h-4" />
                Participants ({participants.length})
              </h3>
              <div className="space-y-2">
                {participants.map((participant) => (
                  <div key={participant.id} className="flex items-center gap-3 p-2 bg-gray-700 rounded">
                    <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center text-white text-sm font-semibold">
                      {participant.name.split(' ').map(n => n[0]).join('')}
                    </div>
                    <div className="flex-1">
                      <div className="text-white text-sm font-medium">{participant.name}</div>
                      <div className="text-gray-300 text-xs">{participant.role}</div>
                    </div>
                    <div className="flex gap-1">
                      {participant.isMuted && <MicOff className="w-4 h-4 text-red-400" />}
                      {!participant.isVideoOn && <VideoOff className="w-4 h-4 text-red-400" />}
                      {participant.isScreenSharing && <Monitor className="w-4 h-4 text-blue-400" />}
                      {participant.isSpeaking && (
                        <motion.div
                          className="w-2 h-2 bg-green-400 rounded-full"
                          animate={{ scale: [1, 1.5, 1], opacity: [1, 0.7, 1] }}
                          transition={{ duration: 1.2, repeat: Infinity, ease: "easeInOut" }}
                        />
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Settings */}
          {showSettings && (
            <div className="p-4 border-b border-gray-700">
              <h3 className="text-white font-semibold mb-3 flex items-center gap-2">
                <Settings className="w-4 h-4" />
                Settings
              </h3>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-white text-sm">Audio Input</span>
                  <select className="bg-gray-700 text-white text-sm rounded px-2 py-1">
                    <option>Default Microphone</option>
                    <option>USB Microphone</option>
                  </select>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-white text-sm">Audio Output</span>
                  <select className="bg-gray-700 text-white text-sm rounded px-2 py-1">
                    <option>Default Speakers</option>
                    <option>Headphones</option>
                  </select>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-white text-sm">Video Camera</span>
                  <select className="bg-gray-700 text-white text-sm rounded px-2 py-1">
                    <option>Default Camera</option>
                    <option>USB Camera</option>
                  </select>
                </div>
              </div>
            </div>
          )}

          {/* Transcript */}
          <div className="flex-1 flex flex-col">
            <div className="p-4 border-b border-gray-700 flex items-center justify-between">
              <h3 className="text-white font-semibold flex items-center gap-2">
                <MessageSquare className="w-4 h-4" />
                Live Transcript
              </h3>
              <div className="flex gap-1">
                <button
                  onClick={copyTranscript}
                  className="p-1 hover:bg-gray-700 rounded transition-colors"
                  title="Copy transcript"
                >
                  <Copy className="w-4 h-4 text-gray-300" />
                </button>
                <button
                  onClick={downloadTranscript}
                  className="p-1 hover:bg-gray-700 rounded transition-colors"
                  title="Download transcript"
                >
                  <Download className="w-4 h-4 text-gray-300" />
                </button>
              </div>
            </div>
            
            <div 
              ref={transcriptRef}
              className="flex-1 overflow-y-auto p-4 space-y-3"
            >
              {transcript.map((entry) => (
                <div key={entry.id} className="bg-gray-700 rounded p-3">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-blue-400 font-semibold text-sm">{entry.speaker}</span>
                    <span className="text-gray-400 text-xs">
                      {entry.timestamp.toLocaleTimeString()}
                    </span>
                  </div>
                  <p className="text-white text-sm">{entry.text}</p>
                </div>
              ))}
              {transcript.length === 0 && (
                <div className="text-gray-400 text-sm text-center py-8">
                  Transcript will appear here as people speak...
                </div>
              )}
            </div>
          </div>

          {/* AI Insights */}
          <div className="p-4 border-t border-gray-700">
            <h3 className="text-white font-semibold mb-3 flex items-center gap-2">
              <div className="w-4 h-4 bg-gradient-to-r from-blue-500 to-purple-500 rounded"></div>
              AI Insights
            </h3>
            <div className="space-y-2 max-h-32 overflow-y-auto">
              {insights.map((insight, index) => (
                <div key={index} className="bg-blue-900/30 border border-blue-700 rounded p-2">
                  <p className="text-blue-200 text-xs">{insight}</p>
                </div>
              ))}
              {insights.length === 0 && (
                <div className="text-gray-400 text-xs text-center py-2">
                  AI insights will appear here...
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
} 