import {
  AdaptiveExplanationResult,
  AdaptiveMode,
  CustomizationConfig,
  DiagramBlueprint,
  DiagramType,
  DoubtMessage,
  Genre,
  Language,
  LearningPath,
  LessonExperience,
  PrerequisiteItem,
  RelatedTopicNode,
  SceneItem,
  SubjectCategory,
  TerminologyTranslationResult,
  TopicAnalysis,
  UserSettings,
} from '../types/medhixa';

export const ASSETS = {
  hero: '/src/assets/images/hero_medhixa_learning_1795955647023.jpg',
  cs: '/src/assets/images/subject_computer_science_1795955648612.jpg',
  medical: '/src/assets/images/subject_medical_biology_1795955648756.jpg',
  physics: '/src/assets/images/subject_physics_math_1795955648664.jpg',
  studio: '/src/assets/images/scene_story_fallback_1795955649797.jpg',
};

export interface SubjectInfo {
  name: SubjectCategory;
  description: string;
  sampleTopics: string[];
  accentBg: string;
  accentText: string;
  image?: string;
}

export const SUBJECT_CATEGORIES: SubjectInfo[] = [
  {
    name: 'Computer Science',
    description: 'Operating systems, algorithms, distributed systems, and AI architectures.',
    sampleTopics: ['Deadlock in Operating Systems', 'Binary Search', 'Transformer Architecture'],
    accentBg: 'bg-[#EEF2FF]',
    accentText: 'text-[#4F46E5]',
    image: ASSETS.cs,
  },
  {
    name: 'Programming',
    description: 'Recursion, dynamic programming, memory models, and clean code patterns.',
    sampleTopics: ['Recursion', 'Async/Await & Event Loop', 'Hash Tables'],
    accentBg: 'bg-[#F0FDFA]',
    accentText: 'text-[#0D9488]',
    image: ASSETS.cs,
  },
  {
    name: 'Engineering',
    description: 'Thermodynamics, control systems, fluid mechanics, and structural design.',
    sampleTopics: ['PID Control Loop', 'Carnot Heat Engine', 'Stress vs Strain Curve'],
    accentBg: 'bg-[#FFFBEB]',
    accentText: 'text-[#D97706]',
  },
  {
    name: 'Electronics',
    description: 'MOSFETs, op-amps, digital logic gates, and embedded signal processing.',
    sampleTopics: ['Operational Amplifier', 'CMOS Inverter', 'Fourier Transform'],
    accentBg: 'bg-[#F5F3FF]',
    accentText: 'text-[#7C3AED]',
  },
  {
    name: 'Mathematics',
    description: 'Linear algebra, calculus, probability, and geometric intuition.',
    sampleTopics: ['Eigenvalues & Eigenvectors', 'Bayes Theorem', 'Gradient Descent'],
    accentBg: 'bg-[#EEF2FF]',
    accentText: 'text-[#4F46E5]',
    image: ASSETS.physics,
  },
  {
    name: 'Physics',
    description: 'Quantum mechanics, electromagnetism, relativity, and wave optics.',
    sampleTopics: ['Wave-Particle Duality', 'Faraday Electromagnetic Induction', 'Doppler Effect'],
    accentBg: 'bg-[#F0FDFA]',
    accentText: 'text-[#0D9488]',
    image: ASSETS.physics,
  },
  {
    name: 'Chemistry',
    description: 'Chemical bonding, reaction kinetics, electrochemistry, and orbital theory.',
    sampleTopics: ['Orbital Hybridization', 'Le Chatelier Principle', 'Electrochemical Cells'],
    accentBg: 'bg-[#FFFBEB]',
    accentText: 'text-[#D97706]',
  },
  {
    name: 'Biology',
    description: 'Cellular respiration, gene expression, synaptic transmission, and ecology.',
    sampleTopics: ['Neuron Signal Transmission', 'CRISPR-Cas9 Gene Editing', 'ATP Synthesis'],
    accentBg: 'bg-[#F0FDFA]',
    accentText: 'text-[#0D9488]',
    image: ASSETS.medical,
  },
  {
    name: 'Medical',
    description: 'Cardiovascular physiology, pharmacology, renal clearance, and pathology.',
    sampleTopics: ['The Cardiac Cycle', 'Renin-Angiotensin System', 'Action Potential in Myocytes'],
    accentBg: 'bg-[#FDF2F8]',
    accentText: 'text-[#DB2777]',
    image: ASSETS.medical,
  },
  {
    name: 'History',
    description: 'Revolutions, industrial transformations, constitutional milestones, and diplomacy.',
    sampleTopics: ['The French Revolution', 'Industrial Revolution', 'Bretton Woods System'],
    accentBg: 'bg-[#FFFBEB]',
    accentText: 'text-[#B45309]',
  },
  {
    name: 'Economics',
    description: 'Monetary policy, elasticity, game theory, and macroeconomic equilibrium.',
    sampleTopics: ['Supply & Demand Elasticity', 'Central Bank Monetary Policy', 'Nash Equilibrium'],
    accentBg: 'bg-[#F5F3FF]',
    accentText: 'text-[#7C3AED]',
  },
  {
    name: 'Other subjects',
    description: 'Cognitive psychology, linguistics, architecture, and interdisciplinary studies.',
    sampleTopics: ['Working Memory Model', 'Cognitive Biases', 'Design Thinking Process'],
    accentBg: 'bg-slate-100',
    accentText: 'text-slate-700',
  },
];

export const EXAMPLE_QUERIES: string[] = [
  'What is deadlock in operating systems?',
  'Why does binary search work?',
  'Explain the cardiac cycle',
  'What is recursion?',
  'Explain transformer working',
  'What is eigenvalue?',
  'Why do neurons transmit signals?',
  'Explain the French Revolution',
];

export const DEFAULT_USER_SETTINGS: UserSettings = {
  learnerName: 'Aarav',
  learnerTrack: 'B.Tech',
  defaultLanguage: 'English',
  defaultTerminologyLanguage: 'English',
  defaultGenre: 'Standard Educational',
  defaultTeachingStyle: 'Step-by-step',
  defaultTerminologyPreference: 'Keep English technical terms and explain them in selected language',
  playbackSpeed: 1,
  voiceNarrationEnabled: true,
};

export const SUGGESTED_LEARNING_PATHS: LearningPath[] = [
  {
    id: 'path-os-core',
    title: 'Operating Systems Mastery',
    category: 'Computer Science',
    audience: 'B.Tech & Interview Prep',
    description: 'Build intuition from CPU scheduling and memory paging to deadlocks and synchronization.',
    topics: [
      { title: 'Processes vs Threads', difficulty: 'Beginner', estimatedMinutes: 8, completed: true },
      { title: 'CPU Scheduling Algorithms', difficulty: 'Intermediate', estimatedMinutes: 12, completed: true },
      { title: 'Deadlock in Operating Systems', difficulty: 'Intermediate', estimatedMinutes: 10, completed: false },
      { title: 'Virtual Memory & Paging', difficulty: 'Advanced', estimatedMinutes: 14, completed: false },
    ],
  },
  {
    id: 'path-ai-foundations',
    title: 'Modern AI & Deep Learning Foundations',
    category: 'Computer Science',
    audience: 'Engineering & Undergraduate',
    description: 'Move step-by-step from linear algebra eigenvectors to neural networks and transformers.',
    topics: [
      { title: 'Eigenvalues & Eigenvectors', difficulty: 'Intermediate', estimatedMinutes: 10, completed: true },
      { title: 'Neural Networks', difficulty: 'Intermediate', estimatedMinutes: 12, completed: false },
      { title: 'Backpropagation Intuition', difficulty: 'Intermediate', estimatedMinutes: 10, completed: false },
      { title: 'Transformer Architecture', difficulty: 'Advanced', estimatedMinutes: 15, completed: false },
    ],
  },
  {
    id: 'path-cardio-neuro',
    title: 'Human Physiology Core',
    category: 'Medical',
    audience: 'Medical & Biology Students',
    description: 'Master electrical and mechanical body systems with clear clinical diagrams.',
    topics: [
      { title: 'Neuron Signal Transmission', difficulty: 'Beginner', estimatedMinutes: 9, completed: true },
      { title: 'The Cardiac Cycle', difficulty: 'Intermediate', estimatedMinutes: 12, completed: false },
      { title: 'Oxygen-Hemoglobin Dissociation', difficulty: 'Intermediate', estimatedMinutes: 11, completed: false },
    ],
  },
];

interface CuratedTopicSeed {
  keywords: string[];
  topicTitle: string;
  category: SubjectCategory;
  summary: string;
  recommendedLevel: CustomizationConfig['academicLevel'];
  recommendedDifficulty: CustomizationConfig['difficulty'];
  prerequisites: PrerequisiteItem[];
  imageAsset?: string;
  youtubeQuery: string;
  objectives: string[];
  terminology: { term: string; simple: string; academic: string; telugu: string; hindi: string }[];
  coreExplanation: string;
  analogies: string[];
  applications: string[];
  misconceptions: string[];
  notes: { heading: string; points: string[]; formula?: string }[];
  quiz: { id?: string; question: string; options: string[]; correctIndex: number; explanation: string }[];
  flashcards: { front: string; back: string; hint: string }[];
  relatedTopics: RelatedTopicNode[];
  sceneBlueprints: {
    title: string;
    purpose: string;
    narrationEn: string;
    narrationTe: string;
    narrationHi: string;
    visualDesc: string;
    terms: string[];
    visualType: DiagramType;
    diagram: DiagramBlueprint;
  }[];
}

