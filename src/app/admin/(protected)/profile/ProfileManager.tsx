"use client";

import React, { useState } from "react";
import { AdminBanner, type FeedbackMessage } from "@/components/admin/AdminFeedback";
import adminStyles from "@/components/admin/AdminUI.module.css";
import { Surface } from "@/components/layout/Surface";
import { Button } from "@/components/ui/Button";
import { FormField, Input, Textarea } from "@/components/ui/FormField";
import { adminRequest } from "@/lib/services/adminApi";
import type { ProfileSettingsRecord } from "@/types/admin";

export function ProfileManager({
  initialProfile,
  fromDatabase,
}: {
  initialProfile: ProfileSettingsRecord;
  fromDatabase: boolean;
}) {
  const [profile, setProfile] = useState<ProfileSettingsRecord>(initialProfile);
  const [aboutText, setAboutText] = useState(
    initialProfile.aboutParagraphs.join("\n\n")
  );
  const [saving, setSaving] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [banner, setBanner] = useState<FeedbackMessage | null>(
    fromDatabase
      ? null
      : {
          type: "info",
          title: "PREFILLED DEFAULTS",
          text: "Showing your verified Part 2 profile values. Saving will persist these records to Supabase.",
        }
  );

  const handlePhotoUpload = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setUploadingPhoto(true);
    setBanner(null);

    const formData = new FormData();
    formData.append("file", file);
    formData.append("folder", "profile");

    const uploadRes = await adminRequest<{
      publicUrl: string;
      storagePath: string;
    }>("/api/admin/upload", {
      method: "POST",
      body: formData,
    });

    setUploadingPhoto(false);
    event.target.value = "";

    if (!uploadRes.ok) {
      setBanner({
        type: "error",
        title: "PHOTO UPLOAD FAILED",
        text: uploadRes.error,
      });
      return;
    }

    setProfile((prev) => ({
      ...prev,
      photoUrl: uploadRes.data.publicUrl,
      photoStoragePath: uploadRes.data.storagePath,
    }));
    setBanner({
      type: "success",
      title: "PHOTO UPLOADED",
      text: "Photo uploaded to Supabase Storage. Click Save Profile Changes to publish it.",
    });
  };

  const handleRemovePhoto = () => {
    setProfile((prev) => ({
      ...prev,
      photoUrl: null,
      photoStoragePath: null,
    }));
    setBanner({
      type: "info",
      text: "Photo cleared from form. Click Save Profile Changes to confirm removal.",
    });
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setSaving(true);
    setBanner(null);

    const paragraphs = aboutText
      .split(/\n{2,}/)
      .map((p) => p.trim())
      .filter(Boolean);

    const payload: ProfileSettingsRecord = {
      ...profile,
      aboutParagraphs: paragraphs,
    };

    const res = await adminRequest<ProfileSettingsRecord>("/api/admin/profile", {
      method: "PUT",
      body: JSON.stringify(payload),
    });

    setSaving(false);

    if (!res.ok) {
      setBanner({
        type: "error",
        title: "SAVE FAILED",
        text: res.error,
      });
      return;
    }

    setProfile(res.data);
    setBanner({
      type: "success",
      title: "PROFILE UPDATED",
      text: "Profile, About, and Education settings have been saved to Supabase.",
    });
  };

  return (
    <form className={adminStyles.pageStack} onSubmit={handleSubmit}>
      <header className={adminStyles.pageHeader}>
        <div>
          <p className={adminStyles.pageEyebrow}>01 / PROFILE &amp; ABOUT</p>
          <h1 className={adminStyles.pageTitle}>Profile, About &amp; Education</h1>
          <p className={adminStyles.pageSubtitle}>
            Manage your identity, portrait photograph, biography, and academic details.
          </p>
        </div>
        <Button type="submit" variant="primary" size="md" disabled={saving}>
          {saving ? "Saving..." : "Save Profile Changes"}
        </Button>
      </header>

      <AdminBanner message={banner} />

      <div className={adminStyles.gridTwo}>
        <Surface level={1} padding="lg" className={adminStyles.sectionCard}>
          <h2 className={adminStyles.cardTitle}>Identity &amp; Hero</h2>

          <FormField label="Full Name" required>
            {(props) => (
              <Input
                {...props}
                value={profile.name}
                onChange={(e) =>
                  setProfile((p) => ({ ...p, name: e.target.value }))
                }
              />
            )}
          </FormField>

          <FormField label="Professional Positioning" required>
            {(props) => (
              <Input
                {...props}
                value={profile.positioning}
                onChange={(e) =>
                  setProfile((p) => ({ ...p, positioning: e.target.value }))
                }
              />
            )}
          </FormField>

          <FormField label="Hero Headline" required>
            {(props) => (
              <Input
                {...props}
                value={profile.headline}
                onChange={(e) =>
                  setProfile((p) => ({ ...p, headline: e.target.value }))
                }
              />
            )}
          </FormField>

          <FormField label="Hero Introduction" required>
            {(props) => (
              <Textarea
                {...props}
                value={profile.heroIntro}
                onChange={(e) =>
                  setProfile((p) => ({ ...p, heroIntro: e.target.value }))
                }
              />
            )}
          </FormField>

          <div className={adminStyles.gridTwo}>
            <FormField label="Contact Email" required>
              {(props) => (
                <Input
                  {...props}
                  type="email"
                  value={profile.email}
                  onChange={(e) =>
                    setProfile((p) => ({ ...p, email: e.target.value }))
                  }
                />
              )}
            </FormField>

            <FormField label="Location">
              {(props) => (
                <Input
                  {...props}
                  value={profile.location}
                  onChange={(e) =>
                    setProfile((p) => ({ ...p, location: e.target.value }))
                  }
                />
              )}
            </FormField>
          </div>
        </Surface>

        <Surface level={1} padding="lg" className={adminStyles.sectionCard}>
          <h2 className={adminStyles.cardTitle}>Profile Photograph</h2>
          <p className={adminStyles.cardHint}>
            Uploads to Supabase Storage (PNG, JPG, WEBP up to 5 MB).
          </p>

          <div className={adminStyles.previewThumb}>
            {profile.photoUrl ? (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img
                src={profile.photoUrl}
                alt="Profile preview"
                className={adminStyles.previewImg}
              />
            ) : (
              <span className={adminStyles.cardHint}>No uploaded photo</span>
            )}
          </div>

          <div className={adminStyles.rowActions}>
            <label style={{ cursor: "pointer" }}>
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={handlePhotoUpload}
                disabled={uploadingPhoto}
                className="sr-only"
              />
              <span
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  height: "2.25rem",
                  paddingInline: "var(--space-4)",
                  borderRadius: "var(--radius-sm)",
                  border: "1px solid var(--border-default)",
                  backgroundColor: "var(--bg-surface-2)",
                  fontSize: "var(--text-xs)",
                  fontWeight: 500,
                }}
              >
                {uploadingPhoto
                  ? "Uploading..."
                  : profile.photoUrl
                  ? "Replace Photo"
                  : "Upload Photo"}
              </span>
            </label>

            {profile.photoUrl ? (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleRemovePhoto}
              >
                Remove Photo
              </Button>
            ) : null}
          </div>

          <h2 className={adminStyles.cardTitle} style={{ marginTop: "var(--space-4)" }}>
            About Me Content
          </h2>
          <FormField
            label="About Paragraphs"
            hint="Separate paragraphs with a blank line."
          >
            {(props) => (
              <Textarea
                {...props}
                style={{ minHeight: "13rem" }}
                value={aboutText}
                onChange={(e) => setAboutText(e.target.value)}
              />
            )}
          </FormField>
        </Surface>
      </div>

      <Surface level={1} padding="lg" className={adminStyles.sectionCard}>
        <h2 className={adminStyles.cardTitle}>Education Details</h2>
        <div className={adminStyles.gridThree}>
          <FormField label="Degree">
            {(props) => (
              <Input
                {...props}
                value={profile.educationDegree}
                onChange={(e) =>
                  setProfile((p) => ({ ...p, educationDegree: e.target.value }))
                }
              />
            )}
          </FormField>
          <FormField label="Field of Study">
            {(props) => (
              <Input
                {...props}
                value={profile.educationField}
                onChange={(e) =>
                  setProfile((p) => ({ ...p, educationField: e.target.value }))
                }
              />
            )}
          </FormField>
          <FormField label="Current Stage">
            {(props) => (
              <Input
                {...props}
                value={profile.educationStage}
                onChange={(e) =>
                  setProfile((p) => ({ ...p, educationStage: e.target.value }))
                }
              />
            )}
          </FormField>
          <FormField label="Institution">
            {(props) => (
              <Input
                {...props}
                value={profile.educationInstitution}
                onChange={(e) =>
                  setProfile((p) => ({
                    ...p,
                    educationInstitution: e.target.value,
                  }))
                }
              />
            )}
          </FormField>
          <FormField label="Affiliation">
            {(props) => (
              <Input
                {...props}
                value={profile.educationAffiliation}
                onChange={(e) =>
                  setProfile((p) => ({
                    ...p,
                    educationAffiliation: e.target.value,
                  }))
                }
              />
            )}
          </FormField>
          <FormField label="Expected Graduation">
            {(props) => (
              <Input
                {...props}
                value={profile.expectedGraduation}
                onChange={(e) =>
                  setProfile((p) => ({
                    ...p,
                    expectedGraduation: e.target.value,
                  }))
                }
              />
            )}
          </FormField>
        </div>
      </Surface>
    </form>
  );
}
