import { motion, useInView, AnimatePresence } from "framer-motion";
import { createPortal } from "react-dom";
import { useRef, useState, useEffect, useLayoutEffect, useMemo, useCallback } from "react";
import { ChevronUp, ChevronDown, X } from "lucide-react";

type BranchId = "aiml" | "college";

type TimelineEntry = {
  date: string;
  category: string;
  title: string;
  issuedBy: string;
  description: string | string[];
  skills?: string[];
  affiliation?: string;
  cgpa?: string;
  /** Marks a main-line entry that occurs parallel to a secondary branch timeline */
  branchGroup?: BranchId;
};

type ParallelBranchConfig = {
  id: BranchId;
  entry: TimelineEntry;
};

const timeline: TimelineEntry[] = [
  /*{
    date: "",
    category: "Project",
    title: "Cat vs Dog Image Classification",
    issuedBy: "Dr. Reddy's Foundation (DRF)",
    description: [
      "Built a three-layer neural network using Python to classify images as cats or dogs",
    ],
    skills: [
      "Python",
      "Neural Networks",
      "Deep Learning",
      "Image Classification",
    ],
    branchGroup: "aiml",
  },
  {
    date: "Dec 2026 - Present",
    category: "Project",
    title: "Human-in-the-Loop AI Email Assistant",
    issuedBy: "Dr. Reddy's Foundation (DRF)",
    description: [
      "Developing an AI-powered email assistant that generates context-aware email drafts",
      "Implementing a human-in-the-loop approval workflow to review and approve generated email drafts before sending",
      "Integrating Gmail functionality to support email sending",
    ],
    skills: [
      "Python",
      "FastAPI",
      "Generative AI",
      "Human-in-the-Loop",
      "Gmail Integration",
      "API Development",
    ],
    branchGroup: "aiml",
  },
  {
    date: "Dec 2026 - Present",
    category: "Project",
    title: "AI-Powered Resume Analyzer",
    issuedBy: "Dr. Reddy's Foundation (DRF)",
    description: [
      "Developing an AI-powered application for resume analysis",
      "Building job-matching functionality to evaluate resume relevance against job requirements",
    ],
    skills: [
      "Python",
      "Artificial Intelligence",
      "Generative AI",
      "Resume Analysis",
      "Job Matching",
    ],
    branchGroup: "aiml",
  },*/
  {
    date: "Nov 2026 - Dec 2026",
    category: "Project",
    title: "Medicinal Plant Multiclass Image Classification",
    issuedBy: "Dr. Reddy's Foundation (DRF)",
    description: [
      "Built a single-layer neural network using PyTorch to classify images across 40 medicinal plant categories",
      "Implemented image preprocessing and prepared the dataset for model training",
      "Performed model training and evaluation for multiclass image classification",
    ],
    skills: [
      "Python",
      "PyTorch",
      "Deep Learning",
      "Neural Networks",
      "Image Classification",
      "Image Preprocessing",
    ],
    branchGroup: "aiml",
  },
  {
    date: "Oct 2026 - Nov 2026",
    category: "Project",
    title: "AWS S3 Static Website Deployment",
    issuedBy: "Dr. Reddy's Foundation (DRF)",
    description: [
      "Deployed a static website using Amazon Web Services S3",
      "Configured an S3 bucket and enabled static website hosting",
      "Configured bucket policies to manage website access",
    ],
    skills: [
      "Amazon Web Services",
      "AWS S3",
      "Static Website Hosting",
      "Cloud Deployment",
    ],
    branchGroup: "aiml",
  },
  {
    date: "Sep 2026 - Oct 2026",
    category: "Project",
    title: "Naive Retrieval-Augmented Generation (RAG) Application",
    issuedBy: "Dr. Reddy's Foundation (DRF)",
    description: [
      "Developed a PDF-based Retrieval-Augmented Generation application using Python",
      "Implemented PDF parsing using pypdf and text embeddings using Sentence-Transformers (all-MiniLM-L6-v2)",
      "Integrated ChromaDB for semantic retrieval and cross-encoder reranking to improve retrieval relevance",
      "Integrated openai/gpt-oss-20b through Groq API for context-aware response generation",
    ],
    skills: [
      "Python",
      "Generative AI",
      "Retrieval-Augmented Generation (RAG)",
      "Sentence-Transformers",
      "ChromaDB",
      "Groq API",
      "Vector Databases",
      "Semantic Search",
    ],
    branchGroup: "aiml",
  },
  {
    date: "Jul 2026 - Aug 2026",
    category: "Course",
    title: "Python for Data Analysis",
    issuedBy: "Luke Barousse",
    description: [
      "Completed a hands-on Python course focused on data analysis workflows",
      "Used Pandas for data cleaning, manipulation, and exploratory data analysis (EDA)",
      "Built visualizations with Matplotlib and Seaborn to explore and present data",
    ],
    skills: [
      "Python",
      "Pandas",
      "EDA",
      "Matplotlib",
      "Seaborn",
      "Data Cleaning",
      "Data Visualization",
    ],
  },
  {
    date: "Jan 2026",
    category: "Certification",
    title: "Deloitte Australia Data Analytics Job Simulation",
    issuedBy: "Forage",
    description: [
      "Completed a Deloitte job simulation involving data analysis and forensic technology",
      "Created a data dashboard using Tableau",
      "Used Excel to classify data and draw business conclusions",
    ],
    skills: [
      "Data Analysis",
      "Excel",
      "Presentation",
      "Business Insight",
    ],
  },
  {
    date: "Dec 2025 - Jan 2026",
    category: "Project",
    title: "Telco Customer Churn Analysis",
    issuedBy: "Self-Based",
    description:
      "Analyzed 7,000+ telecom customers using SQL & Power BI to uncover a 26.5% churn rate, ~$3M in lost revenue, and $225K at risk. Identified key churn drivers, including month-to-month contracts (42.7%) and electronic check payments (45.3%), to support smarter retention decisions.",
    skills: ["MySQL", "Excel", "Power BI", "DAX", "Power Query", "Data Cleaning", "Data Analysis", "EDA", "Data Visualization"],
  },
  {
    date: "Nov 2025 - Dec 2025",
    category: "Project",
    title: "Superstore Sales Performance Analysis",
    issuedBy: "Self-Based",
    description:
      "Analyzed 9,994 retail orders using SQL & Power BI to uncover $2.3M in revenue and $286K in profit — while identifying $213K in avoidable losses driven by over-discounting, returns, and unprofitable products. Turned four years of raw sales data into clear business decisions.",
    skills: ["MySQL", "Excel", "Power BI", "DAX", "Power Query", "Data Cleaning", "Data Analysis", "EDA", "Data Visualization"],
  },
  {
    date: "Jun 2025 - Jul 2025",
    category: "Project",
    title: "Awesome Chocolates Dashboard",
    issuedBy: "Guided Project (Self-Based)",
    description:
      "This Power BI dashboard analyzes the sales performance of a fictional brand, Awesome Chocolates, using data from a MySQL database. Built as part of my learning journey through Chandoo's Free Data Analyst course on YouTube.",
    skills: ["Power BI Desktop", "Power Query (for data cleaning)", "DAX (for custom KPIs)", "MySQL (connected as backend)"],
    branchGroup: "college",
  },
  {
    date: "Aug 2024 - Sept 2024",
    category: "Certification",
    title: "Data Analytics Training",
    issuedBy: "Infosys & ICT Academy ",
    description:
      "Completed a college-based Data Analytics employability training program covering data preparation, analysis, and dashboard development using Power BI.",
    skills: ["Power BI", "Data Visualization"],
    branchGroup: "college",
  },
  /*{
    date: "Jul 2023",
    category: "Certification",
    title: "Introduction to Web Development",
    issuedBy: "Coursera",
    description:
      "Got comfortable building simple web pages and understanding how the front-end works. Developed basic static websites and improved comfort with front-end fundamentals.",
    skills: ["HTML", "CSS", "Web Concepts"],
  },*/
  {
    date: "Jul 2021",
    category: "Education",
    title: "Senior Secondary Education (Class 12)",
    issuedBy: "Sri Vidya Mandir Senior Secondary School (CBSE)",
    description:
      "Completed Senior Secondary Education under the Central Board of Secondary Education (CBSE) curriculum.",
  },
];

// Parallel timeline nodes (reusing the exact same secondary-branch engine)
const parallelBranches: ParallelBranchConfig[] = [
  {
    id: "aiml",
    entry: {
      date: "Sep 2026 - Dec 2026",
      category: "Experience",
      title: "AI/ML Trainee",
      issuedBy: "Dr. Reddy's Foundation (DRF)",
      description: [
        "Gained practical experience in developing AI-powered applications and working with machine learning models",
        "Worked with Python and AI/ML technologies to build and experiment with practical solutions",
        "Explored concepts in machine learning, deep learning, and generative AI through hands-on projects",
      ],
      skills: [
        "Python",
        "Machine Learning",
        "Deep Learning",
        "Generative AI",
        "AI Application Development",
      ],
    },
  },
  {
    id: "college",
    entry: {
      date: "Nov 2021 – May 2025",
      category: "Education",
      title: "Bachelor of Technology (B.Tech), Information Technology",
      issuedBy: "Misrimal Navajee Munoth Jain Engineering College",
      affiliation: "Affiliated with Anna University",
      cgpa: "CGPA: 7.71",
      description: [
        "Completed a structured undergraduate curriculum covering core computer science and information technology subjects.",
        "The program emphasized theoretical understanding and academic assessments aligned with university standards.",
      ],
    },
  },
];

type HoveredId = number | BranchId | null;

type BranchRange = {
  id: BranchId;
  firstIdx: number;
  lastIdx: number;
  prevBeforeMergeIdx: number;
  nextAfterForkIdx: number;
  activePages: Set<number>;
};

type BranchLayout = {
  yByPage: Record<number, number>;
  path: string | null;
  forkY: number;
  joinY: number;
  curveH: number;
};

type LayoutState = {
  nodeYs: number[];
  totalHeight: number;
  branches: Record<BranchId, BranchLayout>;
  scrollYs: number[];
};

type Leg = { t: number; d: number; from: number; to: number };

type ScheduledSide = {
  id: BranchId;
  fork: number;
  node: number;
  join: number;
  end: number;
  curveH: number;
  out: number;
  at: number;
  parked: number;
  go: number;
  rest: number;
  stop: number;
  page: number;
};

type AnimationSchedule = {
  startY: number;
  legs: Leg[];
  arrive: Record<string, number>;
  limits: number[];
  rests: number[];
  sides: ScheduledSide[];
  lastNodeKey: string;
};

const ITEMS_PER_PAGE = 3;

function areNumberArraysEqual(a: number[], b: number[], eps = 0.5): boolean {
  if (a.length !== b.length) return false;
  for (let i = 0; i < a.length; i++) {
    if (Math.abs(a[i] - b[i]) > eps) return false;
  }
  return true;
}

function isLayoutEqual(a: LayoutState, b: LayoutState): boolean {
  if (Math.abs(a.totalHeight - b.totalHeight) > 0.5) return false;
  if (!areNumberArraysEqual(a.nodeYs, b.nodeYs)) return false;
  if (!areNumberArraysEqual(a.scrollYs, b.scrollYs)) return false;
  const branchIds: BranchId[] = ["aiml", "college"];
  for (const id of branchIds) {
    const ba = a.branches[id];
    const bb = b.branches[id];
    if (ba.path !== bb.path) return false;
    if (Math.abs(ba.forkY - bb.forkY) > 0.5) return false;
    if (Math.abs(ba.joinY - bb.joinY) > 0.5) return false;
    if (Math.abs(ba.curveH - bb.curveH) > 0.5) return false;
    const keysA = Object.keys(ba.yByPage);
    const keysB = Object.keys(bb.yByPage);
    if (keysA.length !== keysB.length) return false;
    for (const k of keysA) {
      const idx = Number(k);
      if (bb.yByPage[idx] === undefined || Math.abs(ba.yByPage[idx] - bb.yByPage[idx]) > 0.5) {
        return false;
      }
    }
  }
  return true;
}

