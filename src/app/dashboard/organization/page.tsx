"use client";
import { useSession } from "next-auth/react";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import OrganizationSettings from "@/components/organization/OrganizationSettings";
import OrganizationMembers from "@/components/organization/OrganizationMembers";
import OrganizationCreate from "@/components/organization/OrganizationCreate";
import OrganizationJoin from "@/components/organization/OrganizationJoin";
import { Button } from "@/components/ui/button";

export default function OrganizationPage() {
  const { data: session } = useSession();
  const router = useRouter();
  const [userOrg, setUserOrg] = useState<any>(null);
  const [pendingInvites, setPendingInvites] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showCreate, setShowCreate] = useState(false);
  const [showJoin, setShowJoin] = useState(false);

  async function refetchOrganization() {
    if (!session?.user?.id) return;
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/organization/me");
      if (res.ok) {
        const data = await res.json();
        setUserOrg(data.organization ? {
          ...data.organization,
          currentUserId: session.user.id,
        } : null);
        setPendingInvites(data.pendingInvites || []);
      } else if (res.status === 404) {
        setUserOrg(null);
        setPendingInvites([]);
      } else {
        setError("Failed to fetch organization");
      }
    } catch (err) {
      setError("Failed to fetch organization");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    refetchOrganization();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session?.user?.id]);

  useEffect(() => {
    if (!loading && !userOrg && !showCreate && !showJoin && pendingInvites.length === 0) {
      router.replace("/dashboard/organization");
    }
  }, [loading, userOrg, showCreate, showJoin, pendingInvites, router]);

  async function handleAcceptInvite(orgId: string) {
    await fetch("/api/organization/accept-invite", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ organizationId: orgId }),
    });
    window.location.reload();
  }

  if (loading) {
    return (
      <div className="max-w-3xl mx-auto py-8">
        <h1 className="text-3xl font-bold mb-6">Organization Management</h1>
        <div className="text-center">
          <div className="w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-muted-foreground">Loading organization...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-3xl mx-auto py-8">
        <h1 className="text-3xl font-bold mb-6">Organization Management</h1>
        <div className="text-red-600 text-center">{error}</div>
      </div>
    );
  }

  // If user has a pending invite but no active org, just show the create/join UI (no yellow box)
  if (!userOrg && pendingInvites.length > 0) {
    if (showCreate) {
      return <OrganizationCreate onSuccess={refetchOrganization} onCancel={() => setShowCreate(false)} />;
    }
    if (showJoin) {
      return <OrganizationJoin onSuccess={refetchOrganization} onCancel={() => setShowJoin(false)} />;
    }
    return (
      <div className="max-w-3xl mx-auto py-8">
        <h1 className="text-3xl font-bold mb-6">Organization Management</h1>
        <div className="text-center">
          <p className="text-muted-foreground mb-6">
            You are not part of any organization yet.
          </p>
          <div className="space-y-4">
            <button
              className="w-full max-w-md bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors"
              onClick={() => { setShowCreate(true); setShowJoin(false); }}
            >
              Create Organization
            </button>
            <div className="text-center text-muted-foreground">or</div>
            <button
              className="w-full max-w-md border border-gray-300 text-gray-700 px-6 py-3 rounded-lg hover:bg-gray-50 transition-colors"
              onClick={() => { setShowJoin(true); setShowCreate(false); }}
            >
              Join Organization
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto py-8">
      <h1 className="text-3xl font-bold mb-6">Organization Management</h1>
      <OrganizationSettings organization={userOrg} />
      <div className="mt-8">
        <OrganizationMembers organization={userOrg} />
      </div>
    </div>
  );
} 