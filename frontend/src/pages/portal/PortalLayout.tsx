import React, { useMemo, useState } from 'react';
import { Link, NavLink, Navigate, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  FolderKanban,
  Layers,
  Users,
  BookOpen,
  UserCircle,
  KeyRound,
  Settings,
  Bell,
  Search,
  Menu,
  X,
  ArrowLeft,
  ChevronDown,
  Check,
  Briefcase,
  LogOut,
} from 'lucide-react';
import { useLabData } from '@/src/hooks/useLabData';
import { Logo } from '@/src/components/common/Logo';
import { ResearcherPortrait } from '@/src/components/common/ResearcherPortrait';
import { Breadcrumbs, BreadcrumbItem } from '@/src/components/common/Breadcrumbs';

const SIDEBAR_LINKS = [
  { label: 'Overview', to: '/portal', icon: LayoutDashboard, end: true },
  { label: 'Research Projects', to: '/portal/projects', icon: FolderKanban },
  { label: 'Research Domains', to: '/portal/research-areas', icon: Layers },
  { label: 'Researchers', to: '/portal/researchers', icon: Users },
  { label: 'Organizational Roles', to: '/portal/organizational-roles', icon: Briefcase },
  { label: 'Publications', to: '/portal/publications', icon: BookOpen },
  { label: 'My Profile', to: '/portal/profile', icon: UserCircle },
  { label: 'Change Password', to: '/portal/change-password', icon: KeyRound },
  { label: 'Settings', to: '/portal/settings', icon: Settings },
];

const DEMO_USERS = [
  { id: 'res-henrik', label: 'Dr. Henrik Lindqvist', roleNote: 'Admin · All Permissions' },
  { id: 'res-amara', label: 'Dr. Amara Okafor', roleNote: 'Researchers · Create Domains & Projects' },
  { id: 'res-samuel', label: 'Samuel Chen', roleNote: 'Members · Request to Join Projects' },
];