const CURATED_SEEDS: CuratedTopicSeed[] = [
  {
    keywords: ['deadlock', 'operating system', 'coffman', 'mutex', 'resource allocation'],
    topicTitle: 'Deadlock in Operating Systems',
    category: 'Computer Science',
    summary:
      'A state where two or more concurrent processes freeze forever because each holds a resource another process needs while waiting to acquire a resource held by the other.',
    recommendedLevel: 'B.Tech',
    recommendedDifficulty: 'Intermediate',
    imageAsset: ASSETS.cs,
    youtubeQuery: 'Deadlock in Operating Systems Coffman conditions visual explanation',
    prerequisites: [
      { title: 'Processes vs Threads', difficulty: 'Beginner', whyUseful: 'Explains how independent execution units request OS resources.' },
      { title: 'Mutex & Semaphores', difficulty: 'Intermediate', whyUseful: 'Shows how locks enforce exclusive access to shared resources.' },
    ],
    objectives: [
      'Recognize why circular waiting freezes concurrent processes.',
      'Evaluate the four Coffman conditions required for a deadlock.',
      'Compare Prevention, Avoidance (Banker’s Algorithm), and Detection strategies.',
    ],
    terminology: [
      {
        term: 'Mutual Exclusion',
        simple: 'Only one process can use a resource at a time, like a single printer.',
        academic: 'A resource allocation constraint ensuring non-shareable access by a single thread.',
        telugu: 'Mutual Exclusion అంటే ఒకే సమయంలో ఒక resource ను కేవలం ఒక process మాత్రమే ఉపయోగించగలగడం.',
        hindi: 'Mutual Exclusion का अर्थ है कि एक समय में केवल एक ही process उस resource का उपयोग कर सकती है।',
      },
      {
        term: 'Hold and Wait',
        simple: 'Holding onto one tool while refusing to let go until you get the second tool.',
        academic: 'A process retains already-allocated resources while blocking for additional ones.',
        telugu: 'Hold and Wait అంటే ఒక process తన దగ్గరున్న resource ను వదలకుండా మరొక resource కోసం వేచి ఉండటం.',
        hindi: 'Hold and Wait का मतलब है कि एक process पहले से मिले resource को रोके रखती है और दूसरे का इंतज़ार करती है।',
      },
      {
        term: 'Circular Wait',
        simple: 'A closed loop where everyone waits on the person next to them.',
        academic: 'A directed cycle in the Resource Allocation Graph where P_i waits for P_{i+1}.',
        telugu: 'Circular Wait అంటే P1 అనేది P2 కోసం, P2 తిరిగి P1 కోసం ఎదురుచూసే వలయ స్థితి.',
        hindi: 'Circular Wait एक बंद चक्र है जहाँ P1, P2 के resource का और P2, P1 के resource का इंतज़ार करता है।',
      },
    ],
    coreExplanation:
      'Deadlock occurs when four conditions hold simultaneously: Mutual Exclusion, Hold and Wait, No Preemption, and Circular Wait. Breaking even one of these four rules prevents the deadlock cycle from forming.',
    analogies: [
      'Two polite drivers meeting on a narrow one-lane bridge from opposite sides, each refusing to back up until the other moves.',
      'Two chefs making soup: Chef A holds the ladle and waits for the salt; Chef B holds the salt and waits for the ladle.',
    ],
    applications: [
      'Database transaction lock managers detecting cycle waits between SQL queries.',
      'Distributed microservices avoiding circular RPC lock dependencies.',
      'OS kernel mutex ordering rules in Linux and Windows drivers.',
    ],
    misconceptions: [
      'Deadlock is NOT the same as Starvation: in deadlock, nobody makes progress; in starvation, others progress while one low-priority task waits.',
      'Deadlock does NOT require a system crash; the CPU simply idles or runs unrelated threads while the deadlocked threads stay blocked.',
    ],
    notes: [
      {
        heading: 'The 4 Coffman Conditions (All 4 Must Hold)',
        points: [
          'Mutual Exclusion: At least one resource is non-shareable.',
          'Hold and Wait: A process holds ≥1 resource and waits for ≥1 more.',
          'No Preemption: Resources cannot be forcibly taken away mid-task.',
          'Circular Wait: P1 → R1 → P2 → R2 → P1 forms a closed cycle.',
        ],
        formula: 'Deadlock ⇔ ME ∧ H&W ∧ NoPreempt ∧ CircularWait',
      },
      {
        heading: 'Handling Strategies',
        points: [
          'Prevention: Break one Coffman condition structurally (e.g., global lock ordering breaks Circular Wait).',
          'Avoidance: Use Banker’s Algorithm to verify safe state before granting a request.',
          'Detection & Recovery: Build wait-for graphs periodically and terminate or roll back one process.',
        ],
      },
    ],
    quiz: [
      {
        id: 'dl-q1',
        question: 'If an operating system enforces strict global lock ordering (all processes must request locks in increasing ID order), which Coffman condition is eliminated?',
        options: ['Mutual Exclusion', 'Circular Wait', 'No Preemption', 'Hold and Wait'],
        correctIndex: 1,
        explanation: 'Requesting resources in a strict numerical order makes it mathematically impossible to form a cycle, eliminating Circular Wait.',
      },
      {
        id: 'dl-q2',
        question: 'How does Deadlock differ from Starvation?',
        options: [
          'Deadlock involves blocked processes waiting on each other permanently; starvation happens when a runnable process is repeatedly bypassed.',
          'Starvation requires 4 Coffman conditions while deadlock only needs 2.',
          'Deadlock only occurs in single-core CPUs.',
          'They are identical terms in OS design.',
        ],
        correctIndex: 0,
        explanation: 'In deadlock, the involved processes can never proceed without external intervention. In starvation, the process is ready, but scheduling policy favors others.',
      },
      {
        id: 'dl-q3',
        question: 'Which algorithm checks whether granting a resource request keeps the system in a "Safe State"?',
        options: ['Binary Search', 'Round Robin', 'Banker’s Algorithm', 'Dijkstra Shortest Path'],
        correctIndex: 2,
        explanation: 'Edsger Dijkstra’s Banker’s Algorithm simulates resource allocation to ensure at least one safe completion sequence exists.',
      },
    ],
    flashcards: [
      {
        front: 'What are the 4 Coffman Conditions for Deadlock?',
        back: 'Mutual Exclusion, Hold and Wait, No Preemption, and Circular Wait.',
        hint: 'Remember: All four must be true simultaneously.',
      },
      {
        front: 'What does a cycle in a single-instance Resource Allocation Graph indicate?',
        back: 'A guaranteed deadlock (both necessary and sufficient for single-instance resources).',
        hint: 'For multi-instance resources, a cycle is necessary but not sufficient.',
      },
      {
        front: 'How does Banker’s Algorithm avoid deadlock?',
        back: 'By only granting resource requests that leave at least one safe execution sequence for all processes.',
        hint: 'Named after how banks ensure they can satisfy all customers eventually.',
      },
    ],
    relatedTopics: [
      { title: 'Processes vs Threads', relation: 'prerequisite', summary: 'Concurrent execution units that acquire locks.', category: 'Computer Science' },
      { title: 'Mutex & Semaphores', relation: 'prerequisite', summary: 'Synchronization primitives governing shared memory.', category: 'Computer Science' },
      { title: 'Banker’s Algorithm', relation: 'related', summary: 'Safe-state resource allocation check.', category: 'Computer Science' },
      { title: 'Distributed Deadlock Detection', relation: 'advanced', summary: 'Detecting wait-for cycles across networked nodes.', category: 'Computer Science' },
      { title: 'Database Lock Managers', relation: 'application', summary: 'Preventing frozen SQL transactions in production.', category: 'Computer Science' },
    ],
    sceneBlueprints: [
      {
        title: 'The Frozen System Paradox',
        purpose: 'Establish the core conflict of two tasks locking each other out.',
        narrationEn:
          'Imagine two workers in a workshop: Process A holds the only wrench and needs the hammer, while Process B holds the hammer and refuses to drop it until it gets the wrench. Neither can finish, and both freeze.',
        narrationTe:
          'ఒక వర్క్‌షాప్‌లో ఇద్దరు వ్యక్తులను ఊహించుకోండి: Process A దగ్గర Wrench ఉంది కానీ దానికి Hammer కావాలి. Process B దగ్గర Hammer ఉంది కానీ దానికి Wrench కావాలి. ఇద్దరూ తమ దగ్గరున్నది వదలకపోతే పని శాశ్వతంగా ఆగిపోతుంది. దీనినే Deadlock అంటారు.',
        narrationHi:
          'कल्पना कीजिए कि दो कामगार हैं: Process A के पास Wrench है और उसे Hammer चाहिए, जबकि Process B के पास Hammer है और उसे Wrench चाहिए। दोनों में से कोई भी पीछे नहीं हटता, और दोनों हमेशा के लिए रुक जाते हैं। यही Deadlock है।',
        visualDesc: 'Two concurrent processes holding opposite resources in a locked cycle.',
        terms: ['Process', 'Resource', 'Deadlock'],
        visualType: 'system',
        diagram: {
          title: 'Two-Process Deadlock Cycle',
          diagramType: 'system',
          caption: 'Process P1 holds Resource R1 while waiting for R2; Process P2 holds R2 while waiting for R1.',
          nodes: [
            { id: 'p1', label: 'Process P1', sublabel: 'Blocked waiting', role: 'core' },
            { id: 'r1', label: 'Resource R1', sublabel: 'Locked by P1', role: 'input' },
            { id: 'p2', label: 'Process P2', sublabel: 'Blocked waiting', role: 'core' },
            { id: 'r2', label: 'Resource R2', sublabel: 'Locked by P2', role: 'warning' },
          ],
          edges: [
            { from: 'r1', to: 'p1', label: 'Assigned to' },
            { from: 'p1', to: 'r2', label: 'Requests' },
            { from: 'r2', to: 'p2', label: 'Assigned to' },
            { from: 'p2', to: 'r1', label: 'Requests' },
          ],
        },
      },
      {
        title: 'The Four Coffman Rules',
        purpose: 'Break down the four necessary conditions for deadlock.',
        narrationEn:
          'For a deadlock to happen, four rules must all be true at once: Mutual Exclusion, Hold and Wait, No Preemption, and Circular Wait. Break even one rule, and the freeze dissolves.',
        narrationTe:
          'Deadlock జరగాలంటే నాలుగు Coffman నియమాలు ఒకేసారి నిజం కావాలి: Mutual Exclusion, Hold and Wait, No Preemption, మరియు Circular Wait. వీటిలో ఏ ఒక్క నియమాన్ని ఆపినా Deadlock జరగదు.',
        narrationHi:
          'Deadlock होने के लिए चार शर्तें एक साथ पूरी होनी ज़रूरी हैं: Mutual Exclusion, Hold and Wait, No Preemption, और Circular Wait। इनमें से एक भी शर्त तोड़ दी जाए, तो Deadlock टल जाता है।',
        visualDesc: 'Four pillars converging on a central Deadlock state.',
        terms: ['Mutual Exclusion', 'Hold and Wait', 'No Preemption', 'Circular Wait'],
        visualType: 'mindmap',
        diagram: {
          title: 'The 4 Coffman Conditions',
          diagramType: 'mindmap',
          caption: 'All four conditions must hold simultaneously for deadlock.',
          nodes: [
            { id: 'dl', label: 'Deadlock State', sublabel: 'Requires all 4', role: 'warning' },
            { id: 'c1', label: '1. Mutual Exclusion', sublabel: 'Exclusive access', role: 'input' },
            { id: 'c2', label: '2. Hold & Wait', sublabel: 'Keep + request', role: 'process' },
            { id: 'c3', label: '3. No Preemption', sublabel: 'Cannot force release', role: 'highlight' },
            { id: 'c4', label: '4. Circular Wait', sublabel: 'Closed loop', role: 'core' },
          ],
          edges: [
            { from: 'c1', to: 'dl', label: 'Required' },
            { from: 'c2', to: 'dl', label: 'Required' },
            { from: 'c3', to: 'dl', label: 'Required' },
            { from: 'c4', to: 'dl', label: 'Required' },
          ],
        },
      },
      {
        title: 'Reading Resource Allocation Graphs',
        purpose: 'Teach how OS engineers spot deadlocks visually.',
        narrationEn:
          'Operating systems model processes and locks as a directed graph. When arrows form a closed loop with single-instance resources, a deadlock is guaranteed.',
        narrationTe:
          'Operating System అనేది processes మరియు resources ను ఒక directed graph లాగా చూస్తుంది. Single-instance resources లో ఆ బాణాలు ఒక వలయం (cycle) లాగా ఏర్పడితే అక్కడ ఖచ్చితంగా Deadlock ఉన్నట్లే.',
        narrationHi:
          'Operating System प्रक्रियाओं और resources को एक directed graph के रूप में देखता है। यदि single-instance resources में तीर एक बंद चक्र (cycle) बनाते हैं, तो Deadlock निश्चित है।',
        visualDesc: 'Wait-for graph transformation showing cycle detection.',
        terms: ['Resource Allocation Graph', 'Cycle Detection'],
        visualType: 'flowchart',
        diagram: {
          title: 'Deadlock Detection Pipeline',
          diagramType: 'flowchart',
          caption: 'Convert Resource Allocation Graph to a Wait-For Graph to detect cycles.',
          nodes: [
            { id: 'n1', label: 'Track Lock Requests', sublabel: 'OS Kernel Table', role: 'input' },
            { id: 'n2', label: 'Build Wait-For Graph', sublabel: 'P_i → P_j edges', role: 'process' },
            { id: 'n3', label: 'Run Cycle Check', sublabel: 'DFS Traversal', role: 'highlight' },
            { id: 'n4', label: 'Cycle Found?', sublabel: 'Trigger Recovery', role: 'warning' },
          ],
          edges: [
            { from: 'n1', to: 'n2', label: 'Map ownership' },
            { from: 'n2', to: 'n3', label: 'Inspect edges' },
            { from: 'n3', to: 'n4', label: 'Cycle detected' },
          ],
        },
      },
      {
        title: 'Breaking the Cycle: Prevention vs Avoidance',
        purpose: 'Show practical engineering solutions used in real systems.',
        narrationEn:
          'To stop deadlocks, engineers either enforce strict lock ordering so cycles cannot form, or use Banker’s Algorithm to check if every process can safely finish before handing out resources.',
        narrationTe:
          'Deadlock ను ఆపడానికి engineers రెండు మార్గాలు వాడతారు: ఒకటి lock ordering ద్వారా Circular Wait ను ఆపడం, రెండవది Banker’s Algorithm ద్వారా safe state ను పరీక్షించడం.',
        narrationHi:
          'Deadlock रोकने के लिए engineers या तो strict lock ordering लागू करते हैं ताकि चक्र न बने, या फिर Banker’s Algorithm से पहले ही safe state की जाँच करते हैं।',
        visualDesc: 'Comparing Lock Ordering Prevention and Banker’s Algorithm Avoidance.',
        terms: ['Lock Ordering', 'Banker’s Algorithm', 'Safe State'],
        visualType: 'process',
        diagram: {
          title: 'Deadlock Resolution Strategies',
          diagramType: 'process',
          caption: 'Three main lines of defense in production operating systems.',
          nodes: [
            { id: 's1', label: 'Prevention', sublabel: 'Order locks globally', role: 'input' },
            { id: 's2', label: 'Avoidance', sublabel: 'Banker’s Algorithm', role: 'process' },
            { id: 's3', label: 'Detection', sublabel: 'Periodic cycle scan', role: 'highlight' },
            { id: 's4', label: 'Recovery', sublabel: 'Rollback / Preempt', role: 'output' },
          ],
          edges: [
            { from: 's1', to: 's2', label: 'Or dynamically' },
            { from: 's2', to: 's3', label: 'If unchecked' },
            { from: 's3', to: 's4', label: 'Break cycle' },
          ],
        },
      },
      {
        title: 'Real-World Databases & Cloud Locks',
        purpose: 'Connect OS theory to production software systems.',
        narrationEn:
          'Every time two SQL transactions update rows in opposite order, a database lock manager runs cycle detection in milliseconds and aborts one transaction cleanly so your app never hangs.',
        narrationTe:
          'రెండు SQL transactions వ్యతిరేక క్రమంలో rows ను update చేసినప్పుడు, database lock manager వెంటనే cycle ను గుర్తించి ఒక transaction ను rollback చేస్తుంది. దీనివల్ల app ఆగిపోకుండా పనిచేస్తుంది.',
        narrationHi:
          'जब दो SQL transactions उल्टे क्रम में rows को update करते हैं, तो database का lock manager मिलीसेकंड में चक्र पकड़ लेता है और एक transaction को rollback करके सिस्टम को बचा लेता है।',
        visualDesc: 'Database transaction deadlock resolution flow.',
        terms: ['SQL Transaction', 'Rollback', 'Lock Manager'],
        visualType: 'timeline',
        diagram: {
          title: 'SQL Deadlock Recovery Timeline',
          diagramType: 'timeline',
          caption: 'How PostgreSQL/MySQL resolve conflicting row locks automatically.',
          nodes: [
            { id: 't1', label: 'T1 locks Row A', sublabel: '0ms', role: 'input' },
            { id: 't2', label: 'T2 locks Row B', sublabel: '2ms', role: 'process' },
            { id: 't3', label: 'Cross-Request Wait', sublabel: 'Cycle formed', role: 'warning' },
            { id: 't4', label: 'Victim Rolled Back', sublabel: 'T1 completes safely', role: 'output' },
          ],
          edges: [
            { from: 't1', to: 't2', label: 'Concurrent' },
            { from: 't2', to: 't3', label: 'Both block' },
            { from: 't3', to: 't4', label: 'Auto-resolve' },
          ],
        },
      },
      {
        title: 'Key Takeaways & Exam Checklist',
        purpose: 'Consolidate knowledge for exams and engineering interviews.',
        narrationEn:
          'Remember: Deadlock needs all four Coffman conditions. Break Circular Wait with lock ordering, distinguish deadlock from starvation, and verify safe states with Banker’s Algorithm.',
        narrationTe:
          'గుర్తుంచుకోండి: Deadlock కు నాలుగు Coffman conditions అవసరం. Lock ordering తో Circular Wait ను ఆపవచ్చు. Deadlock మరియు Starvation మధ్య తేడాను స్పష్టంగా తెలుసుకోండి.',
        narrationHi:
          'याद रखें: Deadlock के लिए चारों Coffman शर्तें ज़रूरी हैं। Lock ordering से Circular Wait तोड़ें, और परीक्षा व इंटरव्यू के लिए Deadlock तथा Starvation का अंतर स्पष्ट रखें।',
        visualDesc: 'Summary mastery map of Deadlock concepts.',
        terms: ['Coffman Conditions', 'Starvation', 'Safe State'],
        visualType: 'mindmap',
        diagram: {
          title: 'Deadlock Mastery Summary',
          diagramType: 'mindmap',
          caption: 'Core pillars to retain for exams and interviews.',
          nodes: [
            { id: 'm0', label: 'Deadlock Mastery', sublabel: 'Core Concept', role: 'core' },
            { id: 'm1', label: '4 Coffman Rules', sublabel: 'All 4 simultaneous', role: 'input' },
            { id: 'm2', label: 'Lock Ordering', sublabel: 'Prevents cycles', role: 'output' },
            { id: 'm3', label: 'Banker’s Check', sublabel: 'Safe sequence', role: 'highlight' },
          ],
          edges: [
            { from: 'm0', to: 'm1', label: 'Cause' },
            { from: 'm0', to: 'm2', label: 'Prevention' },
            { from: 'm0', to: 'm3', label: 'Avoidance' },
          ],
        },
      },
    ],
  },
  {
    keywords: ['binary search', 'sorted array', 'divide and conquer', 'log n', 'logarithmic'],
    topicTitle: 'Binary Search',
    category: 'Computer Science',
    summary:
      'An efficient divide-and-conquer search algorithm that repeatedly halves a sorted search space, locating a target value in O(log n) time.',
    recommendedLevel: 'Undergraduate',
    recommendedDifficulty: 'Beginner',
    imageAsset: ASSETS.cs,
    youtubeQuery: 'Binary Search algorithm visual explanation time complexity O(log n)',
    prerequisites: [
      { title: 'Arrays & Indexing', difficulty: 'Beginner', whyUseful: 'Binary search relies on O(1) random access by index.' },
      { title: 'Time Complexity (Big-O)', difficulty: 'Beginner', whyUseful: 'Helps understand why halving yields logarithmic speed.' },
    ],
    objectives: [
      'Understand why Binary Search strictly requires a sorted or monotonic search space.',
      'Trace low, mid, and high pointers accurately without off-by-one bugs.',
      'Explain why O(log n) scales dramatically better than O(n) linear scan.',
    ],
    terminology: [
      {
        term: 'Sorted Array',
        simple: 'Numbers arranged in order from smallest to largest.',
        academic: 'A contiguous linear data structure satisfying A[i] ≤ A[i+1] for all valid indices.',
        telugu: 'Sorted Array అంటే విలువలు చిన్న నుండి పెద్ద క్రమంలో అమర్చబడిన array.',
        hindi: 'Sorted Array का मतलब है कि तत्व छोटे से बड़े क्रम में व्यवस्थित हों।',
      },
      {
        term: 'Search Space',
        simple: 'The remaining range between low and high where the answer could still be.',
        academic: 'The active index interval [low, high] guaranteed to contain the target if present.',
        telugu: 'Search Space అంటే target ఉండే అవకాశం ఉన్న [low, high] మధ్య భాగం.',
        hindi: 'Search Space वह [low, high] सीमा है जहाँ उत्तर मिलने की संभावना बची है।',
      },
      {
        term: 'O(log n)',
        simple: 'Doubling the data size adds just ONE extra step.',
        academic: 'Logarithmic time complexity bounded by ⌊log₂(n)⌋ + 1 comparisons.',
        telugu: 'O(log n) అంటే డేటా రెట్టింపు అయినా కేవలం ఒక్క అదనపు step మాత్రమే పెరగడం.',
        hindi: 'O(log n) का अर्थ है कि डेटा दोगुना होने पर भी केवल एक अतिरिक्त चरण बढ़ता है।',
      },
    ],
    coreExplanation:
      'Instead of checking every item one by one, Binary Search checks the middle element of a sorted array. Because the array is sorted, comparing the middle value to the target lets us throw away an entire half of the remaining items in a single step.',
    analogies: [
      'Looking up a word in a physical dictionary: you open to the middle, see if your word comes before or after, and discard the wrong half immediately.',
      'Guessing a secret number between 1 and 100 when told "too high" or "too low"—starting at 50 cuts the possibilities in half every guess.',
    ],
    applications: [
      'Database B-Tree index lookups across millions of records in milliseconds.',
      'Git bisect debugging to pinpoint the exact commit that introduced a bug.',
      'Binary search on answer space in competitive programming and resource allocation.',
    ],
    misconceptions: [
      'Binary Search ONLY works when the search space has a monotonic property (such as sorted order).',
      'Calculating mid = (low + high) / 2 can cause integer overflow in C++/Java; use low + (high - low) / 2.',
    ],
    notes: [
      {
        heading: 'Core Algorithm & Safe Midpoint',
        points: [
          'Initialize low = 0, high = n - 1.',
          'Loop while low <= high.',
          'Compute mid = low + Math.floor((high - low) / 2).',
          'If arr[mid] === target return mid; if arr[mid] < target set low = mid + 1; else high = mid - 1.',
        ],
        formula: 'Max comparisons = ⌊log₂(n)⌋ + 1 (1,000,000 items → ~20 steps)',
      },
    ],
    quiz: [
      {
        id: 'bs-q1',
        question: 'At most how many comparisons does Binary Search need on a sorted array of 1,024 elements?',
        options: ['512', '10 to 11', '100', '1,024'],
        correctIndex: 1,
        explanation: 'Since 2¹⁰ = 1,024, halving the array 10–11 times reduces the search space to 1 element.',
      },
      {
        id: 'bs-q2',
        question: 'Why is mid = low + (high - low) / 2 preferred over (low + high) / 2?',
        options: [
          'It prevents integer overflow when low + high exceeds the 32-bit max integer limit.',
          'It makes the algorithm O(1).',
          'It works on unsorted arrays.',
          'It skips checking the middle element.',
        ],
        correctIndex: 0,
        explanation: 'Adding two large indices low + high can overflow signed 32-bit integers, whereas subtracting first keeps the value in range.',
      },
    ],
    flashcards: [
      {
        front: 'What is the prerequisite condition for standard Binary Search?',
        back: 'The array or search space must be sorted (monotonic).',
        hint: 'Without order, discarding half the array could discard the target.',
      },
      {
        front: 'What are the Best, Average, and Worst-case time complexities of Binary Search?',
        back: 'Best: O(1) when mid hits target immediately. Average & Worst: O(log n).',
        hint: 'Each miss halves the search interval.',
      },
    ],
    relatedTopics: [
      { title: 'Arrays & Indexing', relation: 'prerequisite', summary: 'Contiguous O(1) index access.', category: 'Programming' },
      { title: 'Time Complexity (Big-O)', relation: 'prerequisite', summary: 'Measuring algorithmic growth.', category: 'Computer Science' },
      { title: 'Binary Search Trees', relation: 'related', summary: 'Dynamic tree structure enabling O(log n) search.', category: 'Computer Science' },
      { title: 'Lower & Upper Bound Search', relation: 'advanced', summary: 'Finding first/last occurrence with duplicates.', category: 'Programming' },
      { title: 'Database B-Tree Indexing', relation: 'application', summary: 'Fast disk/memory lookups at scale.', category: 'Computer Science' },
    ],
    sceneBlueprints: [
      {
        title: 'Why Linear Search Hits a Wall',
        purpose: 'Motivate the need for halving over scanning.',
        narrationEn:
          'If a phonebook has one million names, checking them one by one from page one could take a million steps. There must be a smarter way when the pages are already sorted.',
        narrationTe:
          'ఒక మిలియన్ పేర్లు ఉన్న ఫోన్‌బుక్‌లో ఒకొక్క పేరు వెతికితే మిలియన్ steps పడతాయి. కానీ పేర్లు sorted order లో ఉన్నప్పుడు మధ్యలో తెరిచి సగం పుస్తకాన్ని వెంటనే పక్కన పెట్టవచ్చు.',
        narrationHi:
          'अगर किसी फ़ोनबुक में दस लाख नाम हैं, तो एक-एक करके ढूँढने में दस लाख कदम लग सकते हैं। लेकिन जब नाम sorted हों, तो हम बीच से खोलकर आधा हिस्सा एक बार में छोड़ सकते हैं।',
        visualDesc: 'Linear scan vs logarithmic halving comparison.',
        terms: ['Linear Search', 'Sorted Array'],
        visualType: 'graph',
        diagram: {
          title: 'Linear O(n) vs Binary O(log n)',
          diagramType: 'graph',
          caption: 'For 1,000,000 items, linear scan needs up to 1,000,000 checks; binary search needs ~20.',
          nodes: [
            { id: 'g1', label: 'n = 1,000,000', sublabel: 'Input Size', role: 'input' },
            { id: 'g2', label: 'Linear: 1,000,000 steps', sublabel: 'O(n)', role: 'warning' },
            { id: 'g3', label: 'Binary: ~20 steps', sublabel: 'O(log n)', role: 'output' },
          ],
          edges: [
            { from: 'g1', to: 'g2', label: 'Check one by one' },
            { from: 'g1', to: 'g3', label: 'Halve each step' },
          ],
        },
      },
      {
        title: 'Three Pointers: Low, Mid, High',
        purpose: 'Define the mechanics of the active search window.',
        narrationEn:
          'Binary search tracks three indices: low at the start, high at the end, and mid right in the center. Every decision shrinks the window between low and high.',
        narrationTe:
          'Binary search లో మూడు pointers ఉంటాయి: ప్రారంభంలో low, చివరలో high, మరియు మధ్యలో mid. ప్రతి comparison తర్వాత low లేదా high మారి search window సగానికి తగ్గుతుంది.',
        narrationHi:
          'Binary search में तीन pointers होते हैं: शुरुआत में low, अंत में high, और ठीक बीच में mid। हर तुलना के बाद search window आधी हो जाती है।',
        visualDesc: 'Pointer placement on a sorted array.',
        terms: ['low', 'mid', 'high', 'Search Space'],
        visualType: 'process',
        diagram: {
          title: 'Pointer Elimination Cycle',
          diagramType: 'process',
          caption: 'Compare arr[mid] with target to discard left or right half.',
          nodes: [
            { id: 'b1', label: 'Compute mid', sublabel: 'low + (high - low) / 2', role: 'input' },
            { id: 'b2', label: 'arr[mid] == target?', sublabel: 'Found! Return mid', role: 'output' },
            { id: 'b3', label: 'arr[mid] < target', sublabel: 'Move low = mid + 1', role: 'process' },
            { id: 'b4', label: 'arr[mid] > target', sublabel: 'Move high = mid - 1', role: 'highlight' },
          ],
          edges: [
            { from: 'b1', to: 'b2', label: 'Match' },
            { from: 'b1', to: 'b3', label: 'Too small' },
            { from: 'b1', to: 'b4', label: 'Too large' },
          ],
        },
      },
      {
        title: 'Halving the Sorted Window',
        purpose: 'Walk through a concrete numeric trace.',
        narrationEn:
          'Suppose we search for 37 in [5, 12, 19, 24, 37, 48, 63]. The middle is 24. Since 37 is larger, we drop 5, 12, 19, and 24 in one move, then check 48, and land squarely on 37.',
        narrationTe:
          '[5, 12, 19, 24, 37, 48, 63] లో 37 ను వెతుకుదాం. మధ్య విలువ 24. 37 పెద్దది కాబట్టి ఎడమవైపు సగాన్ని వదిలేసి, కుడివైపు మాత్రమే వెతుకుతాం.',
        narrationHi:
          'मान लें [5, 12, 19, 24, 37, 48, 63] में 37 खोजना है। बीच में 24 है। चूँकि 37 बड़ा है, हम बाएँ आधे हिस्से को एक ही कदम में छोड़ देते हैं।',
        visualDesc: 'Step-by-step trace locating 37 in 3 comparisons.',
        terms: ['Midpoint', 'Elimination'],
        visualType: 'timeline',
        diagram: {
          title: 'Trace: Finding 37',
          diagramType: 'timeline',
          caption: 'Window shrinks from 7 elements → 3 elements → 1 element.',
          nodes: [
            { id: 'tr1', label: 'Step 1: [5..63]', sublabel: 'mid = 24 (< 37)', role: 'input' },
            { id: 'tr2', label: 'Step 2: [37, 48, 63]', sublabel: 'mid = 48 (> 37)', role: 'process' },
            { id: 'tr3', label: 'Step 3: [37]', sublabel: 'mid = 37 (Match!)', role: 'output' },
          ],
          edges: [
            { from: 'tr1', to: 'tr2', label: 'low = mid + 1' },
            { from: 'tr2', to: 'tr3', label: 'high = mid - 1' },
          ],
        },
      },
      {
        title: 'The Integer Overflow Trap',
        purpose: 'Highlight a classic interview edge case.',
        narrationEn:
          'In languages with fixed 32-bit integers, adding low plus high can overflow. Writing low plus half of high minus low gives the exact same midpoint safely.',
        narrationTe:
          'పెద్ద arrays లో (low + high) / 2 చేస్తే integer overflow రావచ్చు. అందుకే ఎప్పుడూ low + (high - low) / 2 వాడాలి.',
        narrationHi:
          'बड़े arrays में (low + high) / 2 लिखने से integer overflow हो सकता है। इसलिए हमेशा low + (high - low) / 2 का उपयोग करें।',
        visualDesc: 'Safe midpoint arithmetic comparison.',
        terms: ['Integer Overflow', 'Edge Case'],
        visualType: 'flowchart',
        diagram: {
          title: 'Safe Midpoint Formula',
          diagramType: 'flowchart',
          caption: 'Avoid overflow in C++, Java, and Go.',
          nodes: [
            { id: 'ov1', label: '(low + high) / 2', sublabel: 'Risk of overflow', role: 'warning' },
            { id: 'ov2', label: 'low + (high - low) / 2', sublabel: 'Always safe', role: 'output' },
          ],
          edges: [{ from: 'ov1', to: 'ov2', label: 'Replace with' }],
        },
      },
      {
        title: 'Beyond Arrays: Git Bisect & Answer Space',
        purpose: 'Expand mental model to monotonic functions.',
        narrationEn:
          'Binary search is not just for arrays. Anytime a condition switches cleanly from false to true—like finding which code commit broke a build—binary search finds the turning point.',
        narrationTe:
          'Binary search కేవలం arrays కే కాదు—git bisect ద్వారా ఏ commit లో bug వచ్చిందో కనిపెట్టడానికి కూడా ఇదే సూత్రం ఉపయోగపడుతుంది.',
        narrationHi:
          'Binary search सिर्फ़ arrays तक सीमित नहीं है—git bisect जैसे टूल में भी यह पता लगाने के लिए कि किस commit ने कोड तोड़ा, यही तरीका काम आता है।',
        visualDesc: 'Monotonic false-to-true boundary search.',
        terms: ['Monotonic', 'Git Bisect'],
        visualType: 'system',
        diagram: {
          title: 'Binary Search on Monotonic Space',
          diagramType: 'system',
          caption: 'Locate the exact transition boundary in O(log n) tests.',
          nodes: [
            { id: 'm1', label: 'Passing Commits', sublabel: 'False (No Bug)', role: 'input' },
            { id: 'm2', label: 'First Failing Commit', sublabel: 'Target Boundary', role: 'warning' },
            { id: 'm3', label: 'Later Commits', sublabel: 'True (Has Bug)', role: 'process' },
          ],
          edges: [
            { from: 'm1', to: 'm2', label: 'Narrow right' },
            { from: 'm2', to: 'm3', label: 'Narrow left' },
          ],
        },
      },
      {
        title: 'Summary & Interview Readiness',
        purpose: 'Wrap up complexity and invariant checks.',
        narrationEn:
          'Keep three invariants in mind: sorted or monotonic input, loop while low is less than or equal to high, and update boundaries past mid so the loop always terminates.',
        narrationTe:
          'మూడు విషయాలు గుర్తుంచుకోండి: sorted data, low <= high loop, మరియు mid దాటి boundaries update చేయడం.',
        narrationHi:
          'तीन नियम याद रखें: डेटा sorted हो, low <= high शर्त रहे, और boundaries को mid से आगे बढ़ाएँ ताकि loop हमेशा समाप्त हो।',
        visualDesc: 'Complete Binary Search checklist.',
        terms: ['Invariant', 'O(log n)', 'O(1) Space'],
        visualType: 'mindmap',
        diagram: {
          title: 'Binary Search Mastery',
          diagramType: 'mindmap',
          caption: 'Iterative binary search runs in O(log n) time and O(1) space.',
          nodes: [
            { id: 'bsm', label: 'Binary Search', sublabel: 'O(log n) Time · O(1) Space', role: 'core' },
            { id: 'bs1', label: 'Sorted / Monotonic', sublabel: 'Prerequisite', role: 'input' },
            { id: 'bs2', label: 'low + (high-low)/2', sublabel: 'Safe midpoint', role: 'process' },
            { id: 'bs3', label: 'halve every step', sublabel: '20 steps / 1M items', role: 'output' },
          ],
          edges: [
            { from: 'bsm', to: 'bs1' },
            { from: 'bsm', to: 'bs2' },
            { from: 'bsm', to: 'bs3' },
          ],
        },
      },
    ],
  },
  {
    keywords: ['cardiac cycle', 'heart', 'systole', 'diastole', 'ventricle', 'atria', 'lub dub'],
    topicTitle: 'The Cardiac Cycle',
    category: 'Medical',
    summary:
      'The coordinated sequence of mechanical contraction (systole) and relaxation (diastole) across one complete heartbeat, lasting roughly 0.8 seconds at 72 bpm.',
    recommendedLevel: 'Medical',
    recommendedDifficulty: 'Intermediate',
    imageAsset: ASSETS.medical,
    youtubeQuery: 'Cardiac cycle physiology systole diastole pressure volume loop',
    prerequisites: [
      { title: 'Heart Chambers & Valves Anatomy', difficulty: 'Beginner', whyUseful: 'Knowing AV and semilunar valve locations clarifies blood direction.' },
      { title: 'Cardiac Conduction System (SA/AV Node)', difficulty: 'Intermediate', whyUseful: 'Electrical depolarization triggers each mechanical contraction.' },
    ],
    objectives: [
      'Trace blood pressure gradients opening and closing AV and semilunar valves.',
      'Differentiate the phases of ventricular systole and diastole within 0.8 seconds.',
      'Connect S1 ("Lub") and S2 ("Dub") heart sounds to exact valve closures.',
    ],
    terminology: [
      {
        term: 'Systole',
        simple: 'The squeezing phase when heart chambers pump blood out.',
        academic: 'Active myocardial contraction generating pressure to eject blood into pulmonary and systemic arteries.',
        telugu: 'Systole అంటే గుండె గదులు సంకోచించి రక్తాన్ని బయటకు పంప్ చేసే దశ.',
        hindi: 'Systole वह चरण है जब हृदय के कक्ष सिकुड़कर रक्त को बाहर पंप करते हैं।',
      },
      {
        term: 'Diastole',
        simple: 'The relaxing phase when heart chambers refill with blood.',
        academic: 'Myocardial relaxation lowering chamber pressure to permit passive and active ventricular filling.',
        telugu: 'Diastole అంటే గుండె గదులు విశ్రాంతి తీసుకొని తిరిగి రక్తంతో నిండే దశ.',
        hindi: 'Diastole वह चरण है जब हृदय के कक्ष शिथिल होकर फिर से रक्त से भरते हैं।',
      },
      {
        term: 'Isovolumetric Contraction',
        simple: 'Ventricles squeeze tightly while all four valves are closed, so pressure spikes without blood moving yet.',
        academic: 'Early systole interval between AV valve closure (S1) and semilunar valve opening where ventricular volume stays constant.',
        telugu: 'Isovolumetric Contraction అంటే అన్ని valves మూసి ఉన్నప్పుడు రక్త పరిమాణం మారకుండా ఒత్తిడి పెరిగే దశ.',
        hindi: 'Isovolumetric Contraction में सभी वाल्व बंद रहते हैं और रक्त की मात्रा बदले बिना दबाव तेज़ी से बढ़ता है।',
      },
    ],
    coreExplanation:
      'Blood always flows from higher pressure to lower pressure, and heart valves are passive one-way doors controlled purely by pressure differences. Each 0.8-second heartbeat alternates between filling (diastole) and pressurized ejection (systole). Educational note: This material supports physiology study and does not replace clinical medical training or patient care guidance.',
    analogies: [
      'A double-door airlock chamber: one door shuts tightly before pressure builds enough to push the exit door open, ensuring traffic never flows backward.',
    ],
    applications: [
      'Interpreting heart murmurs on auscultation by timing whether noise occurs between S1–S2 (systolic) or S2–S1 (diastolic).',
      'Understanding how tachycardia shortens diastole time and reduces coronary perfusion.',
    ],
    misconceptions: [
      'Heart valves do NOT have muscles that pull them open; they open and snap shut passively due to pressure gradients.',
      'Atrial kick only contributes ~20% of ventricular filling at rest—about 80% flows in passively before the atria even contract.',
    ],
    notes: [
      {
        heading: 'Phase Timing at 72 bpm (0.8 s total)',
        points: [
          'Atrial Systole (~0.1 s): Final 20% "atrial kick" tops off ventricles.',
          'Isovolumetric Contraction (~0.05 s): Ventricular pressure > Atrial pressure → AV valves close (S1 "Lub").',
          'Ventricular Ejection (~0.25 s): Ventricular pressure > Aortic (80 mmHg) → Semilunar valves open.',
          'Isovolumetric Relaxation (~0.08 s): Ventricles relax → Semilunar valves snap shut (S2 "Dub").',
          'Ventricular Filling (~0.32 s): AV valves open → rapid passive filling.',
        ],
        formula: 'Cardiac Output (CO) = Heart Rate (HR) × Stroke Volume (SV)',
      },
    ],
    quiz: [
      {
        id: 'cc-q1',
        question: 'What directly causes the first heart sound, S1 ("Lub")?',
        options: [
          'Closure of the aortic and pulmonary semilunar valves',
          'Closure of the mitral and tricuspid (AV) valves at the start of ventricular systole',
          'Atrial contraction',
          'Opening of the aortic valve',
        ],
        correctIndex: 1,
        explanation: 'As ventricles begin contracting, ventricular pressure exceeds atrial pressure, snapping the AV valves shut to produce S1.',
      },
      {
        id: 'cc-q2',
        question: 'During Isovolumetric Contraction, which valves are open?',
        options: ['Only AV valves', 'Only Semilunar valves', 'All four valves are closed', 'All four valves are open'],
        correctIndex: 2,
        explanation: 'AV valves have just closed and ventricular pressure has not yet exceeded aortic/pulmonary diastolic pressure, so all four valves are closed.',
      },
    ],
    flashcards: [
      {
        front: 'What produces S1 ("Lub") and S2 ("Dub")?',
        back: 'S1 = closure of AV (mitral & tricuspid) valves. S2 = closure of Semilunar (aortic & pulmonary) valves.',
        hint: 'Heart sounds come from valves snapping shut, not opening.',
      },
      {
        front: 'How long is one cardiac cycle at 75 bpm?',
        back: '60 seconds / 75 beats = 0.8 seconds (~0.3 s systole, ~0.5 s diastole).',
        hint: 'Diastole takes longer than systole at rest.',
      },
    ],
    relatedTopics: [
      { title: 'Cardiac Conduction System', relation: 'prerequisite', summary: 'SA node, AV node, and Purkinje fibers.', category: 'Medical' },
      { title: 'Heart Chambers & Valves', relation: 'prerequisite', summary: 'Structural pathway of blood flow.', category: 'Medical' },
      { title: 'Wiggers Diagram', relation: 'related', summary: 'Synchronized ECG, pressure, volume, and sound curves.', category: 'Medical' },
      { title: 'Valvular Murmurs', relation: 'application', summary: 'Clinical auscultation of stenosis and regurgitation.', category: 'Medical' },
    ],
    sceneBlueprints: [
      {
        title: 'Pressure Drives Everything',
        purpose: 'Establish the physical rule governing heart valves.',
        narrationEn:
          'At rest, your heart completes one full cycle every 0.8 seconds. Every valve in the heart works like a passive swinging door—it only opens when blood pressure behind it exceeds the pressure ahead.',
        narrationTe:
          'విశ్రాంతి స్థితిలో మీ గుండె ప్రతి 0.8 సెకన్లకు ఒక పూర్తి cycle ను పూర్తి చేస్తుంది. గుండెలోని valves అన్నీ pressure తేడా వల్ల మాత్రమే తెరుచుకొని మూసుకుంటాయి.',
        narrationHi:
          'आराम की अवस्था में आपका हृदय हर 0.8 सेकंड में एक पूरा चक्र पूरा करता है। हृदय के सभी वाल्व केवल दबाव के अंतर (pressure gradient) से ही खुलते और बंद होते हैं।',
        visualDesc: 'Pressure gradient driving passive one-way valve action.',
        terms: ['Pressure Gradient', 'AV Valves', 'Semilunar Valves'],
        visualType: 'process',
        diagram: {
          title: 'One-Way Pressure Valve Principle',
          diagramType: 'process',
          caption: 'Fluid moves strictly from higher pressure to lower pressure.',
          safetyNote: 'Educational physiology overview only; not clinical medical advice.',
          nodes: [
            { id: 'c1', label: 'Atria Fill', sublabel: 'Venous return', role: 'input' },
            { id: 'c2', label: 'AV Valves Open', sublabel: 'P_atria > P_ventricle', role: 'process' },
            { id: 'c3', label: 'Ventricles Squeeze', sublabel: 'Pressure rises steeply', role: 'highlight' },
            { id: 'c4', label: 'Semilunar Open', sublabel: 'P_ventricle > P_aorta', role: 'output' },
          ],
          edges: [
            { from: 'c1', to: 'c2', label: 'Passive flow' },
            { from: 'c2', to: 'c3', label: 'AV shuts (S1)' },
            { from: 'c3', to: 'c4', label: 'Ejection' },
          ],
        },
      },
      {
        title: 'Passive Filling & Atrial Kick',
        purpose: 'Explain late diastole before ventricular systole.',
        narrationEn:
          'During ventricular filling, about eighty percent of blood glides effortlessly from the atria into the relaxed ventricles. Then the atria contract briefly—called the atrial kick—to top off the final twenty percent.',
        narrationTe:
          'Ventricular filling లో సుమారు 80% రక్తం సహజంగానే కిందకు ప్రవహిస్తుంది. చివరి 20% రక్తాన్ని నింపడానికి atria సంకోచిస్తాయి, దీనినే Atrial Kick అంటారు.',
        narrationHi:
          'Ventricular filling के दौरान लगभग 80% रक्त अपने आप नीचे भर जाता है। शेष 20% को भरने के लिए atria थोड़ा सिकुड़ते हैं, जिसे Atrial Kick कहते हैं।',
        visualDesc: '80% passive filling followed by 20% atrial systole.',
        terms: ['Diastole', 'Atrial Kick'],
        visualType: 'graph',
        diagram: {
          title: 'Ventricular Filling Composition',
          diagramType: 'graph',
          caption: 'Most ventricular volume fills passively before the atria contract.',
          nodes: [
            { id: 'vf1', label: 'Passive Filling', sublabel: '~80% of volume', role: 'input' },
            { id: 'vf2', label: 'Atrial Systole (Kick)', sublabel: '~20% top-off', role: 'process' },
            { id: 'vf3', label: 'End-Diastolic Volume', sublabel: '~120 mL ready', role: 'output' },
          ],
          edges: [
            { from: 'vf1', to: 'vf3' },
            { from: 'vf2', to: 'vf3' },
          ],
        },
      },
      {
        title: 'Isovolumetric Contraction & S1 ("Lub")',
        purpose: 'Explain the brief sealed pressure spike.',
        narrationEn:
          'When ventricles fire, pressure jumps above the atria and snaps the mitral and tricuspid valves shut—creating the S1 "Lub" sound. For 50 milliseconds, all four valves are sealed while pressure climbs.',
        narrationTe:
          'Ventricles సంకోచించిన వెంటనే AV valves మూసుకుపోయి S1 "Lub" శబ్దం వస్తుంది. కొద్ది క్షణాల పాటు నాలుగు valves మూసి ఉండి ఒత్తిడి వేగంగా పెరుగుతుంది.',
        narrationHi:
          'जैसे ही ventricles सिकुड़ते हैं, AV वाल्व बंद हो जाते हैं और S1 "लब" की ध्वनि उत्पन्न होती है। कुछ क्षणों के लिए चारों वाल्व बंद रहते हैं।',
        visualDesc: 'All four valves sealed during isovolumetric pressure rise.',
        terms: ['Isovolumetric Contraction', 'S1 Lub'],
        visualType: 'system',
        diagram: {
          title: 'Isovolumetric Contraction Chamber',
          diagramType: 'system',
          caption: 'Volume stays fixed (~120 mL) while left ventricular pressure climbs from 5 to 80 mmHg.',
          nodes: [
            { id: 'iso1', label: 'AV Valves Shut', sublabel: 'Generates S1 (Lub)', role: 'warning' },
            { id: 'iso2', label: 'Sealed Ventricle', sublabel: 'Volume constant', role: 'core' },
            { id: 'iso3', label: 'Aortic Valve Closed', sublabel: 'Waits for > 80 mmHg', role: 'highlight' },
          ],
          edges: [
            { from: 'iso1', to: 'iso2', label: 'No backflow' },
            { from: 'iso2', to: 'iso3', label: 'Pressure climbs' },
          ],
        },
      },
      {
        title: 'Ventricular Ejection',
        purpose: 'Describe blood rushing into aorta and pulmonary trunk.',
        narrationEn:
          'Once left ventricular pressure crosses 80 millimeters of mercury, the aortic valve bursts open and roughly 70 milliliters of oxygenated blood surges into the body.',
        narrationTe:
          'Left ventricle ఒత్తిడి 80 mmHg దాటిన వెంటనే aortic valve తెరుచుకొని సుమారు 70 mL రక్తం శరీరమంతా సరఫరా అవుతుంది.',
        narrationHi:
          'जैसे ही left ventricle का दबाव 80 mmHg पार करता है, aortic वाल्व खुल जाता है और लगभग 70 mL रक्त शरीर में पंप होता है।',
        visualDesc: 'Stroke volume ejection into systemic circulation.',
        terms: ['Ventricular Ejection', 'Stroke Volume'],
        visualType: 'flowchart',
        diagram: {
          title: 'Systolic Ejection Flow',
          diagramType: 'flowchart',
          caption: 'Stroke Volume (~70 mL) leaves each ventricle per beat.',
          nodes: [
            { id: 'ej1', label: 'P_LV > 80 mmHg', sublabel: 'Threshold crossed', role: 'input' },
            { id: 'ej2', label: 'Aortic Valve Opens', sublabel: 'Forward flow', role: 'process' },
            { id: 'ej3', label: '70 mL Stroke Volume', sublabel: '50 mL End-Systolic left', role: 'output' },
          ],
          edges: [
            { from: 'ej1', to: 'ej2' },
            { from: 'ej2', to: 'ej3' },
          ],
        },
      },
      {
        title: 'Isovolumetric Relaxation & S2 ("Dub")',
        purpose: 'Explain end of systole and reset of the cycle.',
        narrationEn:
          'As ventricles relax, pressure drops below the aorta. Blood briefly tries to fall back, snapping the semilunar valves shut to create the crisp S2 "Dub" sound before filling restarts.',
        narrationTe:
          'Ventricles విశ్రాంతి తీసుకున్నప్పుడు semilunar valves మూసుకుపోయి S2 "Dub" శబ్దం వస్తుంది. ఆ తర్వాత తిరిగి కొత్త cycle మొదలవుతుంది.',
        narrationHi:
          'जब ventricles शिथिल होते हैं, तो semilunar वाल्व बंद हो जाते हैं और S2 "डब" की ध्वनि आती है, जिसके बाद भरने का चक्र फिर शुरू होता है।',
        visualDesc: 'Semilunar closure generating S2 sound.',
        terms: ['Isovolumetric Relaxation', 'S2 Dub'],
        visualType: 'timeline',
        diagram: {
          title: '0.8s Cardiac Cycle Timeline',
          diagramType: 'timeline',
          caption: 'Full heartbeat coordination across systole and diastole.',
          nodes: [
            { id: 'tm1', label: '0.0–0.1s', sublabel: 'Atrial Systole', role: 'input' },
            { id: 'tm2', label: '0.1–0.15s', sublabel: 'Isovol. Contraction (S1)', role: 'warning' },
            { id: 'tm3', label: '0.15–0.4s', sublabel: 'Ventricular Ejection', role: 'highlight' },
            { id: 'tm4', label: '0.4–0.8s', sublabel: 'Relaxation (S2) & Refill', role: 'output' },
          ],
          edges: [
            { from: 'tm1', to: 'tm2' },
            { from: 'tm2', to: 'tm3' },
            { from: 'tm3', to: 'tm4' },
          ],
        },
      },
      {
        title: 'Clinical Recap: Listening to the Cycle',
        purpose: 'Tie physiology to clinical auscultation.',
        narrationEn:
          'Between S1 and S2 lies systole; between S2 and the next S1 lies diastole. Mastering this rhythm lets clinicians locate murmurs and understand cardiac output.',
        narrationTe:
          'S1 మరియు S2 మధ్య Systole, S2 మరియు తదుపరి S1 మధ్య Diastole ఉంటాయి. ఈ సమయ క్రమాన్ని అర్థం చేసుకోవడం వైద్య విద్యార్థులకు ఎంతో కీలకం.',
        narrationHi:
          'S1 और S2 के बीच Systole होता है, और S2 से अगले S1 के बीच Diastole। इस लय को समझकर चिकित्सक हृदय की ध्वनियों का सही विश्लेषण करते हैं।',
        visualDesc: 'Wiggers-inspired cycle map.',
        terms: ['S1', 'S2', 'Cardiac Output'],
        visualType: 'mindmap',
        diagram: {
          title: 'Cardiac Cycle Clinical Map',
          diagramType: 'mindmap',
          caption: 'Integrate pressure, valves, and heart sounds.',
          nodes: [
            { id: 'cm0', label: 'Cardiac Cycle (0.8s)', sublabel: '72 bpm baseline', role: 'core' },
            { id: 'cm1', label: 'S1 ("Lub")', sublabel: 'AV valves shut', role: 'input' },
            { id: 'cm2', label: 'Systole (0.3s)', sublabel: 'Ejection phase', role: 'highlight' },
            { id: 'cm3', label: 'S2 ("Dub")', sublabel: 'Semilunar shut', role: 'warning' },
            { id: 'cm4', label: 'Diastole (0.5s)', sublabel: 'Passive + Kick refill', role: 'output' },
          ],
          edges: [
            { from: 'cm0', to: 'cm1' },
            { from: 'cm0', to: 'cm2' },
            { from: 'cm0', to: 'cm3' },
            { from: 'cm0', to: 'cm4' },
          ],
        },
      },
    ],
  },
  {
    keywords: ['recursion', 'base case', 'call stack', 'factorial', 'fibonacci'],
    topicTitle: 'Recursion',
    category: 'Programming',
    summary:
      'A problem-solving technique where a function solves a large problem by breaking it into smaller self-similar subproblems until reaching a base case.',
    recommendedLevel: 'Undergraduate',
    recommendedDifficulty: 'Beginner',
    imageAsset: ASSETS.cs,
    youtubeQuery: 'Recursion call stack base case visual explanation',
    prerequisites: [
      { title: 'Functions & Parameters', difficulty: 'Beginner', whyUseful: 'Understanding how functions accept inputs and return values.' },
      { title: 'The Call Stack', difficulty: 'Beginner', whyUseful: 'Shows how memory tracks paused function calls.' },
    ],
    objectives: [
      'Design a safe base case that stops infinite recursion.',
      'Trace stack frames pushing and unwinding during recursive execution.',
      'Identify when recursion shines (trees, divide-and-conquer) vs when iteration is better.',
    ],
    terminology: [
      {
        term: 'Base Case',
        simple: 'The stopping condition where the answer is already known directly.',
        academic: 'The non-recursive termination branch preventing infinite stack growth.',
        telugu: 'Base Case అంటే ఫంక్షన్ తనను తాను పిలవడం ఆపే ఆఖరి నియమం.',
        hindi: 'Base Case वह शर्त है जहाँ फ़ंक्शन खुद को दोबारा कॉल करना बंद कर देता है।',
      },
      {
        term: 'Call Stack',
        simple: 'A stack of sticky notes remembering where each paused function left off.',
        academic: 'A LIFO memory structure storing active stack frames, local variables, and return addresses.',
        telugu: 'Call Stack అంటే ప్రతి paused function వివరాలను వరుసగా దాచే మెమరీ నిర్మాణం.',
        hindi: 'Call Stack एक LIFO मेमोरी है जो हर रुके हुए फ़ंक्शन की स्थिति सहेजती है।',
      },
    ],
    coreExplanation:
      'Every valid recursive function has two parts: a Base Case that stops immediately, and a Recursive Step that moves strictly closer to that base case. Each call pauses on the Call Stack until the innermost call returns.',
    analogies: [
      'Russian Matryoshka nesting dolls: you open each doll to find a smaller one inside until you reach the tiny solid doll (the base case), then close them back up in reverse order.',
    ],
    applications: [
      'Traversing nested folders on a hard drive or JSON/DOM trees.',
      'Merge Sort, Quick Sort, and Binary Tree algorithms.',
    ],
    misconceptions: [
      'Missing or unreachable base cases cause a Stack Overflow error—not because recursion is broken, but because memory fills up.',
    ],
    notes: [
      {
        heading: 'Anatomy of Every Recursive Function',
        points: [
          '1. Base Case: if (n <= 1) return 1;',
          '2. Recursive Case: return n * factorial(n - 1);',
          '3. Progress Invariant: argument must strictly approach the base case.',
        ],
        formula: 'factorial(n) = n × factorial(n − 1), with factorial(0) = 1',
      },
    ],
    quiz: [
      {
        id: 'rec-q1',
        question: 'What happens if a recursive function lacks a reachable Base Case?',
        options: [
          'It automatically converts into a for-loop.',
          'It exhausts call stack memory, causing a Stack Overflow.',
          'It returns 0.',
          'It runs in O(1) time.',
        ],
        correctIndex: 1,
        explanation: 'Each unreturned call pushes a new frame onto the Call Stack until stack memory runs out.',
      },
    ],
    flashcards: [
      {
        front: 'What two parts must every recursive function have?',
        back: 'A Base Case (termination condition) and a Recursive Case (progressing toward the base case).',
        hint: 'Think: Stop + Shrink.',
      },
    ],
    relatedTopics: [
      { title: 'Call Stack Memory', relation: 'prerequisite', summary: 'LIFO frames created per function invocation.', category: 'Programming' },
      { title: 'Tree Traversal (DFS)', relation: 'application', summary: 'Navigating hierarchical nodes cleanly.', category: 'Computer Science' },
      { title: 'Dynamic Programming & Memoization', relation: 'advanced', summary: 'Caching overlapping recursive subproblems.', category: 'Computer Science' },
    ],
    sceneBlueprints: [
      {
        title: 'The Nesting Doll Idea',
        purpose: 'Build intuitive understanding of self-similarity.',
        narrationEn:
          'Recursion solves a huge task by delegating a slightly smaller version of the exact same task to itself, like opening nesting dolls until you hit the smallest solid core.',
        narrationTe:
          'Recursion అంటే పెద్ద సమస్యను చిన్న చిన్న సారూప్య భాగాలుగా విడగొట్టి, తనను తాను పిలుస్తూ పరిష్కరించే పద్ధతి.',
        narrationHi:
          'Recursion का अर्थ है किसी बड़े कार्य को उसी के छोटे रूपों में बाँटकर स्वयं को कॉल करते हुए हल करना।',
        visualDesc: 'Decreasing subproblem sizes toward base case.',
        terms: ['Self-Similarity', 'Subproblem'],
        visualType: 'process',
        diagram: {
          title: 'Recursive Reduction',
          diagramType: 'process',
          caption: 'Each step shrinks n until reaching n = 1.',
          nodes: [
            { id: 'r1', label: 'fact(4)', sublabel: '4 × fact(3)', role: 'input' },
            { id: 'r2', label: 'fact(3)', sublabel: '3 × fact(2)', role: 'process' },
            { id: 'r3', label: 'fact(2)', sublabel: '2 × fact(1)', role: 'highlight' },
            { id: 'r4', label: 'fact(1) = 1', sublabel: 'Base Case!', role: 'output' },
          ],
          edges: [
            { from: 'r1', to: 'r2', label: 'Push' },
            { from: 'r2', to: 'r3', label: 'Push' },
            { from: 'r3', to: 'r4', label: 'Stop & Return' },
          ],
        },
      },
      {
        title: 'The Call Stack Unwinding',
        purpose: 'Show how paused frames multiply back up.',
        narrationEn:
          'Once fact(1) returns 1, the call stack unwinds in reverse: 2 times 1 gives 2, 3 times 2 gives 6, and 4 times 6 gives 24.',
        narrationTe:
          'Base case 1 ని తిరిగి ఇచ్చిన తర్వాత, call stack వెనుకకు తిరిగి ఒక్కొక్క ఫలితాన్ని గుణిస్తూ చివరకు 24 ఇస్తుంది.',
        narrationHi:
          'जब fact(1) से 1 लौटता है, तो call stack उल्टे क्रम में खुलता है और गुणा करते हुए अंतिम उत्तर 24 देता है।',
        visualDesc: 'Stack unwind returning 1 → 2 → 6 → 24.',
        terms: ['Call Stack', 'Unwinding'],
        visualType: 'timeline',
        diagram: {
          title: 'Stack Unwind Flow',
          diagramType: 'timeline',
          caption: 'Last-In, First-Out return evaluation.',
          nodes: [
            { id: 'u1', label: 'fact(1) → 1', sublabel: 'Base returns', role: 'input' },
            { id: 'u2', label: 'fact(2) → 2', sublabel: '2 × 1', role: 'process' },
            { id: 'u3', label: 'fact(3) → 6', sublabel: '3 × 2', role: 'highlight' },
            { id: 'u4', label: 'fact(4) → 24', sublabel: 'Final answer', role: 'output' },
          ],
          edges: [
            { from: 'u1', to: 'u2' },
            { from: 'u2', to: 'u3' },
            { from: 'u3', to: 'u4' },
          ],
        },
      },
      {
        title: 'Base Case Guardrail',
        purpose: 'Explain Stack Overflow prevention.',
        narrationEn:
          'Always write your base case first. Without it, frames pile up forever until the runtime throws a Stack Overflow.',
        narrationTe:
          'ఎప్పుడూ ముందుగా Base Case రాయండి. లేకపోతే Stack Overflow లోపం వస్తుంది.',
        narrationHi:
          'हमेशा पहले Base Case लिखें, वरना अनंत कॉल्स के कारण Stack Overflow हो जाएगा।',
        visualDesc: 'Base case check branching cleanly.',
        terms: ['Base Case', 'Stack Overflow'],
        visualType: 'flowchart',
        diagram: {
          title: 'Base Case Guard',
          diagramType: 'flowchart',
          caption: 'Check termination before recursing.',
          nodes: [
            { id: 'bc1', label: 'n <= 1 ?', sublabel: 'Entry guard', role: 'input' },
            { id: 'bc2', label: 'Return 1', sublabel: 'Safe stop', role: 'output' },
            { id: 'bc3', label: 'n * fact(n - 1)', sublabel: 'Shrink toward 1', role: 'process' },
          ],
          edges: [
            { from: 'bc1', to: 'bc2', label: 'Yes' },
            { from: 'bc1', to: 'bc3', label: 'No' },
          ],
        },
      },
      {
        title: 'Where Recursion Excels',
        purpose: 'Connect to trees and real codebases.',
        narrationEn:
          'Whenever data branches naturally—like file folders, HTML DOM trees, or expression parsers—recursion expresses the logic in a few crystal-clear lines.',
        narrationTe:
          'ఫోల్డర్లు లేదా tree structures వంటి branching data లో recursion కోడ్‌ను చాలా సులభంగా మారుస్తుంది.',
        narrationHi:
          'फ़ाइल फ़ोल्डर या tree structures जैसे डेटा में recursion कोड को बेहद साफ़ और संक्षिप्त बना देता है।',
        visualDesc: 'Tree branching recursion.',
        terms: ['Tree Traversal', 'Divide and Conquer'],
        visualType: 'mindmap',
        diagram: {
          title: 'Recursion Applications',
          diagramType: 'mindmap',
          caption: 'Best suited for hierarchical and divide-and-conquer problems.',
          nodes: [
            { id: 'ra0', label: 'Recursion', sublabel: 'Problem Solver', role: 'core' },
            { id: 'ra1', label: 'File Directories', sublabel: 'Nested folders', role: 'input' },
            { id: 'ra2', label: 'Merge & Quick Sort', sublabel: 'Divide & conquer', role: 'process' },
            { id: 'ra3', label: 'DOM / AST Trees', sublabel: 'Compilers & UI', role: 'output' },
          ],
          edges: [
            { from: 'ra0', to: 'ra1' },
            { from: 'ra0', to: 'ra2' },
            { from: 'ra0', to: 'ra3' },
          ],
        },
      },
      {
        title: 'Recursion vs Memoization',
        purpose: 'Introduce optimization preview.',
        narrationEn:
          'If recursive branches repeat the same work—like naive Fibonacci—storing past answers in a lookup table turns exponential time into linear speed.',
        narrationTe:
          'ఒకే subproblem మళ్ళీ మళ్ళీ వస్తే దాని ఫలితాన్ని memory లో దాచడాన్ని Memoization అంటారు.',
        narrationHi:
          'यदि एक ही subproblem बार-बार आए, तो उसके उत्तर को सहेजकर रखना Memoization कहलाता है।',
        visualDesc: 'Caching overlapping calls.',
        terms: ['Memoization', 'Dynamic Programming'],
        visualType: 'system',
        diagram: {
          title: 'Memoized Cache Check',
          diagramType: 'system',
          caption: 'Avoid recomputing identical subproblems.',
          nodes: [
            { id: 'mm1', label: 'Call fib(n)', sublabel: 'Check cache', role: 'input' },
            { id: 'mm2', label: 'Cache Hit', sublabel: 'Return O(1)', role: 'output' },
            { id: 'mm3', label: 'Compute & Store', sublabel: 'Save for reuse', role: 'process' },
          ],
          edges: [
            { from: 'mm1', to: 'mm2', label: 'Seen before' },
            { from: 'mm1', to: 'mm3', label: 'New input' },
          ],
        },
      },
      {
        title: 'Core Recap',
        purpose: 'Consolidate mental model.',
        narrationEn:
          'Trust the leap of faith: verify the base case, ensure every call shrinks toward it, and let the call stack combine the results.',
        narrationTe:
          'Base case సరిగ్గా రాసి, ప్రతి call చిన్నదయ్యేలా చూస్తే recursion అద్భుతంగా పనిచేస్తుంది.',
        narrationHi:
          'बस दो चीज़ें पक्की रखें: सही Base Case और छोटा होता हुआ input—बाक़ी काम Call Stack अपने आप संभाल लेगा।',
        visualDesc: 'Recursion checklist summary.',
        terms: ['Base Case', 'Leap of Faith'],
        visualType: 'flowchart',
        diagram: {
          title: '3-Step Recursion Formula',
          diagramType: 'flowchart',
          caption: 'A reliable blueprint for writing recursive functions.',
          nodes: [
            { id: 's1', label: '1. Define Base Case', role: 'input' },
            { id: 's2', label: '2. Shrink Subproblem', role: 'process' },
            { id: 's3', label: '3. Combine Return Values', role: 'output' },
          ],
          edges: [
            { from: 's1', to: 's2' },
            { from: 's2', to: 's3' },
          ],
        },
      },
    ],
  },
  {
    keywords: ['transformer', 'attention', 'self-attention', 'llm', 'query key value', 'neural network', 'eigenvalue', 'eigenvector', 'neuron', 'french revolution'],
    topicTitle: 'Transformer Architecture',
    category: 'Computer Science',
    summary:
      'A parallelizable deep learning architecture built on Self-Attention that weighs relationships between all tokens in a sequence simultaneously.',
    recommendedLevel: 'B.Tech',
    recommendedDifficulty: 'Advanced',
    imageAsset: ASSETS.cs,
    youtubeQuery: 'Transformer architecture self attention Query Key Value visual explanation',
    prerequisites: [
      { title: 'Vectors & Dot Product', difficulty: 'Beginner', whyUseful: 'Attention scores measure vector similarity via dot products.' },
      { title: 'Neural Networks', difficulty: 'Intermediate', whyUseful: 'Feed-forward layers and residual connections build on MLPs.' },
    ],
    objectives: [
      'Explain why Self-Attention solves sequential bottlenecks in RNNs.',
      'Understand Query, Key, and Value vectors intuitively.',
      'Trace Positional Encoding, Multi-Head Attention, and Feed-Forward blocks.',
    ],
    terminology: [
      {
        term: 'Self-Attention',
        simple: 'Every word looks at every other word in the sentence to figure out context.',
        academic: 'Scaled dot-product mechanism computing weighted value sums across all sequence positions.',
        telugu: 'Self-Attention అంటే వాక్యంలోని ప్రతి పదం మిగిలిన అన్ని పదాలతో సంబంధాన్ని లెక్కించడం.',
        hindi: 'Self-Attention में वाक्य का हर शब्द बाकी सभी शब्दों से अपना संबंध तौलता है।',
      },
      {
        term: 'Query, Key, Value (Q, K, V)',
        simple: 'Query = what I am looking for; Key = what I advertise; Value = the information I share.',
        academic: 'Learned linear projections of token embeddings used to compute compatibility weights and contextual representations.',
        telugu: 'Query అంటే మనం వెతుకుతున్నది, Key అంటే పదం యొక్క గుర్తింపు, Value అంటే దాని అసలు సమాచారం.',
        hindi: 'Query वह है जो हम ढूँढ रहे हैं, Key पहचान है, और Value वह जानकारी है जो साझा की जाती है।',
      },
    ],
    coreExplanation:
      'Transformers replace step-by-step recurrence with parallel Self-Attention. By projecting each token into Query, Key, and Value vectors, the model calculates how strongly every token relates to every other token in a single matrix operation.',
    analogies: [
      'A library search: your Query is your question, book titles on the shelf are Keys, and the content inside matching books are the Values you blend into your answer.',
    ],
    applications: [
      'Large Language Models (LLMs), code generation, and multilingual translation.',
      'Vision Transformers (ViT) and protein structure prediction.',
    ],
    misconceptions: [
      'Self-Attention has no built-in sense of word order—that is why Positional Encodings must be added to token embeddings.',
    ],
    notes: [
      {
        heading: 'Scaled Dot-Product Attention',
        points: [
          'Compute similarity: Q · Kᵀ.',
          'Scale by √d_k to keep gradients stable.',
          'Apply Softmax to get attention weights summing to 1.',
          'Multiply weights by V to obtain context-aware output.',
        ],
        formula: 'Attention(Q, K, V) = softmax((Q Kᵀ) / √d_k) V',
      },
    ],
    quiz: [
      {
        id: 'tr-q1',
        question: 'Why do Transformers require Positional Encodings?',
        options: [
          'Self-Attention processes all tokens in parallel without inherent sequence order.',
          'To shrink the vocabulary size.',
          'To replace Softmax.',
          'To make the model run slower.',
        ],
        correctIndex: 0,
        explanation: 'Without positional encodings, shuffling the input words would yield identical attention relationships.',
      },
    ],
    flashcards: [
      {
        front: 'Why divide Q·Kᵀ by √d_k in Scaled Dot-Product Attention?',
        back: 'To prevent large dot products from pushing Softmax into regions with tiny gradients.',
        hint: 'Keeps variance near 1.',
      },
    ],
    relatedTopics: [
      { title: 'Vectors & Dot Product', relation: 'prerequisite', summary: 'Measuring alignment between embeddings.', category: 'Mathematics' },
      { title: 'Neural Networks', relation: 'prerequisite', summary: 'Layers, activations, and backpropagation.', category: 'Computer Science' },
      { title: 'Multi-Head Attention', relation: 'related', summary: 'Attending to grammar, meaning, and references in parallel.', category: 'Computer Science' },
      { title: 'Large Language Models', relation: 'application', summary: 'Autoregressive next-token prediction at scale.', category: 'Computer Science' },
    ],
    sceneBlueprints: [
      {
        title: 'Why RNNs Were Too Slow',
        purpose: 'Explain the shift from sequential to parallel processing.',
        narrationEn:
          'Older models read sentences one word at a time, forgetting early context on long pages. Transformers read the entire sentence at once and let every word connect directly.',
        narrationTe:
          'పాత RNN మోడల్స్ వాక్యాన్ని ఒక్కొక్క పదం చదువుతూ నెమ్మదిగా ఉండేవి. Transformers మొత్తం వాక్యాన్ని ఒకేసారి చదివి సంబంధాలను గుర్తిస్తాయి.',
        narrationHi:
          'पुराने मॉडल वाक्य को एक-एक शब्द करके पढ़ते थे। Transformers पूरे वाक्य को एक साथ देखकर हर शब्द का संबंध जोड़ते हैं।',
        visualDesc: 'Sequential bottleneck vs parallel Transformer connections.',
        terms: ['Parallelization', 'Context Window'],
        visualType: 'process',
        diagram: {
          title: 'Transformer Block Pipeline',
          diagramType: 'process',
          caption: 'Embeddings + Position → Multi-Head Attention → Feed-Forward.',
          nodes: [
            { id: 't1', label: 'Token + Position', sublabel: 'Input Embeddings', role: 'input' },
            { id: 't2', label: 'Multi-Head Attention', sublabel: 'Q, K, V context mix', role: 'core' },
            { id: 't3', label: 'Add & LayerNorm', sublabel: 'Residual stability', role: 'process' },
            { id: 't4', label: 'Feed-Forward MLP', sublabel: 'Deep feature transform', role: 'output' },
          ],
          edges: [
            { from: 't1', to: 't2' },
            { from: 't2', to: 't3' },
            { from: 't3', to: 't4' },
          ],
        },
      },
      {
        title: 'Positional Encoding',
        purpose: 'Explain how order is preserved.',
        narrationEn:
          'Because every word enters at once, we add a unique positional wave signature to each token embedding so the model knows word 1 from word 10.',
        narrationTe:
          'అన్ని పదాలు ఒకేసారి వస్తాయి కాబట్టి, ప్రతి పదం ఏ స్థానంలో ఉందో తెలియజేయడానికి Positional Encoding జతచేస్తాము.',
        narrationHi:
          'चूँकि सभी शब्द एक साथ प्रवेश करते हैं, क्रम बताने के लिए हर शब्द में Positional Encoding जोड़ी जाती है।',
        visualDesc: 'Adding positional signature to token vectors.',
        terms: ['Positional Encoding', 'Embeddings'],
        visualType: 'flowchart',
        diagram: {
          title: 'Adding Word Order',
          diagramType: 'flowchart',
          caption: 'Semantic vector + position vector = order-aware token.',
          nodes: [
            { id: 'p1', label: 'Word Embedding', role: 'input' },
            { id: 'p2', label: 'Position Signal', role: 'highlight' },
            { id: 'p3', label: 'Combined Vector', role: 'output' },
          ],
          edges: [
            { from: 'p1', to: 'p3', label: '+' },
            { from: 'p2', to: 'p3', label: '+' },
          ],
        },
      },
      {
        title: 'Inside Query, Key, and Value',
        purpose: 'Demystify Q, K, V mathematically and intuitively.',
        narrationEn:
          'Each word creates three vectors: a Query asking what context it needs, a Key advertising what it offers, and a Value holding its meaning.',
        narrationTe:
          'ప్రతి పదం మూడు vectors తయారుచేస్తుంది: Query, Key, మరియు Value. వీటి ద్వారా ఏ పదం దేనిపై దృష్టి పెట్టాలో నిర్ణయించబడుతుంది.',
        narrationHi:
          'हर शब्द तीन vectors बनाता है: Query, Key और Value, जिनसे यह तय होता है कि किस शब्द पर कितना ध्यान देना है।',
        visualDesc: 'Q·K dot product -> Softmax -> weighted sum of V.',
        terms: ['Query', 'Key', 'Value', 'Softmax'],
        visualType: 'system',
        diagram: {
          title: 'Scaled Dot-Product Attention',
          diagramType: 'system',
          caption: 'softmax((Q · Kᵀ) / √d_k) · V',
          nodes: [
            { id: 'q', label: 'Query (Q)', role: 'input' },
            { id: 'k', label: 'Key (Kᵀ)', role: 'process' },
            { id: 'sm', label: 'Scale & Softmax', sublabel: 'Weights sum to 1', role: 'highlight' },
            { id: 'v', label: 'Multiply by Value (V)', role: 'output' },
          ],
          edges: [
            { from: 'q', to: 'sm', label: 'Dot' },
            { from: 'k', to: 'sm', label: 'Match' },
            { from: 'sm', to: 'v', label: 'Blend' },
          ],
        },
      },
      {
        title: 'Multi-Head Attention',
        purpose: 'Show why multiple attention heads are used.',
        narrationEn:
          'Instead of one spotlight, Multi-Head Attention runs several heads simultaneously—one tracks pronouns, another tracks verbs, and another tracks tone.',
        narrationTe:
          'Multi-Head Attention ఒకేసారి అనేక కోణాల్లో వాక్యాన్ని పరిశీలిస్తుంది—ఒక head వ్యాకరణాన్ని, మరొకటి అర్థాన్ని గమనిస్తుంది.',
        narrationHi:
          'Multi-Head Attention एक साथ कई नज़रियों से वाक्य को देखता है—कोई व्याकरण पर और कोई अर्थ के संबंधों पर ध्यान देता है।',
        visualDesc: 'Parallel attention heads concatenating into unified representation.',
        terms: ['Multi-Head Attention'],
        visualType: 'mindmap',
        diagram: {
          title: 'Parallel Attention Heads',
          diagramType: 'mindmap',
          caption: 'Different heads specialize in distinct linguistic and structural links.',
          nodes: [
            { id: 'mh0', label: 'Multi-Head Output', role: 'core' },
            { id: 'mh1', label: 'Head 1: Pronouns', role: 'input' },
            { id: 'mh2', label: 'Head 2: Verb-Object', role: 'process' },
            { id: 'mh3', label: 'Head 3: Long-Range', role: 'output' },
          ],
          edges: [
            { from: 'mh1', to: 'mh0' },
            { from: 'mh2', to: 'mh0' },
            { from: 'mh3', to: 'mh0' },
          ],
        },
      },
      {
        title: 'Residuals & Feed-Forward Layers',
        purpose: 'Explain stability and deep reasoning.',
        narrationEn:
          'Residual skip connections preserve original signals across dozens of stacked layers, while feed-forward networks process each enriched token independently.',
        narrationTe:
          'Residual connections సమాచారం కోల్పోకుండా కాపాడతాయి మరియు Feed-Forward layers ప్రతి token ను మరింత లోతుగా విశ్లేషిస్తాయి.',
        narrationHi:
          'Residual connections मूल जानकारी को सुरक्षित रखते हैं, और Feed-Forward layers प्रत्येक token को गहराई से प्रोसेस करती हैं।',
        visualDesc: 'Skip connection + LayerNorm.',
        terms: ['Residual Connection', 'LayerNorm'],
        visualType: 'timeline',
        diagram: {
          title: 'Deep Layer Stack',
          diagramType: 'timeline',
          caption: 'Repeating blocks build hierarchical abstraction.',
          nodes: [
            { id: 'l1', label: 'Layer 1–4', sublabel: 'Syntax & local ties', role: 'input' },
            { id: 'l2', label: 'Layer 5–16', sublabel: 'Entities & logic', role: 'process' },
            { id: 'l3', label: 'Final Layer', sublabel: 'Next-token probabilities', role: 'output' },
          ],
          edges: [
            { from: 'l1', to: 'l2' },
            { from: 'l2', to: 'l3' },
          ],
        },
      },
      {
        title: 'Transformer Recap',
        purpose: 'Final synthesis.',
        narrationEn:
          'Transformers power modern AI by turning sequence understanding into fast, parallel self-attention over Query, Key, and Value vectors.',
        narrationTe:
          'Query, Key, Value లతో సమాంతరంగా పనిచేసే Self-Attention వల్లే Transformers ఆధునిక AI కి పునాదిగా నిలిచాయి.',
        narrationHi:
          'Query, Key और Value पर आधारित समानांतर Self-Attention ही Transformers को आधुनिक AI की नींव बनाता है।',
        visualDesc: 'Summary of Transformer strengths.',
        terms: ['Self-Attention', 'Parallelism'],
        visualType: 'flowchart',
        diagram: {
          title: 'Why Transformers Dominate',
          diagramType: 'flowchart',
          caption: 'Parallel training + direct global token context.',
          nodes: [
            { id: 'w1', label: 'Global Context', role: 'input' },
            { id: 'w2', label: 'GPU Parallelism', role: 'process' },
            { id: 'w3', label: 'Scalable Intelligence', role: 'output' },
          ],
          edges: [
            { from: 'w1', to: 'w3' },
            { from: 'w2', to: 'w3' },
          ],
        },
      },
    ],
  },
];

