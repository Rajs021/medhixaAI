import React, { useEffect, useState } from 'react';
import { AILearningWorkspace } from './components/AILearningWorkspace';
import { AdminDashboardView } from './components/AdminDashboardView';
import { AuthModal } from './components/AuthModal';
import { CollaborativeLearningView } from './components/CollaborativeLearningView';
import { ConceptMapView } from './components/ConceptMapView';
import { DoubtAssistantView } from './components/DoubtAssistantView';
import { ExploreConceptsView } from './components/ExploreConceptsView';
import { Header } from './components/Header';
import { HomeDashboard } from './components/HomeDashboard';
import { InteractiveDemosView } from './components/InteractiveDemosView';
import { ResourceDiscoveryView } from './components/ResourceDiscoveryView';
import { VideoStudioView } from './components/VideoStudioView';
import {
  DownloadsView,
  exportLessonAsMarkdown,
  LearningPathsView,
  MyLibraryView,
  ProgressDashboardView,
  RecentlyWatchedView,
  SettingsView,
} from './components/LibraryViews';
import { Sidebar } from './components/Sidebar';
import { TerminologyTranslatorView } from './components/TerminologyTranslatorView';
import { TopicCustomizationView } from './components/TopicCustomizationView';
import { YouTubeLearningView } from './components/YouTubeLearningView';
import {
  analyzeQuery,
  checkAiHealth,
  clearConnectionError,
  generateLesson,
  subscribeConnectionStatus,
} from './services/api';
import {
  getInitialSeedLessons,
  loadDownloads,
  loadLearningPaths,
  loadNotifications,
  loadPersonalNotes,
  loadSavedVisuals,
  loadSettings,
  loadStudyMinutes,
  resetAllDemoData,
  saveDownloads,
  saveLearningPaths,
  saveLessons,
  saveNotifications,
  savePersonalNotes,
  saveSavedVisuals,
  saveSettings,
  saveStudyMinutes,
} from './services/storage';
import {
  ApiStatusSnapshot,
  AppNotification,
  CustomizationConfig,
  DiagramBlueprint,
  DownloadedPack,
  Language,
  LearningPath,
  LessonExperience,
  NavSection,
  PersonalNote,
  SavedVisual,
  StudentUser,
  SubjectCategory,
  TopicAnalysis,
  UserSettings,
} from './types/medhixa';
import { authApi } from './services/backend';

