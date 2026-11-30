import React, { useState } from 'react';
import { Bell, CloudOff, Menu, Mic, MicOff, Search, Settings, Sparkles, WifiOff } from 'lucide-react';
import { useSpeechRecognition } from '../hooks/useSpeechRecognition';
import { ApiStatusSnapshot, AppNotification, Language, NavSection, UserSettings } from '../types/medhixa';

interface HeaderProps {
  onOpenMobileMenu: () => void;
  onSearchTopic: (query: string) => void;
  notifications: AppNotification[];
  onMarkNotificationsRead: () => void;
  settings: UserSettings;
  onNavigate: (nav: NavSection) => void;
  language: Language;
  apiStatus: ApiStatusSnapshot;
  onRetryConnection: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  onOpenMobileMenu,
  onSearchTopic,
  notifications,
  onMarkNotificationsRead,
  settings,
  onNavigate,
  language,
  apiStatus,
  onRetryConnection,
}) => {
  const [query, setQuery] = useState('');
  const [notifOpen, setNotifOpen] = useState(false);
  const speech = useSpeechRecognition(language);

  const unreadCount = notifications.filter((n) => !n.read).length;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;
    onSearchTopic(query.trim());
  };

  const handleVoiceClick = () => {
    if (speech.isListening) {
      speech.stopListening();
      return;
    }
    speech.startListening((transcript) => {
      setQuery(transcript);
      onSearchTopic(transcript);
    });
  };

  return (
    <header className="sticky top-0 z-30 h-16 bg-white border-b border-[#E2E8F0] px-4 lg:px-6 flex items-center justify-between gap-4">
      <div className="flex items-center gap-3 flex-1 max-w-2xl">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Open menu"
          className="lg:hidden p-2 rounded-lg text-[#475569] hover:bg-[#F8FAFC] cursor-pointer"
        >
          <Menu className="w-5 h-5" />
        </button>

        <form onSubmit={handleSubmit} className="relative flex-1 flex items-center gap-2">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search any concept, question, or technical term..."
              aria-label="Global topic search"
              className="w-full pl-10 pr-10 py-2 text-sm bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl text-[#0F172A] placeholder:text-[#64748B] focus:bg-white focus:outline-none focus:border-[#4F46E5] transition-colors"
            />
            <button
              type="button"
              onClick={handleVoiceClick}
              title={speech.isSupported ? 'Voice search' : 'Voice input unsupported in this browser'}
              aria-label="Voice search"
              className={`absolute right-2 top-1/2 -translate-y-1/2 p-1.5 rounded-lg transition-colors cursor-pointer ${
                speech.isListening
                  ? 'bg-[#FDF2F8] text-[#EC4899]'
                  : 'text-[#64748B] hover:text-[#4F46E5] hover:bg-[#EEF2FF]'
              }`}
            >
              {speech.isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
            </button>
          </div>
          <button
            type="submit"
            className="hidden sm:inline-flex items-center px-4 py-2 text-sm font-medium rounded-xl bg-[#4F46E5] text-white hover:bg-[#4338CA] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Understand
          </button>
        </form>
      </div>

      {speech.error && (
        <div className="hidden md:block text-xs text-[#B45309] bg-[#FFFBEB] border border-[#FDE68A] px-3 py-1.5 rounded-lg max-w-xs truncate">
          {speech.error}
        </div>
      )}

      <div className="flex items-center gap-2 shrink-0">
        <button
          type="button"
          onClick={onRetryConnection}
          title={
            apiStatus.mode === 'online-ai'
              ? 'Online AI Mode active (click to refresh)'
              : apiStatus.mode === 'offline-demo'
              ? 'Offline Demo Mode active (click to re-check AI server)'
              : 'Backend Unavailable (click to retry connection)'
          }
          className={`hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
            apiStatus.mode === 'online-ai'
              ? 'bg-[#F0FDFA] border-[#99F6E4] text-[#0F766E]'
              : apiStatus.mode === 'offline-demo'
              ? 'bg-[#EEF2FF] border-[#C7D2FE] text-[#4338CA]'
              : 'bg-[#FFFBEB] border-[#FDE68A] text-[#B45309]'
          }`}
        >
          {apiStatus.mode === 'online-ai' && <Sparkles className="w-3.5 h-3.5" />}
          {apiStatus.mode === 'offline-demo' && <CloudOff className="w-3.5 h-3.5" />}
          {apiStatus.mode === 'backend-unavailable' && <WifiOff className="w-3.5 h-3.5" />}
          <span>
            {apiStatus.mode === 'online-ai'
              ? 'Online AI'
              : apiStatus.mode === 'offline-demo'
              ? 'Offline Demo'
              : 'Backend Offline'}
          </span>
        </button>

        <div className="relative">
          <button
            type="button"
            onClick={() => {
              const next = !notifOpen;
              setNotifOpen(next);
              if (next && unreadCount > 0) {
                onMarkNotificationsRead();
              }
            }}
            aria-label="Notifications"
            className="relative p-2 rounded-xl text-[#475569] hover:bg-[#F8FAFC] hover:text-[#0F172A] transition-colors cursor-pointer"
          >
            <Bell className="w-5 h-5" />
            {unreadCount > 0 && (
              <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#4F46E5]" />
            )}
          </button>

          {notifOpen && (
            <div className="absolute right-0 mt-2 w-80 bg-white border border-[#E2E8F0] rounded-2xl shadow-lg p-3 z-50">
              <div className="flex items-center justify-between pb-2 mb-2 border-b border-[#E2E8F0]">
                <span className="text-sm font-semibold text-[#0F172A]">Notifications</span>
                <button
                  type="button"
                  onClick={() => setNotifOpen(false)}
                  className="text-xs text-[#64748B] hover:text-[#0F172A] cursor-pointer"
                >
                  Close
                </button>
              </div>
              <div className="space-y-2 max-h-64 overflow-y-auto">
                {notifications.length === 0 ? (
                  <p className="text-xs text-[#64748B] py-4 text-center">No notifications yet.</p>
                ) : (
                  notifications.map((n) => (
                    <div key={n.id} className="p-2.5 rounded-xl bg-[#F8FAFC] text-xs">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-[#0F172A]">{n.title}</span>
                        <span className="text-[#64748B] shrink-0">{n.timestamp}</span>
                      </div>
                      <p className="text-[#475569] mt-1">{n.detail}</p>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={() => onNavigate('settings')}
          aria-label="Settings"
          title="Settings"
          className="p-2 rounded-xl text-[#475569] hover:bg-[#F8FAFC] hover:text-[#0F172A] transition-colors cursor-pointer"
        >
          <Settings className="w-5 h-5" />
        </button>

        <button
          type="button"
          onClick={() => onNavigate('progress')}
          className="flex items-center gap-2.5 pl-2 pr-3 py-1.5 rounded-xl hover:bg-[#F8FAFC] transition-colors cursor-pointer"
        >
          <div className="w-8 h-8 rounded-full bg-[#EEF2FF] text-[#4F46E5] font-display font-bold text-xs flex items-center justify-center">
            {settings.learnerName.slice(0, 2).toUpperCase()}
          </div>
          <div className="hidden md:block text-left">
            <p className="text-xs font-semibold text-[#0F172A] leading-tight">{settings.learnerName}</p>
            <p className="text-[11px] text-[#64748B] leading-tight">{settings.learnerTrack}</p>
          </div>
        </button>
      </div>
    </header>
  );
};
