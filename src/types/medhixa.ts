export type Language = 'English' | 'Telugu' | 'Hindi';

export type Genre =
  | 'Standard Educational'
  | 'Thriller'
  | 'Science Fiction'
  | 'Action'
  | 'Adventure'
  | 'Historical'
  | 'Comedy'
  | 'Mystery'
  | 'Documentary'
  | 'Real-world Storytelling';

export type AcademicLevel =
  | 'School'
  | 'Diploma'
  | 'Undergraduate'
  | 'B.Tech'
  | 'Medical'
  | 'Advanced'
  | 'General learner'
  | 'Custom';

export type Difficulty = 'Beginner' | 'Intermediate' | 'Advanced';

export type TeachingStyle =
  | 'Simple explanation'
  | 'Classroom style'
  | 'Step-by-step'
  | 'Visual explanation'
  | 'Real-world analogy'
  | 'Practical demonstration'
  | 'Exam-oriented'
  | 'Interview preparation';

export type VideoLength = 'Short (1–3 min)' | 'Standard (3–6 min)' | 'Detailed (6–12 min)';

export type LearningGoal =
  | 'Conceptual understanding'
  | 'Exam preparation'
  | 'Practical application'
  | 'Revision'
  | 'Interview preparation';

export type TerminologyPreference =
  | 'Explain all technical terms'
  | 'Explain difficult terms only'
  | 'Keep English technical terms and explain them in selected language'
  | 'Use academic terminology';

export type NavSection =
  | 'home'
  | 'explore'
  | 'customize'
  | 'workspace'
  | 'demos'
  | 'video-studio'
  | 'resources'
  | 'collaborative'
  | 'admin'
  | 'youtube'
  | 'doubt'
  | 'translator'
  | 'concept-map'
  | 'library'
  | 'recent'
  | 'downloads'
  | 'paths'
  | 'progress'
  | 'settings';

export type SubjectCategory =
  | 'Computer Science'
  | 'Programming'
  | 'Engineering'
  | 'Electronics'
  | 'Mathematics'
  | 'Physics'
  | 'Chemistry'
  | 'Biology'
  | 'Medical'
  | 'History'
  | 'Economics'
  | 'Other subjects';

export interface PrerequisiteItem {
  title: string;
  difficulty: Difficulty;
  whyUseful: string;
  skipped?: boolean;
}

export interface TopicAnalysis {
  originalQuery: string;
  topicTitle: string;
  category: SubjectCategory;
  summary: string;
  recommendedLevel: AcademicLevel;
  recommendedDifficulty: Difficulty;
  prerequisites: PrerequisiteItem[];
  sourceMode: 'gemini-ai' | 'offline-demo';
}

export interface CustomizationConfig {
  topic: string;
  category: SubjectCategory;
  summary: string;
  language: Language;
  terminologyLanguage: 'Match Narration' | 'English';
  genre: Genre;
  academicLevel: AcademicLevel;
  difficulty: Difficulty;
  teachingStyle: TeachingStyle;
  videoLength: VideoLength;
  learningGoal: LearningGoal;
  terminologyPreference: TerminologyPreference;
  customInstructions: string;
  prerequisites: PrerequisiteItem[];
}

export type DiagramType =
  | 'flowchart'
  | 'process'
  | 'mindmap'
  | 'system'
  | 'timeline'
  | 'graph';

export interface DiagramNode {
  id: string;
  label: string;
  sublabel?: string;
  role: 'core' | 'input' | 'process' | 'output' | 'warning' | 'highlight';
  x?: number;
  y?: number;
}

export interface DiagramEdge {
  from: string;
  to: string;
  label?: string;
}

export interface DiagramBlueprint {
  title: string;
  diagramType: DiagramType;
  caption: string;
  safetyNote?: string;
  nodes: DiagramNode[];
  edges: DiagramEdge[];
}

export interface SceneItem {
  sceneNumber: number;
  title: string;
  narration: string;
  visualDescription: string;
  durationSeconds: number;
  keyTerminology: string[];
  subtitle: string;
  educationalPurpose: string;
  visualType: DiagramType;
  diagram: DiagramBlueprint;
  imageAsset?: string;
}

export interface TerminologyEntry {
  term: string;
  simpleMeaning: string;
  academicMeaning: string;
  nativeExplanation: string;
}

