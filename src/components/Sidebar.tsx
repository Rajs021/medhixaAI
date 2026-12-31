import React from 'react';
import {
  BarChart3,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Compass,
  Cpu,
  Download,
  Film,
  Globe,
  History,
  Home,
  Languages,
  Map,
  MessageSquare,
  PlaySquare,
  Route,
  Settings,
  Shield,
  Sparkles,
  Users,
  X,
} from 'lucide-react';
import { NavSection } from '../types/medhixa';

interface SidebarProps {
  activeNav: NavSection;
  onNavigate: (nav: NavSection) => void;
  collapsed: boolean;
  onToggleCollapse: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  isAdmin?: boolean;
}

const NAV_ITEMS: { id: NavSection; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'home', label: 'Home', icon: Home },
  { id: 'explore', label: 'Explore Concepts', icon: Compass },
  { id: 'workspace', label: 'AI Learning', icon: Sparkles },
  { id: 'demos', label: 'Interactive Demos', icon: Cpu },
  { id: 'video-studio', label: 'AI Video Studio', icon: Film },
  { id: 'resources', label: 'Resource Discovery', icon: Globe },
  { id: 'collaborative', label: 'Collaborative Learning', icon: Users },
  { id: 'youtube', label: 'YouTube Learning', icon: PlaySquare },
  { id: 'doubt', label: 'Doubt Assistant', icon: MessageSquare },
  { id: 'translator', label: 'Terminology Translator', icon: Languages },
  { id: 'concept-map', label: 'Concept Maps', icon: Map },
  { id: 'library', label: 'My Library', icon: BookOpen },
  { id: 'recent', label: 'Recently Watched', icon: History },
  { id: 'downloads', label: 'Downloads', icon: Download },
  { id: 'paths', label: 'Learning Paths', icon: Route },
  { id: 'progress', label: 'Progress Dashboard', icon: BarChart3 },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export const Sidebar: React.FC<SidebarProps> = ({
  activeNav,
  onNavigate,
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
  isAdmin = false,
}) => {
  const items = isAdmin
    ? [...NAV_ITEMS, { id: 'admin' as NavSection, label: 'Admin Dashboard', icon: Shield }]
    : NAV_ITEMS;
  const renderNavList = (isMobile: boolean) => (
    <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1" aria-label="Primary Navigation">
      {items.map((item) => {
        const Icon = item.icon;
        const isActive =
          activeNav === item.id || (activeNav === 'customize' && item.id === 'workspace');
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => {
              onNavigate(item.id);
              if (isMobile) onCloseMobile();
            }}
            title={collapsed && !isMobile ? item.label : undefined}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
              isActive
                ? 'bg-[#EEF2FF] text-[#4F46E5]'
                : 'text-[#475569] hover:bg-[#F8FAFC] hover:text-[#0F172A]'
            }`}
          >
            <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-[#4F46E5]' : 'text-[#64748B]'}`} />
            {(!collapsed || isMobile) && <span className="truncate">{item.label}</span>}
          </button>
        );
      })}
    </nav>
  );

  return (
    <>
      {/* Desktop collapsible sidebar */}
      <aside
        className={`hidden lg:flex flex-col bg-white border-r border-[#E2E8F0] shrink-0 transition-all duration-200 ${
          collapsed ? 'w-[72px]' : 'w-[252px]'
        }`}
      >
        <div className="h-16 px-4 border-b border-[#E2E8F0] flex items-center justify-between">
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="flex items-center gap-2.5 text-left cursor-pointer"
          >
            <div className="w-9 h-9 rounded-xl bg-[#4F46E5] flex items-center justify-center shrink-0">
              <svg viewBox="0 0 24 24" className="w-5 h-5 text-white" fill="none" stroke="currentColor" strokeWidth="2.2">
                <path d="M4 19V5l8 7 8-7v14" strokeLinecap="round" strokeLinejoin="round" />
                <circle cx="12" cy="17" r="2" fill="currentColor" />
              </svg>
            </div>
            {!collapsed && (
              <span className="font-display text-lg font-bold tracking-tight text-[#0F172A]">
                MEDHIXA
              </span>
            )}
          </button>
          <button
            type="button"
            onClick={onToggleCollapse}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className="p-1.5 rounded-lg text-[#64748B] hover:text-[#0F172A] hover:bg-[#F8FAFC] transition-colors cursor-pointer"
          >
            {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          </button>
        </div>

        {renderNavList(false)}

        {!collapsed && (
          <div className="p-4 border-t border-[#E2E8F0]">
            <p className="text-xs font-medium text-[#0F172A]">Don&apos;t just learn. Understand.</p>
            <p className="text-xs text-[#64748B] mt-0.5">English · Telugu · Hindi</p>
          </div>
        )}
      </aside>

      {/* Mobile slide-over drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/25 backdrop-blur-[1px]"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-72 max-w-[85vw] bg-white h-full border-r border-[#E2E8F0] flex flex-col">
            <div className="h-16 px-4 border-b border-[#E2E8F0] flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-[#4F46E5] flex items-center justify-center">
                  <svg viewBox="0 0 24 24" className="w-4 h-4 text-white" fill="none" stroke="currentColor" strokeWidth="2.2">
                    <path d="M4 19V5l8 7 8-7v14" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </div>
                <span className="font-display text-base font-bold text-[#0F172A]">MEDHIXA</span>
              </div>
              <button
                type="button"
                onClick={onCloseMobile}
                aria-label="Close navigation menu"
                className="p-2 rounded-lg text-[#64748B] hover:bg-[#F8FAFC] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            {renderNavList(true)}
          </aside>
        </div>
      )}
    </>
  );
};
