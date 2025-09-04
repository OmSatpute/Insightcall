"use client";

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { Users, Mail, Key } from 'lucide-react';

export default function JoinOrganizationPage() {
  const { data: session } = useSession();
  const router = useRouter();
  const [inviteCode, setInviteCode] = useState('');
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleJoinByCode = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

    try {
      const res = await fetch('/api/organization/join', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ inviteCode }),
      });

      if (res.ok) {
        setSuccess('Successfully joined organization! Redirecting...');
        setTimeout(() => {
          // Force a page refresh to update the dashboard state
          window.location.href = '/dashboard';
        }, 2000);
      } else {
        const data = await res.json();
        setError(data.error || 'Failed to join organization');
      }
    } catch (err) {
      setError('Failed to join organization');
    } finally {
      setLoading(false);
    }
  };

  const handleRequestInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

    try {
      const res = await fetch('/api/organization/request-invite', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });

      if (res.ok) {
        setSuccess('Invitation request sent! Check your email for updates.');
      } else {
        const data = await res.json();
        setError(data.error || 'Failed to send invitation request');
      }
    } catch (err) {
      setError('Failed to send invitation request');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto py-8 px-4">
      <div className="text-center mb-8">
        <Users className="w-12 h-12 mx-auto mb-4 text-blue-500" />
        <h1 className="text-3xl font-bold mb-2">Join Organization</h1>
        <p className="text-muted-foreground">
          Join an existing organization using an invitation code or request an invitation.
        </p>
      </div>

      <div className="space-y-6">
        {/* Join by Invite Code */}
        <div className="bg-white dark:bg-gray-900 p-6 rounded-2xl border border-border shadow">
          <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
            <Key className="w-5 h-5" />
            Join with Invite Code
          </h2>
          <form onSubmit={handleJoinByCode} className="space-y-4">
            <div>
              <label htmlFor="inviteCode" className="block text-sm font-medium mb-2">
                Invitation Code *
              </label>
              <input
                id="inviteCode"
                type="text"
                required
                value={inviteCode}
                onChange={(e) => setInviteCode(e.target.value)}
                className="w-full px-3 py-2 rounded border border-border bg-background"
                placeholder="Enter invitation code"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-semibold disabled:opacity-60"
            >
              {loading ? 'Joining...' : 'Join Organization'}
            </button>
          </form>
        </div>

        {/* Request Invitation */}
        <div className="bg-white dark:bg-gray-900 p-6 rounded-2xl border border-border shadow">
          <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
            <Mail className="w-5 h-5" />
            Request Invitation
          </h2>
          <form onSubmit={handleRequestInvite} className="space-y-4">
            <div>
              <label htmlFor="email" className="block text-sm font-medium mb-2">
                Organization Email *
              </label>
              <input
                id="email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3 py-2 rounded border border-border bg-background"
                placeholder="Enter organization contact email"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full px-4 py-2 bg-muted text-foreground rounded-lg border border-border font-semibold disabled:opacity-60"
            >
              {loading ? 'Sending...' : 'Request Invitation'}
            </button>
          </form>
        </div>

        {error && (
          <div className="text-red-600 text-sm bg-red-50 dark:bg-red-900/20 p-3 rounded">
            {error}
          </div>
        )}

        {success && (
          <div className="text-green-600 text-sm bg-green-50 dark:bg-green-900/20 p-3 rounded">
            {success}
          </div>
        )}

        <div className="text-center">
          <button
            onClick={() => router.back()}
            className="px-4 py-2 text-muted-foreground hover:text-foreground transition-colors"
          >
            ← Back to Dashboard
          </button>
        </div>
      </div>
    </div>
  );
} 