"use client";

import React, { useEffect } from "react";
import { Container } from "@/components/layout/Container";
import { Surface } from "@/components/layout/Surface";
import { Button, ButtonLink } from "@/components/ui/Button";
import { SectionHeading } from "@/components/ui/SectionHeading";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Application error boundary caught:", error.message);
  }, [error]);

  return (
    <section style={{ paddingBlock: "clamp(4rem, 10vw, 7rem)" }}>
      <Container size="narrow">
        <Surface level={1} padding="lg">
          <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-6)" }}>
            <SectionHeading
              as="h1"
              eyebrow="RUNTIME ERROR"
              title="Something went wrong"
              description="An unexpected error prevented this page from rendering cleanly. You can retry loading or return to the homepage."
            />
            <div style={{ display: "flex", flexWrap: "wrap", gap: "var(--space-3)" }}>
              <Button variant="primary" size="md" onClick={reset}>
                Try Again
              </Button>
              <ButtonLink href="/" variant="outline" size="md">
                Return Home
              </ButtonLink>
            </div>
          </div>
        </Surface>
      </Container>
    </section>
  );
}