function inferTopicDetails(rawQuery: string): {
  topicTitle: string;
  category: SubjectCategory;
  summary: string;
  recommendedLevel: CustomizationConfig['academicLevel'];
  recommendedDifficulty: CustomizationConfig['difficulty'];
  prerequisites: PrerequisiteItem[];
  imageAsset: string;
} {
  const q = rawQuery.toLowerCase().trim();

  if (q.includes('eigenvalue') || q.includes('eigenvector')) {
    return {
      topicTitle: 'Eigenvalues & Eigenvectors',
      category: 'Mathematics',
      summary: 'Special vectors that only stretch or shrink—never rotating—when a linear transformation matrix is applied, scaled by their eigenvalue λ.',
      recommendedLevel: 'B.Tech',
      recommendedDifficulty: 'Intermediate',
      imageAsset: ASSETS.physics,
      prerequisites: [
        { title: 'Matrix Multiplication', difficulty: 'Beginner', whyUseful: 'Explains how matrices transform 2D/3D vectors.' },
        { title: 'Determinants', difficulty: 'Intermediate', whyUseful: 'Used directly in det(A − λI) = 0 to solve for eigenvalues.' },
      ],
    };
  }
  if (q.includes('neuron') || q.includes('synapse') || q.includes('action potential')) {
    return {
      topicTitle: 'Neuron Signal Transmission',
      category: 'Biology',
      summary: 'How neurons carry electrical action potentials down axons via sodium-potassium ion channels and cross synapses using chemical neurotransmitters.',
      recommendedLevel: 'Medical',
      recommendedDifficulty: 'Intermediate',
      imageAsset: ASSETS.medical,
      prerequisites: [
        { title: 'Cell Membrane Ion Channels', difficulty: 'Beginner', whyUseful: 'Explains how Na⁺ and K⁺ ions create membrane voltage.' },
        { title: 'Resting Membrane Potential', difficulty: 'Beginner', whyUseful: 'Establishes the −70 mV baseline before firing.' },
      ],
    };
  }
  if (q.includes('french revolution')) {
    return {
      topicTitle: 'The French Revolution',
      category: 'History',
      summary: 'The 1789–1799 political and social upheaval in France that dismantled absolute monarchy, established popular sovereignty, and reshaped modern Europe.',
      recommendedLevel: 'School',
      recommendedDifficulty: 'Beginner',
      imageAsset: ASSETS.studio,
      prerequisites: [
        { title: 'The Three Estates System', difficulty: 'Beginner', whyUseful: 'Shows the tax inequality driving Third Estate unrest.' },
        { title: 'Enlightenment Political Ideas', difficulty: 'Beginner', whyUseful: 'Locke, Rousseau, and Montesquieu inspired revolutionary rights.' },
      ],
    };
  }
  if (q.includes('neural network')) {
    return {
      topicTitle: 'Neural Networks',
      category: 'Computer Science',
      summary: 'Layered networks of weighted connections and non-linear activations that learn patterns from data via forward passes and gradient backpropagation.',
      recommendedLevel: 'B.Tech',
      recommendedDifficulty: 'Intermediate',
      imageAsset: ASSETS.cs,
      prerequisites: [
        { title: 'Basic Algebra & Functions', difficulty: 'Beginner', whyUseful: 'Weights and biases are linear functions y = wx + b.' },
        { title: 'Vectors & Dot Products', difficulty: 'Beginner', whyUseful: 'Inputs and layer weights combine through dot products.' },
        { title: 'Basic Probability & Derivatives', difficulty: 'Intermediate', whyUseful: 'Loss functions and gradient descent rely on partial derivatives.' },
      ],
    };
  }

  // Exact curated match check (excluding transformer seed unless transformer/attention is asked)
  for (const seed of CURATED_SEEDS) {
    if (seed.topicTitle === 'Transformer Architecture') {
      if (q.includes('transformer') || q.includes('attention') || q.includes('llm')) {
        return {
          topicTitle: seed.topicTitle,
          category: seed.category,
          summary: seed.summary,
          recommendedLevel: seed.recommendedLevel,
          recommendedDifficulty: seed.recommendedDifficulty,
          prerequisites: seed.prerequisites,
          imageAsset: seed.imageAsset || ASSETS.studio,
        };
      }
      continue;
    }
    if (seed.keywords.some((kw) => q.includes(kw))) {
      return {
        topicTitle: seed.topicTitle,
        category: seed.category,
        summary: seed.summary,
        recommendedLevel: seed.recommendedLevel,
        recommendedDifficulty: seed.recommendedDifficulty,
        prerequisites: seed.prerequisites,
        imageAsset: seed.imageAsset || ASSETS.studio,
      };
    }
  }

  // Clean title extraction for any custom query
  const cleaned = rawQuery
    .replace(/^(what is|what are|why does|why do|explain|how does|how do|define|understand)\s+/i, '')
    .replace(/\?+$/, '')
    .trim();
  const title = cleaned
    ? cleaned.charAt(0).toUpperCase() + cleaned.slice(1)
    : 'Concept Exploration';

  let category: SubjectCategory = 'Computer Science';
  let imageAsset = ASSETS.studio;
  if (/(heart|cardiac|blood|kidney|pharma|anatomy|clinical|disease|cell|dna|enzyme|biology)/i.test(q)) {
    category = /(heart|cardiac|pharma|clinical|disease)/i.test(q) ? 'Medical' : 'Biology';
    imageAsset = ASSETS.medical;
  } else if (/(math|calculus|algebra|matrix|integral|probability|geometry|theorem|equation)/i.test(q)) {
    category = 'Mathematics';
    imageAsset = ASSETS.physics;
  } else if (/(physics|quantum|wave|force|thermo|optics|relativity|magnet)/i.test(q)) {
    category = 'Physics';
    imageAsset = ASSETS.physics;
  } else if (/(chem|acid|molecule|bond|reaction|orbital|mole)/i.test(q)) {
    category = 'Chemistry';
    imageAsset = ASSETS.physics;
  } else if (/(circuit|voltage|mosfet|diode|amplifier|signal|pcb)/i.test(q)) {
    category = 'Electronics';
    imageAsset = ASSETS.cs;
  } else if (/(code|python|javascript|java|loop|array|function|api|program)/i.test(q)) {
    category = 'Programming';
    imageAsset = ASSETS.cs;
  } else if (/(history|war|empire|revolution|treaty|civilization)/i.test(q)) {
    category = 'History';
  } else if (/(econom|inflation|gdp|market|supply|demand|bank)/i.test(q)) {
    category = 'Economics';
  }

  return {
    topicTitle: title,
    category,
    summary: `A structured conceptual breakdown of ${title}, connecting foundational intuition, key technical terminology, real-world mechanisms, and practice checks.`,
    recommendedLevel: 'Undergraduate',
    recommendedDifficulty: 'Intermediate',
    imageAsset,
    prerequisites: [
      { title: `${category} Core Vocabulary`, difficulty: 'Beginner', whyUseful: `Clarifies essential symbols and definitions before diving into ${title}.` },
      { title: `Foundational Principles of ${category}`, difficulty: 'Beginner', whyUseful: `Provides the mental model that ${title} builds upon.` },
    ],
  };
}

