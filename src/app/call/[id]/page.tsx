"use client";

import { useEffect, useState, useRef } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { CallControls } from '@/components/calling/CallControls';
import { ParticipantList } from '@/components/calling/ParticipantList';
import { LiveTranscript } from '@/components/calling/LiveTranscript';
import { ChatSection } from '@/components/calling/ChatSection';
import { AIInsights } from '@/components/calling/AIInsights';
import { Notes } from '@/components/calling/Notes';
import { AlertModal, ConfirmModal, useModal } from '@/components/ui/modal';
import { 
  Users, 
  MessageSquare, 
  MessageCircle,
  Brain, 
  Settings,
  Edit3
} from 'lucide-react';

interface Participant {
  id: string;
  name: string;
  email?: string;
  isMuted: boolean;
  isVideoOn: boolean;
  isScreenSharing: boolean;
  isSpeaking: boolean;
  role: 'host' | 'co-host' | 'participant';
  isLocal: boolean;
  audioLevel?: number;
}

interface TranscriptEntry {
  id: string;
  speaker: string;
  text: string;
  timestamp: Date;
  confidence: number;
  isInterim?: boolean;
  speakerId?: string;
}

interface Insight {
  id: string;
  type: 'sentiment' | 'action_item' | 'key_topic' | 'engagement' | 'warning' | 'opportunity';
  title: string;
  description: string;
  confidence: number;
  timestamp: Date;
  priority: 'high' | 'medium' | 'low';
  participants?: string[];
  tags?: string[];
}

