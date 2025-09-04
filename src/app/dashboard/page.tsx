"use client";

import { useSession } from 'next-auth/react';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { BarChart3, Users, Search, Phone, FileText, Calendar, CheckCircle2 } from 'lucide-react';
import { ActiveCallsSidebar, Call } from '@/components/dashboard/ActiveCallsSidebar';
import { MetricsCards } from '@/components/dashboard/MetricsCards';
import { CallDetailsCard } from '@/components/dashboard/CallDetailsCard';
import { AssignedCallCard } from '@/components/dashboard/AssignedCallCard';
import { NotesCard } from '@/components/dashboard/NotesCard';
import { ConfirmModal, useModal } from '@/components/ui/modal';

function StatusBadge({ status }: { status: string }) {
  const color = status === 'IN_PROGRESS' ? 'bg-green-100 text-green-700' : status === 'SCHEDULED' ? 'bg-yellow-100 text-yellow-700' : 'bg-gray-200 text-gray-700';
  return <span className={`inline-block px-2 py-0.5 rounded text-xs font-semibold ${color}`}>{status.replace('_', ' ')}</span>;
}

function SentimentGraph({ data }: { data: number[] }) {
  // Simple bar graph for sentiment (replace with chart lib for production)
  return (
    <div className="flex items-end gap-2 h-24">
      {data.map((val, i) => (
        <div key={i} className="bg-blue-500" style={{ height: `${(val + 1) * 40}px`, width: '16px' }} title={`Sentiment: ${val.toFixed(2)}`}></div>
      ))}
    </div>
  );
}

