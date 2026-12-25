import { motion } from "framer-motion";
import { useInView } from "framer-motion";
import { useRef } from "react";
import { User, Target, Zap } from "lucide-react";

const cards = [
  {
    icon: User,
    title: "Who I Am",
    description:
      "I'm an Information Technology graduate with a background in Data Analytics, currently working as an AI/ML Trainee at Dr. Reddy's Foundation. I have experience working on AI/ML projects and developing practical applications using Python. I'm always eager to learn new technologies, improve my skills, and grow in the field of AI/ML.",
  },
  {
    icon: Target,
    title: "What I Do",
    description:
      "I have hands-on experience developing AI-powered applications and machine learning projects using Python. My background in Data Analytics includes working with SQL, Excel, Power Query, and Power BI to clean, analyze, and visualize data, transforming raw information into meaningful insights.",
  },
  {
    icon: Zap,
    title: "What I Focus On",
    description:
      "I'm focused on strengthening my expertise in AI/ML, building practical applications, and exploring how emerging technologies can solve real-world problems. I also value the analytical foundation that helps me understand data, identify patterns, and make informed decisions.",
  },
];

const About = () => {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-40px 0px" });

  return (
    <section id="about" className="section-padding relative" ref={ref}>
      <div className="max-w-6xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.8 }}
          className="text-center mb-16"
        >
          <p className="text-sm tracking-widest uppercase text-muted-foreground mb-3">
            Get to know me
          </p>
          <h2 className="font-display text-4xl md:text-5xl font-bold">
            About <span className="gradient-text">Me</span>
          </h2>
        </motion.div>

        <div className="grid md:grid-cols-1 gap-4">
          {cards.map((card, i) => (
            <motion.div
              key={card.title}
              initial={{ opacity: 0, y: 40 }}
              animate={inView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.8, delay: 0.2 * i }}
              className="glass-panel px-5 py-4 md:px-8 md:py-5 hover-lift glow-border group flex flex-col gap-2.5 md:flex-row md:items-center md:gap-6"
            >
              <div className="flex items-center gap-3 md:contents">
                <div className="w-8 h-8 md:w-12 md:h-12 rounded-lg md:rounded-xl bg-primary/10 flex items-center justify-center shrink-0 group-hover:bg-primary/20 transition-colors liquid-glass-icon">
                  <card.icon className="w-4 h-4 md:w-[22px] md:h-[22px] text-primary dark:text-[#CDCDCD]" />
                </div>
                <h3 className="font-display text-lg font-semibold md:hidden">
                  {card.title}
                </h3>
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="hidden md:block font-display text-xl font-semibold mb-1.5">
                  {card.title}
                </h3>
                <p className="text-muted-foreground text-sm leading-relaxed break-words">
                  {card.description}
                </p>
              </div>
            </motion.div>
          ))}
        </div>

        {/* <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.8, delay: 0.6 }}
          className="mt-6 w-full text-center glass-panel p-6 glow-border"
        >
          <p className="text-muted-foreground leading-relaxed text-sm md:text-base">
            ⚡ <span className="font-semibold text-foreground text-base">AI-Augmented Workflow</span> — 
            I actively use AI tools to accelerate my analytics process: query optimization, faster debugging, smarter documentation, and sharper problem framing. Less time on repetition. More time on thinking.
          </p>
        </motion.div> */}
      </div>
    </section>
  );
};

export default About;
