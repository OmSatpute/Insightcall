"use client";

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { Building2, Users, Mail } from 'lucide-react';

export default function CreateOrganizationPage() {
  const { data: session } = useSession();
  const router = useRouter();
  const [formData, setFormData] = useState({
    name: '',
    description: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    console.log('Creating organization with:', formData);
    setLoading(true);
    setError('');

    try {
      const res = await fetch('/api/organization/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });
      
      console.log('Organization creation response status:', res.status);
      
      if (res.ok) {
        const data = await res.json();
        console.log('Organization created successfully:', data);
        // Force a page refresh to update the dashboard state
        window.location.href = '/dashboard';
      } else {
        const data = await res.json();
        console.error('Organization creation failed:', data);
        setError(data.error || 'Failed to create organization');
      }
    } catch (err) {
      console.error('Organization creation error:', err);
      setError('Failed to create organization');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto py-8 px-4">
      <div className="text-center mb-8">
        <Building2 className="w-12 h-12 mx-auto mb-4 text-blue-500" />
        <h1 className="text-3xl font-bold mb-2">Create Organization</h1>
        <p className="text-muted-foreground">
          Start your own organization and invite team members to collaborate on calls.
        </p>
      </div>

      <div className="bg-white dark:bg-gray-900 p-6 rounded-2xl border border-border shadow">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label htmlFor="name" className="block text-sm font-medium mb-2">
              Organization Name *
            </label>
            <input
              id="name"
              type="text"
              required
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="w-full px-3 py-2 rounded border border-border bg-background"
              placeholder="Enter organization name"
            />
          </div>

          <div>
            <label htmlFor="description" className="block text-sm font-medium mb-2">
              Description
            </label>
            <textarea
              id="description"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="w-full px-3 py-2 rounded border border-border bg-background min-h-[100px]"
              placeholder="Describe your organization (optional)"
            />
          </div>



          {error && (
            <div className="text-red-600 text-sm bg-red-50 dark:bg-red-900/20 p-3 rounded">
              {error}
            </div>
          )}

          <div className="flex gap-3">
            <button
              type="submit"
              disabled={loading}
              className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-semibold disabled:opacity-60"
            >
              {loading ? 'Creating...' : 'Create Organization'}
            </button>
            <button
              type="button"
              onClick={() => router.back()}
              className="px-4 py-2 bg-muted text-foreground rounded-lg border border-border"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
} 