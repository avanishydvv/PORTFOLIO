import { Container } from "@/components/layout/Container";
import { Reveal } from "@/components/motion/Reveal";
import { ProjectCard } from "@/components/projects/ProjectCard";
import { SectionHeading } from "@/components/ui/SectionHeading";
import type { ResolvedProject } from "@/types/project";
import styles from "./ProjectsSection.module.css";

export interface ProjectsSectionProps {
  projects: ResolvedProject[];
}

/**
 * Interactive Projects showcase on the homepage with 3D flip cards and detail links.
 */
export function ProjectsSection({ projects }: ProjectsSectionProps) {
  return (
    <section
      id="projects"
      className={styles.section}
      aria-labelledby="projects-heading"
    >
      <Container size="default">
        <div className={styles.stack}>
          <Reveal>
            <SectionHeading
              id="projects-heading"
              eyebrow="03 / PROJECTS"
              title="Selected Projects"
              description="Click or tap any project card to flip for capabilities and repository links, or open its full engineering case study."
            />
          </Reveal>

          <div className={styles.grid}>
            {projects.map((project, idx) => (
              <Reveal key={project.id} delayMs={idx * 60}>
                <ProjectCard project={project} />
              </Reveal>
            ))}
          </div>
        </div>
      </Container>
    </section>
  );
}
