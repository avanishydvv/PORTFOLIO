import { Container } from "@/components/layout/Container";
import { Surface } from "@/components/layout/Surface";
import { ButtonLink } from "@/components/ui/Button";
import { SectionHeading } from "@/components/ui/SectionHeading";

export default function NotFoundPage() {
  return (
    <section
      style={{
        paddingBlock: "clamp(4rem, 10vw, 8rem)",
      }}
    >
      <Container size="narrow">
        <Surface level={1} padding="lg">
          <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-6)" }}>
            <SectionHeading
              as="h1"
              eyebrow="404 / NOT FOUND"
              title="Page or project not found"
              description="The page you requested does not exist, has been moved, or is currently hidden."
            />
            <div style={{ display: "flex", flexWrap: "wrap", gap: "var(--space-3)" }}>
              <ButtonLink href="/" variant="primary" size="md">
                Return Home
              </ButtonLink>
              <ButtonLink href="/#projects" variant="outline" size="md">
                View Projects
              </ButtonLink>
            </div>
          </div>
        </Surface>
      </Container>
    </section>
  );
}
