"use client";

import { useState } from 'react';
import { 
  MicOff, 
  VideoOff, 
  Monitor, 
  Crown, 
  MoreVertical,
  UserX,
  Shield,
  Mic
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

interface ParticipantListProps {
  participants: Participant[];
  currentUserId: string;
  onMuteParticipant: (participantId: string) => void;
  onRemoveParticipant: (participantId: string) => void;
  onMakeHost: (participantId: string) => void;
  onMakeCoHost: (participantId: string) => void;
  onToggleParticipantAudio: (participantId: string) => void;
}

export function ParticipantList({
  participants,
  currentUserId,
  onMuteParticipant,
  onRemoveParticipant,
  onMakeHost,
  onMakeCoHost,
  onToggleParticipantAudio
}: ParticipantListProps) {
  const [expandedParticipant, setExpandedParticipant] = useState<string | null>(null);

  const currentUser = participants.find(p => p.id === currentUserId);
  const isHost = currentUser?.role === 'host' || currentUser?.role === 'co-host';

  const getInitials = (name: string) => {
    return name.split(' ').map(n => n[0]).join('').toUpperCase();
  };

  const getRoleBadge = (role: string) => {
    switch (role) {
      case 'host':
        return <Crown className="w-3 h-3 text-yellow-400" />;
      case 'co-host':
        return <Shield className="w-3 h-3 text-blue-400" />;
      default:
        return null;
    }
  };

  const getAudioLevelColor = (level: number) => {
    if (level > 0.7) return 'bg-green-500';
    if (level > 0.4) return 'bg-yellow-500';
    return 'bg-gray-400';
  };

  return (
    <div className="bg-gray-800 p-4">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-white font-semibold">Participants ({participants.length})</h3>
        <div className="text-gray-400 text-sm">
          {participants.filter(p => p.isSpeaking).length} speaking
        </div>
      </div>

      <div className="space-y-2 max-h-96 overflow-y-auto">
        {participants.map((participant) => (
          <div key={participant.id} className="bg-gray-700 rounded-lg p-3">
            <div className="flex items-center gap-3">
              {/* Avatar */}
              <div className="relative">
                <div className="w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center text-white font-semibold">
                  {getInitials(participant.name)}
                </div>
                {participant.isSpeaking && (
                  <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-green-500 rounded-full border-2 border-gray-700"></div>
                )}
                {participant.audioLevel !== undefined && (
                  <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-green-500 rounded-full border-2 border-gray-700 flex items-center justify-center">
                    <div className={`w-2 h-2 rounded-full ${getAudioLevelColor(participant.audioLevel)}`}></div>
                  </div>
                )}
              </div>

              {/* Participant Info */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-white font-medium truncate">
                    {participant.name}
                    {participant.isLocal && ' (You)'}
                  </span>
                  {getRoleBadge(participant.role)}
                </div>
                {participant.email && (
                  <div className="text-gray-400 text-xs truncate">{participant.email}</div>
                )}
              </div>

              {/* Status Icons */}
              <div className="flex items-center gap-1">
                {participant.isMuted && <MicOff className="w-4 h-4 text-red-400" />}
                {!participant.isVideoOn && <VideoOff className="w-4 h-4 text-red-400" />}
                {participant.isScreenSharing && <Monitor className="w-4 h-4 text-blue-400" />}
              </div>

              {/* Actions */}
              {!participant.isLocal && (
                <div className="relative">
                  <button
                    onClick={() => setExpandedParticipant(
                      expandedParticipant === participant.id ? null : participant.id
                    )}
                    className="p-1 hover:bg-gray-600 rounded transition-colors"
                  >
                    <MoreVertical className="w-4 h-4 text-gray-300" />
                  </button>

                  {expandedParticipant === participant.id && (
                    <div className="absolute right-0 top-full mt-1 bg-gray-600 rounded-lg shadow-lg border border-gray-500 min-w-48 z-10">
                      <div className="p-2 space-y-1">
                        {/* Audio Controls */}
                        <button
                          onClick={() => {
                            onToggleParticipantAudio(participant.id);
                            setExpandedParticipant(null);
                          }}
                          className="w-full text-left px-3 py-2 text-white hover:bg-gray-500 rounded text-sm flex items-center gap-2"
                        >
                          {participant.isMuted ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                          {participant.isMuted ? 'Unmute' : 'Mute'} Audio
                        </button>

                        {/* Role Management (Host only) */}
                        {isHost && participant.role === 'participant' && (
                          <>
                            <button
                              onClick={() => {
                                onMakeCoHost(participant.id);
                                setExpandedParticipant(null);
                              }}
                              className="w-full text-left px-3 py-2 text-white hover:bg-gray-500 rounded text-sm flex items-center gap-2"
                            >
                              <Shield className="w-4 h-4" />
                              Make Co-Host
                            </button>
                          </>
                        )}

                        {isHost && participant.role === 'co-host' && (
                          <button
                            onClick={() => {
                              onMakeHost(participant.id);
                              setExpandedParticipant(null);
                            }}
                            className="w-full text-left px-3 py-2 text-white hover:bg-gray-500 rounded text-sm flex items-center gap-2"
                          >
                            <Crown className="w-4 h-4" />
                            Make Host
                          </button>
                        )}

                        {/* Remove Participant (Host only) */}
                        {isHost && (
                          <>
                            <hr className="border-gray-500 my-1" />
                            <button
                              onClick={() => {
                                onRemoveParticipant(participant.id);
                                setExpandedParticipant(null);
                              }}
                              className="w-full text-left px-3 py-2 text-red-400 hover:bg-gray-500 rounded text-sm flex items-center gap-2"
                            >
                              <UserX className="w-4 h-4" />
                              Remove
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Expanded Info */}
            {expandedParticipant === participant.id && (
              <div className="mt-3 pt-3 border-t border-gray-600">
                <div className="grid grid-cols-2 gap-4 text-xs text-gray-300">
                  <div>
                    <span className="font-medium">Connection:</span> Stable
                  </div>
                  <div>
                    <span className="font-medium">Audio:</span> {participant.isMuted ? 'Muted' : 'Active'}
                  </div>
                  <div>
                    <span className="font-medium">Video:</span> {participant.isVideoOn ? 'On' : 'Off'}
                  </div>
                  <div>
                    <span className="font-medium">Role:</span> {participant.role}
                  </div>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Quick Stats */}
      <div className="mt-4 pt-4 border-t border-gray-700">
        <div className="grid grid-cols-3 gap-4 text-center text-xs text-gray-400">
          <div>
            <div className="font-semibold text-white">{participants.length}</div>
            <div>Total</div>
          </div>
          <div>
            <div className="font-semibold text-white">
              {participants.filter(p => !p.isMuted).length}
            </div>
            <div>Unmuted</div>
          </div>
          <div>
            <div className="font-semibold text-white">
              {participants.filter(p => p.isVideoOn).length}
            </div>
            <div>Video On</div>
          </div>
        </div>
      </div>
    </div>
  );
} 