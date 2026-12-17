"use client";

import React, { useState } from "react";
import { AdminBanner, type FeedbackMessage } from "@/components/admin/AdminFeedback";
import adminStyles from "@/components/admin/AdminUI.module.css";
import { Surface } from "@/components/layout/Surface";
import { Button, ButtonLink } from "@/components/ui/Button";
import { adminRequest } from "@/lib/services/adminApi";
import type { ResumeRecord } from "@/types/admin";

const MAX_BYTES = 5 * 1024 * 1024;

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function ResumeManager({
  initialResume,
}: {
  initialResume: ResumeRecord | null;
}) {
  const [resume, setResume] = useState<ResumeRecord | null>(initialResume);
  const [busy, setBusy] = useState(false);
  const [banner, setBanner] = useState<FeedbackMessage | null>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.type !== "application/pdf" && !file.name.toLowerCase().endsWith(".pdf")) {
      setBanner({
        type: "error",
        title: "INVALID FILE TYPE",
        text: "Only PDF (.pdf) resume files are allowed.",
      });
      e.target.value = "";
      return;
    }

    if (file.size === 0 || file.size > MAX_BYTES) {
      setBanner({
        type: "error",
        title: "INVALID FILE SIZE",
        text: "Resume PDF must be 5 MB or smaller.",
      });
      e.target.value = "";
      return;
    }

    setBusy(true);
    setBanner(null);

    const fd = new FormData();
    fd.append("file", file);

    const res = await adminRequest<ResumeRecord>("/api/admin/resume", {
      method: "POST",
      body: fd,
    });

    setBusy(false);
    e.target.value = "";

    if (!res.ok) {
      setBanner({
        type: "error",
        title: "UPLOAD FAILED",
        text: res.error,
      });
      return;
    }

    setResume(res.data);
    setBanner({
      type: "success",
      title: "RESUME PUBLISHED",
      text: "Your PDF resume is uploaded and the public Download Resume button is now active.",
    });
  };

  const handleRemove = async () => {
    if (!resume) return;
    if (
      !window.confirm(
        "Remove the uploaded resume? The public Download Resume button will be hidden."
      )
    ) {
      return;
    }

    setBusy(true);
    setBanner(null);

    const res = await adminRequest<{ removed: boolean }>("/api/admin/resume", {
      method: "DELETE",
    });

    setBusy(false);
    if (!res.ok) {
      setBanner({ type: "error", title: "REMOVE FAILED", text: res.error });
      return;
    }

    setResume(null);
    setBanner({
      type: "success",
      title: "RESUME REMOVED",
      text: "Resume deleted. Public Download Resume button is hidden until a new PDF is uploaded.",
    });
  };

  return (
    <div className={adminStyles.pageStack}>
      <header className={adminStyles.pageHeader}>
        <div>
          <p className={adminStyles.pageEyebrow}>05 / RESUME MANAGEMENT</p>
          <h1 className={adminStyles.pageTitle}>PDF Resume</h1>
          <p className={adminStyles.pageSubtitle}>
            The public Download Resume button remains hidden until a verified PDF
            resume is uploaded here.
          </p>
        </div>
      </header>

      <AdminBanner message={banner} />

      <Surface level={1} padding="lg" className={adminStyles.sectionCard}>
        <div className={adminStyles.rowActions} style={{ justifyContent: "space-between" }}>
          <div>
            <h2 className={adminStyles.cardTitle}>Current Resume Status</h2>
            <p className={adminStyles.cardHint}>
              Accepted format: PDF (.pdf) · Maximum size: 5 MB
            </p>
          </div>
          <span
            className={`${adminStyles.badge} ${
              resume ? adminStyles.badgeAccent : ""
            }`}
          >
            {resume ? "Active on Public Site" : "Not Uploaded (Public CTA Hidden)"}
          </span>
        </div>

        {resume ? (
          <div className={adminStyles.tableList}>
            <div className={adminStyles.tableRow}>
              <div>
                <strong style={{ fontFamily: "var(--font-mono)" }}>
                  {resume.fileName}
                </strong>
                <p className={adminStyles.cardHint}>
                  Size: {formatBytes(resume.fileSizeBytes)} · Uploaded:{" "}
                  {new Date(resume.uploadedAt).toLocaleString()}
                </p>
              </div>
              <div className={adminStyles.rowActions}>
                <ButtonLink
                  href={resume.fileUrl}
                  variant="outline"
                  size="sm"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Preview PDF
                </ButtonLink>
                <Button
                  type="button"
                  variant="text"
                  size="sm"
                  disabled={busy}
                  onClick={handleRemove}
                >
                  Remove
                </Button>
              </div>
            </div>
          </div>
        ) : (
          <div className={adminStyles.emptyState}>
            No resume PDF has been uploaded yet. Upload a PDF below to activate
            the Download Resume action on the homepage.
          </div>
        )}

        <div className={adminStyles.rowActions}>
          <label style={{ cursor: "pointer" }}>
            <input
              type="file"
              accept="application/pdf,.pdf"
              onChange={handleFileChange}
              disabled={busy}
              className="sr-only"
            />
            <span
              style={{
                display: "inline-flex",
                alignItems: "center",
                height: "2.625rem",
                paddingInline: "var(--space-5)",
                borderRadius: "var(--radius-sm)",
                backgroundColor: "var(--accent)",
                color: "var(--accent-fg)",
                border: "1px solid var(--accent-border)",
                fontSize: "var(--text-sm)",
                fontWeight: 600,
              }}
            >
              {busy
                ? "Uploading PDF..."
                : resume
                ? "Replace Resume PDF"
                : "Upload Resume PDF"}
            </span>
          </label>
        </div>
      </Surface>
    </div>
  );
}
