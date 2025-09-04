"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { StatusBadge } from "@/components/dashboard/StatusBadge";
import { Users, FileText, PlusCircle } from "lucide-react";

export default function CallsPage() {
  const [calls, setCalls] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string | null>(null);

  useEffect(() => {
    async function fetchCalls() {
      setLoading(true);
      setError("");
      try {
        const res = await fetch("/api/call");
        if (!res.ok) {
          const data = await res.json();
          setError(data.error || "Failed to load calls");
        } else {
          const data = await res.json();
          setCalls(data.calls);
        }
      } catch (err) {
        setError("Failed to load calls");
      } finally {
        setLoading(false);
      }
    }
    fetchCalls();
  }, []);

  const filteredCalls = calls.filter((call) => {
    const matchesSearch =
      call.title?.toLowerCase().includes(search.toLowerCase()) ||
      call.id?.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter ? call.status === statusFilter : true;
    return matchesSearch && matchesStatus;
  });

  const total = calls.length;
  const active = calls.filter((c) => c.status === "IN_PROGRESS").length;
  const completed = calls.filter((c) => c.status === "COMPLETED").length;

  if (loading) {
    return <div className="max-w-2xl mx-auto py-16 text-center text-muted-foreground">Loading calls...</div>;
  }
  if (error) {
    return <div className="max-w-2xl mx-auto py-16 text-center text-red-600">{error}</div>;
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

  return (
    <div className="max-w-5xl mx-auto py-10 px-4">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8">
        <h1 className="text-3xl font-bold">All Calls</h1>
      </div>
      <div className="mb-6 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div className="flex gap-2">
          <input
            className="px-3 py-2 rounded border border-border bg-background min-w-[220px]"
            placeholder="Search calls..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
          <select
            className="px-3 py-2 rounded border border-border bg-background"
            value={statusFilter || ''}
            onChange={e => setStatusFilter(e.target.value || null)}
          >
            <option value="">All Statuses</option>
            <option value="IN_PROGRESS">In Progress</option>
            <option value="SCHEDULED">Scheduled</option>
            <option value="COMPLETED">Completed</option>
            <option value="FAILED">Failed</option>
          </select>
        </div>
        <div className="flex gap-4 text-sm text-muted-foreground">
          <span>Total: <span className="font-bold text-foreground">{total}</span></span>
          <span>Active: <span className="font-bold text-green-600">{active}</span></span>
          <span>Completed: <span className="font-bold text-blue-600">{completed}</span></span>
        </div>
      </div>
      <div className="bg-white dark:bg-gray-900 rounded-2xl border border-border shadow overflow-x-auto">
        <div className="sticky top-0 z-10 bg-white dark:bg-gray-900 border-b border-border px-6 py-3 flex font-semibold text-sm text-muted-foreground">
          <div className="w-1/4">Title</div>
          <div className="w-1/6">Status</div>
          <div className="w-1/6">Scheduled For</div>
          <div className="w-1/6">Participants</div>
          <div className="w-1/6">Actions</div>
        </div>
        <ul>
          {filteredCalls.length === 0 ? (
            <li className="px-6 py-8 text-center text-muted-foreground">No calls found.</li>
          ) : (
            filteredCalls.map((call) => (
              <li key={call.id} className="px-6 py-4 border-b border-border flex items-center text-sm hover:bg-muted/30 transition-colors">
                <div className="w-1/4 font-medium flex items-center gap-2">
                  <FileText className="w-4 h-4 text-blue-500" />
                  <Link href={`/calls/${call.id}`} className="hover:underline">
                    {call.title || "Untitled Call"}
                  </Link>
                </div>
                <div className="w-1/6"><StatusBadge status={getDisplayStatus(call)} /></div>
                <div className="w-1/6">{call.scheduledFor ? new Date(call.scheduledFor).toLocaleString() : 'Not scheduled'}</div>
                <div className="w-1/6 flex items-center gap-1"><Users className="w-3 h-3" />{call.participants?.length ?? 1}</div>
                <div className="w-1/6">
                  <Link href={`/calls/${call.id}`} className="px-3 py-1 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-semibold text-xs">View</Link>
                </div>
              </li>
            ))
          )}
        </ul>
      </div>
    </div>
  );
} 