function getGradientColorAtRatio(ratio: number): string {
  const clamped = Math.min(1, Math.max(0, ratio));
  const colors = [
    { r: 59, g: 130, b: 246 },   // blue-500
    { r: 139, g: 92, b: 246 },   // violet-500
    { r: 244, g: 63, b: 94 },    // rose-500
    { r: 251, g: 146, b: 60 },   // orange-400
  ];
  const step = 1 / (colors.length - 1);
  const i = Math.floor(clamped / step);
  if (i >= colors.length - 1) {
    const last = colors[colors.length - 1];
    return `rgb(${last.r}, ${last.g}, ${last.b})`;
  }
  const c1 = colors[i];
  const c2 = colors[i + 1];
  const localRatio = (clamped - i * step) / step;
  const r = Math.round(c1.r + (c2.r - c1.r) * localRatio);
  const g = Math.round(c1.g + (c2.g - c1.g) * localRatio);
  const b = Math.round(c1.b + (c2.b - c1.b) * localRatio);
  return `rgb(${r}, ${g}, ${b})`;
}
const ANIM_PAUSE = 0.35;
const ANIM_PAN = 0.85;
const ANIM_REVEAL = 0.45;
const ANIM_SPEED = 420;

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const glide = (v: number) => {
  const s = clamp01(v);
  return s * s * (3 - 2 * s);
};
const settle = (v: number) => 1 - Math.pow(1 - clamp01(v), 3);

function solve(f: (x: number) => number, goal: number, lo: number, hi: number): number {
  let a = lo;
  let b = hi;
  for (let i = 0; i < 24; i++) {
    const mid = (a + b) / 2;
    if (f(mid) < goal) a = mid;
    else b = mid;
  }
  return (a + b) / 2;
}

/** Matches our cubic-Bezier branch bends (control Y fractions 0.65 / 0.35) */
function acrossBend(y: number, top: number, curveH: number): number {
  if (curveH <= 0) return y >= top ? 1 : 0;
  const v = clamp01((y - top) / curveH);
  if (v === 0 || v === 1) return v;
  const s = solve(
    (u) =>
      3 * (1 - u) * (1 - u) * u * 0.65 +
      3 * (1 - u) * u * u * 0.35 +
      u * u * u,
    v,
    0,
    1
  );
  return s * s * (3 - 2 * s);
}

function getMainYAt(legs: Leg[], startY: number, t: number): number {
  let y = startY;
  for (const l of legs) {
    if (t >= l.t) {
      y = l.from + (l.to - l.from) * glide((t - l.t) / l.d);
    }
  }
  return y;
}

function getTimeAtY(legs: Leg[], startY: number, y: number): number {
  const leg = legs.find((l) => y <= l.to);
  if (!leg) {
    const last = legs[legs.length - 1];
    return last ? last.t + last.d : 0;
  }
  if (y <= leg.from) return leg.t;
  if (y === leg.to) return leg.t + leg.d;
  return solve((t) => getMainYAt(legs, startY, t), y, leg.t, leg.t + leg.d);
}

function getSideYAt(b: ScheduledSide, legs: Leg[], startY: number, t: number): number {
  if (t <= b.at) {
    const span = Math.max(0.01, b.at - b.out);
    return b.fork + (b.node - b.fork) * glide((t - b.out) / span);
  }
  if (t <= b.stop) {
    const span = Math.max(0.01, b.stop - b.go);
    if (t < b.go) return b.node;
    return b.node + (b.rest - b.node) * glide((t - b.go) / span);
  }
  return Math.min(getMainYAt(legs, startY, t), b.end);
}

/**
 * Builds the sequential branching animation schedule adapted from Branching.dc.html:
 * When the main line reaches a branch fork, the main dot pauses while the parallel
 * line animates to its node and reveals it FIRST; only then does the main line resume.
 */
function buildAnimationSchedule(
  nodeYs: number[],
  pageStarts: number[],
  branchRanges: BranchRange[],
  branches: Record<BranchId, BranchLayout>,
  totalHeight: number,
  viewportHeight: number,
  scrollYs: number[],
  pause: number
): AnimationSchedule {
  const n = nodeYs.length;
  const startY = 16;
  const legs: Leg[] = [];
  const arrive: Record<string, number> = {};
  const limits: number[] = [];
  const rests: number[] = [];
  const triggeredBranches = new Set<BranchId>();
  const pendingSides: {
    id: BranchId;
    fork: number;
    node: number;
    join: number;
    curveH: number;
    page: number;
  }[] = [];

  let t = 0.2;
  let from = startY;

  const run = (to: number, least = 0) => {
    const dist = Math.max(0, to - from);
    const d = Math.max(least, 0.28 + dist / ANIM_SPEED);
    legs.push({ t, d, from, to });
    t += d;
    from = to;
  };

  pageStarts.forEach((pStart, p) => {
    const pEnd = Math.min(n - 1, pStart + ITEMS_PER_PAGE - 1);

    for (let i = pStart; i <= pEnd; i++) {
      const y = nodeYs[i];
      const split = branchRanges.find((r) => {
        if (triggeredBranches.has(r.id)) return false;
        const bLayout = branches[r.id];
        if (!bLayout.path) return false;
        return bLayout.forkY >= from && bLayout.forkY < y;
      });

      if (split) {
        triggeredBranches.add(split.id);
        const bLayout = branches[split.id];
        const sideNodeY =
          bLayout.yByPage[p] ??
          bLayout.yByPage[Math.floor(split.firstIdx / ITEMS_PER_PAGE)] ??
          y;

        // Run main line to the branch fork, then PAUSE while the parallel line runs first
        run(bLayout.forkY, p > 0 && i === pStart ? ANIM_PAN : 0);
        const sideDur = 0.35 + Math.max(0, sideNodeY - bLayout.forkY) / ANIM_SPEED;
        t += sideDur;
        arrive[split.id] = t;
        t += pause;

        pendingSides.push({
          id: split.id,
          fork: bLayout.forkY,
          node: sideNodeY,
          join: bLayout.joinY,
          curveH: bLayout.curveH,
          page: p,
        });

        run(y, 0);
      } else {
        run(y, p > 0 && i === pStart ? ANIM_PAN : 0);
      }

      arrive[String(i)] = t;
      t += pause;
    }

    if (p < pageStarts.length - 1) {
      const nextStart = pageStarts[p + 1];
      const viewBottom = Math.min(totalHeight - 16, (scrollYs[p] ?? 0) + viewportHeight - 12);
      const rest = Math.max(from + 24, Math.min(nodeYs[nextStart] - 36, viewBottom));
      rests.push(rest);
      run(rest, 0);
    }
    limits.push(t);
  });

  const sides: ScheduledSide[] = pendingSides.map((s) => {
    const out = getTimeAtY(legs, startY, s.fork);
    const at = arrive[s.id];
    const parked = at + pause;
    const rawGo = getTimeAtY(legs, startY, s.node);
    const go = Math.max(parked, rawGo);
    const rest = rests[s.page] ?? s.join + s.curveH;
    const stop = limits[s.page] ?? at + pause;
    return {
      ...s,
      out,
      at,
      parked,
      go,
      rest,
      stop,
      end: s.join,
    };
  });

  return {
    startY,
    legs,
    arrive,
    limits,
    rests,
    sides,
    lastNodeKey: String(Math.max(0, n - 1)),
  };
}

function isBranchId(id: HoveredId): id is BranchId {
  return id === "aiml" || id === "college";
}

/** Parses a date string into [endTimestamp, startTimestamp] for reliable descending sorting */
function parseDatePart(part: string): number {
  const trimmed = part.trim();
  if (!trimmed) return 0;
  if (/present|current|now/i.test(trimmed)) return Date.now();
  const normalized = trimmed.replace(/\bSept\b/i, "Sep");
  const parsed = Date.parse(`1 ${normalized}`);
  if (!Number.isNaN(parsed)) return parsed;
  const fallback = Date.parse(normalized);
  return Number.isNaN(fallback) ? 0 : fallback;
}

function parseTimelineDateRange(dateStr: string): { start: number; end: number } {
  const parts = dateStr.split(/\s*[–-]\s*/).map((p) => p.trim()).filter(Boolean);
  if (parts.length === 0) return { start: 0, end: 0 };
  if (parts.length === 1) {
    const t = parseDatePart(parts[0]);
    return { start: t, end: t };
  }
  return {
    start: parseDatePart(parts[0]),
    end: parseDatePart(parts[parts.length - 1]),
  };
}

/** Returns a sort timestamp; undated entries inside a branch group sort right after that branch's start date without inventing a displayed date */
function getEntrySortRange(entry: TimelineEntry): { start: number; end: number; hasDate: boolean } {
  const parsed = parseTimelineDateRange(entry.date);
  if (parsed.end > 0 || parsed.start > 0) {
    return { ...parsed, hasDate: true };
  }
  if (entry.branchGroup) {
    const branch = parallelBranches.find((b) => b.id === entry.branchGroup);
    if (branch) {
      const br = parseTimelineDateRange(branch.entry.date);
      return { start: br.start - 1, end: br.start - 1, hasDate: false };
    }
  }
  return { start: 0, end: 0, hasDate: false };
}

/** Tracks viewport width (< 768px) and responsive timeline window height */
function useTimelineViewport() {
  const compute = () => {
    if (typeof window === "undefined") {
      return { isMobile: false, viewportHeight: 550 };
    }
    const mobile = window.innerWidth < 768;
    const baseHeight = mobile ? 480 : 550;
    const available = window.innerHeight - 190;
    const clamped = Math.min(baseHeight, Math.max(380, available));
    return { isMobile: mobile, viewportHeight: clamped };
  };

  const [viewport, setViewport] = useState(compute);

  useEffect(() => {
    const handler = () => setViewport(compute());
    window.addEventListener("resize", handler);
    return () => window.removeEventListener("resize", handler);
  }, []);

  return viewport;
}

/** Computes non-overlapping viewport groups with at most perPage (3) main timeline nodes */
function buildPageStarts(total: number, perPage: number): number[] {
  if (total === 0) return [0];
  const starts: number[] = [];
  for (let i = 0; i < total; i += perPage) {
    starts.push(i);
  }
  return starts;
}

const emptyBranchLayout: BranchLayout = {
  yByPage: {},
  path: null,
  forkY: 0,
  joinY: 0,
  curveH: 36,
};