export default function DashboardPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  
  // All useState hooks must be declared at the top, before any conditional returns
  const [role, setRole] = useState<string | null>(null);
  const [activeCalls, setActiveCalls] = useState<any[]>([]);
  const [metrics, setMetrics] = useState<any>({});
  const [selectedCall, setSelectedCall] = useState<any>(null);
  const [memberCalls, setMemberCalls] = useState<any[]>([]);
  const [notes, setNotes] = useState<{ [callId: string]: string }>({});
  const [search, setSearch] = useState('');
  
  // Modal states
  const confirmModal = useModal();
  const [confirmAction, setConfirmAction] = useState<(() => void) | null>(null);
  
  // All useEffect hooks must be declared before any conditional returns
  // Redirect if not authenticated
  useEffect(() => {
    if (status === "unauthenticated") {
      console.log("User not authenticated, redirecting to signin");
      router.push("/auth/signin");
    }
  }, [status, router]);

  // Fetch user role and dashboard data
  useEffect(() => {
    async function fetchRoleAndData() {
      if (!session?.user?.id) return;
      try {
        // Fetch org membership to get role
        const res = await fetch('/api/organization/me');
        console.log('Organization API response status:', res.status);
        if (res.ok) {
          const data = await res.json();
          console.log('Organization data:', data);
          const member = data.organization?.members?.find((m: any) => m.user.id === session.user.id);
          setRole(member?.role || null);
        } else {
          console.error('Failed to fetch organization data:', res.status, res.statusText);
          // If no organization, set role to null to show member dashboard
          setRole(null);
        }
      } catch (error) {
        console.error('Error fetching organization data:', error);
        // If error, set role to null to show member dashboard
        setRole(null);
      }
    }
    fetchRoleAndData();
  }, [session?.user?.id]);

  // Admin: fetch active calls and metrics
  useEffect(() => {
    if (role === 'ADMIN' || role === 'OWNER') {
      const fetchActive = async () => {
        try {
          const res = await fetch('/api/call/active');
          if (res.ok) {
            const data = await res.json();
            setActiveCalls(data.activeCalls);
            setMetrics(data.metrics);
          } else {
            console.error('Failed to fetch active calls:', res.status, res.statusText);
          }
        } catch (error) {
          console.error('Error fetching active calls:', error);
        }
      };
      fetchActive();
      const interval = setInterval(fetchActive, 5000); // Poll every 5s
      return () => clearInterval(interval);
    }
  }, [role]);

  // Member: fetch assigned calls
  useEffect(() => {
    if (role === 'MEMBER') {
      const fetchMember = async () => {
        try {
          const res = await fetch('/api/call/member-dashboard');
          if (res.ok) {
            const data = await res.json();
            setMemberCalls(data.assignedCalls);
          } else {
            console.error('Failed to fetch member calls:', res.status, res.statusText);
          }
        } catch (error) {
          console.error('Error fetching member calls:', error);
        }
      };
      fetchMember();
    }
  }, [role]);

  // Persist member notes per call in localStorage
  useEffect(() => {
    if (role === 'MEMBER') {
      const saved = localStorage.getItem('memberNotes');
      if (saved) setNotes(JSON.parse(saved));
    }
  }, [role]);
  
  useEffect(() => {
    if (role === 'MEMBER') {
      localStorage.setItem('memberNotes', JSON.stringify(notes));
    }
  }, [notes, role]);
  
  // Debug logging
  console.log("Dashboard - Session status:", status);
  console.log("Dashboard - Session data:", session);
  
  // Show loading while session is loading
  if (status === "loading") {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }
  
  // Show loading if no session
  if (!session) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-muted-foreground">Loading session...</p>
        </div>
      </div>
    );
  }
  
  // Show loading while role is being determined
  if (role === undefined) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-muted-foreground">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  // Helper function to handle end call confirmation
  const handleEndCallConfirmation = async (callId: string, onSuccess?: () => void) => {
    setConfirmAction(() => async () => {
      try {
        const res = await fetch(`/api/call/${callId}/end`, { method: 'POST' });
        if (res.ok) {
          // Refresh active calls
          try {
            const activeRes = await fetch('/api/call/active');
            if (activeRes.ok) {
              const data = await activeRes.json();
              setActiveCalls(data.activeCalls);
              setMetrics(data.metrics);
            }
          } catch (refreshError) {
            console.error('Failed to refresh active calls:', refreshError);
          }
          onSuccess?.();
        } else {
          console.error('Failed to end call:', res.status, res.statusText);
        }
      } catch (error) {
        console.error('Failed to end call:', error);
      }
    });
    confirmModal.open();
  };

  // --- Admin Dashboard ---
  if (role === 'ADMIN' || role === 'OWNER') {
    const filteredCalls = activeCalls.filter(
      (call) =>
        call.title?.toLowerCase().includes(search.toLowerCase()) ||
        call.id?.toLowerCase().includes(search.toLowerCase())
    );



    return (
      <div className="flex h-full bg-gradient-to-br from-background via-background to-muted/20">
        {/* Sidebar: Active Calls */}
        <ActiveCallsSidebar
          activeCalls={filteredCalls}
          search={search}
          setSearch={setSearch}
          selectedCall={selectedCall}
          setSelectedCall={setSelectedCall}
          onEndCall={(callId) => handleEndCallConfirmation(callId)}
        />
        {/* Main Panel */}
        <main className="flex-1 p-10">
          {!selectedCall ? (
            <div>
              <div className="flex justify-between items-center mb-6">
                <h1 className="text-3xl font-bold flex items-center gap-2"><BarChart3 className="w-7 h-7" /> Dashboard Metrics</h1>
              </div>
              

              
              <MetricsCards metrics={metrics} />
              <h2 className="text-xl font-semibold mb-4 mt-10">Sentiment Graph</h2>
              <div className="bg-white dark:bg-gray-900 p-6 rounded-2xl border border-border shadow-md">
                <SentimentGraph data={activeCalls.map((c) => c.sentiment ?? 0)} />
              </div>
            </div>
          ) : (
            <CallDetailsCard 
              call={selectedCall} 
              onBack={() => setSelectedCall(null)}
              onEndCall={async (callId) => {
                handleEndCallConfirmation(callId, () => setSelectedCall(null));
              }}
            />
          )}
        </main>
        
        {/* Confirmation Modal */}
        <ConfirmModal
          isOpen={confirmModal.isOpen}
          onClose={confirmModal.close}
          onConfirm={() => confirmAction?.()}
          message="Are you sure you want to end this call? This will disconnect all participants."
          title="End Call"
          confirmText="End Call"
          cancelText="Cancel"
          type="warning"
        />
      </div>
    );
  }

  // --- Member Dashboard ---
  if (role === 'MEMBER') {
    // --- Dashboard Data ---
    const userName = session?.user?.name || 'Member';
    const upcomingCalls = memberCalls.filter((c) => c.status === 'SCHEDULED');
    const activeCalls = memberCalls.filter((c) => c.status === 'IN_PROGRESS');
    const completedCalls = memberCalls.filter((c) => c.status === 'COMPLETED');
    const nextCall = upcomingCalls.length > 0 ? upcomingCalls[0] : null;
    const recentCompleted = completedCalls.slice(-3).reverse();
    const recentNotes = Object.entries(notes).slice(-3).reverse();



    return (
      <div className="max-w-5xl mx-auto py-8 px-4">
        {/* Welcome & Summary */}
        <div className="mb-8 grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white dark:bg-gray-900 p-6 rounded-2xl border border-border shadow flex flex-col justify-between">
            <div className="mb-2 text-lg font-bold flex items-center gap-2"><BarChart3 className="w-5 h-5 text-blue-500" />Welcome, {userName}!</div>
            <div className="text-sm text-muted-foreground mb-2">Here’s a quick overview of your calls.</div>
            <div className="flex flex-col gap-2 mt-2">
              <div className="flex items-center gap-2 text-sm"><Phone className="w-4 h-4 text-blue-500" /> Assigned: <span className="font-bold">{memberCalls.length}</span></div>
              <div className="flex items-center gap-2 text-sm"><CheckCircle2 className="w-4 h-4 text-green-600" /> Active: <span className="font-bold">{activeCalls.length}</span></div>
              <div className="flex items-center gap-2 text-sm"><Calendar className="w-4 h-4 text-yellow-500" /> Upcoming: <span className="font-bold">{upcomingCalls.length}</span></div>
            </div>
          </div>
          <div className="bg-white dark:bg-gray-900 p-6 rounded-2xl border border-border shadow flex flex-col justify-between">
            <div className="mb-2 text-lg font-bold flex items-center gap-2"><Calendar className="w-5 h-5 text-yellow-500" />Next Scheduled Call</div>
            {nextCall ? (
              <div>
                <div className="font-semibold">{nextCall.title || 'Untitled Call'}</div>
                <div className="text-xs text-muted-foreground mb-1">
                  {new Date(nextCall.scheduledFor || nextCall.createdAt).toLocaleString()}
                </div>
                <div className="mb-2"><StatusBadge status={nextCall.status} /></div>
                <a href={`/calls/${nextCall.id}`} className="inline-block px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-semibold text-sm">View / Join</a>
              </div>
            ) : (
              <div className="text-muted-foreground text-sm">No upcoming calls scheduled.</div>
            )}
          </div>
          <div className="bg-white dark:bg-gray-900 p-6 rounded-2xl border border-border shadow flex flex-col justify-between">
            <div className="mb-2 text-lg font-bold flex items-center gap-2"><FileText className="w-5 h-5 text-purple-500" />Recent Notes</div>
            {recentNotes.length > 0 ? (
              <ul className="text-xs text-muted-foreground space-y-2">
                {recentNotes.map(([callId, note]) => (
                  <li key={callId}>
                    <a href={`/calls/${callId}`} className="font-semibold text-blue-600 hover:underline">Call {callId.slice(0, 6)}</a>: {note.slice(0, 40)}{note.length > 40 ? '...' : ''}
                  </li>
                ))}
              </ul>
            ) : <div className="text-muted-foreground text-sm">No recent notes.</div>}
          </div>
        </div>

        {/* Quick Actions */}
        <div className="mb-8 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="flex gap-2">
            <a href="/calls" className="flex items-center gap-2 px-4 py-2 bg-muted text-foreground rounded-lg border border-border font-semibold">View All Calls</a>
          </div>
        </div>


        {/* Active & Upcoming Calls */}
        <div className="mb-10 grid grid-cols-1 md:grid-cols-2 gap-8">
          <div>
            <h2 className="text-lg font-semibold mb-3 flex items-center gap-2"><CheckCircle2 className="w-5 h-5 text-green-600" />Active Calls</h2>
            {activeCalls.length === 0 ? (
              <div className="text-muted-foreground">No active calls.</div>
            ) : (
              <ul className="space-y-4">
                {activeCalls.map((call) => (
                  <AssignedCallCard key={call.id} call={call} onJoin={() => router.push(`/call/${call.id}`)} />
                ))}
              </ul>
            )}
          </div>
          <div>
            <h2 className="text-lg font-semibold mb-3 flex items-center gap-2"><Calendar className="w-5 h-5 text-yellow-500" />Upcoming Calls</h2>
            {upcomingCalls.length === 0 ? (
              <div className="text-muted-foreground">No upcoming calls.</div>
            ) : (
              <ul className="space-y-4">
                {upcomingCalls.map((call) => (
                  <AssignedCallCard key={call.id} call={call} onJoin={() => router.push(`/call/${call.id}`)} />
                ))}
              </ul>
            )}
          </div>
        </div>

        {/* Recent Completed Calls */}
        <div className="mb-10">
          <h2 className="text-lg font-semibold mb-3 flex items-center gap-2"><FileText className="w-5 h-5 text-purple-500" />Recent Completed Calls</h2>
          {recentCompleted.length === 0 ? (
            <div className="text-muted-foreground">No completed calls yet.</div>
          ) : (
            <ul className="space-y-4">
              {recentCompleted.map((call) => (
                <AssignedCallCard key={call.id} call={call} onJoin={() => {}} />
              ))}
            </ul>
          )}
        </div>
      </div>
    );
  }

  // No organization - show setup page
  if (role === null) {
    return (
      <div className="max-w-4xl mx-auto py-8 px-4">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold mb-4">Welcome to InsightCall!</h1>
          <p className="text-muted-foreground mb-6">
            You're not part of any organization yet. Create or join an organization to get started.
          </p>
          <button
            onClick={() => window.location.reload()}
            className="px-4 py-2 bg-muted text-foreground rounded-lg border border-border mb-4"
          >
            Refresh Dashboard
          </button>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white dark:bg-gray-900 p-6 rounded-2xl border border-border shadow">
            <h2 className="text-xl font-semibold mb-4">Create Organization</h2>
            <p className="text-muted-foreground mb-4">
              Start your own organization and invite team members to collaborate on calls.
            </p>
            <button
              onClick={() => router.push('/organization/create')}
              className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-semibold"
            >
              Create Organization
            </button>
          </div>
          
          <div className="bg-white dark:bg-gray-900 p-6 rounded-2xl border border-border shadow">
            <h2 className="text-xl font-semibold mb-4">Join Organization</h2>
            <p className="text-muted-foreground mb-4">
              Join an existing organization using an invitation link or email.
            </p>
            <button
              onClick={() => router.push('/organization/join')}
              className="w-full px-4 py-2 bg-muted text-foreground rounded-lg border border-border font-semibold"
            >
              Join Organization
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Loading or unknown role
  return (
    <div className="max-w-3xl mx-auto py-8 text-center">
      <div className="w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
      <p className="text-muted-foreground">Loading dashboard...</p>
    </div>
  );
}