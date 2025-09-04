"use client";
import { useState, useEffect } from "react";
import { ConfirmModal, useModal } from "@/components/ui/modal";

export default function OrganizationMembers({ organization }: { organization: any }) {
  if (!organization) return null;
  const members = organization.members || [];
  const [showInviteForm, setShowInviteForm] = useState(false);
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteRole, setInviteRole] = useState("MEMBER");
  const [inviteLoading, setInviteLoading] = useState(false);
  const [inviteError, setInviteError] = useState("");
  const [inviteSuccess, setInviteSuccess] = useState("");
  const [removingMemberId, setRemovingMemberId] = useState<string | null>(null);
  const [showEditModal, setShowEditModal] = useState(false);
  const [currentUserRole, setCurrentUserRole] = useState<string | null>(null);
  
  // Modal state
  const confirmModal = useModal();
  const [confirmAction, setConfirmAction] = useState<(() => void) | null>(null);

  useEffect(() => {
    // Always use the membership for the current user
    const current = members.find((m: any) => m.user.id === organization.currentUserId);
    setCurrentUserRole(current?.role || null);
  }, [members, organization.currentUserId]);

  // Permission helpers
  function canEditOrRemove(target: any) {
    if (!currentUserRole) return false;
    if (currentUserRole === 'OWNER') return target.role !== 'OWNER' && target.user.id !== organization.currentUserId;
    if (currentUserRole === 'ADMIN') return target.role === 'MEMBER' && target.user.id !== organization.currentUserId;
    return false;
  }
  function canInvite() {
    return currentUserRole === 'OWNER' || currentUserRole === 'ADMIN';
  }

  async function handleInvite(e: React.FormEvent) {
    e.preventDefault();
    setInviteLoading(true);
    setInviteError("");
    setInviteSuccess("");
    try {
      const res = await fetch("/api/organization/invite", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          organizationId: organization.id,
          email: inviteEmail,
          role: inviteRole,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to send invite");
      setInviteSuccess("Invite sent successfully!");
      setInviteEmail("");
      setInviteRole("MEMBER");
      setShowInviteForm(false);
      // Refetch org data after inviting
      window.location.reload();
    } catch (err: any) {
      setInviteError(err.message || "Something went wrong");
    } finally {
      setInviteLoading(false);
    }
  }

  async function handleRemoveMember(memberId: string, isSelf = false) {
    if (isSelf) {
      // For self-removal, proceed directly
      setRemovingMemberId(memberId);
      try {
        await fetch("/api/organization/remove-member", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ organizationId: organization.id, memberId }),
        });
        window.location.replace('/dashboard/organization');
      } finally {
        setRemovingMemberId(null);
      }
    } else {
      // For removing other members, show confirmation
      setConfirmAction(() => async () => {
        setRemovingMemberId(memberId);
        try {
          await fetch("/api/organization/remove-member", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ organizationId: organization.id, memberId }),
          });
          window.location.reload();
        } finally {
          setRemovingMemberId(null);
        }
      });
      confirmModal.open();
    }
  }

  async function handleChangeRole(memberId: string, newRole: string) {
    setRemovingMemberId(memberId + '-role');
    try {
      await fetch("/api/organization/change-role", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ organizationId: organization.id, memberId, newRole }),
      });
      window.location.reload();
    } finally {
      setRemovingMemberId(null);
    }
  }

  async function handleLeaveOrganization() {
    await handleRemoveMember(organization.currentUserId, true);
  }

  return (
    <div className="bg-card border border-border rounded-xl p-6">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-semibold">Organization Members</h2>
        <button
          onClick={() => setShowEditModal(true)}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          Edit Members
        </button>
      </div>

      {/* Edit Members Modal */}
      {showEditModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-40">
          <div className="bg-white dark:bg-gray-900 rounded-xl p-6 w-full max-w-lg shadow-lg">
            <h3 className="text-lg font-semibold mb-4">Manage Members</h3>
            {/* Invite Form only for OWNER/ADMIN */}
            {canInvite() && (
              <div className="mb-6 p-4 bg-muted/30 rounded-lg">
                <h4 className="font-semibold mb-3">Invite New Member</h4>
                <form onSubmit={handleInvite} className="space-y-3">
                  <div>
                    <label className="block text-sm font-medium mb-1">Email Address</label>
                    <input
                      type="email"
                      value={inviteEmail}
                      onChange={(e) => setInviteEmail(e.target.value)}
                      className="w-full px-3 py-2 border border-border rounded-lg bg-background"
                      required
                      placeholder="colleague@company.com"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">Role</label>
                    <select
                      value={inviteRole}
                      onChange={(e) => setInviteRole(e.target.value)}
                      className="w-full px-3 py-2 border border-border rounded-lg bg-white dark:bg-gray-800 text-black dark:text-white"
                    >
                      <option value="MEMBER">Member</option>
                      <option value="ADMIN">Admin</option>
                      {currentUserRole === 'OWNER' && <option value="OWNER">Owner</option>}
                    </select>
                  </div>
                  {inviteError && <div className="text-red-600 text-sm">{inviteError}</div>}
                  {inviteSuccess && <div className="text-green-600 text-sm">{inviteSuccess}</div>}
                  <div className="flex space-x-3">
                    <button
                      type="submit"
                      disabled={inviteLoading}
                      className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50"
                    >
                      {inviteLoading ? "Sending..." : "Send Invite"}
                    </button>
                  </div>
                </form>
              </div>
            )}
            {/* The rest of the modal (member list, leave button, etc.) is always visible */}
            <div className="space-y-3 mb-4">
              {members.map((member: any) => (
                <div key={member.id} className="flex items-center justify-between p-2 bg-muted/30 rounded-lg">
                  <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
                      <span className="text-white font-semibold text-sm">
                        {member.user.name?.charAt(0) || member.user.email.charAt(0).toUpperCase()}
                      </span>
                    </div>
                    <div>
                      <p className="font-medium">{member.user.name || "Unnamed User"}</p>
                      <p className="text-xs text-muted-foreground">{member.user.email}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={`inline-block px-2 py-1 rounded-full text-xs font-medium ${
                      member.role === 'OWNER' ? 'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400' :
                      member.role === 'ADMIN' ? 'bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-400' :
                      'bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-400'
                    }`}>
                      {member.role}
                    </span>
                    {canEditOrRemove(member) && (
                      <select
                        className="ml-2 px-2 py-1 rounded border text-xs bg-white dark:bg-gray-800 text-black dark:text-white"
                        value={member.role}
                        onChange={e => handleChangeRole(member.id, e.target.value)}
                        disabled={removingMemberId === member.id + '-role'}
                      >
                        <option value="MEMBER">Member</option>
                        <option value="ADMIN">Admin</option>
                        {currentUserRole === 'OWNER' && <option value="OWNER">Owner</option>}
                      </select>
                    )}
                    {canEditOrRemove(member) && (
                      <button
                        className="px-2 py-1 bg-red-500 text-white rounded hover:bg-red-600 text-xs disabled:opacity-50"
                        onClick={() => handleRemoveMember(member.id)}
                        disabled={removingMemberId === member.id}
                      >
                        {removingMemberId === member.id ? 'Removing...' : 'Remove'}
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
            <div className="flex justify-between items-center">
              <button
                className="px-4 py-2 bg-gray-200 text-gray-700 rounded hover:bg-gray-300"
                onClick={() => setShowEditModal(false)}
              >
                Close
              </button>
              <button
                className="px-4 py-2 bg-red-500 text-white rounded hover:bg-red-600"
                onClick={handleLeaveOrganization}
              >
                Leave Organization
              </button>
            </div>
          </div>
        </div>
      )}
      
      {members.length === 0 ? (
        <p className="text-muted-foreground">No members found.</p>
      ) : (
        <div className="space-y-3">
          {members.map((member: any) => (
            <div key={member.id} className="flex items-center justify-between p-3 bg-muted/30 rounded-lg">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
                  <span className="text-white font-semibold text-sm">
                    {member.user.name?.charAt(0) || member.user.email.charAt(0).toUpperCase()}
                  </span>
                </div>
                <div>
                  <p className="font-medium">{member.user.name || "Unnamed User"}</p>
                  <p className="text-sm text-muted-foreground">{member.user.email}</p>
                </div>
              </div>
              <div className="text-right">
                <span className={`inline-block px-2 py-1 rounded-full text-xs font-medium ${
                  member.role === 'OWNER' ? 'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400' :
                  member.role === 'ADMIN' ? 'bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-400' :
                  'bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-400'
                }`}>
                  {member.role}
                </span>
                <p className="text-xs text-muted-foreground mt-1">
                  Joined {new Date(member.joinedAt).toLocaleDateString()}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
      
      {/* TODO: Add promote/demote/remove functionality */}
      <div className="mt-6 pt-4 border-t border-border">
        <p className="text-sm text-muted-foreground">Member management features coming soon...</p>
      </div>
      
      {/* Confirmation Modal */}
      <ConfirmModal
        isOpen={confirmModal.isOpen}
        onClose={confirmModal.close}
        onConfirm={() => confirmAction?.()}
        message="Are you sure you want to remove this member?"
        title="Remove Member"
        confirmText="Remove"
        cancelText="Cancel"
        type="danger"
      />
    </div>
  );
} 