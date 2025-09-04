export default function OrganizationJoin({ onSuccess, onCancel }: { onSuccess: () => void, onCancel: () => void }) {
  return (
    <div className="bg-card border border-border rounded-xl p-6">
      <h2 className="text-xl font-semibold mb-2">Join Organization</h2>
      {/* TODO: Join org form */}
      <div className="text-muted-foreground mb-4">[Organization join form here]</div>
      <div className="flex gap-2">
        <button
          type="button"
          className="flex-1 py-2 rounded-lg bg-blue-600 text-white font-semibold hover:bg-blue-700 transition"
          onClick={onSuccess}
        >
          Join (stub)
        </button>
        <button
          type="button"
          className="flex-1 py-2 rounded-lg bg-gray-200 text-gray-700 font-semibold hover:bg-gray-300 transition"
          onClick={onCancel}
        >
          Cancel
        </button>
      </div>
    </div>
  );
} 