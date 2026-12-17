import {
  AboutSection,
  AchievementsSection,
  ConnectBand,
  ContactSection,
  EducationSection,
  HeroSection,
  ProjectsSection,
  SkillsSection,
} from "@/components";
import { buildPersonJsonLd, serializeJsonLd } from "@/lib/seo";
import { getPublicPortfolioBundle } from "@/lib/services/portfolioReader";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const bundle = await getPublicPortfolioBundle();
  const personJsonLd = serializeJsonLd(
    buildPersonJsonLd(bundle.profile, bundle.socialLinks)
  );

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: personJsonLd }}
      />
      <HeroSection
        photoSrc={bundle.profile.photoUrl}
        resumeUrl={bundle.resume?.fileUrl ?? null}
        resumeFileName={bundle.resume?.fileName ?? null}
        name={bundle.profile.name}
        positioning={bundle.profile.positioning}
        headline={bundle.profile.headline}
        heroIntro={bundle.profile.heroIntro}
        graduationYear={bundle.profile.expectedGraduation}
        socialLinks={bundle.socialLinks}
      />
      <AboutSection
        paragraphs={bundle.profile.aboutParagraphs}
        academicStatus={`${bundle.profile.educationDegree} ${bundle.profile.educationField.includes("Computer Science") ? "CSE" : bundle.profile.educationField}, ${bundle.profile.educationStage.replace(" (Currently Pursuing)", "")}`}
        careerDirection={bundle.profile.positioning.replace(/^Aspiring\s+/i, "")}
      />
      <SkillsSection skills={bundle.skills} />
      <ProjectsSection projects={bundle.projects} />
      <EducationSection
        degree={bundle.profile.educationDegree}
        field={bundle.profile.educationField}
        institution={bundle.profile.educationInstitution}
        affiliation={bundle.profile.educationAffiliation}
        stage={bundle.profile.educationStage}
        expectedGraduation={bundle.profile.expectedGraduation}
      />
      <AchievementsSection certificates={bundle.certificates} />
      <ConnectBand
        availability={{
          isOpen: bundle.settings.hireMeAvailable,
          badgeText: bundle.settings.hireMeBadge,
          heading: bundle.settings.hireMeHeading,
          description: bundle.settings.hireMeDescription,
          primaryActionLabel: "Let's Connect",
        }}
        email={bundle.profile.email}
      />
      <ContactSection
        email={bundle.profile.email}
        contactNote={bundle.settings.publicContactNote}
        socialLinks={bundle.socialLinks}
      />
    </>
  );
}
