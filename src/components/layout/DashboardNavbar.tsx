"use client";

import { useState, useEffect, createContext, useContext } from "react";
import Link from "next/link";
import { useSession, signOut } from "next-auth/react";
import { Button } from "@/components/ui/button";
import { 
  Phone, 
  Menu, 
  X, 
  User, 
  Settings, 
  LogOut, 
  Bell, 
  Search,
  BarChart3,
  Calendar,
  ChevronDown,
  Plus,
} from "lucide-react";
import { useRouter, usePathname } from "next/navigation";
import { ConfirmModal, useModal } from "@/components/ui/modal";

// Notification context
const NotificationContext = createContext<any>(null);

export function useNotifications() {
  return useContext(NotificationContext);
}

export function NotificationProvider({ children }: { children: React.ReactNode }) {
  const [notifications, setNotifications] = useState<any[]>([]);

  useEffect(() => {
    // Only run on client side
    const saved = localStorage.getItem("notifications");
    if (saved) {
      setNotifications(JSON.parse(saved));
    }
  }, []);

  useEffect(() => {
    // Only run on client side
    localStorage.setItem("notifications", JSON.stringify(notifications));
  }, [notifications]);

  function clearNotifications() {
    setNotifications([]);
  }

  return (
    <NotificationContext.Provider value={{ notifications, clearNotifications }}>
      {children}
    </NotificationContext.Provider>
  );
}

