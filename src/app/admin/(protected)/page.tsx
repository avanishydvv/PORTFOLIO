import NextLink from "next/link";
import { AdminBanner } from "@/components/admin/AdminFeedback";
import adminStyles from "@/components/admin/AdminUI.module.css";
import { Surface } from "@/components/layout/Surface";
import { ButtonLink } from "@/components/ui/Button";
import { fetchAdminOverview } from "@/lib/services/adminRepositories";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export default async function AdminOverviewPage() {
  const supabase = await createSupabaseServerClient();
  const overviewRes = supabase ? await fetchAdminOverview(supabase) : null;
  const stats = overviewRes?.ok ? overviewRes.data : null;

  return (
    <div className={adminStyles.pageStack}>
      <header className={adminStyles.pageHeader}>
        <div>
          <p className={adminStyles.pageEyebrow}>00 / DASHBOARD OVERVIEW</p>
          <h1 className={adminStyles.pageTitle}>Portfolio Control Center</h1>
          <p className={adminStyles.pageSubtitle}>
            Manage verified portfolio content, media assets, resume status, and
            incoming contact messages.
          </p>
        </div>
        <div className={adminStyles.rowActions}>
          <ButtonLink href="/admin/projects" variant="primary" size="sm">
            Manage Projects
          </ButtonLink>
          <ButtonLink href="/admin/messages" variant="outline" size="sm">
            View Inbox
          </ButtonLink>
        </div>
      </header>

      {stats && !stats.schemaReady ? (
        <AdminBanner
          message={{
            type: "info",
            title: "DATABASE TABLES NOT INITIALIZED",
            text: "Supabase authentication is active, but portfolio database tables have not been created yet. Run supabase/schema.sql in your Supabase SQL Editor before saving edits.",
          }}
        />
      ) : null}

      <div className={adminStyles.gridThree}>
        <Surface level={1} padding="md">
          <span className={adminStyles.pageEyebrow}>PROJECTS</span>
          <p className={adminStyles.pageTitle}>{stats?.totalProjects ?? 3}</p>
          <span className={adminStyles.cardHint}>Portfolio case studies</span>
        </Surface>

        <Surface level={1} padding="md">
          <span className={adminStyles.pageEyebrow}>SKILLS</span>
          <p className={adminStyles.pageTitle}>{stats?.totalSkills ?? 9}</p>
          <span className={adminStyles.cardHint}>Categorized technical skills</span>
        </Surface>

        <Surface level={1} padding="md">
          <span className={adminStyles.pageEyebrow}>CERTIFICATES</span>
          <p className={adminStyles.pageTitle}>{stats?.totalCertificates ?? 2}</p>
          <span className={adminStyles.cardHint}>Achievements &amp; certifications</span>
        </Surface>

        <Surface level={1} padding="md">
          <span className={adminStyles.pageEyebrow}>TOTAL MESSAGES</span>
          <p className={adminStyles.pageTitle}>{stats?.totalMessages ?? 0}</p>
          <span className={adminStyles.cardHint}>Received via contact form</span>
        </Surface>

        <Surface level={1} padding="md">
          <span className={adminStyles.pageEyebrow}>UNREAD MESSAGES</span>
          <p className={adminStyles.pageTitle}>{stats?.unreadMessages ?? 0}</p>
          <span className={adminStyles.cardHint}>Awaiting review</span>
        </Surface>

        <Surface level={1} padding="md">
          <span className={adminStyles.pageEyebrow}>AVAILABILITY &amp; RESUME</span>
          <div className={adminStyles.rowActions} style={{ marginTop: "var(--space-2)" }}>
            <span
              className={`${adminStyles.badge} ${
                stats?.hireMeAvailable ? adminStyles.badgeAccent : ""
              }`}
            >
              {stats?.hireMeAvailable ? "Hire Me: Open" : "Hire Me: Hidden"}
            </span>
            <span className={adminStyles.badge}>
              {stats?.resumeUploaded ? "Resume: PDF Uploaded" : "Resume: None"}
            </span>
          </div>
        </Surface>
      </div>

      <div className={adminStyles.gridTwo}>
        <Surface level={1} padding="lg" className={adminStyles.sectionCard}>
          <div>
            <h2 className={adminStyles.cardTitle}>Recent Contact Messages</h2>
            <p className={adminStyles.cardHint}>
              Latest inquiries stored in Supabase contact_messages.
            </p>
          </div>

          {!stats || stats.recentMessages.length === 0 ? (
            <div className={adminStyles.emptyState}>
              No contact messages have been received yet.
            </div>
          ) : (
            <div className={adminStyles.tableList}>
              {stats.recentMessages.map((msg) => (
                <div key={msg.id} className={adminStyles.tableRow}>
                  <div>
                    <strong style={{ fontSize: "var(--text-sm)" }}>
                      {msg.senderName}
                    </strong>{" "}
                    <span className={adminStyles.cardHint}>({msg.senderEmail})</span>
                    <p className={adminStyles.cardHint}>
                      {msg.subject || "No subject"} ·{" "}
                      {new Date(msg.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                  <span
                    className={`${adminStyles.badge} ${
                      !msg.isRead ? adminStyles.badgeAccent : ""
                    }`}
                  >
                    {msg.isRead ? "Read" : "Unread"}
                  </span>
                </div>
              ))}
            </div>
          )}
        </Surface>

        <Surface level={1} padding="lg" className={adminStyles.sectionCard}>
          <div>
            <h2 className={adminStyles.cardTitle}>Quick Actions</h2>
            <p className={adminStyles.cardHint}>
              Direct shortcuts to edit content sections and uploads.
            </p>
          </div>

          <div className={adminStyles.tableList}>
            {[
              { label: "Edit Profile, About & Education", href: "/admin/profile" },
              { label: "Manage Skills Taxonomy", href: "/admin/skills" },
              { label: "Manage Projects & Screenshots", href: "/admin/projects" },
              { label: "Upload & Order Certificates", href: "/admin/certificates" },
              { label: "Upload or Replace PDF Resume", href: "/admin/resume" },
              { label: "Update Social Links & Hire Me Status", href: "/admin/settings" },
            ].map((item) => (
              <NextLink
                key={item.href}
                href={item.href}
                className={adminStyles.tableRow}
              >
                <span style={{ fontSize: "var(--text-sm)", fontWeight: 500 }}>
                  {item.label}
                </span>
                <span aria-hidden="true">&rarr;</span>
              </NextLink>
            ))}
          </div>
        </Surface>
      </div>
    </div>
  );
}