const Timeline = () => {
  const ref = useRef(null);
  const desktopViewportRef = useRef<HTMLDivElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const mainLineRef = useRef<HTMLDivElement | null>(null);
  const mainHeadRef = useRef<SVGGElement | null>(null);
  const sideClipRefs = useRef<Record<BranchId, SVGRectElement | null>>({
    aiml: null,
    college: null,
  });
  const sideHeadRefs = useRef<Record<BranchId, SVGGElement | null>>({
    aiml: null,
    college: null,
  });
  const contentRefs = useRef<(HTMLDivElement | null)[]>([]);
  const dotRefs = useRef<(HTMLDivElement | null)[]>([]);
  const branchWrapRefs = useRef<Record<BranchId, HTMLDivElement | null>>({
    aiml: null,
    college: null,
  });
  const branchContentRefs = useRef<Record<BranchId, HTMLDivElement | null>>({
    aiml: null,
    college: null,
  });
  const branchDotRefs = useRef<Record<BranchId, HTMLDivElement | null>>({
    aiml: null,
    college: null,
  });
  const hoverCardRef = useRef<HTMLDivElement | null>(null);
  const hoverCloseTimerRef = useRef<number | null>(null);
  const restartObserverRef = useRef<IntersectionObserver | null>(null);
  const paintFrameRef = useRef<() => void>(() => {});
  const scrollYsRef = useRef<number[]>([]);
  const animRef = useRef<{
    t: number;
    goal: number;
    cam: number;
    camFrom: number;
    camTo: number;
    camClock: number;
    rush: number;
    raf: number;
    schedule: AnimationSchedule | null;
    initialized: boolean;
    reduced: boolean;
    started: boolean;
  }>({
    t: 0,
    goal: 0,
    cam: 0,
    camFrom: 0,
    camTo: 0,
    camClock: 1,
    rush: 1,
    raf: 0,
    schedule: null,
    initialized: false,
    reduced: false,
    started: false,
  });

  const inView = useInView(ref, { once: true, margin: "-40px 0px" });
  const [hoveredId, setHoveredId] = useState<HoveredId>(null);
  const [hoverCardPos, setHoverCardPos] = useState<{
    top: number;
    left: number;
    maxWidth: number;
    ready: boolean;
  }>({
    top: 0,
    left: 0,
    maxWidth: 360,
    ready: false,
  });
  const [currentPage, setCurrentPage] = useState(0);
  const { isMobile, viewportHeight } = useTimelineViewport();

  // Reverse chronological order (newest end date first, then newest start date)
  const sortedTimeline = useMemo(
    () =>
      [...timeline].sort((a, b) => {
        const ra = getEntrySortRange(a);
        const rb = getEntrySortRange(b);
        return rb.end - ra.end || rb.start - ra.start;
      }),
    []
  );

  const pageStarts = useMemo(
    () => buildPageStarts(sortedTimeline.length, ITEMS_PER_PAGE),
    [sortedTimeline.length]
  );
  const totalPages = pageStarts.length;
  const safePage = Math.min(currentPage, Math.max(0, totalPages - 1));

  useEffect(() => {
    if (currentPage !== safePage) {
      setCurrentPage(safePage);
    }
  }, [currentPage, safePage]);

  const branchOffset = isMobile ? 24 : 38;

  // Data-driven parallel branch ranges (handles both AI/ML and College identically)
  const branchRanges = useMemo<BranchRange[]>(() => {
    return parallelBranches
      .map((branch) => {
        let first = -1;
        let last = -1;
        const activePages = new Set<number>();
        sortedTimeline.forEach((item, idx) => {
          if (item.branchGroup === branch.id) {
            if (first === -1) first = idx;
            last = idx;
            activePages.add(Math.floor(idx / ITEMS_PER_PAGE));
          }
        });
        return {
          id: branch.id,
          firstIdx: first,
          lastIdx: last,
          prevBeforeMergeIdx: first > 0 ? first - 1 : -1,
          nextAfterForkIdx: last !== -1 && last + 1 < sortedTimeline.length ? last + 1 : -1,
          activePages,
        };
      })
      .filter((r) => r.firstIdx !== -1);
  }, [sortedTimeline]);

  // Keep rows alongside any parallel branch line on the left side to prevent collisions
  const isLeftSide = useCallback(
    (globalIndex: number) => {
      for (const range of branchRanges) {
        const end = range.nextAfterForkIdx !== -1 ? range.nextAfterForkIdx : range.lastIdx;
        if (globalIndex >= range.firstIdx && globalIndex <= end) {
          return true;
        }
      }
      return globalIndex % 2 === 0;
    },
    [branchRanges]
  );

  // Initial deterministic fallback before first DOM measurement
  const [layout, setLayout] = useState<LayoutState>(() => {
    const step = viewportHeight / ITEMS_PER_PAGE;
    const nodeYs = sortedTimeline.map((_, i) => step * i + step / 2);
    const totalHeight = Math.max(viewportHeight, sortedTimeline.length * step);
    return {
      nodeYs,
      totalHeight,
      branches: {
        aiml: emptyBranchLayout,
        college: emptyBranchLayout,
      },
      scrollYs: pageStarts.map((start) =>
        Math.min(Math.max(0, start * step), Math.max(0, totalHeight - viewportHeight))
      ),
    };
  });

  // Data-driven layout engine: measures real content heights and computes
  // non-overlapping node positions, total track length, parallel branch curves,
  // and viewport scroll offsets automatically whenever content or screen size changes.
  useLayoutEffect(() => {
    const computeLayout = () => {
      const n = sortedTimeline.length;
      if (n === 0) return;

      const minStep = viewportHeight / ITEMS_PER_PAGE;
      const verticalGap = isMobile ? 18 : 26;
      const edgePad = isMobile ? 16 : 20;
      const minDotSpacing = isMobile ? 64 : 76;
      const fallbackItemH = isMobile ? 76 : 112;

      const heights = sortedTimeline.map((_, i) => {
        const el = contentRefs.current[i];
        const h = el ? el.offsetHeight : 0;
        return h > 0 ? h : fallbackItemH;
      });

      const branchHeights: Record<BranchId, number> = {
        aiml: isMobile ? 96 : 112,
        college: isMobile ? 112 : 132,
      };
      parallelBranches.forEach((b) => {
        const el = branchContentRefs.current[b.id];
        const h = el ? el.offsetHeight : 0;
        if (h > 0) branchHeights[b.id] = h;
      });

      const nodeYs: number[] = new Array(n);
      nodeYs[0] = Math.max(minStep / 2, heights[0] / 2 + edgePad);

      for (let i = 1; i < n; i++) {
        const isNewPage = i % ITEMS_PER_PAGE === 0;
        let y = Math.max(nodeYs[i - 1] + minStep, nodeYs[i - 1] + minDotSpacing);

        if (isNewPage) {
          const prevBottom = nodeYs[i - 1] + heights[i - 1] / 2;
          const nextHalf = heights[i] / 2;
          const minPageGap = Math.max(verticalGap * 3, viewportHeight * 0.42);
          const boundaryY = prevBottom + minPageGap + nextHalf;
          if (boundaryY > y) y = boundaryY;
        }

        for (let j = i - 1; j >= Math.max(0, i - 3); j--) {
          if (isLeftSide(j) === isLeftSide(i)) {
            const needed = nodeYs[j] + (heights[j] + heights[i]) / 2 + verticalGap;
            if (needed > y) y = needed;
          }
        }

        nodeYs[i] = y;
      }

      const branches: Record<BranchId, BranchLayout> = {
        aiml: emptyBranchLayout,
        college: emptyBranchLayout,
      };

      const curveH = isMobile ? 28 : 36;
      const mergeGap = isMobile ? 44 : 52;
      const forkGap = isMobile ? 44 : 52;

      branchRanges.forEach((range) => {
        const bH = branchHeights[range.id];
        const firstBranchPage = Math.floor(range.firstIdx / ITEMS_PER_PAGE);
        const lastBranchPage = Math.floor(range.lastIdx / ITEMS_PER_PAGE);

        let mergeY = Math.max(16, nodeYs[range.firstIdx] - mergeGap);
        if (range.prevBeforeMergeIdx !== -1) {
          mergeY = Math.max(nodeYs[range.prevBeforeMergeIdx] + 26, mergeY);
        }

        const yByPage: Record<number, number> = {};

        if (firstBranchPage === lastBranchPage) {
          let forkY =
            range.nextAfterForkIdx !== -1
              ? Math.max(nodeYs[range.lastIdx] + 26, nodeYs[range.nextAfterForkIdx] - forkGap)
              : nodeYs[range.lastIdx] + forkGap + curveH;

          const minBranchSpan = bH + curveH * 2 + verticalGap;
          if (forkY - mergeY < minBranchSpan) {
            const deficit = minBranchSpan - (forkY - mergeY);
            forkY += deficit;
            if (range.nextAfterForkIdx !== -1) {
              for (let k = range.nextAfterForkIdx; k < n; k++) {
                nodeYs[k] += deficit;
              }
            }
          }

          const midpoint = (nodeYs[range.firstIdx] + nodeYs[range.lastIdx]) / 2;
          const minY = mergeY + curveH + bH / 2;
          const maxY = forkY - curveH - bH / 2;
          yByPage[lastBranchPage] =
            maxY >= minY ? Math.min(Math.max(midpoint, minY), maxY) : (mergeY + forkY) / 2;

          branches[range.id] = {
            yByPage,
            forkY: mergeY,
            joinY: forkY,
            curveH,
            path: [
              `M 0 ${mergeY}`,
              `C 0 ${mergeY + curveH * 0.65}, ${branchOffset} ${mergeY + curveH * 0.35}, ${branchOffset} ${mergeY + curveH}`,
              `L ${branchOffset} ${forkY - curveH}`,
              `C ${branchOffset} ${forkY - curveH * 0.35}, 0 ${forkY - curveH * 0.65}, 0 ${forkY}`,
            ].join(" "),
          };
        } else {
          const anchorEndIdx = range.nextAfterForkIdx !== -1 ? range.nextAfterForkIdx : range.lastIdx;
          const desiredSpan = bH + curveH + verticalGap;
          if (
            range.nextAfterForkIdx !== -1 &&
            nodeYs[anchorEndIdx] - nodeYs[range.lastIdx] < desiredSpan
          ) {
            const deficit = desiredSpan - (nodeYs[anchorEndIdx] - nodeYs[range.lastIdx]);
            for (let k = anchorEndIdx; k < n; k++) {
              nodeYs[k] += deficit;
            }
          }

          const forkY =
            range.nextAfterForkIdx !== -1
              ? Math.max(nodeYs[range.lastIdx] + 26, nodeYs[range.nextAfterForkIdx] - forkGap)
              : nodeYs[range.lastIdx] + forkGap + curveH;

          range.activePages.forEach((pageIdx) => {
            const pStart = pageIdx * ITEMS_PER_PAGE;
            const pEnd = Math.min(n - 1, pStart + ITEMS_PER_PAGE - 1);
            const pageBranchIndices: number[] = [];
            for (let idx = pStart; idx <= pEnd; idx++) {
              if (sortedTimeline[idx].branchGroup === range.id) {
                pageBranchIndices.push(idx);
              }
            }
            if (pageBranchIndices.length === 0) return;

            let y: number;
            if (pageIdx === lastBranchPage) {
              const ideal =
                pageBranchIndices.length > 1
                  ? (nodeYs[pageBranchIndices[0]] + nodeYs[pageBranchIndices[pageBranchIndices.length - 1]]) / 2
                  : range.nextAfterForkIdx !== -1
                    ? (nodeYs[range.lastIdx] + nodeYs[range.nextAfterForkIdx]) / 2
                    : nodeYs[range.lastIdx];
              const maxY = forkY - curveH * 0.4 - bH / 2;
              const minY = nodeYs[pStart] - heights[pStart] / 2 + bH / 2;
              y = maxY >= minY ? Math.min(Math.max(ideal, minY), maxY) : ideal;
            } else {
              const anchorIdx = pageBranchIndices[Math.floor(pageBranchIndices.length / 2)];
              y = nodeYs[anchorIdx];

              for (let idx = pStart; idx <= pEnd; idx++) {
                if (!isLeftSide(idx)) {
                  const minBelowRight = nodeYs[idx] + heights[idx] / 2 + verticalGap + bH / 2;
                  if (y < minBelowRight && idx < anchorIdx) {
                    y = minBelowRight;
                  }
                }
              }

              const minRailY = mergeY + curveH * 0.5 + bH / 2;
              if (y < minRailY) y = minRailY;
            }

            yByPage[pageIdx] = y;
          });

          branches[range.id] = {
            yByPage,
            forkY: mergeY,
            joinY: forkY,
            curveH,
            path: [
              `M 0 ${mergeY}`,
              `C 0 ${mergeY + curveH * 0.65}, ${branchOffset} ${mergeY + curveH * 0.35}, ${branchOffset} ${mergeY + curveH}`,
              `L ${branchOffset} ${forkY - curveH}`,
              `C ${branchOffset} ${forkY - curveH * 0.35}, 0 ${forkY - curveH * 0.65}, 0 ${forkY}`,
            ].join(" "),
          };
        }
      });

      const lastStart = pageStarts[pageStarts.length - 1] ?? 0;
      const lastPageIdx = pageStarts.length - 1;
      const lastGroupTop = nodeYs[lastStart] - heights[lastStart] / 2;
      let lastGroupBottom = nodeYs[n - 1] + heights[n - 1] / 2;
      parallelBranches.forEach((b) => {
        const y = branches[b.id].yByPage[lastPageIdx];
        if (y !== undefined) {
          lastGroupBottom = Math.max(lastGroupBottom, y + branchHeights[b.id] / 2);
        }
      });
      const lastGroupCenterPad = Math.max(
        edgePad,
        (viewportHeight - (lastGroupBottom - lastGroupTop)) / 2
      );
      const lastBottom = lastGroupBottom + lastGroupCenterPad;
      const totalHeight = Math.max(
        viewportHeight,
        nodeYs[n - 1] + minStep / 2,
        lastBottom
      );

      const maxScroll = Math.max(0, totalHeight - viewportHeight);
      const scrollYs = pageStarts.map((start, pageIdx) => {
        const end = Math.min(n - 1, start + ITEMS_PER_PAGE - 1);
        let topEdge = nodeYs[start] - heights[start] / 2 - edgePad * 0.6;
        let bottomEdge = nodeYs[end] + heights[end] / 2 + edgePad * 0.6;

        parallelBranches.forEach((b) => {
          const y = branches[b.id].yByPage[pageIdx];
          if (y !== undefined) {
            topEdge = Math.min(topEdge, y - branchHeights[b.id] / 2 - edgePad * 0.6);
            bottomEdge = Math.max(bottomEdge, y + branchHeights[b.id] / 2 + edgePad * 0.6);
          }
        });

        const span = bottomEdge - topEdge;
        let ideal =
          span <= viewportHeight
            ? (topEdge + bottomEdge) / 2 - viewportHeight / 2
            : topEdge;

        if (start > 0) {
          const minAllowed = nodeYs[start - 1] + heights[start - 1] / 2 + edgePad * 0.5;
          ideal = Math.max(ideal, minAllowed);
        }
        if (end + 1 < n) {
          const maxAllowed =
            nodeYs[end + 1] - heights[end + 1] / 2 - edgePad * 0.5 - viewportHeight;
          if (maxAllowed >= (start > 0 ? nodeYs[start - 1] + heights[start - 1] / 2 : 0)) {
            ideal = Math.min(ideal, maxAllowed);
          }
        }

        return Math.min(Math.max(0, ideal), maxScroll);
      });

      const nextLayout: LayoutState = {
        nodeYs,
        totalHeight,
        branches,
        scrollYs,
      };
      setLayout((prev) => (isLayoutEqual(prev, nextLayout) ? prev : nextLayout));
    };

    computeLayout();

    let active = true;
    const observers: ResizeObserver[] = [];
    if (typeof ResizeObserver !== "undefined") {
      const ro = new ResizeObserver(() => {
        if (active) computeLayout();
      });
      contentRefs.current.forEach((el) => {
        if (el) ro.observe(el);
      });
      parallelBranches.forEach((b) => {
        const el = branchContentRefs.current[b.id];
        if (el) ro.observe(el);
      });
      observers.push(ro);
    }

    if (typeof document !== "undefined" && "fonts" in document) {
      document.fonts.ready.then(() => {
        if (active) computeLayout();
      });
    }

    return () => {
      active = false;
      observers.forEach((ro) => ro.disconnect());
    };
  }, [
    sortedTimeline,
    pageStarts,
    isMobile,
    viewportHeight,
    branchOffset,
    branchRanges,
    isLeftSide,
  ]);

  // Synchronised paint() adapted from Branching.dc.html:
  // A single clock `t` drives line growth, parallel clip reveal, moving head dots,
  // static milestone dots, text reveals, and camera scroll together.
  const paintFrame = useCallback(() => {
    const anim = animRef.current;
    const sched = anim.schedule;
    if (!sched) return;

    const t = anim.t;
    const track = trackRef.current;
    if (track) {
      track.style.transform = `translateY(${-anim.cam}px)`;
    }

    const nearRest = (y: number) =>
      sched.rests.reduce((o, r) => o * clamp01(Math.abs(y - r) / 44), 1);
    const swell = (key: string) => {
      const arr = sched.arrive[key];
      if (arr === undefined) return 0;
      return glide((t - arr) / 0.25) * (1 - glide((t - arr - 0.35) / 0.35));
    };

    const putHead = (g: SVGGElement | null, x: number, y: number, opacity: number, scale: number) => {
      if (!g) return;
      g.setAttribute("opacity", opacity.toFixed(3));
      const circles = g.querySelectorAll("circle");
      circles.forEach((c, idx) => {
        c.setAttribute("cx", x.toFixed(2));
        c.setAttribute("cy", y.toFixed(2));
        c.setAttribute("r", ((idx ? 6.5 : 13) * scale).toFixed(2));
      });
    };

    // Main timeline line height + moving head dot
    const my = getMainYAt(sched.legs, sched.startY, t);
    if (mainLineRef.current) {
      mainLineRef.current.style.height = `${Math.max(0, my - sched.startY).toFixed(2)}px`;
    }
    const mainBump = Object.keys(sched.arrive).reduce(
      (acc, k) => (isBranchId(k as HoveredId) ? acc : Math.max(acc, swell(k))),
      0
    );
    const endFade = 1 - glide((t - (sched.arrive[sched.lastNodeKey] ?? Infinity)) / 0.55);
    const mainHeadOpacity = clamp01(t / 0.25) * nearRest(my) * endFade;
    const mainHeadScale = (0.4 + 0.6 * settle(t / 0.35)) * (1 + 0.25 * mainBump);
    putHead(mainHeadRef.current, 0, my, mainHeadOpacity, mainHeadScale);

    // Parallel branch lines (clip rect reveals), moving head dots, and parallel node/text reveals
    const sideIds: BranchId[] = ["aiml", "college"];
    sideIds.forEach((id) => {
      const s = sched.sides.find((side) => side.id === id);
      const clipRect = sideClipRefs.current[id];
      const headG = sideHeadRefs.current[id];
      const wrapEl = branchWrapRefs.current[id];
      const dotEl = branchDotRefs.current[id];
      const textEl = branchContentRefs.current[id];
      const range = branchRanges.find((r) => r.id === id);
      const bLayout = layout.branches[id];

      if (!s || !range || !bLayout.path) {
        if (clipRect) clipRect.setAttribute("height", "0");
        putHead(headG, 0, 0, 0, 1);
        return;
      }

      const on = t > s.out;
      const sy = on ? getSideYAt(s, sched.legs, sched.startY, t) : s.fork;
      const joinCurveStart = s.join - s.curveH;

      // Single source of viewport movement: drive multi-viewport parallel node position
      // directly from `anim.cam` (the exact same transform moving the main timeline).
      const branchPageEntries = [...range.activePages]
        .sort((pa, pb) => pa - pb)
        .map((page) => ({
          page,
          y: bLayout.yByPage[page],
          cam: layout.scrollYs[page] ?? 0,
        }))
        .filter((entry): entry is { page: number; y: number; cam: number } => entry.y !== undefined);

      let nodeWorldY = s.node;
      if (branchPageEntries.length > 1) {
        nodeWorldY = branchPageEntries[0].y;
        for (let k = 0; k < branchPageEntries.length - 1; k++) {
          const prevEntry = branchPageEntries[k];
          const nextEntry = branchPageEntries[k + 1];
          const camSpan = nextEntry.cam - prevEntry.cam;

          if (camSpan > 0) {
            if (anim.cam >= nextEntry.cam) {
              nodeWorldY = nextEntry.y;
            } else if (anim.cam > prevEntry.cam) {
              const u = (anim.cam - prevEntry.cam) / camSpan;
              nodeWorldY = prevEntry.y + (nextEntry.y - prevEntry.y) * u;
              break;
            } else {
              break;
            }
          }
        }
      }

      // Ensure the drawn parallel line never falls behind the node during viewport transitions,
      // while still continuing smoothly ahead to the end of the viewport after the node stops.
      const syDisplay = on ? (t >= s.at ? Math.max(sy, nodeWorldY) : sy) : s.fork;
      const x =
        branchOffset *
        (syDisplay < joinCurveStart
          ? acrossBend(syDisplay, s.fork, s.curveH)
          : 1 - acrossBend(syDisplay, joinCurveStart, s.curveH));

      if (clipRect) {
        clipRect.setAttribute("y", String(s.fork - 6));
        clipRect.setAttribute(
          "height",
          (on ? Math.max(0, syDisplay - s.fork + 10) : 0).toFixed(2)
        );
      }

      const parked = glide((t - s.parked) / 0.25) * (1 - glide((t - s.go + 0.25) / 0.25));
      const headOpacity = on
        ? nearRest(syDisplay) * clamp01((s.end - syDisplay) / 14) * (1 - parked)
        : 0;
      putHead(headG, x, syDisplay, headOpacity, glide((t - s.out) / 0.3) * (1 + 0.25 * swell(id)));

      const a = settle((t - s.at) / ANIM_REVEAL);
      const dotA = settle((t - s.at) / 0.3);
      const liveBranchColor = getGradientColorAtRatio(
        (nodeWorldY - 16) / Math.max(1, layout.totalHeight - 32)
      );

      if (wrapEl) {
        wrapEl.style.top = `${nodeWorldY}px`;
        wrapEl.style.visibility = a > 0 ? "visible" : "hidden";
      }
      if (dotEl) {
        dotEl.style.backgroundColor = liveBranchColor;
        dotEl.style.opacity = dotA > 0 ? "1" : "0";
        dotEl.style.transform = dotA === 1 ? "" : `scale(${dotA.toFixed(3)})`;
      }
      if (textEl) {
        textEl.style.opacity = a.toFixed(3);
        textEl.style.transform =
          a === 1 ? "" : `translateX(${(16 * (1 - a)).toFixed(2)}px) scale(${(0.96 + 0.04 * a).toFixed(3)})`;
        textEl.style.visibility = a > 0 ? "visible" : "hidden";
      }
    });

    // Main timeline dots and text blocks revealed sequentially as the moving node arrives
    sortedTimeline.forEach((_, i) => {
      const arr = sched.arrive[String(i)] ?? 0;
      const dotA = settle((t - arr) / 0.3);
      const cardA = settle((t - arr) / ANIM_REVEAL);
      const dotEl = dotRefs.current[i];
      const textEl = contentRefs.current[i];
      const dir = isLeftSide(i) ? 1 : -1;

      if (dotEl) {
        dotEl.style.opacity = dotA > 0 ? "1" : "0";
        dotEl.style.transform = dotA === 1 ? "" : `scale(${dotA.toFixed(3)})`;
      }
      if (textEl) {
        textEl.style.opacity = cardA.toFixed(3);
        textEl.style.transform =
          cardA === 1
            ? ""
            : `translateX(${(16 * dir * (1 - cardA)).toFixed(2)}px) scale(${(0.96 + 0.04 * cardA).toFixed(3)})`;
        textEl.style.visibility = cardA > 0 ? "visible" : "hidden";
      }
    });
  }, [branchOffset, branchRanges, isLeftSide, layout.branches, layout.scrollYs, layout.totalHeight, sortedTimeline]);

  paintFrameRef.current = paintFrame;
  scrollYsRef.current = layout.scrollYs;

  // Speed of the way back: brisk while something moves, quicker through still pauses (from Branching.dc.html)
  const getRewindSpeed = useCallback((sched: AnimationSchedule, t: number, limit: number) => {
    if (t <= limit + ANIM_PAN) return 1.1;
    const moving =
      sched.legs.some((l) => t >= l.t && t <= l.t + l.d) ||
      sched.sides.some((b) => (t >= b.out && t <= b.at) || (t >= b.go && t <= b.stop)) ||
      Object.values(sched.arrive).some((a) => t >= a && t <= a + ANIM_REVEAL);
    return moving ? 2 : 6;
  }, []);

  const runAnimation = useCallback(() => {
    const anim = animRef.current;
    if (anim.raf) return;

    let before: number | null = null;
    const tick = (now: number) => {
      anim.raf = 0;
      const sched = anim.schedule;
      if (!sched) return;

      const dt = before === null ? 0 : Math.min(0.05, (now - before) / 1000);
      before = now;

      const lastPage = Math.max(0, sched.limits.length - 1);
      const safeGoal = Math.min(anim.goal, lastPage);
      const limit = sched.limits[safeGoal] ?? 0;

      if (anim.reduced) {
        anim.t = limit;
      } else if (anim.t < limit) {
        const past = safeGoal > 0 ? sched.limits[safeGoal - 1] : 0;
        anim.t =
          anim.t < past
            ? Math.min(past, anim.t + dt * Math.max(1, anim.rush))
            : Math.min(limit, anim.t + dt);
      } else if (anim.t > limit) {
        const later = safeGoal < lastPage ? sched.limits[safeGoal + 1] : Infinity;
        anim.t =
          anim.t > later
            ? Math.max(later, anim.t - dt * Math.max(2, anim.rush))
            : Math.max(limit, anim.t - dt * getRewindSpeed(sched, anim.t, limit));
      }

      // On the way back, keep the viewport put until the dot has rewound above the current page
      const viewPage =
        !anim.reduced && anim.t > limit + ANIM_PAN && safeGoal + 1 <= lastPage
          ? safeGoal + 1
          : safeGoal;
      const targetCam = scrollYsRef.current[viewPage] ?? 0;

      if (targetCam !== anim.camTo) {
        anim.camFrom = anim.cam;
        anim.camTo = targetCam;
        anim.camClock = anim.reduced ? 1 : 0;
      }
      anim.camClock = Math.min(1, anim.camClock + dt / 0.85);
      anim.cam = anim.camFrom + (anim.camTo - anim.camFrom) * glide(anim.camClock);

      paintFrameRef.current();

      const playing = !anim.reduced && anim.t !== limit;
      if (!anim.raf && (playing || anim.camClock < 1)) {
        anim.raf = requestAnimationFrame(tick);
      }
    };

    anim.raf = requestAnimationFrame(tick);
  }, [getRewindSpeed]);

  // Rebuild schedule whenever layout changes (data edits, resize, font load)
  useLayoutEffect(() => {
    const anim = animRef.current;
    anim.reduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const goalPage = Math.min(anim.goal, Math.max(0, pageStarts.length - 1));
    const prevLimit = anim.schedule?.limits[goalPage] ?? 0;
    const sched = buildAnimationSchedule(
      layout.nodeYs,
      pageStarts,
      branchRanges,
      layout.branches,
      layout.totalHeight,
      viewportHeight,
      layout.scrollYs,
      ANIM_PAUSE
    );
    anim.schedule = sched;

    if (!anim.initialized) {
      anim.initialized = true;
      anim.goal = safePage;
      anim.cam = anim.camFrom = anim.camTo = layout.scrollYs[safePage] ?? 0;
      anim.camClock = 1;
      anim.t = anim.reduced ? sched.limits[safePage] ?? 0 : 0;
    } else if (!anim.started) {
      anim.t = anim.reduced ? sched.limits[safePage] ?? 0 : 0;
      anim.cam = anim.camFrom = anim.camTo = layout.scrollYs[safePage] ?? 0;
    } else if (!anim.raf && prevLimit > 0 && anim.t >= prevLimit - 0.05) {
      anim.t = sched.limits[goalPage] ?? 0;
      anim.cam = anim.camFrom = anim.camTo = layout.scrollYs[goalPage] ?? 0;
    }

    paintFrame();
  }, [
    layout,
    pageStarts,
    branchRanges,
    viewportHeight,
    safePage,
    paintFrame,
  ]);

  // Start the sequential animation when the Timeline enters view
  useEffect(() => {
    if (!inView || restartObserverRef.current) return;
    const anim = animRef.current;
    if (!anim.started) {
      anim.started = true;
      anim.goal = safePage;
      runAnimation();
    }
  }, [inView, safePage, runAnimation]);

  // Sync reduced-motion preference & cancel RAF only on unmount (never on layout/theme updates)
  useEffect(() => {
    if (typeof window === "undefined") return;
    const anim = animRef.current;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onChange = (e: MediaQueryListEvent) => {
      anim.reduced = e.matches;
      if (e.matches && anim.schedule) {
        const limit = anim.schedule.limits[anim.goal] ?? 0;
        anim.t = limit;
        paintFrameRef.current();
      }
    };
    mq.addEventListener("change", onChange);
    return () => {
      mq.removeEventListener("change", onChange);
      if (anim.raf) {
        cancelAnimationFrame(anim.raf);
        anim.raf = 0;
      }
      if (restartObserverRef.current) {
        restartObserverRef.current.disconnect();
        restartObserverRef.current = null;
      }
    };
  }, []);

  const clearHoverCloseTimer = useCallback(() => {
    if (hoverCloseTimerRef.current !== null) {
      window.clearTimeout(hoverCloseTimerRef.current);
      hoverCloseTimerRef.current = null;
    }
  }, []);

  // Restart timeline animation from its initial state whenever triggered via top navigation
  const restartAnimation = useCallback(() => {
    const anim = animRef.current;

    if (restartObserverRef.current) {
      restartObserverRef.current.disconnect();
      restartObserverRef.current = null;
    }
    if (anim.raf) {
      cancelAnimationFrame(anim.raf);
      anim.raf = 0;
    }

    clearHoverCloseTimer();
    setHoveredId(null);

    const startCam = layout.scrollYs[0] ?? 0;
    anim.goal = 0;
    anim.rush = 1;
    anim.cam = startCam;
    anim.camFrom = startCam;
    anim.camTo = startCam;
    anim.camClock = 1;
    anim.started = false;
    anim.t = anim.reduced ? (anim.schedule?.limits[0] ?? 0) : 0;

    setCurrentPage(0);
    paintFrame();

    const startIfReady = () => {
      if (restartObserverRef.current) {
        restartObserverRef.current.disconnect();
        restartObserverRef.current = null;
      }
      if (!anim.started) {
        anim.started = true;
        anim.goal = 0;
        if (anim.reduced) {
          anim.t = anim.schedule?.limits[0] ?? 0;
          paintFrame();
        } else {
          runAnimation();
        }
      }
    };

    const el = ref.current;
    const rect = el?.getBoundingClientRect();
    const isCurrentlyVisible =
      !!rect && rect.top < window.innerHeight - 40 && rect.bottom > 40;

    if (isCurrentlyVisible || !el || typeof IntersectionObserver === "undefined") {
      startIfReady();
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          startIfReady();
        }
      },
      { rootMargin: "-40px 0px" }
    );
    restartObserverRef.current = observer;
    observer.observe(el);
  }, [clearHoverCloseTimer, layout.scrollYs, paintFrame, runAnimation]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const onRestart = () => restartAnimation();
    window.addEventListener("timeline:restart", onRestart);
    return () => {
      window.removeEventListener("timeline:restart", onRestart);
    };
  }, [restartAnimation]);

  const openHover = useCallback(
    (id: Exclude<HoveredId, null>) => {
      clearHoverCloseTimer();
      setHoveredId(id);
    },
    [clearHoverCloseTimer]
  );

  const scheduleCloseHover = useCallback(() => {
    clearHoverCloseTimer();
    hoverCloseTimerRef.current = window.setTimeout(() => {
      setHoveredId(null);
      hoverCloseTimerRef.current = null;
    }, 100);
  }, [clearHoverCloseTimer]);

  useEffect(() => () => clearHoverCloseTimer(), [clearHoverCloseTimer]);

  // Navigate forward or backward with synchronised sequential animation (go() from Branching.dc.html)
  const goToPage = useCallback(
    (targetPage: number) => {
      if (targetPage < 0 || targetPage >= totalPages) return;
      const anim = animRef.current;
      const sched = anim.schedule;
      clearHoverCloseTimer();
      setHoveredId(null);

      if (sched) {
        const ahead = targetPage > 0 ? (sched.limits[targetPage - 1] ?? 0) - anim.t : 0;
        const behind =
          targetPage < totalPages - 1 ? anim.t - (sched.limits[targetPage + 1] ?? Infinity) : 0;
        anim.rush = Math.max(0, ahead, behind) / 0.5;
      }
      if (restartObserverRef.current) {
        restartObserverRef.current.disconnect();
        restartObserverRef.current = null;
      }
      anim.started = true;
      anim.goal = targetPage;
      setCurrentPage(targetPage);
      runAnimation();
    },
    [totalPages, clearHoverCloseTimer, runAnimation]
  );

  const handleNext = () => {
    if (safePage < totalPages - 1) goToPage(safePage + 1);
  };

  const handlePrev = () => {
    if (safePage > 0) goToPage(safePage - 1);
  };

  const getGradientColor = (index: number, total: number) => {
    if (total <= 1) return '#3b82f6';
    return getGradientColorAtRatio(index / (total - 1));
  };

  // Sample each parallel branch node color directly from its parallel timeline line's
  // vertical gradient (matching y1=16 to y2=totalHeight-16) and keep it consistent
  // across every viewport window for that branch.
  const branchColors = useMemo(() => {
    const lineSpan = Math.max(1, layout.totalHeight - 32);
    const map: Record<BranchId, string> = {
      aiml: getGradientColorAtRatio(0),
      college: getGradientColorAtRatio(1),
    };
    branchRanges.forEach((range) => {
      const ys = Object.values(layout.branches[range.id].yByPage);
      const midY =
        ys.length > 0
          ? ys.reduce((sum, y) => sum + y, 0) / ys.length
          : ((layout.nodeYs[range.firstIdx] ?? 16) + (layout.nodeYs[range.lastIdx] ?? 16)) / 2;
      map[range.id] = getGradientColorAtRatio((midY - 16) / lineSpan);
    });
    return map;
  }, [branchRanges, layout.branches, layout.nodeYs, layout.totalHeight]);

  const getActiveEntry = (id: HoveredId): TimelineEntry | null => {
    if (id === null) return null;
    if (isBranchId(id)) {
      return parallelBranches.find((b) => b.id === id)?.entry ?? null;
    }
    return sortedTimeline[id] || null;
  };

  // Shared nav button classes
  const navBtnClass = (disabled: boolean) =>
    `p-2 md:p-3 rounded-full border border-border/50 bg-background/50 backdrop-blur-sm transition-all shadow-sm liquid-glass-btn-nav ${disabled
      ? "opacity-50 cursor-not-allowed text-muted-foreground"
      : "hover:bg-primary/10 hover:text-primary hover:border-primary/30 active:scale-95"
    }`;

  // Page counter
  const PageIndicator = () => (
    <div className={`text-xs md:text-sm font-medium text-muted-foreground flex items-center gap-2 ${isMobile ? "flex-row" : "flex-col"}`}>
      <span>{safePage + 1}</span>
      <span className={`${isMobile ? "w-2 h-px" : "w-4 h-px"} bg-border inline-block`} />
      <span>{totalPages}</span>
    </div>
  );

  // Consolidated mobile tap handler to prevent double-firing/flicker
  const handleMobileToggle = (e: React.TouchEvent | React.MouseEvent, id: Exclude<HoveredId, null>) => {
    e.stopPropagation();
    setHoveredId(hoveredId === id ? null : id);
  };

  const renderDescriptionPopup = (item: TimelineEntry) => (
    <div className="flex flex-col">
      <h3 className="font-display text-lg font-bold mb-1 pr-10 text-foreground">{item.title}</h3>
      <p className="text-[10px] font-medium text-blue-500 dark:text-[#3FB950] mb-0.5">{item.issuedBy}</p>
      {item.affiliation && (
        <p className="text-[10px] font-medium text-muted-foreground mb-0.5">{item.affiliation}</p>
      )}
      {item.date && (
        <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider mb-1">{item.date}</p>
      )}
      {item.cgpa && (
        <p className="text-[10px] font-semibold text-foreground mb-3">{item.cgpa}</p>
      )}

      <div className="text-sm text-muted-foreground leading-relaxed mb-6 mt-2">
        {Array.isArray(item.description) ? (
          <ul className="list-disc pl-4 space-y-1.5">
            {item.description.map((desc, i) => (
              <li key={i}>{desc}</li>
            ))}
          </ul>
        ) : (
          <p>{item.description}</p>
        )}
      </div>

      {item.skills && (
        <div className="flex flex-wrap gap-1.5 mt-auto pt-4">
          {item.skills.map((skill) => (
            <span
              key={skill}
              className="px-2.5 py-1 rounded-full bg-primary/15 dark:bg-[#3FB950]/15 text-primary dark:text-[#7EE787] text-[10px] font-medium"
            >
              {skill}
            </span>
          ))}
        </div>
      )}
    </div>
  );

  const hasParallelOnCurrentPage = branchRanges.some(
    (range) =>
      range.activePages.has(safePage) &&
      layout.branches[range.id].yByPage[safePage] !== undefined
  );

  // Position the desktop hover card inside the Timeline Viewport without ever covering:
  // 1. Either timeline line or its nodes (main trunk + active parallel branch).
  // 2. The hovered node's own text, title, organization, affiliation, dates, or CGPA.
  const updateHoverCardPos = useCallback(() => {
    if (isMobile || hoveredId === null) return;

    const anchorEl = isBranchId(hoveredId)
      ? branchDotRefs.current[hoveredId]
      : dotRefs.current[hoveredId];
    if (!anchorEl) return;

    const dotRect = anchorEl.getBoundingClientRect();
    const vpRect = desktopViewportRef.current?.getBoundingClientRect();
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const margin = 12;
    const sideGap = 16;

    const leftBound = Math.max(margin, (vpRect?.left ?? 0) + 8);
    const rightBound = Math.min(vw - margin, (vpRect?.right ?? vw) - 8);
    const topBound = Math.max(64 + margin, (vpRect?.top ?? 0) + 8);
    const bottomBound = Math.min(vh - margin, (vpRect?.bottom ?? vh) - 8);

    const trunkX = vpRect ? vpRect.left + vpRect.width / 2 : vw / 2;
    const timelineLeft = trunkX - 18;
    const timelineRight = hasParallelOnCurrentPage
      ? trunkX + branchOffset + 18
      : trunkX + 18;

    const leftSpace = Math.max(0, timelineLeft - sideGap - leftBound);
    const rightSpace = Math.max(0, rightBound - (timelineRight + sideGap));

    const placeOnLeftSide = () => {
      const maxWidth = Math.min(360, leftSpace);
      const measuredW = hoverCardRef.current
        ? Math.min(hoverCardRef.current.offsetWidth, maxWidth)
        : maxWidth;
      const left = Math.max(leftBound, timelineLeft - sideGap - measuredW);
      return { left, maxWidth };
    };

    const placeOnRightSide = () => {
      const maxWidth = Math.min(360, rightSpace);
      const left = timelineRight + sideGap;
      return { left, maxWidth };
    };

    let placement: { left: number; maxWidth: number };

    if (isBranchId(hoveredId)) {
      const branchTextRect = branchContentRefs.current[hoveredId]?.getBoundingClientRect();
      const rightOfTextX = (branchTextRect?.right ?? timelineRight) + sideGap;
      const spaceRightOfText = rightBound - rightOfTextX;

      if (spaceRightOfText >= 220) {
        placement = {
          left: rightOfTextX,
          maxWidth: Math.min(360, spaceRightOfText),
        };
      } else {
        placement = placeOnLeftSide();
      }
    } else {
      const nodeTextIsLeft = isLeftSide(hoveredId);
      if (nodeTextIsLeft) {
        placement = rightSpace >= 200 || rightSpace >= leftSpace ? placeOnRightSide() : placeOnLeftSide();
      } else {
        placement = leftSpace >= 200 || leftSpace >= rightSpace ? placeOnLeftSide() : placeOnRightSide();
      }
    }

    const cardH = hoverCardRef.current ? hoverCardRef.current.offsetHeight : 180;
    const centeredTop = dotRect.top + dotRect.height / 2 - cardH / 2;
    const maxTop = Math.max(topBound, bottomBound - cardH);
    const top = Math.min(Math.max(topBound, centeredTop), maxTop);

    setHoverCardPos({
      top,
      left: placement.left,
      maxWidth: Math.max(180, placement.maxWidth),
      ready: true,
    });
  }, [isMobile, hoveredId, isLeftSide, hasParallelOnCurrentPage, branchOffset]);

  useLayoutEffect(() => {
    if (isMobile || hoveredId === null) {
      setHoverCardPos((prev) => (prev.ready ? { ...prev, ready: false } : prev));
      return;
    }
    updateHoverCardPos();
    const rafId = requestAnimationFrame(updateHoverCardPos);
    return () => cancelAnimationFrame(rafId);
  }, [isMobile, hoveredId, updateHoverCardPos]);

  useEffect(() => {
    if (isMobile || hoveredId === null) return;
    const handleScroll = () => {
      clearHoverCloseTimer();
      setHoveredId(null);
    };
    const handleResize = () => updateHoverCardPos();
    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("resize", handleResize);
    return () => {
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", handleResize);
    };
  }, [isMobile, hoveredId, updateHoverCardPos, clearHoverCloseTimer]);

  const gradientEnd = Math.max(17, layout.totalHeight - 16);

  return (
    <section id="timeline" className="section-padding relative" ref={ref}>
      <div className="max-w-5xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.8 }}
          className="text-center mb-8 md:mb-16"
        >
          <p className="text-sm tracking-widest uppercase text-muted-foreground mb-3">
            Journey So Far
          </p>
          <h2 className="font-display text-4xl md:text-5xl font-bold">
            Education & <span className="gradient-text">Experience</span>
          </h2>
        </motion.div>

        {/* ── Mobile layout: arrows above/below the timeline window ── */}
        {isMobile ? (
          <div className="flex flex-col items-center gap-4">
            {/* Top controls */}
            <div className="flex items-center gap-4">
              <button
                onClick={handlePrev}
                disabled={safePage === 0}
                className={navBtnClass(safePage === 0)}
                aria-label="Previous timeline entries"
              >
                <ChevronUp size={22} className="rotate-[-90deg] md:rotate-0" />
              </button>
              <PageIndicator />
              <button
                onClick={handleNext}
                disabled={safePage === totalPages - 1}
                className={navBtnClass(safePage === totalPages - 1)}
                aria-label="Next timeline entries"
              >
                <ChevronDown size={22} className="rotate-[-90deg] md:rotate-0" />
              </button>
            </div>

            {/* Timeline window */}
            <div
              className="w-full relative overflow-hidden [mask-image:linear-gradient(to_bottom,transparent,black_2%,black_98%,transparent)] rounded-xl bg-background/50"
              style={{ height: `${viewportHeight}px` }}
            >
              {/* Mobile Overlay Description */}
              <AnimatePresence>
                {hoveredId !== null && isMobile && (() => {
                  const activeItem = getActiveEntry(hoveredId);
                  if (!activeItem) return null;
                  return (
                    <>
                      <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={() => setHoveredId(null)}
                        className="absolute inset-0 z-40 bg-background/60 backdrop-blur-[2px]"
                      />

                      <motion.div
                        initial={{ opacity: 0, scale: 0.95, y: "-50%" }}
                        animate={{ opacity: 1, scale: 1, y: "-50%" }}
                        exit={{ opacity: 0, scale: 0.95, y: "-50%" }}
                        className="absolute left-4 right-4 top-1/2 -translate-y-1/2 z-50 bg-background p-5 rounded-xl border border-border/60 shadow-2xl flex flex-col h-auto max-h-[92%] liquid-glass-overlay timeline-hover-card"
                      >
                        <button
                          onClick={() => setHoveredId(null)}
                          className="absolute top-4 right-4 p-2 rounded-full bg-muted/50 dark:bg-[#232323]/70 text-foreground dark:text-[#CDCDCD] hover:bg-muted dark:hover:bg-[#232323] transition-colors z-10"
                        >
                          <X size={20} />
                        </button>

                        <div className="flex-1 overflow-y-auto pr-2 custom-scrollbar">
                          {renderDescriptionPopup(activeItem)}
                        </div>
                      </motion.div>
                    </>
                  );
                })()}
              </AnimatePresence>

              <div
                ref={trackRef}
                className="w-full relative"
                style={{ height: `${layout.totalHeight}px` }}
              >
                {/* Central vertical line (main straight timeline, clipped by animation progress) */}
                <div
                  className="absolute left-1/2 top-4 bottom-4 w-1 transform -translate-x-1/2 z-0 overflow-hidden"
                >
                  <div
                    ref={mainLineRef}
                    className="w-full"
                    style={{
                      height: "0px",
                      backgroundImage: "linear-gradient(to bottom, #3b82f6, #8b5cf6, #f43f5e, #fb923c)",
                      backgroundSize: `100% ${gradientEnd - 16}px`,
                      backgroundRepeat: "no-repeat",
                    }}
                  />
                </div>

                {/* Parallel timeline connecting lines + moving head dots */}
                <svg
                  aria-hidden="true"
                  className="absolute top-0 left-1/2 pointer-events-none z-10 overflow-visible"
                  width={branchOffset + 24}
                  height="100%"
                >
                  <defs>
                    <linearGradient
                      id="parallel-branch-gradient-mobile"
                      gradientUnits="userSpaceOnUse"
                      x1="0"
                      x2="0"
                      y1={16}
                      y2={gradientEnd}
                    >
                      <stop offset="0%" stopColor="#3b82f6" />
                      <stop offset="33.33%" stopColor="#8b5cf6" />
                      <stop offset="66.67%" stopColor="#f43f5e" />
                      <stop offset="100%" stopColor="#fb923c" />
                    </linearGradient>
                    {branchRanges.map((range) => (
                      <clipPath key={range.id} id={`branch-clip-mobile-${range.id}`}>
                        <rect
                          ref={(el) => { sideClipRefs.current[range.id] = el; }}
                          x={-20}
                          y={0}
                          width={branchOffset + 56}
                          height={0}
                        />
                      </clipPath>
                    ))}
                  </defs>
                  {branchRanges.map((range) => {
                    const d = layout.branches[range.id].path;
                    if (!d) return null;
                    return (
                      <path
                        key={range.id}
                        d={d}
                        clipPath={`url(#branch-clip-mobile-${range.id})`}
                        fill="none"
                        stroke="url(#parallel-branch-gradient-mobile)"
                        strokeWidth={4}
                        strokeLinecap="round"
                      />
                    );
                  })}
                  <g ref={mainHeadRef} opacity={0}>
                    <circle cx={0} cy={16} r={13} fill="url(#parallel-branch-gradient-mobile)" fillOpacity={0.25} />
                    <circle cx={0} cy={16} r={6.5} fill="url(#parallel-branch-gradient-mobile)" />
                  </g>
                  {branchRanges.map((range) => (
                    <g
                      key={range.id}
                      ref={(el) => { sideHeadRefs.current[range.id] = el; }}
                      opacity={0}
                    >
                      <circle cx={0} cy={16} r={13} fill="url(#parallel-branch-gradient-mobile)" fillOpacity={0.25} />
                      <circle cx={0} cy={16} r={6.5} fill="url(#parallel-branch-gradient-mobile)" />
                    </g>
                  ))}
                </svg>

                {/* Parallel timeline nodes */}
                {branchRanges.map((range) => {
                  const branch = parallelBranches.find((b) => b.id === range.id);
                  if (!branch) return null;
                  const bLayout = layout.branches[range.id];
                  const fallbackY = bLayout.yByPage[Math.floor(range.lastIdx / ITEMS_PER_PAGE)] ?? 0;

                  return (
                    <div
                      key={range.id}
                      ref={(el) => { branchWrapRefs.current[range.id] = el; }}
                      className="absolute left-0 right-0 z-10 pointer-events-none"
                      style={{
                        top: `${bLayout.yByPage[safePage] ?? fallbackY}px`,
                        transform: "translateY(-50%)",
                        visibility: "hidden",
                      }}
                    >
                      <div
                        className="absolute flex flex-col items-center pointer-events-none"
                        style={{
                          left: `calc(50% + ${branchOffset}px)`,
                          transform: "translate(-50%, -50%)",
                          top: "50%",
                        }}
                      >
                        <div
                          ref={(el) => { branchDotRefs.current[range.id] = el; }}
                          className="w-4 h-4 rounded-full border-4 border-background shadow-md transition-all duration-200 cursor-pointer relative z-20 hover:scale-125"
                          style={{
                            backgroundColor: branchColors[range.id],
                            pointerEvents: "auto",
                            opacity: 0,
                          }}
                          onClick={(e) => handleMobileToggle(e, range.id)}
                        />
                      </div>
                      <div
                        className="text-left pointer-events-none"
                        style={{ paddingLeft: `calc(50% + ${branchOffset + 14}px)` }}
                      >
                        <div
                          ref={(el) => { branchContentRefs.current[range.id] = el; }}
                          className="inline-block max-w-[130px] cursor-pointer"
                          style={{ pointerEvents: "auto", opacity: 0, visibility: "hidden" }}
                          onClick={(e) => handleMobileToggle(e, range.id)}
                        >
                          <p className="text-[10px] font-medium text-muted-foreground mb-0.5">{branch.entry.category}</p>
                          <h3 className="text-[11px] font-semibold text-foreground leading-snug">{branch.entry.title}</h3>
                          <p className="text-[10px] font-medium text-blue-500 dark:text-[#3FB950] mt-0.5">{branch.entry.issuedBy}</p>
                          {branch.entry.affiliation && (
                            <p className="text-[9px] text-muted-foreground mt-0.5">{branch.entry.affiliation}</p>
                          )}
                          {branch.entry.date && (
                            <p className="text-[9px] font-semibold text-muted-foreground uppercase tracking-wider mt-0.5">{branch.entry.date}</p>
                          )}
                          {branch.entry.cgpa && (
                            <p className="text-[9px] font-semibold text-foreground mt-0.5">{branch.entry.cgpa}</p>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}

                {sortedTimeline.map((item, globalIndex) => {
                  const isCurrentPage = Math.floor(globalIndex / ITEMS_PER_PAGE) === safePage;
                  const isLeft = isLeftSide(globalIndex);
                  const circleColorHex = getGradientColor(globalIndex, sortedTimeline.length);

                  return (
                    <div
                      key={`${item.category}-${item.title}-${globalIndex}`}
                      className="absolute left-0 right-0 flex items-center z-10 pointer-events-none"
                      style={{
                        top: `${layout.nodeYs[globalIndex] ?? 0}px`,
                        transform: "translateY(-50%)",
                      }}
                    >
                      <div className="w-full flex items-center pointer-events-none">
                        {/* Left side */}
                        <div className={`w-1/2 pointer-events-none ${isLeft ? "pr-4" : "pl-4"}`}>
                          {isLeft && (
                            <div className="text-right flex justify-end pointer-events-none">
                              <div
                                ref={(el) => { contentRefs.current[globalIndex] = el; }}
                                className="inline-block cursor-pointer"
                                style={{
                                  pointerEvents: isCurrentPage ? "auto" : "none",
                                  opacity: 0,
                                  visibility: "hidden",
                                }}
                                onClick={(e) => handleMobileToggle(e, globalIndex)}
                              >
                                <p className="text-[10px] font-medium text-muted-foreground mb-1">{item.category}</p>
                                <h3 className="text-xs font-semibold text-foreground leading-snug max-w-[120px] ml-auto">{item.title}</h3>
                                <p className="text-[10px] font-medium text-blue-500 dark:text-[#3FB950] mt-0.5">{item.issuedBy}</p>
                                {item.date && (
                                  <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider mt-0.5">{item.date}</p>
                                )}
                              </div>
                            </div>
                          )}
                        </div>

                        {/* Main trunk circle */}
                        <div className="absolute left-1/2 transform -translate-x-1/2 flex flex-col items-center pointer-events-none">
                          <div
                            ref={(el) => { dotRefs.current[globalIndex] = el; }}
                            className="w-4 h-4 rounded-full border-4 border-background shadow-md transition-all duration-200 cursor-pointer relative z-20 hover:scale-125"
                            style={{
                              backgroundColor: circleColorHex,
                              pointerEvents: isCurrentPage ? "auto" : "none",
                              opacity: 0,
                            }}
                            onClick={(e) => handleMobileToggle(e, globalIndex)}
                          />
                        </div>

                        {/* Right side */}
                        <div className={`w-1/2 pointer-events-none ${!isLeft ? "pl-4" : "pr-4"}`}>
                          {!isLeft && (
                            <div className="text-left inline-block pointer-events-none">
                              <div
                                ref={(el) => { contentRefs.current[globalIndex] = el; }}
                                className="inline-block cursor-pointer"
                                style={{
                                  pointerEvents: isCurrentPage ? "auto" : "none",
                                  opacity: 0,
                                  visibility: "hidden",
                                }}
                                onClick={(e) => handleMobileToggle(e, globalIndex)}
                              >
                                <p className="text-[10px] font-medium text-muted-foreground mb-1">{item.category}</p>
                                <h3 className="text-xs font-semibold text-foreground leading-snug max-w-[120px]">{item.title}</h3>
                                <p className="text-[10px] font-medium text-blue-500 dark:text-[#3FB950] mt-0.5">{item.issuedBy}</p>
                                {item.date && (
                                  <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider mt-0.5">{item.date}</p>
                                )}
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        ) : (
          /* ── Desktop layout: arrows on the right side ── */
          <div className="flex items-center gap-4 md:gap-8 relative">
            {/* Fixed Scroll Window (adapts to available viewport height) */}
            <div
              ref={desktopViewportRef}
              className="flex-1 relative overflow-hidden [mask-image:linear-gradient(to_bottom,transparent,black_2%,black_98%,transparent)]"
              style={{ height: `${viewportHeight}px` }}
            >
              <div
                ref={trackRef}
                className="w-full relative"
                style={{ height: `${layout.totalHeight}px` }}
              >
                {/* Central vertical line spans all entries (animated height from single clock) */}
                <div
                  className="absolute left-1/2 top-4 bottom-4 w-1 transform -translate-x-1/2 z-0 overflow-hidden"
                >
                  <div
                    ref={mainLineRef}
                    className="w-full"
                    style={{
                      height: "0px",
                      backgroundImage: "linear-gradient(to bottom, #3b82f6, #8b5cf6, #f43f5e, #fb923c)",
                      backgroundSize: `100% ${gradientEnd - 16}px`,
                      backgroundRepeat: "no-repeat",
                    }}
                  />
                </div>

                {/* Parallel timeline connecting lines + moving head dots */}
                <svg
                  aria-hidden="true"
                  className="absolute top-0 left-1/2 pointer-events-none z-10 overflow-visible"
                  width={branchOffset + 24}
                  height="100%"
                >
                  <defs>
                    <linearGradient
                      id="parallel-branch-gradient-desktop"
                      gradientUnits="userSpaceOnUse"
                      x1="0"
                      x2="0"
                      y1={16}
                      y2={gradientEnd}
                    >
                      <stop offset="0%" stopColor="#3b82f6" />
                      <stop offset="33.33%" stopColor="#8b5cf6" />
                      <stop offset="66.67%" stopColor="#f43f5e" />
                      <stop offset="100%" stopColor="#fb923c" />
                    </linearGradient>
                    {branchRanges.map((range) => (
                      <clipPath key={range.id} id={`branch-clip-desktop-${range.id}`}>
                        <rect
                          ref={(el) => { sideClipRefs.current[range.id] = el; }}
                          x={-20}
                          y={0}
                          width={branchOffset + 56}
                          height={0}
                        />
                      </clipPath>
                    ))}
                  </defs>
                  {branchRanges.map((range) => {
                    const d = layout.branches[range.id].path;
                    if (!d) return null;
                    return (
                      <path
                        key={range.id}
                        d={d}
                        clipPath={`url(#branch-clip-desktop-${range.id})`}
                        fill="none"
                        stroke="url(#parallel-branch-gradient-desktop)"
                        strokeWidth={4}
                        strokeLinecap="round"
                      />
                    );
                  })}
                  <g ref={mainHeadRef} opacity={0}>
                    <circle cx={0} cy={16} r={13} fill="url(#parallel-branch-gradient-desktop)" fillOpacity={0.25} />
                    <circle cx={0} cy={16} r={6.5} fill="url(#parallel-branch-gradient-desktop)" />
                  </g>
                  {branchRanges.map((range) => (
                    <g
                      key={range.id}
                      ref={(el) => { sideHeadRefs.current[range.id] = el; }}
                      opacity={0}
                    >
                      <circle cx={0} cy={16} r={13} fill="url(#parallel-branch-gradient-desktop)" fillOpacity={0.25} />
                      <circle cx={0} cy={16} r={6.5} fill="url(#parallel-branch-gradient-desktop)" />
                    </g>
                  ))}
                </svg>

                {/* Parallel timeline nodes */}
                {branchRanges.map((range) => {
                  const branch = parallelBranches.find((b) => b.id === range.id);
                  if (!branch) return null;
                  const bLayout = layout.branches[range.id];
                  const isHovered = hoveredId === range.id;
                  const fallbackY = bLayout.yByPage[Math.floor(range.lastIdx / ITEMS_PER_PAGE)] ?? 0;

                  return (
                    <div
                      key={range.id}
                      ref={(el) => { branchWrapRefs.current[range.id] = el; }}
                      className={`absolute left-0 right-0 pointer-events-none ${isHovered ? "z-50" : "z-10"}`}
                      style={{
                        top: `${bLayout.yByPage[safePage] ?? fallbackY}px`,
                        transform: "translateY(-50%)",
                        visibility: "hidden",
                      }}
                    >
                      <div
                        className="absolute flex flex-col items-center pointer-events-none"
                        style={{
                          left: `calc(50% + ${branchOffset}px)`,
                          transform: "translate(-50%, -50%)",
                          top: "50%",
                        }}
                      >
                        <div
                          ref={(el) => { branchDotRefs.current[range.id] = el; }}
                          className={`w-5 h-5 rounded-full border-4 border-background shadow-md transition-all duration-200 cursor-pointer relative z-20 ${isHovered ? "scale-125" : ""}`}
                          style={{
                            backgroundColor: branchColors[range.id],
                            pointerEvents: "auto",
                            opacity: 0,
                          }}
                          onMouseEnter={() => openHover(range.id)}
                          onMouseLeave={scheduleCloseHover}
                        />
                      </div>

                      <div
                        className="text-left pointer-events-none"
                        style={{ paddingLeft: `calc(50% + ${branchOffset + 24}px)` }}
                      >
                        <div
                          ref={(el) => { branchContentRefs.current[range.id] = el; }}
                          className="inline-block pointer-events-none"
                          style={{ opacity: 0, visibility: "hidden" }}
                        >
                          <p
                            className="text-xs font-medium text-muted-foreground mb-1 w-fit cursor-pointer"
                            style={{ pointerEvents: "auto" }}
                            onMouseEnter={() => openHover(range.id)}
                            onMouseLeave={scheduleCloseHover}
                          >
                            {branch.entry.category}
                          </p>
                          <h3
                            className="text-sm md:text-base font-semibold text-foreground leading-snug max-w-xs w-fit cursor-pointer"
                            style={{ pointerEvents: "auto" }}
                            onMouseEnter={() => openHover(range.id)}
                            onMouseLeave={scheduleCloseHover}
                          >
                            {branch.entry.title}
                          </h3>
                          <p
                            className="text-sm font-medium text-blue-500 dark:text-[#3FB950] mt-1 w-fit cursor-pointer"
                            style={{ pointerEvents: "auto" }}
                            onMouseEnter={() => openHover(range.id)}
                            onMouseLeave={scheduleCloseHover}
                          >
                            {branch.entry.issuedBy}
                          </p>
                          {branch.entry.affiliation && (
                            <p
                              className="text-xs text-muted-foreground mt-0.5 w-fit cursor-pointer"
                              style={{ pointerEvents: "auto" }}
                              onMouseEnter={() => openHover(range.id)}
                              onMouseLeave={scheduleCloseHover}
                            >
                              {branch.entry.affiliation}
                            </p>
                          )}
                          {branch.entry.date && (
                            <p
                              className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mt-1 w-fit cursor-pointer"
                              style={{ pointerEvents: "auto" }}
                              onMouseEnter={() => openHover(range.id)}
                              onMouseLeave={scheduleCloseHover}
                            >
                              {branch.entry.date}
                            </p>
                          )}
                          {branch.entry.cgpa && (
                            <p
                              className="text-xs font-semibold text-foreground mt-0.5 w-fit cursor-pointer"
                              style={{ pointerEvents: "auto" }}
                              onMouseEnter={() => openHover(range.id)}
                              onMouseLeave={scheduleCloseHover}
                            >
                              {branch.entry.cgpa}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}

                {sortedTimeline.map((item, globalIndex) => {
                  const isCurrentPage = Math.floor(globalIndex / ITEMS_PER_PAGE) === safePage;
                  const isLeft = isLeftSide(globalIndex);
                  const isHovered = hoveredId === globalIndex;
                  const circleColorHex = getGradientColor(globalIndex, sortedTimeline.length);

                  return (
                    <div
                      key={`${item.category}-${item.title}-${globalIndex}`}
                      className={`absolute left-0 right-0 flex items-center pointer-events-none ${isHovered ? "z-50" : "z-10"}`}
                      style={{
                        top: `${layout.nodeYs[globalIndex] ?? 0}px`,
                        transform: "translateY(-50%)",
                      }}
                    >
                      <div className="w-full flex items-center pointer-events-none">
                        {/* Left side */}
                        <div className={`w-1/2 pointer-events-none ${isLeft ? "pr-6 md:pr-10" : "pl-6 md:pl-10"}`}>
                          {isLeft && (
                            <div className="text-right flex justify-end pointer-events-none">
                              <div
                                ref={(el) => { contentRefs.current[globalIndex] = el; }}
                                className="inline-block pointer-events-none"
                                style={{ opacity: 0, visibility: "hidden" }}
                              >
                                <p
                                  className="text-xs font-medium text-muted-foreground mb-2 w-fit ml-auto cursor-pointer"
                                  style={{ pointerEvents: isCurrentPage ? "auto" : "none" }}
                                  onMouseEnter={() => openHover(globalIndex)}
                                  onMouseLeave={scheduleCloseHover}
                                >
                                  {item.category}
                                </p>
                                <h3
                                  className="text-sm md:text-base font-semibold text-foreground leading-snug max-w-xs w-fit ml-auto cursor-pointer"
                                  style={{ pointerEvents: isCurrentPage ? "auto" : "none" }}
                                  onMouseEnter={() => openHover(globalIndex)}
                                  onMouseLeave={scheduleCloseHover}
                                >
                                  {item.title}
                                </h3>
                                <p
                                  className="text-sm font-medium text-blue-500 dark:text-[#3FB950] mt-1 w-fit ml-auto cursor-pointer"
                                  style={{ pointerEvents: isCurrentPage ? "auto" : "none" }}
                                  onMouseEnter={() => openHover(globalIndex)}
                                  onMouseLeave={scheduleCloseHover}
                                >
                                  {item.issuedBy}
                                </p>
                                {item.date && (
                                  <p
                                    className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mt-1 w-fit ml-auto cursor-pointer"
                                    style={{ pointerEvents: isCurrentPage ? "auto" : "none" }}
                                    onMouseEnter={() => openHover(globalIndex)}
                                    onMouseLeave={scheduleCloseHover}
                                  >
                                    {item.date}
                                  </p>
                                )}
                              </div>
                            </div>
                          )}
                        </div>

                        {/* Center circle (main straight timeline) */}
                        <div className="absolute left-1/2 transform -translate-x-1/2 flex flex-col items-center pointer-events-none">
                          <div
                            ref={(el) => { dotRefs.current[globalIndex] = el; }}
                            className={`w-5 h-5 rounded-full border-4 border-background shadow-md transition-all duration-200 cursor-pointer relative z-20 ${isHovered ? "scale-125" : ""}`}
                            style={{
                              backgroundColor: circleColorHex,
                              pointerEvents: isCurrentPage ? "auto" : "none",
                              opacity: 0,
                            }}
                            onMouseEnter={() => openHover(globalIndex)}
                            onMouseLeave={scheduleCloseHover}
                          />
                        </div>

                        {/* Right side */}
                        <div className={`w-1/2 pointer-events-none ${!isLeft ? "pl-6 md:pl-10" : "pr-6 md:pr-10"}`}>
                          {!isLeft && (
                            <div
                              ref={(el) => { contentRefs.current[globalIndex] = el; }}
                              className="text-left inline-block pointer-events-none"
                              style={{ opacity: 0, visibility: "hidden" }}
                            >
                              <p
                                className="text-xs font-medium text-muted-foreground mb-2 w-fit cursor-pointer"
                                style={{ pointerEvents: isCurrentPage ? "auto" : "none" }}
                                onMouseEnter={() => openHover(globalIndex)}
                                onMouseLeave={scheduleCloseHover}
                              >
                                {item.category}
                              </p>
                              <h3
                                className="text-sm md:text-base font-semibold text-foreground leading-snug max-w-xs w-fit cursor-pointer"
                                style={{ pointerEvents: isCurrentPage ? "auto" : "none" }}
                                onMouseEnter={() => openHover(globalIndex)}
                                onMouseLeave={scheduleCloseHover}
                              >
                                {item.title}
                              </h3>
                              <p
                                className="text-sm font-medium text-blue-500 dark:text-[#3FB950] mt-1 w-fit cursor-pointer"
                                style={{ pointerEvents: isCurrentPage ? "auto" : "none" }}
                                onMouseEnter={() => openHover(globalIndex)}
                                onMouseLeave={scheduleCloseHover}
                              >
                                {item.issuedBy}
                              </p>
                              {item.date && (
                                <p
                                  className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mt-1 w-fit cursor-pointer"
                                  style={{ pointerEvents: isCurrentPage ? "auto" : "none" }}
                                  onMouseEnter={() => openHover(globalIndex)}
                                  onMouseLeave={scheduleCloseHover}
                                >
                                  {item.date}
                                </p>
                              )}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Desktop Navigation Controls (right side) */}
            <div className="flex flex-col items-center justify-center gap-6 shrink-0 z-10 w-16">
              <button
                onClick={handlePrev}
                disabled={safePage === 0}
                className={navBtnClass(safePage === 0)}
                aria-label="Previous timeline entries"
              >
                <ChevronUp size={24} />
              </button>
              <div className="text-sm font-medium text-muted-foreground flex flex-col items-center gap-1">
                <span>{safePage + 1}</span>
                <span className="w-4 h-px bg-border" />
                <span>{totalPages}</span>
              </div>
              <button
                onClick={handleNext}
                disabled={safePage === totalPages - 1}
                className={navBtnClass(safePage === totalPages - 1)}
                aria-label="Next timeline entries"
              >
                <ChevronDown size={24} />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Desktop viewport-clamped hover card portal (never clipped by overflow-hidden) */}
      {!isMobile &&
        typeof document !== "undefined" &&
        createPortal(
          <AnimatePresence>
            {hoveredId !== null && (() => {
              const activeItem = getActiveEntry(hoveredId);
              if (!activeItem) return null;
              return (
                <motion.div
                  ref={hoverCardRef}
                  key={String(hoveredId)}
                  initial={{ opacity: 0, scale: 0.97, y: 6 }}
                  animate={
                    hoverCardPos.ready
                      ? { opacity: 1, scale: 1, y: 0 }
                      : { opacity: 0, scale: 0.97, y: 6 }
                  }
                  exit={{ opacity: 0, scale: 0.97, y: 4 }}
                  transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                  onMouseEnter={() => openHover(hoveredId)}
                  onMouseLeave={scheduleCloseHover}
                  style={{
                    position: "fixed",
                    top: `${hoverCardPos.top}px`,
                    left: `${hoverCardPos.left}px`,
                    width: `${hoverCardPos.maxWidth}px`,
                    maxWidth: `${hoverCardPos.maxWidth}px`,
                    maxHeight: `${Math.max(160, viewportHeight - 16)}px`,
                    overflowY: "auto",
                  }}
                  className="z-[60] bg-background border border-border/60 rounded-xl shadow-2xl p-5 pointer-events-auto liquid-glass-overlay timeline-hover-card"
                >
                  <div className={`text-sm text-muted-foreground leading-relaxed ${activeItem.skills?.length ? "mb-4" : ""}`}>
                    {Array.isArray(activeItem.description) ? (
                      <ul className="list-disc pl-4 space-y-1">
                        {activeItem.description.map((desc, i) => (
                          <li key={i}>{desc.replace(/^\*\s*/, "")}</li>
                        ))}
                      </ul>
                    ) : (
                      <p>{activeItem.description}</p>
                    )}
                  </div>
                  {activeItem.skills && activeItem.skills.length > 0 && (
                    <div className="flex flex-wrap gap-2">
                      {activeItem.skills.map((skill) => (
                        <span
                          key={skill}
                          className="px-2.5 py-1 rounded-full bg-primary/15 dark:bg-[#3FB950]/15 text-primary dark:text-[#7EE787] text-[11px] font-medium"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  )}
                </motion.div>
              );
            })()}
          </AnimatePresence>,
          document.body
        )}
    </section>
  );
};

export default Timeline;
