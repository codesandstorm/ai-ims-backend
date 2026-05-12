import { useState, useEffect } from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import NotificationPanel from '../components/NotificationPanel';
import { alertService } from '../services/alertService';
import {
  LayoutDashboard,
  Package,
  ArrowLeftRight,
  BarChart3,
  LogOut,
  Menu,
  X,
  ChevronRight,
  Boxes,
  Bell,
  User,
  Truck,
  FileText,
  Users,
  Warehouse,
  MessageSquare,
} from 'lucide-react';

const navItems = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Overview', group: 'Main' },
  { to: '/inventory', icon: Package, label: 'Inventory', group: 'Main' },
  { to: '/transactions', icon: ArrowLeftRight, label: 'Transactions', group: 'Main' },
  { to: '/analytics', icon: BarChart3, label: 'Analytics', group: 'Main' },
  { to: '/chatbot', icon: MessageSquare, label: 'AI Assistant', group: 'Main' },
  { to: '/suppliers', icon: Truck, label: 'Suppliers', group: 'Operations' },
  { to: '/purchase-orders', icon: FileText, label: 'Purchase Orders', group: 'Operations' },
  { to: '/warehouse', icon: Warehouse, label: 'Warehouse', group: 'Operations' },
  { to: '/users', icon: Users, label: 'Users', group: 'Admin' },
];

export default function DashboardLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [alertCount, setAlertCount] = useState(0);
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    alertService.getUnreadCount()
      .then((data) => setAlertCount(data?.count || 0))
      .catch(() => {});
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const groups = ['Main', 'Operations', 'Admin'];

  return (
    <div className="flex h-screen overflow-hidden bg-[#0F1117]">
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed lg:static inset-y-0 left-0 z-50 w-[240px] flex flex-col bg-[#0F1117] border-r border-white/[0.06] transition-transform duration-300 lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Logo */}
        <div className="flex items-center gap-3 px-5 h-16 border-b border-white/[0.06] shrink-0">
          <div className="flex items-center justify-center w-9 h-9 rounded-xl gradient-brand shadow-lg shadow-brand-500/20">
            <Boxes className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-sm font-bold tracking-tight text-white">AI-IMS</h1>
            <p className="text-[10px] text-surface-200/40 tracking-wider uppercase">Inventory System</p>
          </div>
          <button
            onClick={() => setSidebarOpen(false)}
            className="ml-auto lg:hidden p-1.5 rounded-lg hover:bg-white/[0.06] transition cursor-pointer"
          >
            <X className="w-4 h-4 text-surface-200/60" />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-3 py-4 overflow-y-auto">
          {groups.map((group) => {
            const groupItems = navItems.filter((i) => i.group === group);
            if (groupItems.length === 0) return null;
            return (
              <div key={group} className="mb-4">
                <p className="px-3 mb-2 text-[10px] font-semibold tracking-widest text-surface-200/30 uppercase">
                  {group}
                </p>
                <div className="space-y-0.5">
                  {groupItems.map((item) => (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      onClick={() => setSidebarOpen(false)}
                      className={({ isActive }) =>
                        `flex items-center gap-3 px-3 py-2 rounded-lg text-[13px] font-medium transition-all duration-150 group ${
                          isActive
                            ? 'bg-brand-600/15 text-brand-400 border-l-2 border-brand-500'
                            : 'text-surface-200/50 hover:text-white hover:bg-white/[0.04] border-l-2 border-transparent'
                        }`
                      }
                    >
                      <item.icon className="w-[16px] h-[16px] shrink-0" />
                      <span>{item.label}</span>
                      <ChevronRight className="w-3 h-3 ml-auto opacity-0 group-hover:opacity-100 transition-opacity" />
                    </NavLink>
                  ))}
                </div>
              </div>
            );
          })}
        </nav>

        {/* User Section */}
        <div className="p-3 border-t border-white/[0.06] shrink-0">
          <div className="flex items-center gap-3 px-3 py-2">
            <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-brand-500/10 border border-brand-500/20">
              <User className="w-3.5 h-3.5 text-brand-400" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-[11px] font-medium text-white truncate">
                {user?.email || 'Manager'}
              </p>
              <p className="text-[10px] text-surface-200/40">Administrator</p>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Bar */}
        <header className="h-14 flex items-center justify-between px-4 sm:px-6 border-b border-white/[0.06] bg-[#0F1117]/80 backdrop-blur-xl shrink-0 z-30">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-lg hover:bg-white/[0.06] transition cursor-pointer"
            >
              <Menu className="w-5 h-5 text-surface-200/60" />
            </button>
            <div className="hidden sm:block">
              <h2 className="text-[13px] font-semibold text-white">Welcome back</h2>
              <p className="text-[11px] text-surface-200/40">Here&rsquo;s your inventory overview</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setNotifOpen(true)}
              className="relative p-2 rounded-lg hover:bg-white/[0.06] transition cursor-pointer"
            >
              <Bell className="w-[18px] h-[18px] text-surface-200/50" />
              {alertCount > 0 && (
                <span className="absolute top-1.5 right-1.5 min-w-[16px] h-4 flex items-center justify-center px-1 text-[9px] font-bold bg-red-500 text-white rounded-full ring-2 ring-[#0F1117]">
                  {alertCount > 9 ? '9+' : alertCount}
                </span>
              )}
            </button>
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium text-surface-200/60 hover:text-red-400 hover:bg-red-500/10 border border-transparent hover:border-red-500/20 transition-all cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6">
          <div className="animate-fade-in">
            <Outlet />
          </div>
        </main>
      </div>

      {/* Notification Panel */}
      <NotificationPanel isOpen={notifOpen} onClose={() => setNotifOpen(false)} />
    </div>
  );
}
