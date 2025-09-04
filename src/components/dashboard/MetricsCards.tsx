export interface Metrics {
  activeCallCount?: number;
  avgSentiment?: number;
}

export function MetricsCards({ metrics }: { metrics: Metrics }) {
  return (
    <div className="mb-8 grid grid-cols-1 md:grid-cols-3 gap-8">
      <div className="bg-white dark:bg-gray-900 p-6 rounded-2xl border border-border shadow-md flex flex-col items-center">
        <div className="text-lg font-medium mb-1">Active Calls</div>
        <div className="text-4xl font-extrabold">{metrics.activeCallCount ?? 0}</div>
      </div>
      <div className="bg-white dark:bg-gray-900 p-6 rounded-2xl border border-border shadow-md flex flex-col items-center">
        <div className="text-lg font-medium mb-1">Average Sentiment</div>
        <div className="text-4xl font-extrabold">{typeof metrics.avgSentiment === 'number' ? metrics.avgSentiment.toFixed(2) : 'N/A'}</div>
      </div>
      <div className="bg-white dark:bg-gray-900 p-6 rounded-2xl border border-border shadow-md flex flex-col items-center">
        <div className="text-lg font-medium mb-1">Total Calls Today</div>
        <div className="text-4xl font-extrabold">-</div>
      </div>
    </div>
  );
} 