export default function CallPage() {
  const router = useRouter();
  const { id } = useParams();
  const { data: session } = useSession();
  
  // Call state
  const [isInCall, setIsInCall] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [isVideoOn, setIsVideoOn] = useState(true);
  const [isScreenSharing, setIsScreenSharing] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [callDuration, setCallDuration] = useState(0);
  
  // UI state
  const [showParticipants, setShowParticipants] = useState(false);
  const [showTranscript, setShowTranscript] = useState(true);
  const [showInsights, setShowInsights] = useState(true);
  const [showSettings, setShowSettings] = useState(false);
  const [sidebarView, setSidebarView] = useState<'transcript' | 'chat' | 'insights' | 'participants' | 'notes'>('transcript');
  
  // Data state
  const [participants, setParticipants] = useState<Participant[]>([]);
  const [transcript, setTranscript] = useState<TranscriptEntry[]>([]);
  const [insights, setInsights] = useState<Insight[]>([]);
  const [callData, setCallData] = useState<any>(null);
  const [canEndCall, setCanEndCall] = useState(false);
  const [hasJoinedCall, setHasJoinedCall] = useState(false);
  const [chatMessages, setChatMessages] = useState<TranscriptEntry[]>([]);
  
  // Settings state
  const [isAutoScroll, setIsAutoScroll] = useState(true);
  const [showConfidence, setShowConfidence] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [insightFilter, setInsightFilter] = useState('all');
  
  // Modal state
  const confirmModal = useModal();
  const alertModal = useModal();
  const [confirmAction, setConfirmAction] = useState<(() => void) | null>(null);
  const [alertMessage, setAlertMessage] = useState("");
  const [alertType, setAlertType] = useState<'success' | 'error' | 'warning' | 'info'>('info');

  // Refs
  const videoRef = useRef<HTMLVideoElement>(null);
  const screenShareRef = useRef<HTMLVideoElement>(null);

  // Helper function to show alerts
  const showAlert = (message: string, type: 'success' | 'error' | 'warning' | 'info' = 'info') => {
    setAlertMessage(message);
    setAlertType(type);
    alertModal.open();
  };

  // Initialize call data
  useEffect(() => {
    if (!id || !session?.user?.id) return;
        // Fetch call details
        const fetchCallData = async () => {
          try {
            const res = await fetch(`/api/call/${id}`);
            if (res.ok) {
              const data = await res.json();
              setCallData(data.call);
              
              // Check if user can end the call
              // Call creator can always end, owners can always end, admins can end if they're participants
              const isParticipant = data.call.participants?.some((p: any) => p.userId === session.user.id);
              const canEnd = data.call.userId === session.user.id || 
                           data.call.organizationRole === 'OWNER' ||
                           (data.call.organizationRole === 'ADMIN' && isParticipant);
              setCanEndCall(canEnd);
            } else {
              router.push('/dashboard');
            }
          } catch (error) {
            console.error('Failed to fetch call data:', error);
            router.push('/dashboard');
          }
        };

        fetchCallData();
  }, [id, session?.user?.id, router]);

  // Initialize participants from call data
  useEffect(() => {
    if (!callData?.participants || !session?.user) return;

    const updatedParticipants: Participant[] = callData.participants.map((p: any) => ({
      id: p.userId || p.id,
      name: p.name || p.user?.name || 'Unknown User',
      email: p.email || p.user?.email || '',
      isMuted: false, // TODO: Get real mute status from backend
      isVideoOn: true, // TODO: Get real video status from backend
      isScreenSharing: false, // TODO: Get real screen share status from backend
      isSpeaking: false, // TODO: Get real speaking status from backend
      role: p.role === 'host' ? 'host' : 'participant',
      isLocal: p.userId === session.user.id,
      audioLevel: Math.random() * 0.5, // TODO: Get real audio level from backend
    }));

    setParticipants(updatedParticipants);
  }, [callData, session?.user]);

  // Call duration timer
  useEffect(() => {
    if (!isInCall) return;

    const interval = setInterval(() => {
      setCallDuration(prev => prev + 1);
    }, 1000);

    return () => clearInterval(interval);
  }, [isInCall]);

  // Mock transcript updates
  useEffect(() => {
    if (!isInCall) return;

    const mockTranscripts = [
      { speaker: 'John Doe', text: 'Welcome everyone to our quarterly review meeting.' },
      { speaker: 'Jane Smith', text: 'Thank you, John. I have some updates to share.' },
      { speaker: 'John Doe', text: 'Great, please go ahead with your presentation.' },
      { speaker: 'Jane Smith', text: 'Our Q3 results show a 15% increase in revenue.' },
      { speaker: 'John Doe', text: 'That\'s excellent news. What were the key drivers?' },
      { speaker: 'Jane Smith', text: 'The main drivers were increased market share and new product launches.' },
      { speaker: 'John Doe', text: 'Perfect. Let\'s discuss the Q4 projections.' }
    ];

    const interval = setInterval(() => {
      if (transcript.length < mockTranscripts.length) {
        const newEntry: TranscriptEntry = {
          id: Date.now().toString(),
          speaker: mockTranscripts[transcript.length].speaker,
          text: mockTranscripts[transcript.length].text,
          timestamp: new Date(),
          confidence: 0.95
        };
        setTranscript(prev => [...prev, newEntry]);
      }
    }, 4000);

    return () => clearInterval(interval);
  }, [isInCall, transcript]);

  // Mock insights generation
  useEffect(() => {
    if (!isInCall) return;

    const mockInsights: Insight[] = [
      {
        id: '1',
        type: 'engagement',
        title: 'High Engagement Detected',
        description: 'Participants are actively contributing to the discussion with good participation rates.',
        confidence: 0.92,
        timestamp: new Date(),
        priority: 'medium',
        participants: ['John Doe', 'Jane Smith'],
        tags: ['engagement', 'participation']
      },
      {
        id: '2',
        type: 'key_topic',
        title: 'Key Topic: Q3 Revenue Performance',
        description: 'Revenue performance is the primary focus of the discussion.',
        confidence: 0.88,
        timestamp: new Date(),
        priority: 'high',
        participants: ['John Doe', 'Jane Smith'],
        tags: ['revenue', 'performance', 'Q3']
      },
      {
        id: '3',
        type: 'action_item',
        title: 'Action Item: Follow up on Revenue Drivers',
        description: 'Need to investigate and document the key drivers behind the 15% revenue increase.',
        confidence: 0.85,
        timestamp: new Date(),
        priority: 'high',
        participants: ['Jane Smith'],
        tags: ['action', 'revenue', 'analysis']
      },
      {
        id: '4',
        type: 'sentiment',
        title: 'Positive Sentiment Throughout',
        description: 'The overall sentiment of the conversation is positive, indicating good team morale.',
        confidence: 0.90,
        timestamp: new Date(),
        priority: 'low',
        participants: ['John Doe', 'Jane Smith'],
        tags: ['sentiment', 'positive', 'morale']
      }
    ];

    const interval = setInterval(() => {
      if (insights.length < mockInsights.length) {
        setInsights(prev => [...prev, mockInsights[insights.length]]);
      }
    }, 6000);

    return () => clearInterval(interval);
  }, [isInCall, insights]);

  // Join call automatically
  useEffect(() => {
    if (callData && !isInCall && session?.user?.id) {
      // Check if user is already a participant
      const isAlreadyParticipant = callData.participants?.some((p: any) => p.userId === session.user.id);
      
      if (isAlreadyParticipant) {
        console.log('User is already a participant, setting in call');
        setIsInCall(true);
        setHasJoinedCall(true);
      } else {
        console.log('User is not a participant, attempting to join call');
        // Add user as participant if they're not already in the call
        const joinCall = async () => {
          try {
            const res = await fetch(`/api/call/${id}`, {
              method: 'PATCH',
              headers: {
                'Content-Type': 'application/json',
              },
              body: JSON.stringify({ action: 'join' }),
            });
            
            if (res.ok) {
              console.log('Successfully joined call');
              setIsInCall(true);
              setHasJoinedCall(true);
              showAlert('Joined call successfully', 'success');
            } else {
              const errorData = await res.json();
              showAlert(`Failed to join call: ${errorData.error}`, 'error');
              // Delay navigation to allow modal to show
              setTimeout(() => {
                router.push('/dashboard');
              }, 2000);
            }
          } catch (error) {
            console.error('Failed to join call:', error);
            showAlert('Failed to join call. Please try again.', 'error');
            // Delay navigation to allow modal to show
            setTimeout(() => {
              router.push('/dashboard');
            }, 2000);
          }
        };
        
        joinCall();
      }
    }
  }, [callData, isInCall, session?.user?.id, id, router]);

  // Poll for call updates (participants, status, etc.)
  useEffect(() => {
    if (!isInCall || !id || !hasJoinedCall) return;

    // Add a longer delay before starting to poll to allow for initial join
    const initialDelay = setTimeout(() => {
      const pollInterval = setInterval(async () => {
        try {
          const res = await fetch(`/api/call/${id}`);
          if (res.ok) {
            const data = await res.json();
            setCallData(data.call);
            
            // Update participants list
            if (data.call.participants) {
              const updatedParticipants: Participant[] = data.call.participants.map((p: any) => ({
                id: p.userId || p.id,
                name: p.name || p.user?.name || 'Unknown User',
                email: p.email || p.user?.email || '',
                isMuted: false, // TODO: Get real mute status from backend
                isVideoOn: true, // TODO: Get real video status from backend
                isScreenSharing: false, // TODO: Get real screen share status from backend
                isSpeaking: false, // TODO: Get real speaking status from backend
                role: p.role === 'host' ? 'host' : 'participant',
                isLocal: p.userId === session?.user?.id,
                audioLevel: Math.random() * 0.5, // TODO: Get real audio level from backend
              }));
              setParticipants(updatedParticipants);
            }
            
            // Check if user is still a participant (only after they've successfully joined)
            if (isInCall && hasJoinedCall) {
              const isStillParticipant = data.call.participants?.some((p: any) => p.userId === session?.user?.id);
              console.log('Polling check - isInCall:', isInCall, 'hasJoinedCall:', hasJoinedCall, 'isStillParticipant:', isStillParticipant);
              if (!isStillParticipant) {
                console.log('User no longer a participant, removing from call');
                setIsInCall(false);
                setHasJoinedCall(false);
                showAlert('You have been removed from the call', 'warning');
                // Delay navigation to allow modal to show
                setTimeout(() => {
                  router.push('/dashboard');
                }, 2000);
              }
            }
          }
        } catch (error) {
          console.error('Failed to poll call updates:', error);
        }
      }, 3000); // Poll every 3 seconds

      return () => clearInterval(pollInterval);
    }, 5000); // Wait 5 seconds before starting to poll

    return () => clearTimeout(initialDelay);
  }, [isInCall, id, session?.user?.id, router, hasJoinedCall]);

  // Control handlers
  const handleToggleMute = () => {
    setIsMuted(!isMuted);
    // TODO: Implement actual mute functionality with backend
  };

  const handleToggleVideo = () => {
    setIsVideoOn(!isVideoOn);
    // TODO: Implement actual video toggle with backend
  };

  const handleToggleScreenShare = () => {
    setIsScreenSharing(!isScreenSharing);
    // TODO: Implement actual screen sharing with backend
  };

  const handleLeave = async () => {
    try {
      const res = await fetch(`/api/call/${id}/leave`, {
        method: 'POST',
      });

      if (res.ok) {
        const data = await res.json();
        setIsInCall(false);
        setHasJoinedCall(false);
        
        // Show success message with delay before navigation
        if (data.callEnded) {
          showAlert('Call ended because you were the last participant', 'info');
          // Delay navigation to allow modal to show
          setTimeout(() => {
            router.push('/dashboard');
          }, 2000);
        } else {
          showAlert('Left call successfully', 'success');
          // Delay navigation to allow modal to show
          setTimeout(() => {
            router.push('/dashboard');
          }, 2000);
        }
      } else {
        const errorData = await res.json();
        showAlert(`Failed to leave call: ${errorData.error}`, 'error');
        console.error('Failed to leave call:', errorData.error);
      }
    } catch (error) {
      console.error('Error leaving call:', error);
      showAlert('Failed to leave call. Please try again.', 'error');
    }
  };

  const handleEnd = async () => {
    setConfirmAction(() => async () => {
      try {
        const res = await fetch(`/api/call/${id}/end`, {
          method: 'POST',
        });

        if (res.ok) {
          const data = await res.json();
          setIsInCall(false);
          setHasJoinedCall(false);
          showAlert('Call ended successfully', 'success');
          // Delay navigation to allow modal to show
          setTimeout(() => {
            router.push('/dashboard');
          }, 2000);
        } else {
          const errorData = await res.json();
          showAlert(`Failed to end call: ${errorData.error}`, 'error');
          console.error('Failed to end call:', errorData.error);
        }
      } catch (error) {
        console.error('Error ending call:', error);
        showAlert('Failed to end call. Please try again.', 'error');
      }
    });
    confirmModal.open();
  };

  const handleCopyTranscript = () => {
    const transcriptText = transcript.map(t => `${t.speaker}: ${t.text}`).join('\n');
    navigator.clipboard.writeText(transcriptText);
    // TODO: Show toast notification
  };

  const handleDownloadTranscript = () => {
    const transcriptText = transcript.map(t => `${t.speaker}: ${t.text}`).join('\n');
    const blob = new Blob([transcriptText], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `transcript-${id}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleInsightClick = (insight: Insight) => {
    // TODO: Implement insight detail view or action
    console.log('Insight clicked:', insight);
  };

  const handleMuteParticipant = (participantId: string) => {
    // TODO: Implement participant mute functionality with backend
    setParticipants(prev => prev.map(p => 
      p.id === participantId ? { ...p, isMuted: !p.isMuted } : p
    ));
  };

  const handleRemoveParticipant = (participantId: string) => {
    // TODO: Implement participant removal with backend
    setParticipants(prev => prev.filter(p => p.id !== participantId));
  };

  const handleMakeHost = (participantId: string) => {
    // TODO: Implement host transfer with backend
    setParticipants(prev => prev.map(p => ({
      ...p,
      role: p.id === participantId ? 'host' : (p.role === 'host' ? 'participant' : p.role)
    })));
  };

  const handleMakeCoHost = (participantId: string) => {
    // TODO: Implement co-host assignment with backend
    setParticipants(prev => prev.map(p => ({
      ...p,
      role: p.id === participantId ? 'co-host' : p.role
    })));
  };

  const handleToggleParticipantAudio = (participantId: string) => {
    handleMuteParticipant(participantId);
  };

  const handleSendMessage = async (message: string) => {
    if (!session?.user?.name || !message.trim()) return;
    
    const newMessage: TranscriptEntry = {
      id: Date.now().toString(),
      speaker: session.user.name,
      text: message.trim(),
      timestamp: new Date(),
      confidence: 1.0, // User messages have 100% confidence
      speakerId: session.user.id
    };
    
    // Add to chat messages
    setChatMessages(prev => [...prev, newMessage]);
    
    // TODO: Send message to backend/other participants
    console.log('Sending message:', message);
  };

  const formatDuration = (seconds: number) => {
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    return `${hrs.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  if (!callData) {
    return (
      <div className="h-screen bg-gray-900 flex items-center justify-center">
        <div className="text-white text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
          <p>Joining call...</p>
        </div>
      </div>
    );
  }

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
            {callData.title || 'Untitled Call'}
          </div>
          <div className="text-sm text-gray-300">
            {participants.length} participants
          </div>
        </div>
        
        <div className="flex items-center gap-2">
          {/* Sidebar Toggle Buttons */}
          <button
            onClick={() => setSidebarView('transcript')}
            className={`p-2 rounded transition-colors ${
              sidebarView === 'transcript' ? 'bg-blue-600' : 'hover:bg-gray-700'
            }`}
            title="Transcript"
          >
            <MessageSquare className="w-4 h-4" />
          </button>
          <button
            onClick={() => setSidebarView('chat')}
            className={`p-2 rounded transition-colors ${
              sidebarView === 'chat' ? 'bg-green-600' : 'hover:bg-gray-700'
            }`}
            title="Chat"
          >
            <MessageCircle className="w-4 h-4" />
          </button>
          <button
            onClick={() => setSidebarView('insights')}
            className={`p-2 rounded transition-colors ${
              sidebarView === 'insights' ? 'bg-blue-600' : 'hover:bg-gray-700'
            }`}
            title="AI Insights"
          >
            <Brain className="w-4 h-4" />
          </button>
          <button
            onClick={() => setSidebarView('participants')}
            className={`p-2 rounded transition-colors ${
              sidebarView === 'participants' ? 'bg-blue-600' : 'hover:bg-gray-700'
            }`}
            title="Participants"
          >
            <Users className="w-4 h-4" />
          </button>
          <button
            onClick={() => setSidebarView('notes')}
            className={`p-2 rounded transition-colors ${
              sidebarView === 'notes' ? 'bg-blue-600' : 'hover:bg-gray-700'
            }`}
            title="Notes"
          >
            <Edit3 className="w-4 h-4" />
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
                    <span className="text-2xl font-bold">
                      {session?.user?.name?.split(' ').map(n => n[0]).join('') || 'U'}
                    </span>
                  </div>
                  <p className="text-lg font-semibold">{session?.user?.name || 'You'}</p>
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

            {/* Recording Indicator */}
            {isRecording && (
              <div className="absolute top-4 right-4 bg-red-600 text-white px-3 py-1 rounded flex items-center gap-2">
                <div className="w-2 h-2 bg-white rounded-full animate-pulse"></div>
                Recording
              </div>
            )}
          </div>

                {/* Fixed Controls */}
      <div className="fixed bottom-0 left-0 right-0 z-40">
        <CallControls
          isMuted={isMuted}
          isVideoOn={isVideoOn}
          isScreenSharing={isScreenSharing}
          isInCall={isInCall}
          canEndCall={canEndCall}
          onToggleMute={handleToggleMute}
          onToggleVideo={handleToggleVideo}
          onToggleScreenShare={handleToggleScreenShare}
          onLeave={handleLeave}
          onEnd={handleEnd}
          onShowParticipants={() => setSidebarView('participants')}
          onShowSettings={() => setShowSettings(!showSettings)}
          onShowChat={() => setSidebarView('transcript')}
          onShowNotes={() => setSidebarView('notes')}
          participantCount={participants.length}
        />
      </div>
        </div>

        {/* Sidebar */}
        <div className="w-80 bg-gray-800 border-l border-gray-700 pb-20">
          {sidebarView === 'transcript' && (
            <LiveTranscript
              transcript={transcript}
              onCopyTranscript={handleCopyTranscript}
              onDownloadTranscript={handleDownloadTranscript}
              isAutoScroll={isAutoScroll}
              onToggleAutoScroll={() => setIsAutoScroll(!isAutoScroll)}
              searchTerm={searchTerm}
              onSearchChange={setSearchTerm}
              showConfidence={showConfidence}
              onToggleConfidence={() => setShowConfidence(!showConfidence)}
            />
          )}
          {sidebarView === 'chat' && (
            <ChatSection
              messages={chatMessages}
              onSendMessage={handleSendMessage}
              currentUserName={session?.user?.name || session?.user?.email || undefined}
            />
          )}
          
          {sidebarView === 'insights' && (
            <AIInsights
              insights={insights}
              onInsightClick={handleInsightClick}
              onFilterChange={setInsightFilter}
              showConfidence={showConfidence}
              onToggleConfidence={() => setShowConfidence(!showConfidence)}
            />
          )}
          
          {sidebarView === 'participants' && (
            <ParticipantList
              participants={participants}
              currentUserId={session?.user?.id || ''}
              onMuteParticipant={handleMuteParticipant}
              onRemoveParticipant={handleRemoveParticipant}
              onMakeHost={handleMakeHost}
              onMakeCoHost={handleMakeCoHost}
              onToggleParticipantAudio={handleToggleParticipantAudio}
            />
          )}
          
          {sidebarView === 'notes' && (
            <Notes
              callId={id as string}
              currentUserId={session?.user?.id || ''}
              currentUserName={session?.user?.name || session?.user?.email || 'Unknown User'}
            />
          )}
        </div>
      </div>

      {/* Settings Modal */}
      {showSettings && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-gray-800 rounded-lg p-6 w-96 max-w-full mx-4">
            <h3 className="text-white font-semibold mb-4 flex items-center gap-2">
              <Settings className="w-5 h-5" />
              Call Settings
            </h3>
            
            <div className="space-y-4">
              <div>
                <label className="text-white text-sm font-medium">Audio Input</label>
                <select className="w-full mt-1 bg-gray-700 text-white rounded px-3 py-2 border border-gray-600">
                  <option>Default Microphone</option>
                  <option>USB Microphone</option>
                </select>
              </div>
              
              <div>
                <label className="text-white text-sm font-medium">Audio Output</label>
                <select className="w-full mt-1 bg-gray-700 text-white rounded px-3 py-2 border border-gray-600">
                  <option>Default Speakers</option>
                  <option>Headphones</option>
                </select>
              </div>
              
              <div>
                <label className="text-white text-sm font-medium">Video Camera</label>
                <select className="w-full mt-1 bg-gray-700 text-white rounded px-3 py-2 border border-gray-600">
                  <option>Default Camera</option>
                  <option>USB Camera</option>
                </select>
              </div>
              
              <div className="flex items-center justify-between">
                <span className="text-white text-sm">Background Blur</span>
                <input type="checkbox" className="rounded" />
              </div>
              
              <div className="flex items-center justify-between">
                <span className="text-white text-sm">Noise Suppression</span>
                <input type="checkbox" className="rounded" defaultChecked />
              </div>
            </div>
            
            <div className="flex gap-2 mt-6">
              <button
                onClick={() => setShowSettings(false)}
                className="flex-1 px-4 py-2 bg-gray-700 text-white rounded hover:bg-gray-600 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={() => setShowSettings(false)}
                className="flex-1 px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors"
              >
                Save
              </button>
            </div>
          </div>
        </div>
      )}
      
      {/* Alert Modal */}
      <AlertModal
        isOpen={alertModal.isOpen}
        onClose={alertModal.close}
        message={alertMessage}
        type={alertType}
      />
      
      {/* Confirmation Modal */}
      <ConfirmModal
        isOpen={confirmModal.isOpen}
        onClose={confirmModal.close}
        onConfirm={() => confirmAction?.()}
        message="Are you sure you want to end this call for everyone? This action cannot be undone."
        title="End Call"
        confirmText="End Call"
        cancelText="Cancel"
        type="danger"
      />
    </div>
  );
} 