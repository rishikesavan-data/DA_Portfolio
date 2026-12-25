import { motion, useInView } from "framer-motion";
import { useRef } from "react";
import {
  Database,
  Code,
  BarChart3,
  GitBranch,
  Github,
  FileSpreadsheet,
  Table,
  LineChart,
  Brain,
  BrainCircuit,
  Flame,
  ScanEye,
  BookOpen,
  Sparkles,
  Cloud,
  Server,
  type LucideIcon,
} from "lucide-react";

type SkillItem = {
  name: string;
  detail?: string;
  icon: LucideIcon;
};

type SkillGroup = {
  category: string;
  skills: SkillItem[];
};

const skillGroups: SkillGroup[] = [
  {
    category: "Programming & Database",
    skills: [
      { name: "Python", icon: Code },
      { name: "SQL (MySQL)", icon: Database },
    ],
  },
  {
    category: "Data Analytics & Visualization",
    skills: [
      { name: "Excel", icon: FileSpreadsheet },
      { name: "Power BI", detail: "(Power Query, DAX)", icon: BarChart3 },
      { name: "Pandas", icon: Table },
      { name: "Matplotlib", icon: LineChart },
    ],
  },
  {
    category: "AI & Machine Learning",
    skills: [
      { name: "Machine Learning", icon: Brain },
      { name: "Deep Learning", icon: BrainCircuit },
      { name: "PyTorch", icon: Flame },
      { name: "Image Classification", icon: ScanEye },
    ],
  },
  {
    category: "Generative AI",
    skills: [
      { name: "Large Language Models (LLMs)", icon: Sparkles },
      { name: "Retrieval-Augmented Generation (RAG)", icon: BookOpen },
    ],
  },
  {
    category: "Backend Development & Cloud",
    skills: [
      { name: "FastAPI", icon: Server },
      { name: "AWS S3", icon: Cloud },
    ],
  },
  {
    category: "Tools & Version Control",
    skills: [
      { name: "Git", icon: GitBranch },
      { name: "GitHub", icon: Github },
    ],
  },
  /* {
    category: "AI Tools",
    skills: [
      { name: "ChatGPT", icon: Bot },
      { name: "Claude", icon: Command },
      { name: "Gemini", icon: Sparkles },
      { name: "Lovable", icon: Heart },
      { name: "Cursor", icon: Monitor },
      { name: "Antigravity", icon: Monitor },
    ],
  }, */
];

const Skills = () => {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-40px 0px" });

  return (
    <section id="skills" className="section-padding relative" ref={ref}>
      <div className="max-w-6xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.8 }}
          className="text-center mb-16"
        >
          <p className="text-sm tracking-widest uppercase text-muted-foreground mb-3">
            My toolkit
          </p>
          <h2 className="font-display text-4xl md:text-5xl font-bold">
            Skills & <span className="gradient-text">Technologies</span>
          </h2>
        </motion.div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
          {skillGroups.map((group, gi) => (
            <motion.div
              key={group.category}
              initial={{ opacity: 0, y: 40 }}
              animate={inView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.8, delay: 0.2 * gi }}
            >
              <h3 className="font-display text-lg font-semibold mb-2.5 md:mb-5 text-muted-foreground">
                {group.category}
              </h3>

              {/* Mobile: compact bullet-point list without decorative icons */}
              <ul className="md:hidden list-disc pl-5 space-y-1.5 text-sm text-foreground">
                {group.skills.map((skill) => (
                  <li key={skill.name} className="leading-snug break-words">
                    <span className="font-medium">{skill.name}</span>
                    {skill.detail && (
                      <span className="text-xs text-muted-foreground ml-1">
                        {skill.detail}
                      </span>
                    )}
                  </li>
                ))}
              </ul>

              {/* Tablet & Desktop: unchanged icon card grid */}
              <div className="hidden md:grid grid-cols-2 gap-3">
                {group.skills.map((skill) => (
                  <div
                    key={skill.name}
                    className="glass-panel h-full min-h-20 px-2 py-2 flex flex-col items-center justify-center gap-2 hover-lift glow-border group cursor-default"
                  >
                    <skill.icon
                      size={24}
                      className="text-primary dark:text-[#CDCDCD] group-hover:rotate-12 transition-transform shrink-0"
                    />
                    <div className="flex flex-col items-center">
                      <span className="text-xs font-medium text-center leading-tight break-words">
                        {skill.name}
                      </span>
                      {skill.detail && (
                        <span className="text-[10px] text-muted-foreground text-center leading-tight mt-0.5">
                          {skill.detail}
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Skills;
