import type { Call } from '@/components/dashboard/ActiveCallsSidebar';

interface Props {
  call: Call;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLTextAreaElement>) => void;
}

export function NotesCard({ call, value, onChange }: Props) {
  return (
    <div className="mb-6 bg-white dark:bg-gray-900 rounded-2xl border border-border shadow p-4">
      <div className="font-medium mb-2">Notes for: {call.title || 'Untitled Call'}</div>
      <textarea
        className="w-full min-h-[80px] max-h-[200px] overflow-y-auto p-2 border border-border rounded-lg bg-background"
        placeholder="Write your notes here... (saved locally)"
        value={value}
        onChange={onChange}
      />
    </div>
  );
} 