export function buildOfflineTopicAnalysis(query: string): TopicAnalysis {
  const details = inferTopicDetails(query);
  return {
    originalQuery: query,
    topicTitle: details.topicTitle,
    category: details.category,
    summary: details.summary,
    recommendedLevel: details.recommendedLevel,
    recommendedDifficulty: details.recommendedDifficulty,
    prerequisites: details.prerequisites,
    sourceMode: 'offline-demo',
  };
}

function genreFrameIntro(genre: Genre, topic: string, language: Language): string {
  const map: Record<Genre, { en: string; te: string; hi: string }> = {
    'Standard Educational': {
      en: `Let us unpack ${topic} clearly from first principles to practical mastery.`,
      te: `${topic} ను ప్రాథమిక సూత్రాల నుండి ఆచరణాత్మక అవగాహన వరకు స్పష్టంగా నేర్చుకుందాం.`,
      hi: `आइए ${topic} को बुनियादी सिद्धांतों से लेकर व्यावहारिक समझ तक स्पष्ट रूप से समझते हैं।`,
    },
    Thriller: {
      en: `A critical failure is seconds away, and solving the mystery of ${topic} is the only way to unlock the system.`,
      te: `వ్యవస్థ నిలిచిపోయే క్లిష్ట పరిస్థితి ఎదురైంది—${topic} రహస్యాన్ని ఛేదించడమే దీనికి ఏకైక పరిష్కారం.`,
      hi: `सिस्टम रुकने की कगार पर है—और ${topic} के रहस्य को सुलझाना ही इस संकट को टालने का एकमात्र रास्ता है।`,
    },
    'Science Fiction': {
      en: `Aboard an orbital research station in 2095, the crew relies on ${topic} to keep core systems stable.`,
      te: `2095 లోని ఒక అంతరిక్ష పరిశోధనా కేంద్రంలో సిబ్బంది ${topic} సహాయంతో వ్యవస్థలను స్థిరంగా ఉంచుతున్నారు.`,
      hi: `वर्ष 2095 के एक अंतरिक्ष स्टेशन पर, क्रू मुख्य प्रणालियों को स्थिर रखने के लिए ${topic} पर निर्भर है।`,
    },
    Action: {
      en: `Time is ticking on this engineering mission—every step in ${topic} must execute in exact sequence.`,
      te: `సమయం తక్కువగా ఉంది—ఈ మిషన్‌లో ${topic} లోని ప్రతి దశ ఖచ్చితంగా పనిచేయాలి.`,
      hi: `समय तेज़ी से निकल रहा है—इस मिशन को पूरा करने के लिए ${topic} के हर चरण को सटीक चलना होगा।`,
    },
    Adventure: {
      en: `Think of ${topic} as an expedition across uncharted terrain where each landmark reveals a deeper rule.`,
      te: `${topic} ను ఒక సాహస యాత్రలా ఊహించుకోండి—ప్రతి మజిలీలో ఒక కొత్త సూత్రం బయటపడుతుంది.`,
      hi: `${topic} को एक रोमांचक यात्रा मानिए जहाँ हर पड़ाव एक नए सिद्धांत का खुलासा करता है।`,
    },
    Historical: {
      en: `Discover how thinkers and pioneers uncovered the principles behind ${topic} and transformed modern understanding.`,
      te: `పూర్వ శాస్త్రవేత్తలు మరియు ఆలోచనాపరులు ${topic} సూత్రాలను ఎలా కనుగొన్నారో తెలుసుకుందాం.`,
      hi: `जानिए कैसे अग्रदूतों और विचारकों ने ${topic} के सिद्धांतों की खोज की और आधुनिक समझ को बदला।`,
    },
    Comedy: {
      en: `When everyday chaos collides with textbook rules, ${topic} turns out to be surprisingly relatable and funny.`,
      te: `రోజువారీ గందరగోళంలో ${topic} ఎలా పనిచేస్తుందో సరదా ఉదాహరణలతో చూద్దాం.`,
      hi: `जब रोज़मर्रा की गड़बड़ियाँ किताबों के नियमों से टकराती हैं, तो ${topic} बेहद मज़ेदार और आसान बन जाता है।`,
    },
    Mystery: {
      en: `Clue by clue, we uncover the hidden mechanism behind ${topic} until every piece clicks into place.`,
      te: `ఒక్కొక్క ఆధారాన్ని పరిశీలిస్తూ ${topic} వెనుక ఉన్న అసలు యంత్రాంగాన్ని కనిపెడదాం.`,
      hi: `एक-एक सुराग जोड़ते हुए हम ${topic} के पीछे छिपे असली तंत्र का पता लगाएँगे।`,
    },
    Documentary: {
      en: `An evidence-driven, structured look at how ${topic} operates in real systems and academic practice.`,
      te: `${topic} నిజ జీవిత వ్యవస్థలలో ఎలా పనిచేస్తుందో ఆధారాలతో కూడిన డాక్యుమెంటరీ విశ్లేషణ.`,
      hi: `${topic} वास्तविक प्रणालियों और विज्ञान में कैसे काम करता है, इसका प्रमाण-आधारित विश्लेषण।`,
    },
    'Real-world Storytelling': {
      en: `Follow how professionals apply ${topic} every day to solve tangible real-world problems.`,
      te: `నిజ జీవిత సమస్యలను పరిష్కరించడానికి నిపుణులు ${topic} ను ఎలా ఉపయోగిస్తారో చూద్దాం.`,
      hi: `देखिए कि वास्तविक दुनिया की समस्याओं को हल करने के लिए विशेषज्ञ रोज़मर्रा में ${topic} का उपयोग कैसे करते हैं।`,
    },
  };
  const entry = map[genre] || map['Standard Educational'];
  return language === 'Telugu' ? entry.te : language === 'Hindi' ? entry.hi : entry.en;
}

