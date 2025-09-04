import { Phone } from 'lucide-react';
import { StatusBadge } from '@/components/dashboard/StatusBadge';
import type { Call } from '@/components/dashboard/ActiveCallsSidebar';

interface Props {
  call: Call & { scheduledFor?: string; duration?: number };
  onJoin: () => void;
}

function getDisplayStatus(call: any) {
  const now = new Date();
  if (call.status === 'SCHEDULED' && call.scheduledFor) {
    const start = new Date(call.scheduledFor);
    const end = new Date(start.getTime() + (call.duration || 3600) * 1000);
    if (now >= start && now <= end) return 'NOW';
    if (now > end) return 'EXPIRED';
    return 'SCHEDULED';
  }
  return call.status;
}

const statusAccent: Record<string, string> = {
  NOW: 'border-blue-600',
  EXPIRED: 'border-red-500',
  SCHEDULED: 'border-yellow-400',
  IN_PROGRESS: 'border-green-500',
  COMPLETED: 'border-gray-400',
  FAILED: 'border-red-400',
  CANCELLED: 'border-red-400',
};

export function AssignedCallCard({ call, onJoin }: Props) {
  const displayStatus = getDisplayStatus(call);
  const accent = statusAccent[displayStatus] || 'border-gray-300';
  return (
    <li className={`relative p-5 bg-white dark:bg-gray-900 rounded-2xl border-l-8 ${accent} border border-border shadow-md flex flex-col md:flex-row md:items-center md:justify-between gap-2 hover:shadow-lg transition-shadow`}> 
      <div className="flex-1 min-w-0">
        <div className="font-semibold flex items-center gap-2 text-lg mb-1"><Phone className="w-5 h-5 text-blue-500" />{call.title || 'Untitled Call'}</div>
        <div className="text-xs text-muted-foreground mb-1">
          {call.scheduledFor ? `Scheduled: ${new Date(call.scheduledFor).toLocaleString()}` : `Created: ${new Date(call.createdAt).toLocaleString()}`}
        </div>
        <div className="mb-1"><StatusBadge status={displayStatus} /></div>
      </div>
      <button className="px-5 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-semibold mt-2 md:mt-0 md:ml-4 shadow" onClick={onJoin}>Join Call</button>
    </li>
  );
} 