export function DashboardNavbar() {
  const { data: session } = useSession();
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isProfileDropdownOpen, setIsProfileDropdownOpen] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [pendingInvites, setPendingInvites] = useState<any[]>([]);
  const [pendingDeleteRequests, setPendingDeleteRequests] = useState<any[]>([]);
  const [loadingNotifications, setLoadingNotifications] = useState(false);
  const [notificationError, setNotificationError] = useState("");
  const [mounted, setMounted] = useState(false);
  
  // Call creation modal states
  const [showCreateCallModal, setShowCreateCallModal] = useState(false);
  const [callTitle, setCallTitle] = useState('');
  const [callDescription, setCallDescription] = useState('');
  const [creatingCall, setCreatingCall] = useState(false);
  
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    setMounted(true);
  }, []);

  async function fetchOrgNotifications() {
    setLoadingNotifications(true);
    setNotificationError("");
    try {
      const res = await fetch('/api/organization/me');
      if (res.ok) {
        const data = await res.json();
        setPendingInvites(data.pendingInvites || []);
        setPendingDeleteRequests(data.pendingDeleteRequests || []);
      } else {
        setNotificationError('Failed to load notifications');
      }
    } catch (err) {
      setNotificationError('Failed to load notifications');
    } finally {
      setLoadingNotifications(false);
    }
  }

  useEffect(() => {
    if (mounted && session?.user?.id) {
      fetchOrgNotifications();
    }
  }, [mounted, session?.user?.id]);

  const handleSignOut = () => {
    signOut({ callbackUrl: "/" });
  };

  const handleCreateCall = async () => {
    if (!callTitle.trim()) {
      alert('Please enter a call title');
      return;
    }
    
    setCreatingCall(true);
    try {
      const res = await fetch('/api/call/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          title: callTitle.trim(), 
          description: callDescription.trim() 
        }),
      });
      
      const data = await res.json();
      if (data.redirectUrl) {
        setShowCreateCallModal(false);
        setCallTitle('');
        setCallDescription('');
        window.location.href = data.redirectUrl;
      } else {
        alert('Failed to create call');
      }
    } catch (err) {
      console.error('Failed to create call:', err);
      alert('Failed to create call');
    } finally {
      setCreatingCall(false);
    }
  };

  const navigationItems = [
    { href: "/dashboard", label: "Dashboard", icon: BarChart3 },
    { href: "/calls", label: "Calls", icon: Phone },
    { href: "/calendar", label: "Calendar", icon: Calendar },
    { href: "/dashboard/organization", label: "Organization", icon: Settings },
  ];

  const isActiveRoute = (href: string) => {
    if (href === "/dashboard") {
      return pathname === "/dashboard";
    }
    return pathname.startsWith(href);
  };

  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        isScrolled
          ? "bg-background/95 backdrop-blur-md border-b border-border shadow-sm"
          : "bg-background/80 backdrop-blur-md border-b border-border"
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <div
            className="flex items-center space-x-2"
            onClick={() => router.push("/dashboard")}
          >
            <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
              <Phone className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              InsightCall
            </span>
          </div>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-1">
            {navigationItems.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center space-x-2 px-4 py-2 rounded-lg transition-all duration-200 ${
                    isActiveRoute(item.href)
                      ? "bg-primary/10 text-primary border border-primary/20"
                      : "text-foreground/70 hover:text-foreground hover:bg-muted/50"
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span className="font-medium">{item.label}</span>
                </Link>
              );
            })}
          </div>

          {/* Desktop Right Side */}
          <div className="hidden md:flex items-center space-x-3">
            {/* Search */}
            <Button variant="ghost" size="icon" className="relative">
              <Search className="w-4 h-4" />
            </Button>

            {/* New Call Button */}
            <Button 
              size="sm" 
              className="flex items-center space-x-2 bg-blue-600 hover:bg-blue-700 text-white"
              onClick={() => setShowCreateCallModal(true)}
            >
              <Plus className="w-4 h-4" />
              <span>Start New Call</span>
            </Button>

            {/* Notifications */}
            <div className="relative notifications-dropdown">
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setShowNotifications(v => !v)}
                className="relative"
              >
                <Bell className="w-4 h-4" />
                {mounted && (pendingDeleteRequests.length > 0 || pendingInvites.length > 0) && (
                  <span className="absolute -top-1 -right-1 w-2 h-2 bg-red-500 rounded-full"></span>
                )}
              </Button>

              {/* AnimatePresence removed */}
              {showNotifications && mounted && (
                <div
                  className="absolute right-0 mt-2 w-96 bg-white dark:bg-gray-900 border border-border rounded-xl shadow-lg z-50 p-4"
                >
                  <div className="font-bold mb-2">Notifications</div>
                  {loadingNotifications ? (
                    <div className="text-muted-foreground">Loading...</div>
                  ) : notificationError ? (
                    <div className="text-red-600">{notificationError}</div>
                  ) : (
                    <>
                      {/* Org Invites */}
                      <div className="mb-4">
                        <div className="font-semibold mb-1">Organization Invites</div>
                        {pendingInvites.length === 0 ? (
                          <div className="text-muted-foreground">No organization invites.</div>
                        ) : (
                          <ul className="space-y-2">
                            {pendingInvites.map((invite: any) => (
                              <li key={invite.id} className="flex items-center justify-between gap-2 bg-blue-50 dark:bg-blue-950/30 rounded-lg p-3">
                                <div>
                                  <div className="font-semibold">{invite.organization?.name || 'Unknown Org'}</div>
                                  <div className="text-xs text-muted-foreground">Invited by: {invite.invitedBy || invite.organization?.domain}</div>
                                </div>
                                <button
                                  className="px-3 py-1 bg-green-600 text-white rounded-lg hover:bg-green-700 text-xs font-semibold"
                                  onClick={async () => {
                                    setLoadingNotifications(true);
                                    setNotificationError("");
                                    try {
                                      await fetch("/api/organization/accept-invite", {
                                        method: "POST",
                                        headers: { "Content-Type": "application/json" },
                                        body: JSON.stringify({ organizationId: invite.organizationId }),
                                      });
                                      await fetchOrgNotifications();
                                    } catch (err) {
                                      setNotificationError('Failed to accept invite');
                                    } finally {
                                      setLoadingNotifications(false);
                                    }
                                  }}
                                >Accept</button>
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>
                      {/* Delete Requests */}
                      <div>
                        <div className="font-semibold mb-1">Pending Delete Requests</div>
                        {pendingDeleteRequests.length === 0 ? (
                          <div className="text-muted-foreground">No pending delete requests.</div>
                        ) : (
                          <ul className="space-y-3">
                            {pendingDeleteRequests.map((req) => (
                              <li key={req.id} className="flex items-center justify-between gap-2 bg-blue-50 dark:bg-blue-950/30 rounded-lg p-3">
                                <div>
                                  <div className="font-semibold">{req.call?.title || 'Untitled Call'}</div>
                                  <div className="text-xs text-muted-foreground">Requested by: {req.user?.name || req.user?.email}</div>
                                </div>
                                <div className="flex gap-2">
                                  <button
                                    className="px-3 py-1 bg-green-600 text-white rounded-lg hover:bg-green-700 text-xs font-semibold"
                                    onClick={async () => {
                                      setLoadingNotifications(true);
                                      setNotificationError("");
                                      try {
                                        await fetch(`/api/call/${req.callId}`, { method: 'DELETE' });
                                        await fetchOrgNotifications();
                                        // Redirect after successful delete
                                        if (pathname.includes('/calendar')) {
                                          router.push('/calendar');
                                        } else {
                                          router.push('/calls');
                                        }
                                      } catch (err) {
                                        setNotificationError('Failed to approve delete');
                                      } finally {
                                        setLoadingNotifications(false);
                                      }
                                    }}
                                  >Approve</button>
                                  <button
                                    className="px-3 py-1 bg-red-600 text-white rounded-lg hover:bg-red-700 text-xs font-semibold"
                                    onClick={async () => {
                                      setLoadingNotifications(true);
                                      setNotificationError("");
                                      try {
                                        await fetch(`/api/call/delete-request/${req.id}`, { method: 'PATCH', body: JSON.stringify({ status: 'REJECTED' }), headers: { 'Content-Type': 'application/json' } });
                                        await fetchOrgNotifications();
                                      } catch (err) {
                                        setNotificationError('Failed to reject delete');
                                      } finally {
                                        setLoadingNotifications(false);
                                      }
                                    }}
                                  >Reject</button>
                                </div>
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>
                    </>
                  )}
                </div>
              )}
            </div>

            {/* Profile Dropdown */}
            <div className="relative profile-dropdown">
              <Button
                variant="ghost"
                onClick={() => setIsProfileDropdownOpen(!isProfileDropdownOpen)}
                className="flex items-center space-x-2 h-10 px-3"
              >
                <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
                  <User className="w-4 h-4 text-white" />
                </div>
                <div className="hidden lg:block text-left">
                  <p className="text-sm font-medium">{mounted ? (session?.user?.name || "User") : "User"}</p>
                  <p className="text-xs text-muted-foreground">{mounted ? session?.user?.email : ""}</p>
                </div>
                <ChevronDown className="w-4 h-4" />
              </Button>

              {/* AnimatePresence removed */}
              {isProfileDropdownOpen && mounted && (
                <div
                  className="absolute right-0 mt-2 w-64 bg-card border border-border rounded-xl shadow-lg overflow-hidden"
                >
                  <div className="p-4 border-b border-border">
                    <p className="font-semibold">{session?.user?.name}</p>
                    <p className="text-sm text-muted-foreground">{session?.user?.email}</p>
                    <p className="text-xs text-muted-foreground capitalize mt-1">
                      Role: {session?.user?.role}
                    </p>
                  </div>
                  <div className="p-2">
                    <Link
                      href="/settings/account"
                      className="flex items-center space-x-3 w-full px-3 py-2 text-sm text-foreground/80 hover:text-foreground hover:bg-muted/50 rounded-lg transition-colors"
                      onClick={() => setIsProfileDropdownOpen(false)}
                    >
                      <User className="w-4 h-4" />
                      <span>Profile</span>
                    </Link>
                    <Link
                      href="/settings"
                      className="flex items-center space-x-3 w-full px-3 py-2 text-sm text-foreground/80 hover:text-foreground hover:bg-muted/50 rounded-lg transition-colors"
                      onClick={() => setIsProfileDropdownOpen(false)}
                    >
                      <Settings className="w-4 h-4" />
                      <span>Settings</span>
                    </Link>
                    <div className="border-t border-border my-2"></div>
                    <button
                      onClick={handleSignOut}
                      className="flex items-center space-x-3 w-full px-3 py-2 text-sm text-red-600 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-950/20 rounded-lg transition-colors"
                    >
                      <LogOut className="w-4 h-4" />
                      <span>Sign Out</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Mobile Menu Button */}
          <div className="md:hidden">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            >
              {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </Button>
          </div>
        </div>

        {/* Mobile Menu */}
        {/* AnimatePresence removed */}
        {isMobileMenuOpen && (
          <div
            className="md:hidden overflow-hidden"
          >
            <div className="bg-background/95 backdrop-blur-md border-t border-border">
              <div className="px-4 py-4 space-y-2">
                {/* User Info */}
                <div className="p-3 bg-muted/30 rounded-lg mb-4">
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
                      <User className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <p className="font-semibold">{session?.user?.name}</p>
                      <p className="text-sm text-muted-foreground">{session?.user?.email}</p>
                    </div>
                  </div>
                </div>

                {/* Navigation Items */}
                {navigationItems.map((item) => {
                  const Icon = item.icon;
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      className={`flex items-center space-x-3 px-3 py-3 rounded-lg transition-all duration-200 ${
                        isActiveRoute(item.href)
                          ? "bg-primary/10 text-primary border border-primary/20"
                          : "text-foreground/80 hover:text-foreground hover:bg-muted/50"
                      }`}
                      onClick={() => setIsMobileMenuOpen(false)}
                    >
                      <Icon className="w-5 h-5" />
                      <span className="font-medium">{item.label}</span>
                    </Link>
                  );
                })}

                {/* Quick Actions */}
                <div className="pt-4 space-y-3 border-t border-border">
                  <Button className="w-full justify-start h-12" asChild>
                    <Link href="/calls/new" onClick={() => setIsMobileMenuOpen(false)}>
                      <Plus className="w-4 h-4 mr-2" />
                      New Call
                    </Link>
                  </Button>
                  <Button variant="outline" className="w-full justify-start h-12" asChild>
                    <Link href="/settings" onClick={() => setIsMobileMenuOpen(false)}>
                      <Settings className="w-4 h-4 mr-2" />
                      Settings
                    </Link>
                  </Button>
                  <Button 
                    variant="outline" 
                    className="w-full justify-start h-12 text-red-600 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-950/20"
                    onClick={handleSignOut}
                  >
                    <LogOut className="w-4 h-4 mr-2" />
                    Sign Out
                  </Button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Create Call Modal */}
      {showCreateCallModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center" style={{ paddingTop: '200px' }}>
          <div className="bg-white dark:bg-gray-900 rounded-lg p-6 w-full max-w-md mx-4 max-h-[calc(100vh-264px)] overflow-y-auto">
            <h2 className="text-xl font-bold mb-4">Create New Call</h2>
            
            <div className="space-y-4">
              <div>
                <label htmlFor="callTitle" className="block text-sm font-medium mb-2">
                  Call Title *
                </label>
                <input
                  id="callTitle"
                  type="text"
                  value={callTitle}
                  onChange={(e) => setCallTitle(e.target.value)}
                  placeholder="Enter call title"
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-800 dark:text-white"
                  autoFocus
                />
              </div>
              
              <div>
                <label htmlFor="callDescription" className="block text-sm font-medium mb-2">
                  Description (optional)
                </label>
                <textarea
                  id="callDescription"
                  value={callDescription}
                  onChange={(e) => setCallDescription(e.target.value)}
                  placeholder="Enter call description"
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-800 dark:text-white resize-none"
                />
              </div>
            </div>
            
            <div className="flex gap-3 mt-6">
              <Button
                variant="outline"
                onClick={() => {
                  setShowCreateCallModal(false);
                  setCallTitle('');
                  setCallDescription('');
                }}
                disabled={creatingCall}
                className="flex-1"
              >
                Cancel
              </Button>
              <Button
                onClick={handleCreateCall}
                disabled={creatingCall || !callTitle.trim()}
                className="flex-1 bg-blue-600 hover:bg-blue-700 text-white"
              >
                {creatingCall ? 'Creating...' : 'Create Call'}
              </Button>
            </div>
          </div>
        </div>
      )}
    </nav>
  );
} 