export function StatusBadge({ status }: { status: string }) {
  let color = '';
  let text = status.replace('_', ' ');
  switch (status) {
    case 'NOW':
      color = 'bg-blue-600 text-white border-blue-700';
      break;
    case 'EXPIRED':
      color = 'bg-red-500 text-white border-red-600';
      break;
    case 'SCHEDULED':
      color = 'bg-yellow-100 text-yellow-800 border-yellow-300';
      break;
    case 'IN_PROGRESS':
      color = 'bg-green-100 text-green-700 border-green-300';
      break;
    case 'COMPLETED':
      color = 'bg-gray-200 text-gray-700 border-gray-300';
      break;
    case 'FAILED':
    case 'CANCELLED':
      color = 'bg-red-200 text-red-800 border-red-400';
      break;
    default:
      color = 'bg-gray-100 text-gray-700 border-gray-200';
  }
  return (
    <span className={`inline-block px-2 py-0.5 rounded text-xs font-bold border ${color} tracking-wide uppercase shadow-sm`}>{text}</span>
  );
} 