import { StatusBadge } from '@/components/dashboard/StatusBadge';
import { Phone, PhoneOff, Users, Clock, Zap, MessageSquare, TrendingUp, TrendingDown, Minus, User, Search, Download, Save } from 'lucide-react';
import type { Call } from '@/components/dashboard/ActiveCallsSidebar';
import { useMemo, useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface Props {
  call: Call;
  onBack: () => void;
  onEndCall?: (callId: string) => Promise<void>;
}

const mockTranscript = [
  {
    speaker: 'Sarah (Sales Rep)',
    text: 'Hi John, thanks for taking the time to chat today about our enterprise solution.',
    sentiment: 'positive',
    timestamp: '00:15',
  },
  {
    speaker: 'John (Prospect)',
    text: 'No problem, I\'ve been looking at your website. The pricing seems a bit high though.',
    sentiment: 'neutral',
    timestamp: '00:18',
  },
  {
    speaker: 'Sarah (Sales Rep)',
    text: 'I understand that concern. Let me show you how our ROI calculator works.',
    sentiment: 'positive',
    timestamp: '00:22',
  },
  {
    speaker: 'John (Prospect)',
    text: 'That sounds interesting. What kind of implementation timeline are we looking at?',
    sentiment: 'positive',
    timestamp: '00:28',
  },
  {
    speaker: 'Sarah (Sales Rep)',
    text: 'Great question! We typically see full deployment within 4-6 weeks.',
    sentiment: 'positive',
    timestamp: '00:31',
  },
];

const additionalTranscriptEntries = [
  {
    speaker: 'John (Prospect)',
    text: 'That timeline works for us. What about training for our team?',
    sentiment: 'positive',
    timestamp: '00:35',
  },
  {
    speaker: 'Sarah (Sales Rep)',
    text: 'We provide comprehensive training included in the package.',
    sentiment: 'positive',
    timestamp: '00:38',
  },
  {
    speaker: 'John (Prospect)',
    text: 'Perfect. I think we\'re ready to move forward with this.',
    sentiment: 'positive',
    timestamp: '00:42',
  },
];

const mockInsights = [
  {
    type: 'action',
    title: 'Action Items Detected',
    color: 'green',
    items: [
      'Schedule ROI calculator demo',
      'Send implementation timeline',
      'Follow up on pricing concerns',
    ],
  },
  {
    type: 'sentiment',
    title: 'Sentiment Trend',
    color: 'blue',
    items: ['Improving - Prospect showing interest'],
    icon: TrendingUp,
  },
  {
    type: 'topics',
    title: 'Key Topics',
    color: 'purple',
    items: ['Pricing', 'ROI', 'Implementation'],
  },
];

const sentimentColors: Record<string, string> = {
  positive: 'text-green-500',
  negative: 'text-red-500',
  neutral: 'text-yellow-500',
};
const sentimentIcons: Record<string, any> = {
  positive: TrendingUp,
  negative: TrendingDown,
  neutral: Minus,
};

export function CallDetailsCard({ call, onBack, onEndCall }: Props) {
  const [transcript, setTranscript] = useState(mockTranscript);
  const [notes, setNotes] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [isNewEntry, setIsNewEntry] = useState(false);
  const insights = useMemo(() => mockInsights, []);
  const isCallActive = call.status === 'IN_PROGRESS' || call.status === 'NOW';

  // Load notes from localStorage
  useEffect(() => {
    const savedNotes = localStorage.getItem(`callNotes_${call.id}`);
    if (savedNotes) {
      setNotes(savedNotes);
    }
  }, [call.id]);

  // Save notes to localStorage
  useEffect(() => {
    localStorage.setItem(`callNotes_${call.id}`, notes);
  }, [notes, call.id]);

  // Simulate real-time transcript updates
  useEffect(() => {
    if (!isCallActive) return;

    const interval = setInterval(() => {
      if (transcript.length < mockTranscript.length + additionalTranscriptEntries.length) {
        const newEntry = additionalTranscriptEntries[transcript.length - mockTranscript.length];
        if (newEntry) {
          setTranscript(prev => [...prev, newEntry]);
          setIsNewEntry(true);
          setTimeout(() => setIsNewEntry(false), 2000);
        }
      }
    }, 3000);

    return () => clearInterval(interval);
  }, [transcript.length, isCallActive]);

  // Filter transcript based on search
  const filteredTranscript = transcript.filter(entry =>
    entry.speaker.toLowerCase().includes(searchTerm.toLowerCase()) ||
    entry.text.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const exportTranscript = () => {
    const transcriptText = transcript.map(t => `${t.speaker} (${t.timestamp}): ${t.text}`).join('\n');
    const blob = new Blob([transcriptText], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `transcript-${call.id}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const exportInsights = () => {
    const insightsText = insights.map(insight => 
      `${insight.title}:\n${insight.items.map(item => `- ${item}`).join('\n')}`
    ).join('\n\n');
    const blob = new Blob([insightsText], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `insights-${call.id}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="bg-card border border-border rounded-2xl overflow-hidden shadow-2xl">
      {/* Gradient Header */}
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 p-4 md:p-6 text-white">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <motion.div 
                className={`w-3 h-3 rounded-full ${isCallActive ? 'bg-green-400' : 'bg-red-400'}`}
                animate={isNewEntry ? { scale: [1, 1.5, 1] } : {}}
                transition={{ duration: 0.5 }}
              />
              <span className="font-medium">{isCallActive ? 'Live Call' : 'Ended'}</span>
            </div>
            <div className="flex items-center space-x-2">
              <Clock className="w-4 h-4" />
              <span>{call.duration ? `${Math.floor(call.duration / 60).toString().padStart(2, '0')}:${(call.duration % 60).toString().padStart(2, '0')}` : '--:--'}</span>
            </div>
          </div>
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <Users className="w-4 h-4" />
              <span>{call.participants?.length ?? 1} Participants</span>
            </div>
            <div className="flex items-center space-x-2">
              <Zap className="w-4 h-4" />
              <span>AI Active</span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 md:gap-6 p-4 md:p-6">
        {/* Transcript */}
        <div className="lg:col-span-2">
          <button className="mb-4 text-blue-600 underline" onClick={onBack}>&larr; Back to Metrics</button>
          <h1 className="text-2xl font-bold mb-2">{call.title || 'Untitled Call'}</h1>
          <div className="mb-2 text-muted-foreground">Started: {new Date(call.createdAt).toLocaleString()}</div>
          <div className="mb-2">Status: <StatusBadge status={call.status} /></div>
          <div className="mb-2">Sentiment: <span className="font-semibold">{call.sentiment ?? 'N/A'}</span></div>
          <div className="mb-2">Description: {call.description || 'No description.'}</div>
          <div className="mb-2">Host: {call.user?.name || 'Unknown'}</div>
          <div className="mb-6 flex gap-3">
            <button
              className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-semibold"
              onClick={() => window.open(`/call/${call.id}`, '_blank')}
            >
              <Phone className="w-4 h-4" />
              Join Call
            </button>
            {onEndCall && (
              <button
                className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors font-semibold"
                onClick={() => onEndCall(call.id)}
              >
                <PhoneOff className="w-4 h-4" />
                End Call
              </button>
            )}
          </div>
          
          {/* Transcript Header with Search and Export */}
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold flex items-center space-x-2">
              <MessageSquare className="w-5 h-5 text-blue-500" />
              <span>Live Transcript</span>
              {isNewEntry && (
                <motion.div
                  initial={{ opacity: 0, scale: 0 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="w-2 h-2 bg-green-500 rounded-full"
                />
              )}
            </h3>
            <div className="flex items-center gap-2">
              <div className="relative">
                <Search className="w-4 h-4 absolute left-2 top-1/2 transform -translate-y-1/2 text-muted-foreground" />
                <input
                  type="text"
                  placeholder="Search transcript..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-8 pr-3 py-1 text-sm border border-border rounded-lg bg-background"
                />
              </div>
              <button
                onClick={exportTranscript}
                className="flex items-center gap-1 px-3 py-1 bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors text-sm"
              >
                <Download className="w-4 h-4" />
                Export
              </button>
            </div>
          </div>
          
          <div className="space-y-4 max-h-96 overflow-y-auto">
            <AnimatePresence>
              {filteredTranscript.map((entry, index) => {
                const Icon = sentimentIcons[entry.sentiment];
                const isLatest = index === transcript.length - 1 && isNewEntry;
                
                return (
                  <motion.div
                    key={`${entry.timestamp}-${index}`}
                    initial={{ opacity: 0, x: -20, scale: 0.95 }}
                    animate={{ 
                      opacity: 1, 
                      x: 0, 
                      scale: 1,
                      borderColor: isLatest ? 'rgb(59 130 246)' : undefined,
                      backgroundColor: isLatest ? 'rgb(239 246 255)' : undefined,
                    }}
                    exit={{ opacity: 0, x: 20, scale: 0.95 }}
                    transition={{ 
                      duration: 0.5, 
                      delay: isLatest ? 0 : index * 0.1,
                      type: "spring",
                      stiffness: 100
                    }}
                    className={`p-4 rounded-lg border ${isLatest ? 'border-blue-500 bg-blue-50 dark:bg-blue-950/20' : 'border-border bg-white dark:bg-gray-900'} shadow-sm`}
                  >
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex items-center space-x-2">
                        <User className="w-4 h-4 text-muted-foreground" />
                        <span className="font-medium text-sm">{entry.speaker}</span>
                      </div>
                      <span className="text-xs text-muted-foreground">{entry.timestamp}</span>
                    </div>
                    <p className="text-sm leading-relaxed">{entry.text}</p>
                    <div className="flex items-center space-x-2 mt-2">
                      <Icon className={`w-4 h-4 ${sentimentColors[entry.sentiment]}`} />
                      <span className={`text-xs capitalize ${sentimentColors[entry.sentiment]}`}>{entry.sentiment}</span>
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>

          {/* Notes Section */}
          <div className="mt-6">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-lg font-semibold flex items-center space-x-2">
                <Save className="w-5 h-5 text-green-500" />
                <span>Call Notes</span>
              </h3>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: notes ? 1 : 0 }}
                className="text-xs text-green-600 dark:text-green-400"
              >
                Auto-saved
              </motion.div>
            </div>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Add your notes about this call..."
              className="w-full min-h-[100px] p-3 border border-border rounded-lg bg-background resize-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
        </div>

        {/* Insights */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold flex items-center space-x-2">
              <Zap className="w-5 h-5 text-purple-500" />
              <span>AI Insights</span>
            </h3>
            <button
              onClick={exportInsights}
              className="flex items-center gap-1 px-3 py-1 bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors text-sm"
            >
              <Download className="w-4 h-4" />
              Export
            </button>
          </div>
          <div className="space-y-4">
            <AnimatePresence>
              {insights.map((insight, idx) => (
                <motion.div
                  key={insight.title}
                  initial={{ opacity: 0, y: 20, scale: 0.9 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{ duration: 0.5, delay: idx * 0.1 }}
                  className={`p-4 bg-${insight.color}-50 dark:bg-${insight.color}-950/20 border border-${insight.color}-200 dark:border-${insight.color}-800 rounded-lg`}
                >
                  <h4 className={`font-semibold text-${insight.color}-700 dark:text-${insight.color}-300 mb-2`}>
                    {insight.title}
                  </h4>
                  {insight.type === 'topics' ? (
                    <div className="flex flex-wrap gap-2">
                      {insight.items.map((topic: string) => (
                        <motion.span
                          key={topic}
                          initial={{ opacity: 0, scale: 0.8 }}
                          animate={{ opacity: 1, scale: 1 }}
                          transition={{ duration: 0.3 }}
                          className={`px-2 py-1 bg-${insight.color}-100 dark:bg-${insight.color}-900 text-${insight.color}-700 dark:text-${insight.color}-300 text-xs rounded`}
                        >
                          {topic}
                        </motion.span>
                      ))}
                    </div>
                  ) : (
                    <ul className={`text-sm text-${insight.color}-600 dark:text-${insight.color}-400 space-y-1`}>
                      {insight.items.map((item: string, i: number) => (
                        <motion.li
                          key={i}
                          initial={{ opacity: 0, x: -10 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ duration: 0.3, delay: i * 0.1 }}
                        >
                          • {item}
                        </motion.li>
                      ))}
                    </ul>
                  )}
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
} 