export interface StudyNoteSection {
  heading: string;
  points: string[];
  formulaOrKeyRule?: string;
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface Flashcard {
  id: string;
  front: string;
  back: string;
  hint: string;
  mastered?: boolean;
}

export interface RelatedTopicNode {
  title: string;
  relation: 'prerequisite' | 'related' | 'advanced' | 'application';
  summary: string;
  category?: SubjectCategory;
}

export interface LessonExperience {
  id: string;
  createdAt: string;
  lastAccessedAt: string;
  sourceMode: 'gemini-ai' | 'offline-demo';
  config: CustomizationConfig;
  title: string;
  category: SubjectCategory;
  summary: string;
  learningObjectives: string[];
  prerequisites: PrerequisiteItem[];
  difficultyAssessment: string;
  terminology: TerminologyEntry[];
  conceptualExplanation: string;
  analogies: string[];
  realWorldApplications: string[];
  commonMisconceptions: string[];
  genreStory: string;
  narrationScript: string;
  scenes: SceneItem[];
  visualInstructions: string;
  subtitles: string[];
  notes: StudyNoteSection[];
  quiz: QuizQuestion[];
  flashcards: Flashcard[];
  relatedTopics: RelatedTopicNode[];
  suggestedYouTubeQuery: string;
  audioStatus: 'not-generated' | 'gemini-tts-ready' | 'browser-speech' | 'stale-after-language-switch';
  completedScenes?: number[];
  quizScore?: number;
  saved?: boolean;
}

export type AdaptiveMode =
  | 'simpler'
  | 'real-world'
  | 'step-by-step'
  | 'analogy'
  | 'diagram'
  | 'other-language'
  | 'practical'
  | 'beginner'
  | 'exam'
  | 'interview';

export interface AdaptiveExplanationResult {
  id: string;
  mode: AdaptiveMode;
  modeLabel: string;
  language: Language;
  headline: string;
  explanation: string;
  analogyOrExample: string;
  steps: string[];
  diagram?: DiagramBlueprint;
  sourceMode: 'gemini-ai' | 'offline-demo';
}

export interface DoubtMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  sceneContext?: string;
  suggestedFollowUps?: string[];
  medicalNotice?: string;
  sourceMode?: 'gemini-ai' | 'offline-demo';
}

export interface TerminologyTranslationResult {
  id: string;
  originalPhrase: string;
  language: Language;
  category: SubjectCategory;
  simpleMeaning: string;
  academicDefinition: string;
  example: string;
  analogy: string;
  nativeExplanation: string;
  relatedTerms: string[];
  suggestedTopic: string;
  sourceMode: 'gemini-ai' | 'offline-demo';
}

export interface SavedVisual {
  id: string;
  topic: string;
  createdAt: string;
  diagram: DiagramBlueprint;
}

export interface DownloadedPack {
  id: string;
  lessonId: string;
  title: string;
  category: SubjectCategory;
  language: Language;
  genre: Genre;
  downloadedAt: string;
  format: 'Offline Study Bundle (JSON + Markdown)';
  sizeLabel: string;
  lessonSnapshot: LessonExperience;
}

export interface LearningPath {
  id: string;
  title: string;
  category: SubjectCategory;
  audience: string;
  description: string;
  topics: {
    title: string;
    difficulty: Difficulty;
    estimatedMinutes: number;
    completed?: boolean;
  }[];
}

export interface UserSettings {
  learnerName: string;
  learnerTrack: AcademicLevel;
  defaultLanguage: Language;
  defaultTerminologyLanguage: 'Match Narration' | 'English';
  defaultGenre: Genre;
  defaultTeachingStyle: TeachingStyle;
  defaultTerminologyPreference: TerminologyPreference;
  playbackSpeed: number;
  voiceNarrationEnabled: boolean;
}

export interface AppNotification {
  id: string;
  title: string;
  detail: string;
  timestamp: string;
  read: boolean;
}

export type BackendConnectionState = 'online-ai' | 'offline-demo' | 'backend-unavailable';

export interface ApiStatusSnapshot {
  mode: BackendConnectionState;
  aiConfigured: boolean;
  lastError: string | null;
  lastErrorCode: string | null;
}

export interface PersonalNote {
  id: string;
  lessonId?: string;
  topic: string;
  title: string;
  content: string;
  createdAt: string;
  updatedAt: string;
}


export interface StudentUser {
  id: string;
  email: string;
  name: string;
  role: 'student' | 'admin';
  status?: 'active' | 'suspended';
  createdAt?: string;
  avatarUrl?: string;
  academicLevel: string;
  preferredLanguage: string;
  subjects: string[];
  learningGoals: string;
  dailyGoalMinutes: number;
}

export interface ConceptMasteryRecord {
  id: string;
  concept: string;
  category: string;
  mastery_score: number;
  status: 'Strong' | 'Good' | 'Developing' | 'Needs Improvement';
  quiz_attempts_count: number;
  correct_answers: number;
  total_answers: number;
  scenes_completed: number;
  total_scenes: number;
  last_practiced_at: string;
}

export interface AdaptiveRecommendation {
  concept: string;
  category: string;
  reason: string;
  action: string;
  priority: 'high' | 'medium';
}

export interface LearningDashboardData {
  masteryRecords: ConceptMasteryRecord[];
  recommendations: AdaptiveRecommendation[];
  recentActivities: Array<{
    id: string;
    activity_type: string;
    topic: string;
    category: string;
    metadata_json: string;
    created_at: string;
  }>;
  quizHistory: Array<{
    id: string;
    concept: string;
    category: string;
    score: number;
    correct_count: number;
    total_count: number;
    created_at: string;
  }>;
  totalStudyMinutes: number;
  achievements: Array<{
    id: string;
    code: string;
    title: string;
    description: string;
    earned_at: string;
  }>;
  notifications: Array<{
    id: string;
    title: string;
    detail: string;
    is_read: number;
    created_at: string;
  }>;
}

export interface StudyGroupSummary {
  id: string;
  name: string;
  description: string;
  subjects_json: string;
  objectives: string;
  invite_code: string;
  my_role: string;
  member_count: number;
  created_at: string;
}
