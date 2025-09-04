import { Search, Users, Phone, PhoneOff } from 'lucide-react';
import { StatusBadge } from '@/components/dashboard/StatusBadge';

export interface Call {
  id: string;
  title?: string;
  status: string;
  participants?: any[];
  createdAt: string | Date;
  statusBadge?: React.ReactNode;
  sentiment?: number;
  duration?: number;
  description?: string;
  user?: {
    name?: string;
    email?: string;
  };
}

interface Props {
  activeCalls: Call[];
  search: string;
  setSearch: (s: string) => void;
  selectedCall: Call | null;
  setSelectedCall: (c: Call) => void;
  onEndCall?: (callId: string) => Promise<void>;
}

export function ActiveCallsSidebar({ activeCalls, search, setSearch, selectedCall, setSelectedCall, onEndCall }: Props) {
  return (
    <aside className="w-80 bg-white dark:bg-gray-900 border-r border-border p-6 shadow-lg flex flex-col gap-4 min-h-[calc(100vh-4rem)]">
      <div className="flex items-center gap-2 mb-2">
        <Search className="w-4 h-4 text-muted-foreground" />
        <input
          className="flex-1 px-2 py-1 rounded border border-border bg-background"
          placeholder="Search calls..."
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
      </div>
      <h2 className="text-lg font-bold mb-2 tracking-tight">Active Calls</h2>
      {activeCalls.length === 0 ? (
        <p className="text-muted-foreground">No active calls.</p>
      ) : (
        <ul className="space-y-3">
          {activeCalls.map((call) => (
            <li key={call.id}>
              <div className={`px-4 py-3 rounded-xl border border-border shadow-sm transition-all duration-150 flex flex-col gap-1 ${selectedCall?.id === call.id ? 'bg-blue-100 dark:bg-blue-900/30 border-blue-400' : 'bg-card'}`}>
                <button
                  className="w-full text-left flex flex-col gap-1 hover:bg-blue-50 dark:hover:bg-blue-900/10 rounded-lg p-2 -m-2"
                  onClick={() => setSelectedCall(call)}
                >
                  <div className="flex items-center gap-2 font-semibold text-base">
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white font-bold text-lg">
                      {call.title?.charAt(0).toUpperCase() || 'C'}
                    </div>
                    {call.title || 'Untitled Call'}
                  </div>
                  <div className="flex items-center gap-2 text-xs mt-1">
                    <StatusBadge status={call.status} />
                    <span className="flex items-center gap-1 text-muted-foreground"><Users className="w-3 h-3" />{call.participants?.length ?? 1} participants</span>
                  </div>
                  <div className="text-xs text-muted-foreground">Started {new Date(call.createdAt).toLocaleTimeString()}</div>
                </button>
                
                {/* Action Buttons */}
                <div className="flex items-center gap-2 mt-2 pt-2 border-t border-border/50">
                  <button
                    className="flex-1 px-3 py-1.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-xs font-semibold flex items-center justify-center gap-1"
                    onClick={() => window.open(`/call/${call.id}`, '_blank')}
                  >
                    <Phone className="w-3 h-3" />
                    Join
                  </button>
                  {onEndCall && (
                    <button
                      className="px-3 py-1.5 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors text-xs font-semibold flex items-center justify-center gap-1"
                      onClick={() => onEndCall(call.id)}
                      title="End call for everyone"
                    >
                      <PhoneOff className="w-3 h-3" />
                      End
                    </button>
                  )}
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </aside>
  );
} 