"use client";
import { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import { useSession } from "next-auth/react";
import { StatusBadge } from "@/components/dashboard/StatusBadge";
import { Users, FileText, Smile, LogOut, Phone, Play } from "lucide-react";
import { AlertModal, ConfirmModal, useModal } from "@/components/ui/modal";

export default function CallPage() {
  const router = useRouter();
  const { id } = useParams();
  const { data: session } = useSession();
  const [call, setCall] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  
  // Modal states
  const alertModal = useModal();
  const confirmModal = useModal();
  const [alertMessage, setAlertMessage] = useState("");
  const [confirmAction, setConfirmAction] = useState<(() => void) | null>(null);

  // Fetch call details
  useEffect(() => {
    async function fetchCall() {
      setLoading(true);
      setError("");
      try {
        const res = await fetch(`/api/call/${id}`);
        if (!res.ok) {
          setError("Call not found or you do not have access.");
          setCall(null);
        } else {
          const data = await res.json();
          setCall(data.call);
        }
      } catch (err) {
        setError("Failed to load call.");
      } finally {
        setLoading(false);
      }
    }
    if (id) fetchCall();
  }, [id]);



  async function handleLeave() {
    setLoading(true);
    setError("");
    try {
      const res = await fetch(`/api/call/${id}`, {
        method: 'PATCH',
      });
      if (!res.ok) {
        const data = await res.json();
        setError(data.error || 'Failed to leave call');
      } else {
        router.push("/dashboard");
      }
    } catch (err) {
      setError('Failed to leave call');
    } finally {
      setLoading(false);
    }
  }

  // Determine if user is admin/owner (stub, replace with real check if needed)
  const isAdmin = call?.organizationRole === 'ADMIN' || call?.organizationRole === 'OWNER';
  
  // Check if call is currently happening
  const isCallActive = call?.status === 'IN_PROGRESS';
  
  // Check if scheduled call time has arrived
  const isScheduledCallReady = () => {
    if (call?.status !== 'SCHEDULED' || !call?.scheduledFor) return false;
    const now = new Date();
    const scheduledTime = new Date(call.scheduledFor);
    const endTime = new Date(scheduledTime.getTime() + (call.duration || 3600) * 1000);
    return now >= scheduledTime && now <= endTime;
  };
  
  // Check if user can start the call (creator, admin, or owner)
  const canStartCall = call?.userId === session?.user?.id || 
                      call?.organizationRole === 'ADMIN' || 
                      call?.organizationRole === 'OWNER';

  async function handleJoinCall() {
    // Open call in new tab
    window.open(`/call/${id}`, '_blank');
  }

  async function handleStartCall() {
    setLoading(true);
    setError("");
    try {
      // Update call status to IN_PROGRESS
      const res = await fetch(`/api/call/${id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          status: 'IN_PROGRESS',
        }),
      });
      
      if (res.ok) {
        // Refresh call data
        const callRes = await fetch(`/api/call/${id}`);
        if (callRes.ok) {
          const data = await callRes.json();
          setCall(data.call);
        }
        // Open call in new tab
        window.open(`/call/${id}`, '_blank');
      } else {
        const data = await res.json();
        setError(data.error || 'Failed to start call');
      }
    } catch (err) {
      setError('Failed to start call');
    } finally {
      setLoading(false);
    }
  }

  async function handleRequestDelete() {
    setLoading(true);
    setError("");
    try {
      const res = await fetch(`/api/call/${id}`, {
        method: 'POST',
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Failed to request delete');
      } else {
        setAlertMessage('Delete request sent to admins!');
        alertModal.open();
        // Optionally refresh call data
        router.refresh();
      }
    } catch (err) {
      setError('Failed to request delete');
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete() {
    setConfirmAction(() => async () => {
      setLoading(true);
      setError("");
      try {
        const res = await fetch(`/api/call/${id}`, {
          method: 'DELETE',
        });
        if (!res.ok) {
          const data = await res.json();
          setError(data.error || 'Failed to delete call');
        } else {
          // Redirect based on current page
          if (window.location.pathname.includes('/calendar')) {
            router.push('/calendar');
          } else {
            router.push('/calls');
          }
        }
      } catch (err) {
        setError('Failed to delete call');
      } finally {
        setLoading(false);
      }
    });
    confirmModal.open();
  }

  if (loading) {
    return <div className="max-w-2xl mx-auto py-16 text-center text-muted-foreground">Loading call...</div>;
  }
  if (error) {
    return <div className="max-w-2xl mx-auto py-16 text-center text-red-600">{error}</div>;
  }
  if (!call) return null;

  return (
    <div className="max-w-3xl mx-auto py-10 px-4">
      <div className="mb-8 flex items-center justify-between">
        <h1 className="text-2xl md:text-3xl font-bold flex items-center gap-2">
          <FileText className="w-6 h-6 text-blue-500" />
          {call.title || "Untitled Call"}
        </h1>
        <div className="flex items-center gap-2">
          {/* Join/Start Call Button */}
          {isCallActive && (
            <button
              className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors font-semibold"
              onClick={handleJoinCall}
            >
              <Phone className="w-4 h-4" /> Join Call
            </button>
          )}
          
          {call?.status === 'SCHEDULED' && isScheduledCallReady() && canStartCall && (
            <button
              className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-semibold"
              onClick={handleStartCall}
              disabled={loading}
            >
              <Play className="w-4 h-4" /> Start Call
            </button>
          )}
          
          {isCallActive && (
            <button
              className="flex items-center gap-2 px-4 py-2 bg-muted text-foreground rounded-lg border border-border hover:bg-red-100 dark:hover:bg-red-900/20"
              onClick={handleLeave}
            >
              <LogOut className="w-4 h-4" /> Leave Call
            </button>
          )}
          
          {!isAdmin && (
            <button
              className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors font-semibold ml-2"
              onClick={handleRequestDelete}
            >
              Request Delete
            </button>
          )}
          {isAdmin && (
            <button
              className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors font-semibold ml-2"
              onClick={handleDelete}
            >
              Delete Call
            </button>
          )}
        </div>
      </div>
      <div className="mb-6 grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-gray-900 p-6 rounded-2xl border border-border shadow flex flex-col gap-2">
          <div className="flex items-center gap-2 text-sm">
            <StatusBadge status={call.status} />
            <span className="text-muted-foreground">Started: {new Date(call.createdAt).toLocaleString()}</span>
          </div>
          <div className="text-sm text-muted-foreground">Duration: <span className="font-semibold">{call.duration ? `${Math.floor(call.duration / 60)}m ${call.duration % 60}s` : "N/A"}</span></div>
          <div className="text-sm text-muted-foreground">Sentiment: <span className="font-semibold">{call.sentiment ?? "N/A"}</span></div>
          <div className="text-sm text-muted-foreground">Description: {call.description || "No description."}</div>
        </div>
        <div className="bg-white dark:bg-gray-900 p-6 rounded-2xl border border-border shadow flex flex-col gap-2">
          <div className="font-semibold mb-1 flex items-center gap-2"><Users className="w-4 h-4" /> Participants</div>
          <ul className="text-sm">
            {call.participants && call.participants.length > 0 ? (
              call.participants.map((p: any) => (
                <li key={p.id} className="mb-1">{p.name} {p.email && <span className="text-muted-foreground">({p.email})</span>}</li>
              ))
            ) : (
              <li>No participants listed.</li>
            )}
          </ul>
        </div>
      </div>
      <div className="mb-8">
        <div className="font-semibold mb-2 flex items-center gap-2"><Smile className="w-4 h-4" /> Insights & Sentiment</div>
        <div className="bg-white dark:bg-gray-900 p-4 rounded-2xl border border-border shadow text-sm">
          {/* Placeholder for insights */}
          {call.insights && call.insights.length > 0 ? (
            <ul className="list-disc pl-5">
              {call.insights.map((insight: any) => (
                <li key={insight.id}><span className="font-semibold">[{insight.type}]</span> {insight.content}</li>
              ))}
            </ul>
          ) : (
            <div className="text-muted-foreground">No insights yet.</div>
          )}
        </div>
      </div>
      <div className="mb-8">
        <div className="font-semibold mb-2 flex items-center gap-2"><FileText className="w-4 h-4" /> Transcript</div>
        <div className="bg-white dark:bg-gray-900 p-4 rounded-2xl border border-border shadow text-sm min-h-[80px]">
          {/* Placeholder for transcript */}
          {call.transcript ? call.transcript : <span className="text-muted-foreground">Transcript will appear here during/after the call.</span>}
        </div>
      </div>
      <div className="mb-8">
        <div className="font-semibold mb-2 flex items-center gap-2"><FileText className="w-4 h-4" /> Call Notes</div>
        <div className="bg-white dark:bg-gray-900 p-4 rounded-2xl border border-border shadow text-sm">
          <p className="text-muted-foreground mb-3">
            Notes are now available in the call interface. Join the call to access collaborative note-taking features.
          </p>
          {isCallActive && (
            <button
              onClick={handleJoinCall}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-semibold"
            >
              Join Call to Access Notes
            </button>
          )}
        </div>
      </div>
      
      {/* Modals */}
      <AlertModal
        isOpen={alertModal.isOpen}
        onClose={alertModal.close}
        message={alertMessage}
        type="success"
      />
      
      <ConfirmModal
        isOpen={confirmModal.isOpen}
        onClose={confirmModal.close}
        onConfirm={() => confirmAction?.()}
        message="Are you sure you want to delete this call? This action cannot be undone."
        title="Delete Call"
        confirmText="Delete"
        cancelText="Cancel"
        type="danger"
      />
    </div>
  );
}