export function PortalLayout() {
  const {
    currentUser,
    isAuthenticated,
    setCurrentUserId,
    logoutUser,
    notifications,
    markNotificationRead,
    markAllNotificationsRead,
    projects,
    researchers,
    publications,
    joinRequests,
    canManageJoinRequests,
    getProjectById,
  } = useLabData();

  const location = useLocation();
  const navigate = useNavigate();

  const handleSignOut = () => {
    setProfileMenuOpen(false);
    setSidebarOpen(false);
    logoutUser();
    navigate('/login', { replace: true });
  };

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [quickQuery, setQuickQuery] = useState('');

  const unreadCount = notifications.filter((n) => !n.read).length;
  const actionableJoinRequestsCount = useMemo(
    () =>
      joinRequests.filter(
        (jr) => jr.status === 'Pending' && canManageJoinRequests(jr.projectId)
      ).length,
    [joinRequests, canManageJoinRequests]
  );

  const breadcrumbs = useMemo<BreadcrumbItem[]>(() => {
    const parts = location.pathname.replace(/^\/portal\/?/, '').split('/').filter(Boolean);
    const items: BreadcrumbItem[] = [{ label: 'Research Portal', to: '/portal' }];
    if (parts.length === 0) return items;

    const first = parts[0];
    const map: Record<string, string> = {
      projects: 'Research Projects',
      'research-areas': 'Research Domains',
      researchers: 'Researchers',
      'organizational-roles': 'Organizational Roles',
      publications: 'Publications',
      profile: 'My Profile',
      'change-password': 'Change Password',
      settings: 'Settings',
    };
    items.push({
      label: map[first] ?? first,
      to: parts.length > 1 ? `/portal/${first}` : undefined,
    });
    if (parts[1]) {
      const proj = getProjectById(parts[1]);
      items.push({ label: proj ? proj.code : parts[1] });
    }
    return items;
  }, [location.pathname, getProjectById]);

  const quickResults = useMemo(() => {
    const q = quickQuery.trim().toLowerCase();
    if (q.length < 2) return [];
    const projMatches = projects
      .filter((p) => p.title.toLowerCase().includes(q) || p.code.toLowerCase().includes(q))
      .slice(0, 3)
      .map((p) => ({ label: p.title, sub: p.code, to: `/portal/projects/${p.id}` }));
    const resMatches = researchers
      .filter((r) => r.name.toLowerCase().includes(q))
      .slice(0, 2)
      .map((r) => ({ label: r.name, sub: r.professionalTitle, to: `/researchers/${r.slug}` }));
    const pubMatches = publications
      .filter((p) => p.title.toLowerCase().includes(q))
      .slice(0, 2)
      .map((p) => ({ label: p.title, sub: `${p.type} · ${p.year}`, to: `/portal/publications` }));
    return [...projMatches, ...resMatches, ...pubMatches];
  }, [quickQuery, projects, researchers, publications]);

  const sidebarContent = (
    <div className="flex flex-col h-full bg-white border-r border-[#E3E7E3]">
      <div className="h-[64px] px-5 flex items-center justify-between border-b border-[#E3E7E3]">
        <Logo to="/portal" compact />
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          aria-label="Close portal menu"
          className="lg:hidden p-1.5 rounded-[6px] text-[#69736D] hover:bg-[#F0F2EF]"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Role indicator */}
      <div className="px-5 py-4 border-b border-[#E3E7E3] bg-[#F6F7F5]/70">
        <div className="flex items-center gap-3">
          <ResearcherPortrait researcher={currentUser} size="sm" />
          <div className="min-w-0">
            <p className="text-sm font-medium text-[#28312D] truncate">{currentUser.name}</p>
            <p className="text-[11px] font-medium text-[#24352F] mt-0.5 truncate">
              System Role: {currentUser.systemGroup}
            </p>
          </div>
        </div>
      </div>

      <nav aria-label="Portal navigation" className="flex-1 p-3 space-y-0.5 overflow-y-auto">
        {SIDEBAR_LINKS.map((item) => {
          const Icon = item.icon;
          const showBadge =
            item.to === '/portal/projects' && actionableJoinRequestsCount > 0;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                `flex items-center justify-between gap-2 px-3 py-2 rounded-[8px] text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-[#24352F] text-white'
                    : 'text-[#69736D] hover:text-[#28312D] hover:bg-[#F0F2EF]'
                }`
              }
            >
              <span className="flex items-center gap-3 min-w-0">
                <Icon className="w-4 h-4 shrink-0" strokeWidth={1.75} />
                <span className="truncate">{item.label}</span>
              </span>
              {showBadge && (
                <span className="text-[11px] font-mono tabular-nums px-1.5 py-0.5 rounded-[4px] bg-[#E9EEEA] text-[#24352F]">
                  {actionableJoinRequestsCount}
                </span>
              )}
            </NavLink>
          );
        })}
      </nav>

      <div className="p-4 border-t border-[#E3E7E3] space-y-1">
        <Link
          to="/"
          className="flex items-center gap-2 px-3 py-2 rounded-[8px] text-xs font-medium text-[#69736D] hover:text-[#24352F] hover:bg-[#F0F2EF] transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Return to Public Site</span>
        </Link>
        <button
          type="button"
          onClick={handleSignOut}
          className="w-full flex items-center gap-2 px-3 py-2 rounded-[8px] text-xs font-medium text-[#69736D] hover:text-[#7A3333] hover:bg-[#F5EBEB]/60 transition-colors"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }

  return (
    <div className="min-h-screen bg-[#F6F7F5] text-[#28312D] flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-[256px] shrink-0 sticky top-0 h-screen">
        {sidebarContent}
      </aside>

      {/* Mobile Sidebar Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-[#24352F]/30"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="relative w-[272px] max-w-[85vw] h-full z-10">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 h-[64px] bg-white/95 backdrop-blur-sm border-b border-[#E3E7E3] px-4 sm:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open portal navigation"
              className="lg:hidden p-2 rounded-[8px] border border-[#E3E7E3] text-[#28312D] hover:bg-[#F0F2EF]"
            >
              <Menu className="w-4 h-4" />
            </button>
            <div className="hidden sm:block truncate">
              <Breadcrumbs items={breadcrumbs} />
            </div>
          </div>

          <div className="flex items-center gap-2.5 sm:gap-3">
            {/* Global Portal Quick Search */}
            <div className="relative hidden md:block w-64">
              <Search className="w-3.5 h-3.5 text-[#8A928D] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={quickQuery}
                onChange={(e) => setQuickQuery(e.target.value)}
                placeholder="Quick jump (projects, people)..."
                aria-label="Quick search portal"
                className="w-full h-9 pl-8 pr-3 bg-[#F6F7F5] border border-[#E3E7E3] rounded-[8px] text-xs text-[#28312D] placeholder:text-[#8A928D] focus:bg-white focus:border-[#24352F] focus:outline-none"
              />
              {quickResults.length > 0 && (
                <div className="absolute right-0 mt-1.5 w-80 bg-white border border-[#E3E7E3] rounded-[10px] shadow-md py-1.5 z-40">
                  {quickResults.map((res, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => {
                        setQuickQuery('');
                        navigate(res.to);
                      }}
                      className="w-full text-left px-3.5 py-2 hover:bg-[#F6F7F5] transition-colors"
                    >
                      <p className="text-xs font-medium text-[#28312D] truncate">{res.label}</p>
                      <p className="text-[11px] text-[#69736D] truncate">{res.sub}</p>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Notifications */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setNotifOpen((v) => !v);
                  setProfileMenuOpen(false);
                }}
                aria-label="Open notifications"
                className="relative w-9 h-9 rounded-[8px] border border-[#E3E7E3] bg-white hover:bg-[#F0F2EF] flex items-center justify-center text-[#28312D] transition-colors"
              >
                <Bell className="w-4 h-4" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 px-1 min-w-[16px] h-4 rounded-[4px] bg-[#24352F] text-white text-[10px] font-mono tabular-nums flex items-center justify-center">
                    {unreadCount}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 mt-2 w-80 bg-white border border-[#E3E7E3] rounded-[12px] shadow-md z-40 overflow-hidden">
                  <div className="px-4 py-3 border-b border-[#E3E7E3] flex items-center justify-between">
                    <span className="text-xs font-semibold text-[#28312D]">Notifications</span>
                    {unreadCount > 0 && (
                      <button
                        type="button"
                        onClick={markAllNotificationsRead}
                        className="text-[11px] font-medium text-[#24352F] hover:underline"
                      >
                        Mark all read
                      </button>
                    )}
                  </div>
                  <div className="divide-y divide-[#E3E7E3] max-h-72 overflow-y-auto">
                    {notifications.map((n) => (
                      <button
                        key={n.id}
                        type="button"
                        onClick={() => {
                          markNotificationRead(n.id);
                          setNotifOpen(false);
                          navigate(n.link);
                        }}
                        className={`w-full text-left px-4 py-3 hover:bg-[#F6F7F5] transition-colors ${
                          !n.read ? 'bg-[#E9EEEA]/40' : ''
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <p className="text-xs font-medium text-[#28312D]">{n.title}</p>
                          <span className="text-[10px] text-[#8A928D] whitespace-nowrap">
                            {n.timestamp}
                          </span>
                        </div>
                        <p className="text-xs text-[#69736D] mt-0.5 leading-snug">{n.detail}</p>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Profile & Simulated Role Switcher */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setProfileMenuOpen((v) => !v);
                  setNotifOpen(false);
                }}
                className="inline-flex items-center gap-2 h-9 pl-2 pr-2.5 rounded-[8px] border border-[#E3E7E3] bg-white hover:bg-[#F0F2EF] transition-colors"
              >
                <span className="w-6 h-6 rounded-[5px] bg-[#24352F] text-white text-[10px] font-mono flex items-center justify-center">
                  {currentUser.initials}
                </span>
                <span className="hidden sm:inline text-xs font-medium text-[#28312D] max-w-[130px] truncate">
                  {currentUser.name}
                </span>
                <ChevronDown className="w-3.5 h-3.5 text-[#69736D]" />
              </button>

              {profileMenuOpen && (
                <div className="absolute right-0 mt-2 w-72 bg-white border border-[#E3E7E3] rounded-[12px] shadow-md z-40 overflow-hidden">
                  <div className="px-4 py-3 border-b border-[#E3E7E3]">
                    <p className="text-xs font-semibold text-[#28312D]">{currentUser.name}</p>
                    <p className="text-[11px] text-[#69736D] truncate">
                      {currentUser.professionalTitle}
                    </p>
                  </div>
                  <div className="p-2 border-b border-[#E3E7E3]">
                    <p className="px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-[#8A928D]">
                      Switch System Role
                    </p>
                    {DEMO_USERS.map((u) => {
                      const active = u.id === currentUser.id;
                      return (
                        <button
                          key={u.id}
                          type="button"
                          onClick={() => {
                            setCurrentUserId(u.id);
                            setProfileMenuOpen(false);
                          }}
                          className={`w-full text-left px-2.5 py-2 rounded-[6px] flex items-center justify-between gap-2 text-xs transition-colors ${
                            active ? 'bg-[#E9EEEA] text-[#24352F]' : 'hover:bg-[#F6F7F5]'
                          }`}
                        >
                          <div>
                            <p className="font-medium text-[#28312D]">{u.label}</p>
                            <p className="text-[11px] text-[#69736D]">{u.roleNote}</p>
                          </div>
                          {active && <Check className="w-3.5 h-3.5 text-[#24352F]" />}
                        </button>
                      );
                    })}
                  </div>
                  <div className="p-2">
                    <Link
                      to="/portal/profile"
                      onClick={() => setProfileMenuOpen(false)}
                      className="block px-2.5 py-1.5 rounded-[6px] text-xs font-medium text-[#28312D] hover:bg-[#F6F7F5]"
                    >
                      Edit My Profile
                    </Link>
                    <Link
                      to="/portal/change-password"
                      onClick={() => setProfileMenuOpen(false)}
                      className="block px-2.5 py-1.5 rounded-[6px] text-xs font-medium text-[#28312D] hover:bg-[#F6F7F5]"
                    >
                      Change Password
                    </Link>
                    <Link
                      to="/"
                      onClick={() => setProfileMenuOpen(false)}
                      className="block px-2.5 py-1.5 rounded-[6px] text-xs text-[#69736D] hover:bg-[#F6F7F5]"
                    >
                      Exit to Public Website
                    </Link>
                    <button
                      type="button"
                      onClick={handleSignOut}
                      className="w-full text-left px-2.5 py-1.5 rounded-[6px] text-xs font-medium text-[#7A3333] hover:bg-[#F5EBEB]/70"
                    >
                      Sign Out
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        <main className="flex-1 p-5 sm:p-8 max-w-[1320px] w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
