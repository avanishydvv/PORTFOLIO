"use client";

import React, { useState } from "react";
import { AdminBanner, type FeedbackMessage } from "@/components/admin/AdminFeedback";
import adminStyles from "@/components/admin/AdminUI.module.css";
import { Surface } from "@/components/layout/Surface";
import { Button } from "@/components/ui/Button";
import { FormField, Input, Textarea } from "@/components/ui/FormField";
import { adminRequest } from "@/lib/services/adminApi";
import type { SocialLinkRecord, WebsiteSettingsRecord } from "@/types/admin";

export function SettingsManager({
  initialSocialLinks,
  initialSettings,
  fromDatabase,
}: {
  initialSocialLinks: SocialLinkRecord[];
  initialSettings: WebsiteSettingsRecord;
  fromDatabase: boolean;
}) {
  const [socialLinks, setSocialLinks] =
    useState<SocialLinkRecord[]>(initialSocialLinks);
  const [settings, setSettings] =
    useState<WebsiteSettingsRecord>(initialSettings);
  const [saving, setSaving] = useState(false);
  const [banner, setBanner] = useState<FeedbackMessage | null>(
    fromDatabase
      ? null
      : {
          type: "info",
          title: "PREFILLED WEBSITE SETTINGS",
          text: "Showing your verified social profiles and Hire Me CTA settings. Saving writes them to Supabase.",
        }
  );

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setBanner(null);

    const res = await adminRequest<{ saved: boolean }>("/api/admin/settings", {
      method: "PUT",
      body: JSON.stringify({ socialLinks, settings }),
    });

    setSaving(false);
    if (!res.ok) {
      setBanner({ type: "error", title: "SAVE FAILED", text: res.error });
      return;
    }

    setBanner({
      type: "success",
      title: "SETTINGS SAVED",
      text: "Social links, Hire Me availability, and website settings updated.",
    });
  };

  return (
    <form className={adminStyles.pageStack} onSubmit={handleSave}>
      <header className={adminStyles.pageHeader}>
        <div>
          <p className={adminStyles.pageEyebrow}>06 / SOCIAL &amp; WEBSITE SETTINGS</p>
          <h1 className={adminStyles.pageTitle}>Social Links &amp; Settings</h1>
          <p className={adminStyles.pageSubtitle}>
            Control Hire Me availability on the public homepage, social profile
            URLs, and site metadata.
          </p>
        </div>
        <Button type="submit" variant="primary" size="md" disabled={saving}>
          {saving ? "Saving..." : "Save Settings"}
        </Button>
      </header>

      <AdminBanner message={banner} />

      <Surface level={1} padding="lg" className={adminStyles.sectionCard}>
        <div className={adminStyles.rowActions} style={{ justifyContent: "space-between" }}>
          <div>
            <h2 className={adminStyles.cardTitle}>Hire Me / Availability CTA</h2>
            <p className={adminStyles.cardHint}>
              Controls whether the Let&apos;s Connect availability band appears publicly.
            </p>
          </div>
          <label className={adminStyles.checkboxRow}>
            <input
              type="checkbox"
              className={adminStyles.checkbox}
              checked={settings.hireMeAvailable}
              onChange={(e) =>
                setSettings((s) => ({
                  ...s,
                  hireMeAvailable: e.target.checked,
                }))
              }
            />
            <span>
              {settings.hireMeAvailable
                ? "Available (Visible on Homepage)"
                : "Unavailable (Hidden on Homepage)"}
            </span>
          </label>
        </div>

        <div className={adminStyles.gridTwo}>
          <FormField label="Availability Badge Text">
            {(props) => (
              <Input
                {...props}
                value={settings.hireMeBadge}
                onChange={(e) =>
                  setSettings((s) => ({ ...s, hireMeBadge: e.target.value }))
                }
              />
            )}
          </FormField>

          <FormField label="Site Title">
            {(props) => (
              <Input
                {...props}
                value={settings.siteTitle}
                onChange={(e) =>
                  setSettings((s) => ({ ...s, siteTitle: e.target.value }))
                }
              />
            )}
          </FormField>
        </div>

        <FormField label="Hire Me Heading">
          {(props) => (
            <Input
              {...props}
              value={settings.hireMeHeading}
              onChange={(e) =>
                setSettings((s) => ({ ...s, hireMeHeading: e.target.value }))
              }
            />
          )}
        </FormField>

        <FormField label="Hire Me Description">
          {(props) => (
            <Textarea
              {...props}
              value={settings.hireMeDescription}
              onChange={(e) =>
                setSettings((s) => ({ ...s, hireMeDescription: e.target.value }))
              }
            />
          )}
        </FormField>

        <FormField label="Public Contact Introduction">
          {(props) => (
            <Textarea
              {...props}
              value={settings.publicContactNote}
              onChange={(e) =>
                setSettings((s) => ({ ...s, publicContactNote: e.target.value }))
              }
            />
          )}
        </FormField>
      </Surface>

      <Surface level={1} padding="lg" className={adminStyles.sectionCard}>
        <h2 className={adminStyles.cardTitle}>Social Profile Links</h2>
        <div className={adminStyles.gridTwo}>
          {socialLinks.map((item, idx) => (
            <div key={item.id} className={adminStyles.sectionCard} style={{ gap: "var(--space-2)" }}>
              <FormField label={`${item.label} (${item.platform}) URL`}>
                {(props) => (
                  <Input
                    {...props}
                    type="url"
                    value={item.url}
                    onChange={(e) =>
                      setSocialLinks((prev) =>
                        prev.map((row, i) =>
                          i === idx ? { ...row, url: e.target.value } : row
                        )
                      )
                    }
                  />
                )}
              </FormField>
              <label className={adminStyles.checkboxRow}>
                <input
                  type="checkbox"
                  className={adminStyles.checkbox}
                  checked={item.visible !== false}
                  onChange={(e) =>
                    setSocialLinks((prev) =>
                      prev.map((row, i) =>
                        i === idx ? { ...row, visible: e.target.checked } : row
                      )
                    )
                  }
                />
                <span>Visible on public portfolio</span>
              </label>
            </div>
          ))}
        </div>
      </Surface>
    </form>
  );
}
