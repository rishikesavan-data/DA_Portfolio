import { motion, useInView, AnimatePresence } from "framer-motion";
import { useRef, useState } from "react";
import { Award, ExternalLink, FileText, ChevronUp, ChevronDown } from "lucide-react";
import { useIsMobile } from "@/hooks/use-mobile";

type Certification = {
  title: string;
  issuer: string;
  date: string;
  link?: string;
  websiteLink?: string;
  certificatePdf?: string;
};

const certifications: Certification[] = [
  {
    title: "AI/ML Trainee ",
    issuer: "Dr Reddy's Foundation (DRF)",
    date: "Aug 2026 - Nov 2026",
    // websiteLink: "https://www.coursera.org/account/accomplishments/verify/H6JXJCD5ZUVS",
    // certificatePdf: "/Certificate Pdf/Coursera - Introduction to Web Development Certificate.pdf",
  },
  {
    title: "Deloitte Australia - Data Analytics Job Simulation",
    issuer: "Forage",
    date: "Jan 2026",
    link: "/Certificate Pdf/Deloitte Australia - Data Analytics Job Simulation.pdf",
  },
  {
    title: "Certificate Course on Data Analytics (under Infosys Foundation Finishing School for Employability Program)",
    issuer: "Infosys Foundation and ICT Academy",
    date: "Aug 2024 - Sep 2024",
    link: "/Certificate Pdf/Infosys Foundation and ICT Academy Data Analytics Course.pdf",
  },
  /*{
    title: "Python for Data Analysis",
    issuer: "DataCamp",
    date: "2023",
    link: "https://www.datacamp.com/statement-of-accomplishment/your-python-for-data-analysis-id",
  },*/
];

const CERTS_PER_PAGE_MOBILE = 2;

const Certifications = () => {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-40px 0px" });
  const isMobile = useIsMobile();
  const [currentPage, setCurrentPage] = useState(1);

  const totalPages = Math.max(1, Math.ceil(certifications.length / CERTS_PER_PAGE_MOBILE));
  const safePage = Math.min(currentPage, totalPages);
  const visibleMobileCerts = certifications.slice(
    (safePage - 1) * CERTS_PER_PAGE_MOBILE,
    safePage * CERTS_PER_PAGE_MOBILE,
  );

  const handlePrevPage = () => {
    if (safePage > 1) setCurrentPage(safePage - 1);
  };

  const handleNextPage = () => {
    if (safePage < totalPages) setCurrentPage(safePage + 1);
  };

  const navBtnClass = (disabled: boolean) =>
    `p-2 rounded-full border border-border/50 bg-background/50 backdrop-blur-sm transition-all shadow-sm liquid-glass-btn-nav ${
      disabled
        ? "opacity-50 cursor-not-allowed text-muted-foreground"
        : "hover:bg-primary/10 hover:text-primary hover:border-primary/30 active:scale-95 shadow-lg shadow-primary/5"
    }`;

  const renderCertCard = (cert: Certification, i: number, animateImmediately = false) => {
    const hasTwoLinks = "websiteLink" in cert && "certificatePdf" in cert;
    const cardContent = (
      <>
        <div className="w-11 h-11 rounded-xl bg-primary/10 flex items-center justify-center shrink-0 group-hover:bg-primary/20 transition-colors liquid-glass-icon">
          <Award size={20} className="text-primary dark:text-[#CDCDCD]" />
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="font-display text-sm font-semibold mb-1 leading-snug break-words">
            {cert.title}
          </h3>
          <p className="text-xs text-muted-foreground break-words">
            {cert.issuer}
            <br />
            {cert.date}
          </p>
          {hasTwoLinks && (
            <div className="flex flex-wrap gap-2 mt-3">
              <a
                href={cert.websiteLink}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
                onClick={(e) => e.stopPropagation()}
              >
                <ExternalLink size={12} />
                Website
              </a>
              <a
                href={cert.certificatePdf}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
                onClick={(e) => e.stopPropagation()}
              >
                <FileText size={12} />
                Certificate (PDF)
              </a>
            </div>
          )}
        </div>
        {!hasTwoLinks && (
          <ExternalLink
            size={14}
            className="text-foreground dark:text-[#CDCDCD] opacity-0 group-hover:opacity-100 transition-opacity mt-1 shrink-0"
          />
        )}
      </>
    );

    const motionProps = animateImmediately
      ? {
          initial: { opacity: 0, y: 20 },
          animate: inView ? { opacity: 1, y: 0 } : {},
          transition: { duration: 0.4, delay: i * 0.1 },
        }
      : {
          initial: { opacity: 0, y: 40 },
          animate: inView ? { opacity: 1, y: 0 } : {},
          transition: { duration: 0.8, delay: 0.15 * i },
        };

    return hasTwoLinks ? (
      <motion.div
        key={cert.title}
        {...motionProps}
        whileHover={{ y: -4 }}
        className="glass-panel p-6 group glow-border flex items-start gap-4"
      >
        {cardContent}
      </motion.div>
    ) : (
      <motion.a
        key={cert.title}
        href={cert.link}
        target="_blank"
        rel="noopener noreferrer"
        {...motionProps}
        whileHover={{ y: -4 }}
        className="glass-panel p-6 group glow-border flex items-start gap-4"
      >
        {cardContent}
      </motion.a>
    );
  };

  return (
    <section id="certifications" className="section-padding relative" ref={ref}>
      <div className="max-w-6xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.8 }}
          className="text-center mb-16"
        >
          <p className="text-sm tracking-widest uppercase text-muted-foreground mb-3">
            Credentials
          </p>
          <h2 className="font-display text-4xl md:text-5xl font-bold">
            Certifi<span className="gradient-text">cations</span>
          </h2>
        </motion.div>

        {isMobile ? (
          <div className="flex flex-col items-center gap-4">
            {/* Mobile navigation controls matching Projects section */}
            <div className="flex items-center gap-4">
              <button
                onClick={handlePrevPage}
                disabled={safePage === 1}
                className={navBtnClass(safePage === 1)}
                aria-label="Previous certifications"
              >
                <ChevronUp size={22} className="rotate-[-90deg]" />
              </button>
              <div className="flex items-center text-xs font-medium text-muted-foreground gap-1 flex-row">
                <span>{safePage}</span>
                <div className="w-2 h-px mx-1 bg-border" />
                <span>{totalPages}</span>
              </div>
              <button
                onClick={handleNextPage}
                disabled={safePage === totalPages}
                className={navBtnClass(safePage === totalPages)}
                aria-label="Next certifications"
              >
                <ChevronDown size={22} className="rotate-[-90deg]" />
              </button>
            </div>

            <div className="w-full overflow-x-clip">
              <AnimatePresence mode="wait">
                <motion.div
                  key={safePage}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ duration: 0.4 }}
                  className="grid gap-4"
                >
                  {visibleMobileCerts.map((cert, i) => renderCertCard(cert, i, true))}
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 gap-5 max-w-4xl mx-auto">
            {certifications.map((cert, i) => renderCertCard(cert, i, false))}
          </div>
        )}
      </div>
    </section>
  );
};

export default Certifications;