export default function App() {
  const [activeNav, setActiveNav] = useState<NavSection>('home');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [apiStatus, setApiStatus] = useState<ApiStatusSnapshot>({
    mode: 'offline-demo',
    aiConfigured: false,
    lastError: null,
    lastErrorCode: null,
  });

  const [lessons, setLessons] = useState<LessonExperience[]>(() => getInitialSeedLessons());
  const [activeLessonId, setActiveLessonId] = useState<string>(() => getInitialSeedLessons()[0]?.id || '');
  const [downloads, setDownloads] = useState<DownloadedPack[]>(() => loadDownloads());
  const [savedVisuals, setSavedVisuals] = useState<SavedVisual[]>(() => loadSavedVisuals());
  const [personalNotes, setPersonalNotes] = useState<PersonalNote[]>(() => loadPersonalNotes());
  const [learningPaths, setLearningPaths] = useState<LearningPath[]>(() => loadLearningPaths());
  const [settings, setSettings] = useState<UserSettings>(() => loadSettings());
  const [notifications, setNotifications] = useState<AppNotification[]>(() => loadNotifications());
  const [studyMinutes, setStudyMinutes] = useState<number>(() => loadStudyMinutes());

  const [pendingAnalysis, setPendingAnalysis] = useState<TopicAnalysis | null>(null);
  const [exploreInitialCategory, setExploreInitialCategory] = useState<SubjectCategory | 'All'>('All');
  const [isAnalyzingQuery, setIsAnalyzingQuery] = useState(false);
  const [isGeneratingLesson, setIsGeneratingLesson] = useState(false);
  const [generationStage, setGenerationStage] = useState('');
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [currentUser, setCurrentUser] = useState<StudentUser | null>(null);
  const [authModalOpen, setAuthModalOpen] = useState(false);

  useEffect(() => {
    const unsubscribe = subscribeConnectionStatus(setApiStatus);
    checkAiHealth();
    authApi
      .me()
      .then((res) => setCurrentUser(res.user))
      .catch(() => setCurrentUser(null));
    return unsubscribe;
  }, []);

  // Increment active study minutes gently when user is in the workspace
  useEffect(() => {
    if (activeNav !== 'workspace') return;
    const timer = setInterval(() => {
      setStudyMinutes((prev) => {
        const next = prev + 1;
        saveStudyMinutes(next);
        return next;
      });
    }, 60000);
    return () => clearInterval(timer);
  }, [activeNav]);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3200);
  };

  const pushNotification = (title: string, detail: string) => {
    const next: AppNotification[] = [
      {
        id: `notif-${Date.now()}`,
        title,
        detail,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        read: false,
      },
      ...notifications,
    ];
    setNotifications(next);
    saveNotifications(next);
  };

  const activeLesson = lessons.find((l) => l.id === activeLessonId) || lessons[0] || null;

  const handleSearchTopic = async (query: string) => {
    if (!query.trim()) return;
    setIsAnalyzingQuery(true);
    const analysis = await analyzeQuery(query.trim());
    setIsAnalyzingQuery(false);
    setPendingAnalysis(analysis);
    setActiveNav('customize');
  };

  const handleGenerateLesson = async (config: CustomizationConfig) => {
    setIsGeneratingLesson(true);
    const stages = [
      'Stage 1/5: Analyzing concept & objectives...',
      `Stage 2/5: Writing ${config.language} educational script...`,
      `Stage 3/5: Adapting ${config.genre} narrative...`,
      'Stage 4/5: Building storyboard & visual schematics...',
      'Stage 5/5: Compiling notes, quiz & flashcards...',
    ];
    let stageIdx = 0;
    setGenerationStage(stages[0]);
    const stageTimer = setInterval(() => {
      stageIdx = Math.min(stages.length - 1, stageIdx + 1);
      setGenerationStage(stages[stageIdx]);
    }, 900);

    const newLesson = await generateLesson(config);
    clearInterval(stageTimer);
    setIsGeneratingLesson(false);
    setGenerationStage('');

    const updated = [newLesson, ...lessons];
    setLessons(updated);
    saveLessons(updated);
    setActiveLessonId(newLesson.id);
    setActiveNav('workspace');
    pushNotification(
      `Lesson Ready: ${newLesson.title}`,
      `Created in ${config.language} (${config.genre}) with ${newLesson.scenes.length} interactive scenes.`
    );
  };

  const handleUpdateLesson = (updatedLesson: LessonExperience) => {
    const next = lessons.map((l) =>
      l.id === updatedLesson.id ? { ...updatedLesson, lastAccessedAt: new Date().toISOString() } : l
    );
    setLessons(next);
    saveLessons(next);
  };

  const handleOpenLesson = (lesson: LessonExperience) => {
    const touched = { ...lesson, lastAccessedAt: new Date().toISOString() };
    const rest = lessons.filter((l) => l.id !== lesson.id);
    const reordered = [touched, ...rest];
    setLessons(reordered);
    saveLessons(reordered);
    setActiveLessonId(lesson.id);
    setActiveNav('workspace');
  };

  const handleSwitchWorkspaceLanguage = async (lesson: LessonExperience, newLanguage: Language) => {
    const nextConfig: CustomizationConfig = {
      ...lesson.config,
      language: newLanguage,
    };
    const regenerated = await generateLesson(nextConfig);
    const merged: LessonExperience = {
      ...regenerated,
      id: lesson.id,
      saved: lesson.saved,
      completedScenes: lesson.completedScenes,
      quizScore: lesson.quizScore,
      audioStatus: 'stale-after-language-switch',
    };
    handleUpdateLesson(merged);
    showToast(`Switched text & study materials to ${newLanguage}. Regenerate voice audio in the player when ready.`);
  };

  const handleDownloadPack = (lesson: LessonExperience) => {
    exportLessonAsMarkdown(lesson);
    const pack: DownloadedPack = {
      id: `dl-${Date.now()}`,
      lessonId: lesson.id,
      title: lesson.title,
      category: lesson.category,
      language: lesson.config.language,
      genre: lesson.config.genre,
      downloadedAt: new Date().toISOString(),
      format: 'Offline Study Bundle (JSON + Markdown)',
      sizeLabel: `${Math.max(12, Math.round(JSON.stringify(lesson).length / 1024))} KB`,
      lessonSnapshot: lesson,
    };
    const nextDownloads = [pack, ...downloads.filter((d) => d.lessonId !== lesson.id)];
    setDownloads(nextDownloads);
    saveDownloads(nextDownloads);
    showToast(`Downloaded offline study pack for "${lesson.title}".`);
  };

  const handleSaveVisual = (topic: string, diagram: DiagramBlueprint) => {
    const item: SavedVisual = {
      id: `vis-${Date.now()}`,
      topic,
      createdAt: new Date().toISOString(),
      diagram,
    };
    const next = [item, ...savedVisuals];
    setSavedVisuals(next);
    saveSavedVisuals(next);
    showToast(`Saved "${diagram.title}" to My Library → Saved Visuals.`);
  };

  const handleTogglePathTopic = (pathId: string, topicTitle: string) => {
    const next = learningPaths.map((p) => {
      if (p.id !== pathId) return p;
      return {
        ...p,
        topics: p.topics.map((t) =>
          t.title === topicTitle ? { ...t, completed: !t.completed } : t
        ),
      };
    });
    setLearningPaths(next);
    saveLearningPaths(next);
  };

  const handleSaveSettings = (next: UserSettings) => {
    setSettings(next);
    saveSettings(next);
    showToast('Learner settings updated.');
  };

  const handleCreateNote = (input: { lessonId?: string; topic: string; title: string; content: string }) => {
    const now = new Date().toISOString();
    const note: PersonalNote = {
      id: `note-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      lessonId: input.lessonId,
      topic: input.topic,
      title: input.title,
      content: input.content,
      createdAt: now,
      updatedAt: now,
    };
    const next = [note, ...personalNotes];
    setPersonalNotes(next);
    savePersonalNotes(next);
    showToast(`Saved note "${note.title}".`);
  };

  const handleUpdateNote = (id: string, updates: { title: string; content: string }) => {
    const now = new Date().toISOString();
    const next = personalNotes.map((n) =>
      n.id === id ? { ...n, title: updates.title, content: updates.content, updatedAt: now } : n
    );
    setPersonalNotes(next);
    savePersonalNotes(next);
    showToast('Study note updated.');
  };

  const handleDeleteNote = (id: string) => {
    const next = personalNotes.filter((n) => n.id !== id);
    setPersonalNotes(next);
    savePersonalNotes(next);
    showToast('Study note removed.');
  };

  const handleResetDemo = () => {
    resetAllDemoData();
    const seeded = getInitialSeedLessons();
    setLessons(seeded);
    setActiveLessonId(seeded[0]?.id || '');
    setDownloads([]);
    setSavedVisuals([]);
    setPersonalNotes(loadPersonalNotes());
    setLearningPaths(loadLearningPaths());
    setSettings(loadSettings());
    setStudyMinutes(48);
    showToast('Local study data reset to defaults.');
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#0F172A] flex">
      <Sidebar
        activeNav={activeNav}
        onNavigate={(nav) => {
          if (nav === 'explore') setExploreInitialCategory('All');
          setActiveNav(nav);
        }}
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed((c) => !c)}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        isAdmin={currentUser?.role === 'admin'}
      />

      <div className="flex-1 min-w-0 flex flex-col">
        <Header
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          onSearchTopic={handleSearchTopic}
          notifications={notifications}
          onMarkNotificationsRead={() => {
            const readAll = notifications.map((n) => ({ ...n, read: true }));
            setNotifications(readAll);
            saveNotifications(readAll);
          }}
          settings={settings}
          onNavigate={setActiveNav}
          language={activeLesson?.config.language || settings.defaultLanguage}
          apiStatus={apiStatus}
          onRetryConnection={() => {
            checkAiHealth().then((status) => {
              showToast(
                status.mode === 'online-ai'
                  ? 'Connected to Gemini AI backend.'
                  : status.mode === 'offline-demo'
                  ? 'Backend reachable in Offline Demo Mode (no Gemini API key).'
                  : 'Backend server is still unreachable.'
              );
            });
          }}
        />

        {apiStatus.lastError && (
          <div className="bg-[#FFFBEB] border-b border-[#FDE68A] px-4 lg:px-6 py-2.5 flex flex-wrap items-center justify-between gap-3 text-xs text-[#92400E]">
            <span>{apiStatus.lastError}</span>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => checkAiHealth()}
                className="px-2.5 py-1 rounded-lg bg-white border border-[#F59E0B] text-[#92400E] font-semibold hover:bg-[#FEF3C7] cursor-pointer"
              >
                Retry Connection
              </button>
              <button
                type="button"
                onClick={clearConnectionError}
                className="px-2 py-1 text-[#92400E] hover:underline cursor-pointer"
              >
                Dismiss
              </button>
            </div>
          </div>
        )}

        {toastMsg && (
          <div className="fixed bottom-5 right-5 z-50 bg-[#0F172A] text-white text-xs font-medium px-4 py-3 rounded-xl shadow-lg max-w-sm">
            {toastMsg}
          </div>
        )}

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1440px] w-full mx-auto">
          {activeNav === 'home' && (
            <HomeDashboard
              settings={settings}
              lessons={lessons}
              learningPaths={learningPaths}
              studyMinutes={studyMinutes}
              isAnalyzingQuery={isAnalyzingQuery}
              onSearchTopic={handleSearchTopic}
              onOpenLesson={handleOpenLesson}
              onSelectCategory={(cat) => {
                setExploreInitialCategory(cat);
                setActiveNav('explore');
              }}
              onNavigate={setActiveNav}
            />
          )}

          {activeNav === 'explore' && (
            <ExploreConceptsView
              initialCategory={exploreInitialCategory}
              onSelectTopic={handleSearchTopic}
            />
          )}

          {activeNav === 'customize' && pendingAnalysis && (
            <TopicCustomizationView
              analysis={pendingAnalysis}
              settings={settings}
              isGenerating={isGeneratingLesson}
              generationStage={generationStage}
              onBack={() => setActiveNav('home')}
              onLearnPrerequisite={(prereq) => handleSearchTopic(prereq)}
              onGenerate={handleGenerateLesson}
            />
          )}

          {activeNav === 'customize' && !pendingAnalysis && (
            <HomeDashboard
              settings={settings}
              lessons={lessons}
              learningPaths={learningPaths}
              studyMinutes={studyMinutes}
              isAnalyzingQuery={isAnalyzingQuery}
              onSearchTopic={handleSearchTopic}
              onOpenLesson={handleOpenLesson}
              onSelectCategory={(cat) => {
                setExploreInitialCategory(cat);
                setActiveNav('explore');
              }}
              onNavigate={setActiveNav}
            />
          )}

          {activeNav === 'workspace' && activeLesson && (
            <AILearningWorkspace
              lesson={activeLesson}
              playbackSpeedDefault={settings.playbackSpeed}
              personalNotes={personalNotes}
              onCreateNote={handleCreateNote}
              onUpdateNote={handleUpdateNote}
              onDeleteNote={handleDeleteNote}
              onUpdateLesson={handleUpdateLesson}
              onSwitchLanguage={handleSwitchWorkspaceLanguage}
              onDownloadPack={handleDownloadPack}
              onSaveVisual={handleSaveVisual}
              onOpenTopicCustomization={handleSearchTopic}
            />
          )}

        {activeNav === 'demos' && <InteractiveDemosView />}

        {activeNav === 'video-studio' && <VideoStudioView onToast={showToast} />}

        {activeNav === 'resources' && <ResourceDiscoveryView onToast={showToast} />}

        {activeNav === 'admin' && currentUser?.role === 'admin' && (
          <AdminDashboardView onToast={showToast} />
        )}

        {activeNav === 'collaborative' && (
          <CollaborativeLearningView
            currentUser={currentUser}
            onOpenAuth={() => setAuthModalOpen(true)}
            onToast={showToast}
          />
        )}

        {activeNav === 'youtube' && (
            <YouTubeLearningView
              currentLesson={activeLesson}
              onGenerateAiLesson={handleSearchTopic}
            />
          )}

          {activeNav === 'doubt' && (
            <DoubtAssistantView
              lessons={lessons}
              activeLesson={activeLesson}
              defaultLanguage={settings.defaultLanguage}
            />
          )}

          {activeNav === 'translator' && (
            <TerminologyTranslatorView
              defaultLanguage={settings.defaultLanguage}
              onLearnConcept={handleSearchTopic}
            />
          )}

          {activeNav === 'concept-map' && (
            <ConceptMapView
              lesson={activeLesson}
              onSelectTopic={handleSearchTopic}
              onSearchNewTopic={handleSearchTopic}
            />
          )}

          {activeNav === 'library' && (
            <MyLibraryView
              lessons={lessons}
              savedVisuals={savedVisuals}
              personalNotes={personalNotes}
              onCreateNote={handleCreateNote}
              onUpdateNote={handleUpdateNote}
              onDeleteNote={handleDeleteNote}
              onOpenLesson={handleOpenLesson}
              onDeleteSavedVisual={(id) => {
                const next = savedVisuals.filter((v) => v.id !== id);
                setSavedVisuals(next);
                saveSavedVisuals(next);
              }}
              onExplore={() => setActiveNav('explore')}
            />
          )}

          {activeNav === 'recent' && (
            <RecentlyWatchedView lessons={lessons} onOpenLesson={handleOpenLesson} />
          )}

          {activeNav === 'downloads' && (
            <DownloadsView
              downloads={downloads}
              onRemoveDownload={(id) => {
                const next = downloads.filter((d) => d.id !== id);
                setDownloads(next);
                saveDownloads(next);
              }}
            />
          )}

          {activeNav === 'paths' && (
            <LearningPathsView
              paths={learningPaths}
              onToggleTopicDone={handleTogglePathTopic}
              onStartTopic={handleSearchTopic}
            />
          )}

          {activeNav === 'progress' && (
            <ProgressDashboardView
              lessons={lessons}
              studyMinutes={studyMinutes}
              downloadsCount={downloads.length}
              onOpenLesson={handleOpenLesson}
            />
          )}

          {activeNav === 'settings' && (
            <SettingsView
              settings={settings}
              apiStatus={apiStatus}
              onRetryConnection={() => checkAiHealth()}
              onSaveSettings={handleSaveSettings}
              onResetDemoData={handleResetDemo}
            />
          )}
        </main>
      </div>

      <AuthModal
        isOpen={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        onAuthenticated={(user) => {
          setCurrentUser(user);
          showToast(`Welcome, ${user.name}!`);
        }}
      />
    </div>
  );
}
