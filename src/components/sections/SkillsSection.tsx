import { Container } from "@/components/layout/Container";
import { Reveal } from "@/components/motion/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { SKILL_GROUPS } from "@/data/portfolio";
import type { SkillRecord } from "@/types/admin";
import styles from "./SkillsSection.module.css";

export interface SkillsSectionProps {
  skills?: SkillRecord[];
}

const CATEGORY_DESCRIPTIONS: Record<string, string> = {
  "Programming Languages":
    "Core languages used for coursework, problem-solving, and web scripting.",
  Frontend:
    "Markup, responsive styling, and utility-first UI implementation.",
  Tools: "Version control and collaborative source code management.",
  "Tools and Platforms":
    "Version control and collaborative source code management.",
};

/**
 * Structured horizontal skill taxonomy without arbitrary proficiency bars.
 */
export function SkillsSection({ skills }: SkillsSectionProps) {
  const groups = skills
    ? (["Programming Languages", "Frontend", "Tools"] as const)
        .map((cat) => ({
          id: cat.toLowerCase().replace(/\s+/g, "-"),
          category: cat === "Tools" ? "Tools and Platforms" : cat,
          description: CATEGORY_DESCRIPTIONS[cat] ?? "",
          skills: skills.filter((s) => s.category === cat).map((s) => s.name),
        }))
        .filter((g) => g.skills.length > 0)
    : SKILL_GROUPS;

  return (
    <section id="skills" className={styles.section} aria-labelledby="skills-heading">
      <Container size="default">
        <div className={styles.stack}>
          <Reveal>
            <SectionHeading
              id="skills-heading"
              eyebrow="02 / SKILLS"
              title="Core Technical Foundation"
              description="Verified languages, frontend technologies, and developer tools I currently work with."
            />
          </Reveal>

          <div className={styles.matrix}>
            {groups.map((group, idx) => (
              <Reveal key={group.id} delayMs={idx * 50}>
                <div className={styles.row}>
                  <div className={styles.categoryMeta}>
                    <span className={styles.categoryIndex}>
                      0{idx + 1} / GROUP
                    </span>
                    <h3 className={styles.categoryTitle}>{group.category}</h3>
                    <p className={styles.categoryDescription}>
                      {group.description}
                    </p>
                  </div>

                  <ul className={styles.skillList} aria-label={group.category}>
                    {group.skills.map((skill) => (
                      <li key={skill} className={styles.skillChip}>
                        <span className={styles.chipDot} aria-hidden="true" />
                        <span>{skill}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </Container>
    </section>
  );
}