export function buildOfflineLessonExperience(config: CustomizationConfig): LessonExperience {
  const q = config.topic.toLowerCase();
  const matchedSeed = CURATED_SEEDS.find((seed) => {
    if (seed.topicTitle === 'Transformer Architecture') {
      return q.includes('transformer') || q.includes('attention');
    }
    return seed.keywords.some((kw) => q.includes(kw)) || seed.topicTitle.toLowerCase() === q;
  });

  const targetSceneCount = config.videoLength.startsWith('Short')
    ? 6
    : config.videoLength.startsWith('Standard')
    ? 7
    : 8;

  const introLine = genreFrameIntro(config.genre, config.topic, config.language);
  const now = new Date().toISOString();

  if (matchedSeed) {
    const scenes: SceneItem[] = matchedSeed.sceneBlueprints.slice(0, targetSceneCount).map((bp, idx) => {
      const rawNarration =
        config.language === 'Telugu'
          ? bp.narrationTe
          : config.language === 'Hindi'
          ? bp.narrationHi
          : bp.narrationEn;
      const narration = idx === 0 ? `${introLine} ${rawNarration}` : rawNarration;
      return {
        sceneNumber: idx + 1,
        title: bp.title,
        narration,
        visualDescription: bp.visualDesc,
        durationSeconds: config.videoLength.startsWith('Short') ? 22 : 35,
        keyTerminology: bp.terms,
        subtitle: narration,
        educationalPurpose: bp.purpose,
        visualType: bp.visualType,
        diagram: bp.diagram,
        imageAsset: matchedSeed.imageAsset,
      };
    });

    // Pad up to targetSceneCount if Detailed is selected
    while (scenes.length < targetSceneCount) {
      const extraNum = scenes.length + 1;
      const app = matchedSeed.applications[(extraNum - 1) % matchedSeed.applications.length] || 'Applied industry case';
      const narration =
        config.language === 'Telugu'
          ? `ఆచరణాత్మక అనువర్తనం ${extraNum}: ${app}`
          : config.language === 'Hindi'
          ? `व्यावहारिक अनुप्रयोग ${extraNum}: ${app}`
          : `Deep-dive application ${extraNum}: ${app}`;
      scenes.push({
        sceneNumber: extraNum,
        title: `Applied Case Study ${extraNum - matchedSeed.sceneBlueprints.length}`,
        narration,
        visualDescription: `Practical workflow demonstrating ${config.topic} in production.`,
        durationSeconds: 35,
        keyTerminology: [config.topic, config.academicLevel],
        subtitle: narration,
        educationalPurpose: 'Connect theoretical principles to real-world systems.',
        visualType: 'flowchart',
        diagram: matchedSeed.sceneBlueprints[0].diagram,
        imageAsset: matchedSeed.imageAsset,
      });
    }

    return {
      id: `lesson-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      createdAt: now,
      lastAccessedAt: now,
      sourceMode: 'offline-demo',
      config,
      title: matchedSeed.topicTitle,
      category: config.category || matchedSeed.category,
      summary: matchedSeed.summary,
      learningObjectives: matchedSeed.objectives,
      prerequisites: config.prerequisites.length > 0 ? config.prerequisites : matchedSeed.prerequisites,
      difficultyAssessment: `${config.difficulty} · Tailored for ${config.academicLevel} (${config.learningGoal})`,
      terminology: matchedSeed.terminology.map((t) => ({
        term: t.term,
        simpleMeaning: t.simple,
        academicMeaning: t.academic,
        nativeExplanation:
          config.language === 'Telugu' ? t.telugu : config.language === 'Hindi' ? t.hindi : t.simple,
      })),
      conceptualExplanation: `${introLine} ${matchedSeed.coreExplanation}`,
      analogies: matchedSeed.analogies,
      realWorldApplications: matchedSeed.applications,
      commonMisconceptions: matchedSeed.misconceptions,
      genreStory: `${introLine} Guided through ${config.genre} storytelling (${config.teachingStyle}), each stage reveals how ${matchedSeed.topicTitle} operates without sacrificing factual precision.`,
      narrationScript: scenes.map((s) => `[Scene ${s.sceneNumber}: ${s.title}]\n${s.narration}`).join('\n\n'),
      scenes,
      visualInstructions: 'Interactive scene-based SVG schematics and step diagrams synchronized with narration.',
      subtitles: scenes.map((s) => s.subtitle),
      notes: matchedSeed.notes.map((n) => ({
        heading: n.heading,
        points: n.points,
        formulaOrKeyRule: n.formula,
      })),
      quiz: matchedSeed.quiz.map((qz, idx) => ({
        id: `${qz.id}-${idx}`,
        question: qz.question,
        options: qz.options,
        correctIndex: qz.correctIndex,
        explanation: qz.explanation,
      })),
      flashcards: matchedSeed.flashcards.map((fc, idx) => ({
        id: `fc-${idx}`,
        front: fc.front,
        back: fc.back,
        hint: fc.hint,
        mastered: false,
      })),
      relatedTopics: matchedSeed.relatedTopics,
      suggestedYouTubeQuery: matchedSeed.youtubeQuery,
      audioStatus: 'not-generated',
      completedScenes: [1],
      saved: false,
    };
  }

  // Dynamic structured fallback for ANY custom topic (Eigenvalues, Neuron, French Revolution, or user-entered concept)
  const details = inferTopicDetails(config.topic);
  const topic = details.topicTitle;
  const isTelugu = config.language === 'Telugu';
  const isHindi = config.language === 'Hindi';

  const genericScenes: SceneItem[] = Array.from({ length: targetSceneCount }, (_, i) => {
    const num = i + 1;
    const stages = [
      {
        title: `What ${topic} Actually Solves`,
        purpose: 'Establish intuition and motivation before formal definitions.',
        en: `${introLine} At its heart, ${topic} answers a fundamental question in ${details.category}: how do components interact predictably to produce a measurable result?`,
        te: `${introLine} ${topic} యొక్క ముఖ్య ఉద్దేశ్యం ${details.category} లోని ఒక కీలక సమస్యను సులభంగా అర్థమయ్యే సూత్రంగా మార్చడం.`,
        hi: `${introLine} मूल रूप से ${topic}, ${details.category} की एक महत्वपूर्ण समस्या को स्पष्ट और नियमबद्ध ढंग से समझाता है।`,
        visualType: 'mindmap' as DiagramType,
      },
      {
        title: 'Core Mechanism & First Principles',
        purpose: 'Break down the central cause-and-effect chain.',
        en: `Every instance of ${topic} follows a clear input → transformation → output rule. By isolating the governing variables, complicated formulas turn into simple cause and effect.`,
        te: `${topic} లో Input నుండి Output వరకు ఒక స్పష్టమైన ప్రక్రియ ఉంటుంది. ప్రధాన అంశాలను విడదీసి చూస్తే సూత్రం సులభంగా అర్థమవుతుంది.`,
        hi: `${topic} में Input से Output तक एक स्पष्ट कारण-और-प्रभाव श्रृंखला होती है। मुख्य कारकों को अलग करके देखने से पूरा नियम सरल हो जाता है।`,
        visualType: 'process' as DiagramType,
      },
      {
        title: 'Everyday Analogy',
        purpose: 'Anchor unfamiliar terminology to familiar experience.',
        en: `Think of ${topic} like an organized traffic intersection or relay team: clear signals tell each participant when to act, when to wait, and how to hand off state cleanly.`,
        te: `${topic} ను ఒక క్రమబద్ధమైన ట్రాఫిక్ సిగ్నల్ వ్యవస్థలా ఊహించండి—ప్రతి భాగం ఎప్పుడు పనిచేయాలో, ఎప్పుడు ఆగాలో స్పష్టమైన నియమాలు చెబుతాయి.`,
        hi: `${topic} को एक व्यवस्थित ट्रैफ़िक सिग्नल या रिले टीम की तरह समझिए—स्पष्ट संकेत बताते हैं कि किसे कब आगे बढ़ना है।`,
        visualType: 'system' as DiagramType,
      },
      {
        title: 'Step-by-Step Walkthrough',
        purpose: 'Trace a concrete example from start to finish.',
        en: `Walking step by step at ${config.difficulty} level: first check prerequisites, apply the primary rule of ${topic}, verify boundary conditions, and confirm the outcome.`,
        te: `${config.difficulty} స్థాయిలో దశలవారీగా చూద్దాం: ముందుగా ప్రాథమిక అవసరాలను తనిఖీ చేసి, ${topic} నియమాన్ని అన్వయించి ఫలితాన్ని నిర్ధారిద్దాం.`,
        hi: `${config.difficulty} स्तर पर चरण-दर-चरण: पहले आधारभूत शर्तें जाँचें, फिर ${topic} का मुख्य नियम लागू करें और परिणाम सत्यापित करें।`,
        visualType: 'flowchart' as DiagramType,
      },
      {
        title: 'Common Mistakes & Misconceptions',
        purpose: 'Prevent typical exam and conceptual pitfalls.',
        en: `Students often confuse surface symptoms with the underlying rule of ${topic}. Always check assumptions and edge cases before jumping to conclusions.`,
        te: `చాలామంది విద్యార్థులు ${topic} లోని ఉపరితల లక్షణాలను అసలు సూత్రంతో తప్పుగా కలుపుతారు. ఎల్లప్పుడూ నియమాలను సరిచూసుకోండి.`,
        hi: `अक्सर विद्यार्थी ${topic} के ऊपरी परिणामों को मूल सिद्धांत मान लेते हैं। निष्कर्ष निकालने से पहले शर्तें अवश्य जाँचें।`,
        visualType: 'timeline' as DiagramType,
      },
      {
        title: 'Real-World Applications & Mastery Recap',
        purpose: 'Connect learning to exams, projects, and practice.',
        en: `In ${config.academicLevel} studies and real engineering or scientific workflows, ${topic} serves as a building block for advanced systems. Review the flashcards and quiz below to lock it in.`,
        te: `${config.academicLevel} చదువులో మరియు ఆచరణాత్మక రంగాలలో ${topic} ఎంతో ముఖ్యమైన పునాది. క్రింద ఉన్న Notes మరియు Quiz తో మీ అవగాహనను పరీక్షించుకోండి.`,
        hi: `${config.academicLevel} अध्ययन और वास्तविक प्रोजेक्ट्स में ${topic} एक मज़बूत नींव है। नीचे दिए Notes और Quiz से अपनी समझ पक्की करें।`,
        visualType: 'graph' as DiagramType,
      },
      {
        title: 'Exam & Interview Perspective',
        purpose: 'Highlight how questions are framed on this concept.',
        en: `When tested on ${topic}, focus on explaining why the mechanism works, stating boundary conditions clearly, and giving one concrete example.`,
        te: `పరీక్షలు లేదా ఇంటర్వ్యూలలో ${topic} గురించి అడిగినప్పుడు, అది ఎందుకు పనిచేస్తుందో మరియు ఒక ఉదాహరణను స్పష్టంగా వివరించండి.`,
        hi: `परीक्षा या इंटरव्यू में ${topic} पर पूछे जाने पर, पहले मूल कारण बताएँ, सीमाएँ स्पष्ट करें और एक ठोस उदाहरण दें।`,
        visualType: 'flowchart' as DiagramType,
      },
      {
        title: 'Next Concepts to Explore',
        purpose: 'Bridge to advanced topics on the Concept Map.',
        en: `Now that ${topic} makes sense, explore the connected advanced topics and practical applications inside the MEDHIXA Concept Map.`,
        te: `ఇప్పుడు ${topic} స్పష్టంగా అర్థమైంది కాబట్టి, Concept Map ద్వారా సంబంధిత అధునాతన అంశాలను అన్వేషించండి.`,
        hi: `अब जब ${topic} स्पष्ट हो गया है, तो Concept Map में इससे जुड़े उन्नत विषयों को आगे देखें।`,
        visualType: 'mindmap' as DiagramType,
      },
    ];

    const st = stages[i % stages.length];
    const narration = isTelugu ? st.te : isHindi ? st.hi : st.en;
    return {
      sceneNumber: num,
      title: st.title,
      narration,
      visualDescription: `Interactive ${st.visualType} visualization for ${topic} — Scene ${num}.`,
      durationSeconds: config.videoLength.startsWith('Short') ? 22 : 34,
      keyTerminology: [topic, details.category, config.academicLevel],
      subtitle: narration,
      educationalPurpose: st.purpose,
      visualType: st.visualType,
      imageAsset: details.imageAsset,
      diagram: {
        title: `${topic}: ${st.title}`,
        diagramType: st.visualType,
        caption: `Visualizing stage ${num} of ${topic} (${config.teachingStyle}).`,
        safetyNote:
          details.category === 'Medical'
            ? 'Educational concept visual only; not professional medical advice.'
            : undefined,
        nodes: [
          { id: `n-${num}-1`, label: 'Core Input / Condition', sublabel: 'Prerequisites & state', role: 'input' },
          { id: `n-${num}-2`, label: `${topic} Mechanism`, sublabel: st.title, role: 'core' },
          { id: `n-${num}-3`, label: 'Key Rule Check', sublabel: config.difficulty, role: 'highlight' },
          { id: `n-${num}-4`, label: 'Verified Outcome', sublabel: details.category, role: 'output' },
        ],
        edges: [
          { from: `n-${num}-1`, to: `n-${num}-2`, label: 'Triggers' },
          { from: `n-${num}-2`, to: `n-${num}-3`, label: 'Validates' },
          { from: `n-${num}-3`, to: `n-${num}-4`, label: 'Produces' },
        ],
      },
    };
  });

  return {
    id: `lesson-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    createdAt: now,
    lastAccessedAt: now,
    sourceMode: 'offline-demo',
    config,
    title: topic,
    category: details.category,
    summary: details.summary,
    learningObjectives: [
      `Build clear intuition for why ${topic} behaves the way it does.`,
      `Master key ${details.category} terms associated with ${topic} in ${config.language}.`,
      `Apply ${topic} accurately in ${config.learningGoal.toLowerCase()} scenarios.`,
    ],
    prerequisites: config.prerequisites.length > 0 ? config.prerequisites : details.prerequisites,
    difficultyAssessment: `${config.difficulty} · Customized for ${config.academicLevel} (${config.teachingStyle})`,
    terminology: [
      {
        term: topic,
        simpleMeaning: details.summary,
        academicMeaning: `Foundational ${details.category} concept governing structured state transitions and relationships in ${topic}.`,
        nativeExplanation: isTelugu
          ? `${topic} అనేది ${details.category} లోని ఒక ప్రధాన భావన; దీనిని సులభమైన ఉదాహరణలతో అర్థం చేసుకోవచ్చు.`
          : isHindi
          ? `${topic}, ${details.category} की एक प्रमुख अवधारणा है जिसे कारण और प्रभाव से आसानी से समझा जा सकता है।`
          : details.summary,
      },
      {
        term: 'Boundary Condition',
        simpleMeaning: 'The edge limits where a rule starts, stops, or changes behavior.',
        academicMeaning: 'Constraints defining valid domain boundaries for a model or theorem.',
        nativeExplanation: isTelugu
          ? 'Boundary Condition అంటే ఒక నియమం ఎక్కడ వర్తిస్తుందో తెలిపే సరిహద్దు నిబంధన.'
          : isHindi
          ? 'Boundary Condition वह सीमा है जहाँ कोई नियम लागू होता है या बदलता है।': 'Edge constraints defining where the principle holds.',
      },
    ],
    conceptualExplanation: `${introLine} ${details.summary} Focusing on ${config.teachingStyle.toLowerCase()}, notice how each step follows logically from the previous condition.`,
    analogies: [
      `Think of ${topic} as an orchestrated relay system where each stage validates input before passing work forward.`,
    ],
    realWorldApplications: [
      `Core problem-solving in ${details.category} coursework and technical interviews.`,
      `Building reliable real-world models and analytical workflows around ${topic}.`,
    ],
    commonMisconceptions: [
      `Memorizing a formula or definition for ${topic} without checking when its assumptions actually hold.`,
    ],
    genreStory: `${introLine} Framed as a ${config.genre} narrative, this learning module connects accurate ${details.category} mechanics with memorable storytelling.`,
    narrationScript: genericScenes.map((s) => `[Scene ${s.sceneNumber}: ${s.title}]\n${s.narration}`).join('\n\n'),
    scenes: genericScenes,
    visualInstructions: 'Interactive SVG schematics paired with step-by-step narration.',
    subtitles: genericScenes.map((s) => s.subtitle),
    notes: [
      {
        heading: `${topic} — Core Principles`,
        points: [
          details.summary,
          `Tailored for ${config.academicLevel} · ${config.learningGoal}.`,
          `Always verify prerequisites (${details.prerequisites.map((p) => p.title).join(', ')}) when debugging confusion.`,
        ],
      },
    ],
    quiz: [
      {
        id: 'gen-q1',
        question: `What is the best strategy before applying ${topic} to a new problem?`,
        options: [
          'Skip checking assumptions and memorize the final number',
          'Verify boundary conditions and identify how inputs map to the core mechanism',
          'Ignore prerequisite concepts completely',
          'Assume all edge cases behave identically',
        ],
        correctIndex: 1,
        explanation: `Checking assumptions and tracing inputs through the core mechanism ensures you apply ${topic} reliably.`,
      },
      {
        id: 'gen-q2',
        question: `Why does MEDHIXA pair ${topic} with visual diagrams and analogies?`,
        options: [
          'To connect abstract technical terminology to concrete mental models',
          'To replace factual accuracy with fiction',
          'To skip learning definitions',
          'To avoid practice questions',
        ],
        correctIndex: 0,
        explanation: 'Mental models and analogies anchor unfamiliar terminology while preserving exact factual rules.',
      },
    ],
    flashcards: [
      {
        id: 'fc-gen-1',
        front: `Define ${topic} in one plain sentence.`,
        back: details.summary,
        hint: `Focus on its main purpose in ${details.category}.`,
      },
      {
        id: 'fc-gen-2',
        front: `What should you check before applying ${topic}?`,
        back: `Verify prerequisites (${details.prerequisites.map((p) => p.title).join(', ')}) and boundary conditions.`,
        hint: 'Think: inputs and assumptions.',
      },
    ],
    relatedTopics: [
      ...details.prerequisites.map((p) => ({
        title: p.title,
        relation: 'prerequisite' as const,
        summary: p.whyUseful,
        category: details.category,
      })),
      {
        title: `Applied ${topic} Case Studies`,
        relation: 'application',
        summary: `Practical uses of ${topic} in modern ${details.category}.`,
        category: details.category,
      },
      {
        title: `Advanced Theory of ${topic}`,
        relation: 'advanced',
        summary: `Deeper mathematical or architectural extensions.`,
        category: details.category,
      },
    ],
    suggestedYouTubeQuery: `${topic} ${details.category} visual explanation for ${config.academicLevel}`,
    audioStatus: 'not-generated',
    completedScenes: [1],
    saved: false,
  };
}

export function buildOfflineAdaptiveExplanation(
  topic: string,
  mode: AdaptiveMode,
  language: Language
): AdaptiveExplanationResult {
  const modeLabels: Record<AdaptiveMode, string> = {
    simpler: 'Explain More Simply',
    'real-world': 'Real-World Example',
    'step-by-step': 'Step-by-Step Breakdown',
    analogy: 'Fresh Analogy',
    diagram: 'Visual Diagram Explanation',
    'other-language': `Explained in ${language}`,
    practical: 'Practical Demonstration',
    beginner: 'Beginner-Friendly Mode',
    exam: 'Exam-Oriented Summary',
    interview: 'Interview Preparation Angle',
  };

  const localizedLead =
    language === 'Telugu'
      ? `${topic} ను ${modeLabels[mode]} పద్ధతిలో మరింత స్పష్టంగా చూద్దాం:`
      : language === 'Hindi'
      ? `आइए ${topic} को "${modeLabels[mode]}" तरीके से और आसान बनाकर समझते हैं:`
      : `Here is a fresh perspective on ${topic} using "${modeLabels[mode]}":`;

  const bodies: Record<AdaptiveMode, { explanation: string; analogy: string; steps: string[] }> = {
    simpler: {
      explanation: `${localizedLead} Strip away the heavy jargon: ${topic} is simply about how parts coordinate in order without colliding or losing track of state.`,
      analogy: `Imagine organizing desks in a classroom so everyone knows whose turn it is and what rule applies.`,
      steps: ['Identify the two main players.', 'See what each one needs.', 'Apply the single rule that keeps things moving.'],
    },
    'real-world': {
      explanation: `${localizedLead} In real engineering and science teams, ${topic} prevents costly bottlenecks—from hospital triage workflows to cloud servers handling thousands of requests per second.`,
      analogy: `Air traffic control sequencing runways so two planes never claim the same strip simultaneously.`,
      steps: ['Observe the real-world bottleneck.', 'Map it to the core concept.', 'Verify how the system stays safe under load.'],
    },
    'step-by-step': {
      explanation: `${localizedLead} Follow these four numbered checkpoints without skipping any stage.`,
      analogy: `Like a recipe card: measure ingredients first, heat in order, verify temperature, then serve.`,
      steps: [
        `Step 1: Confirm initial conditions for ${topic}.`,
        'Step 2: Identify the active rule or transformation.',
        'Step 3: Trace one concrete input through the mechanism.',
        'Step 4: Double-check the edge case.',
      ],
    },
    analogy: {
      explanation: `${localizedLead} Instead of symbols, picture a busy city roundabout with clear yield signs.`,
      analogy: `A roundabout keeps cars flowing continuously as long as nobody blocks the inner ring while waiting for the exit.`,
      steps: ['Spot who enters the ring.', 'Notice the yield rule.', 'Connect yield rule back to the textbook term.'],
    },
    diagram: {
      explanation: `${localizedLead} Study the visual flow diagram below—follow the arrows from input state to verified outcome.`,
      analogy: `A subway map strips away street clutter to show only how stations connect.`,
      steps: ['Start at the left Input node.', 'Follow arrows across the core rule.', 'Inspect the Output state.'],
    },
    'other-language': {
      explanation:
        language === 'Telugu'
          ? `${topic} ను తెలుగులో సులభంగా అర్థం చేసుకోవడానికి, ముఖ్యమైన English technical terms ని అలాగే ఉంచి వాటి అర్థాన్ని వివరిస్తున్నాము: ప్రాథమిక నియమం స్పష్టంగా ఉంటే ఏ ప్రశ్నకైనా సమాధానం రాయవచ్చు.`
          : language === 'Hindi'
          ? `${topic} को हिंदी में आसानी से समझने के लिए मुख्य English technical terms को साथ रखते हुए सरल व्याख्या: जब कारण और क्रम स्पष्ट हो, तो जटिल सवाल भी आसान हो जाते हैं।`
          : `${topic} explained cleanly in plain English with essential terminology defined inline.`,
      analogy: `Keeping standard technical terms in English while explaining the logic in ${language} prevents exam confusion.`,
      steps: ['Read the core concept in your comfortable language.', 'Link each English term to its simple meaning.', 'Test yourself with one example.'],
    },
    practical: {
      explanation: `${localizedLead} To apply ${topic} hands-on, test small inputs first, log intermediate values, and observe where behavior shifts.`,
      analogy: `Testing a circuit with a multimeter one node at a time instead of guessing.`,
      steps: ['Pick a tiny 3-item example.', 'Trace state before and after.', 'Scale up once the pattern holds.'],
    },
    beginner: {
      explanation: `${localizedLead} Starting from zero: you do not need advanced formulas yet. Focus only on what goes in, what rule transforms it, and what comes out.`,
      analogy: `Learning to ride a bicycle with training wheels before worrying about gear ratios.`,
      steps: ['Learn just 2 core words.', 'Picture the main story.', 'Try one easy practice question.'],
    },
    exam: {
      explanation: `${localizedLead} For exams, graders look for 3 crisp items: formal definition, key conditions/equations, and one labeled example or diagram.`,
      analogy: `A 3-bullet scoring rubric checklist.`,
      steps: ['Write the 1-sentence definition.', 'List the numbered conditions or formula.', 'Sketch the labeled diagram and conclude.'],
    },
    interview: {
      explanation: `${localizedLead} In technical interviews, lead with the core intuition in 20 seconds, mention time/space or practical trade-offs, and highlight one edge case.`,
      analogy: `Giving the executive headline first before walking into implementation details.`,
      steps: ['State what it solves in one line.', 'Explain the mechanism clearly.', 'Proactively mention edge cases and trade-offs.'],
    },
  };

  const b = bodies[mode];
  return {
    id: `adapt-${Date.now()}`,
    mode,
    modeLabel: modeLabels[mode],
    language,
    headline: `${modeLabels[mode]} · ${topic}`,
    explanation: b.explanation,
    analogyOrExample: b.analogy,
    steps: b.steps,
    sourceMode: 'offline-demo',
    diagram:
      mode === 'diagram'
        ? {
            title: `Visual Breakdown: ${topic}`,
            diagramType: 'flowchart',
            caption: 'Simplified adaptive flow showing cause, rule, and outcome.',
            nodes: [
              { id: 'ad1', label: 'Starting State', sublabel: 'Known inputs', role: 'input' },
              { id: 'ad2', label: `${topic} Rule`, sublabel: 'Core mechanism', role: 'core' },
              { id: 'ad3', label: 'Edge Check', sublabel: 'Verify condition', role: 'highlight' },
              { id: 'ad4', label: 'Clear Result', sublabel: 'Concept mastered', role: 'output' },
            ],
            edges: [
              { from: 'ad1', to: 'ad2', label: 'Apply' },
              { from: 'ad2', to: 'ad3', label: 'Validate' },
              { from: 'ad3', to: 'ad4', label: 'Confirm' },
            ],
          }
        : undefined,
  };
}

export function buildOfflineTerminologyTranslation(
  input: string,
  language: Language,
  category: SubjectCategory
): TerminologyTranslationResult {
  const q = input.toLowerCase();
  const isAsymptotic = q.includes('asymptotic');

  const simpleMeaning = isAsymptotic
    ? 'How fast an algorithm grows or slows down when the input size becomes huge (ignoring small startup costs).'
    : `In plain words, "${input.trim()}" describes how the key parts of a ${category.toLowerCase()} system behave or interact under defined rules.`;

  const academicDefinition = isAsymptotic
    ? 'The limiting behavior of a function f(n) as the input size n approaches infinity, typically expressed using Big-O, Omega (Ω), and Theta (Θ) notation.'
    : `A formal ${category} specification referring to the structural relationship, constraint, or rate of change expressed by "${input.trim()}".`;

  const example = isAsymptotic
    ? 'Sorting 10 items feels instant in both O(n²) and O(n log n), but at 1,000,000 items O(n²) takes ~10¹² steps while O(n log n) takes ~2×10⁷ steps.'
    : `When a professor uses "${input.trim()}" in class, plug in a small concrete number (like n = 5 or a 1-step case) to watch what changes.`;

  const analogy = isAsymptotic
    ? 'Comparing a bicycle vs an airplane: across a 10-meter driveway they look similar, but across 3,000 km the growth rate dominates completely.'
    : 'Think of faculty jargon as shorthand code—once unpacked into everyday cause and effect, the idea is much simpler than the wording.';

  const nativeExplanation =
    language === 'Telugu'
      ? isAsymptotic
        ? 'Asymptotic behavior అంటే input size చాలా పెద్దది అయినప్పుడు algorithm వేగం ఎలా మారుతుందో తెలియజేసే పద్ధతి (చిన్న constants ను పక్కన పెట్టి).'
        : `"${input.trim()}" అనేది ${category} లో ఒక ముఖ్యమైన భావనను సూచించే పదం. దీని అర్థం: పెద్ద నియమాన్ని చిన్న భాగాలుగా విడదీసి అర్థం చేసుకోవడం.`
      : language === 'Hindi'
      ? isAsymptotic
        ? 'Asymptotic behavior का अर्थ है कि जब input का आकार बहुत बड़ा हो जाता है, तब कोई algorithm कितनी तेज़ी से बढ़ता या धीमा होता है।'
        : `"${input.trim()}" ${category} का एक तकनीकी शब्द है जिसका सरल अर्थ है कि किसी प्रक्रिया के नियम और सीमाएँ कैसे काम करती हैं।`
      : simpleMeaning;

  return {
    id: `term-${Date.now()}`,
    originalPhrase: input.trim(),
    language,
    category,
    simpleMeaning,
    academicDefinition,
    example,
    analogy,
    nativeExplanation,
    relatedTerms: isAsymptotic
      ? ['Big-O Notation', 'Time Complexity', 'Growth Rate', 'Worst-Case Bound']
      : [`${category} Fundamentals`, 'Boundary Condition', 'System Invariant', 'Practical Example'],
    suggestedTopic: isAsymptotic ? 'Time Complexity & Asymptotic Notation' : input.trim().slice(0, 60),
    sourceMode: 'offline-demo',
  };
}

export function buildOfflineDoubtResponse(
  question: string,
  topic: string,
  language: Language,
  sceneTitle?: string
): DoubtMessage {
  const isMedical = /cardiac|heart|neuron|blood|kidney|medical|drug|disease|symptom|anatomy/i.test(
    `${topic} ${question}`
  );
  const scenePrefix = sceneTitle ? `Regarding "${sceneTitle}" in ${topic}: ` : `About ${topic}: `;

  let content = '';
  if (language === 'Telugu') {
    content = `${scenePrefix}మీ సందేహం చాలా మంచిది! "${question}" ను సులభంగా చూద్దాం: ముందుగా కారణం (input) మరియు ఫలితం (output) మధ్య ఉన్న సంబంధాన్ని గమనించండి. Technical terms ను English లోనే ఉంచుతూ అర్థం చేసుకుంటే పరీక్షల్లోనూ స్పష్టంగా రాయగలరు.`;
  } else if (language === 'Hindi') {
    content = `${scenePrefix}यह बहुत अच्छा सवाल है! "${question}" को सरल शब्दों में समझें: पहले यह देखें कि शुरुआत में क्या शर्त लागू होती है और हर चरण में स्थिति कैसे बदलती है। मुख्य English तकनीकी शब्दों को उनके सरल अर्थ से जोड़कर याद रखें।`;
  } else {
    content = `${scenePrefix}Great question—confusion here is completely normal! To unpack "${question}", break it into two parts: (1) what rule triggers the change, and (2) what stays constant. Look at a small concrete case first, verify the condition, and then trace how the next step responds.`;
  }

  return {
    id: `msg-${Date.now()}`,
    role: 'assistant',
    content,
    timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    sceneContext: sceneTitle,
    medicalNotice: isMedical
      ? 'Educational Notice: This explanation is for academic learning only and is not professional medical advice.'
      : undefined,
    suggestedFollowUps: [
      'Explain this more simply',
      'Give me a real-world example',
      'What should I learn before this?',
      'Give me interview questions',
    ],
    sourceMode: 'offline-demo',
  };
}

export function buildOfflineDiagram(topic: string, diagramType: DiagramType): DiagramBlueprint {
  const labelsByType: Record<DiagramType, { title: string; caption: string; nodes: DiagramBlueprint['nodes']; edges: DiagramBlueprint['edges'] }> = {
    flowchart: {
      title: `${topic} — Decision Flowchart`,
      caption: 'Step-by-step decision points and conditions.',
      nodes: [
        { id: 'f1', label: 'Initial Input', sublabel: 'Verify prerequisites', role: 'input' },
        { id: 'f2', label: 'Condition Met?', sublabel: 'Core check', role: 'highlight' },
        { id: 'f3', label: `Execute ${topic}`, sublabel: 'Primary rule', role: 'core' },
        { id: 'f4', label: 'Fallback / Adjust', sublabel: 'Handle edge case', role: 'warning' },
        { id: 'f5', label: 'Final State', sublabel: 'Verified output', role: 'output' },
      ],
      edges: [
        { from: 'f1', to: 'f2', label: 'Inspect' },
        { from: 'f2', to: 'f3', label: 'Yes' },
        { from: 'f2', to: 'f4', label: 'No' },
        { from: 'f3', to: 'f5', label: 'Complete' },
      ],
    },
    process: {
      title: `${topic} — Sequential Process`,
      caption: 'Stage-by-stage progression from start to mastery.',
      nodes: [
        { id: 'p1', label: '1. Setup', sublabel: 'Prepare state', role: 'input' },
        { id: 'p2', label: '2. Mechanism', sublabel: 'Core action', role: 'core' },
        { id: 'p3', label: '3. Regulation', sublabel: 'Feedback check', role: 'process' },
        { id: 'p4', label: '4. Result', sublabel: 'Measurable effect', role: 'output' },
      ],
      edges: [
        { from: 'p1', to: 'p2', label: 'Next' },
        { from: 'p2', to: 'p3', label: 'Feeds' },
        { from: 'p3', to: 'p4', label: 'Produces' },
      ],
    },
    mindmap: {
      title: `${topic} — Concept Mind Map`,
      caption: 'Central idea connected to causes, analogies, and real applications.',
      nodes: [
        { id: 'm0', label: topic, sublabel: 'Core Concept', role: 'core' },
        { id: 'm1', label: 'Prerequisites', sublabel: 'Foundations', role: 'input' },
        { id: 'm2', label: 'Key Rule', sublabel: 'How it works', role: 'highlight' },
        { id: 'm3', label: 'Applications', sublabel: 'Real-world impact', role: 'output' },
        { id: 'm4', label: 'Pitfalls', sublabel: 'Common mistakes', role: 'warning' },
      ],
      edges: [
        { from: 'm0', to: 'm1' },
        { from: 'm0', to: 'm2' },
        { from: 'm0', to: 'm3' },
        { from: 'm0', to: 'm4' },
      ],
    },
    system: {
      title: `${topic} — System Architecture`,
      caption: 'Structural components and directional data/energy flow.',
      nodes: [
        { id: 's1', label: 'Input Interface', sublabel: 'External signals', role: 'input' },
        { id: 's2', label: 'Core Engine', sublabel: topic, role: 'core' },
        { id: 's3', label: 'Control / Guard', sublabel: 'Constraints', role: 'highlight' },
        { id: 's4', label: 'Output Channel', sublabel: 'Observed behavior', role: 'output' },
      ],
      edges: [
        { from: 's1', to: 's2', label: 'Signal' },
        { from: 's3', to: 's2', label: 'Regulates' },
        { from: 's2', to: 's4', label: 'Emits' },
      ],
    },
    timeline: {
      title: `${topic} — Phase Timeline`,
      caption: 'Chronological progression across distinct phases.',
      nodes: [
        { id: 't1', label: 'Phase 1', sublabel: 'Initiation', role: 'input' },
        { id: 't2', label: 'Phase 2', sublabel: 'Peak activity', role: 'highlight' },
        { id: 't3', label: 'Phase 3', sublabel: 'Transition', role: 'process' },
        { id: 't4', label: 'Phase 4', sublabel: 'Equilibrium', role: 'output' },
      ],
      edges: [
        { from: 't1', to: 't2' },
        { from: 't2', to: 't3' },
        { from: 't3', to: 't4' },
      ],
    },
    graph: {
      title: `${topic} — Relationship Comparison`,
      caption: 'Comparing baseline vs optimized behavior.',
      nodes: [
        { id: 'g1', label: 'Input Scale', sublabel: 'Increasing load', role: 'input' },
        { id: 'g2', label: 'Naive Approach', sublabel: 'High cost / friction', role: 'warning' },
        { id: 'g3', label: `${topic} Principle`, sublabel: 'Structured efficiency', role: 'output' },
      ],
      edges: [
        { from: 'g1', to: 'g2', label: 'Unoptimized' },
        { from: 'g1', to: 'g3', label: 'Applied' },
      ],
    },
  };

  const data = labelsByType[diagramType];
  return {
    title: data.title,
    diagramType,
    caption: data.caption,
    safetyNote: /heart|cardiac|medical|neuron|drug|anatomy/i.test(topic)
      ? 'Educational diagram only; verify clinical applications with qualified medical textbooks and faculty.'
      : undefined,
    nodes: data.nodes,
    edges: data.edges,
  };
}
