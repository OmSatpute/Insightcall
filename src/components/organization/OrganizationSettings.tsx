export default function OrganizationSettings({ organization }: { organization: any }) {
  if (!organization) return null;
  const memberCount = organization.members?.length || 0;
  const userRole = organization.members?.find((m: any) => m.user.id === organization.currentUserId)?.role || "MEMBER";

  return (
    <div className="bg-card border border-border rounded-xl p-6">
      <h2 className="text-xl font-semibold mb-4">Organization Settings</h2>
      
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-muted-foreground mb-1">Organization Name</label>
          <p className="text-lg font-semibold">{organization.name}</p>
        </div>
        
        {organization.description && (
          <div>
            <label className="block text-sm font-medium text-muted-foreground mb-1">Description</label>
            <p className="text-foreground">{organization.description}</p>
          </div>
        )}
        
        {organization.domain && (
          <div>
            <label className="block text-sm font-medium text-muted-foreground mb-1">Email Domain</label>
            <p className="text-foreground">@{organization.domain}</p>
          </div>
        )}
        
        <div>
          <label className="block text-sm font-medium text-muted-foreground mb-1">Members</label>
          <p className="text-foreground">{memberCount} member{memberCount !== 1 ? 's' : ''}</p>
        </div>
        
        <div>
          <label className="block text-sm font-medium text-muted-foreground mb-1">Your Role</label>
          <p className="text-foreground capitalize">{userRole.toLowerCase()}</p>
        </div>
        
        <div>
          <label className="block text-sm font-medium text-muted-foreground mb-1">Created</label>
          <p className="text-foreground">{new Date(organization.createdAt).toLocaleDateString()}</p>
        </div>
      </div>
      
      {/* TODO: Add edit/delete buttons for admins/owners */}
      <div className="mt-6 pt-4 border-t border-border">
        <p className="text-sm text-muted-foreground">Organization management features coming soon...</p>
      </div>
    </div>
  );
} 