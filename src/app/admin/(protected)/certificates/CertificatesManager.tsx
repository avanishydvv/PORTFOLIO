"use client";

import React, { useEffect, useState } from "react";
import { AdminBanner, type FeedbackMessage } from "@/components/admin/AdminFeedback";
import adminStyles from "@/components/admin/AdminUI.module.css";
import { Surface } from "@/components/layout/Surface";
import { Button } from "@/components/ui/Button";
import { FormField, Input, Textarea } from "@/components/ui/FormField";
import { adminRequest } from "@/lib/services/adminApi";
import type { CertificateRecord } from "@/types/admin";

function createEmptyCertificate(nextOrder: number): CertificateRecord {
  return {
    id: "",
    title: "",
    subtitle: "",
    issuer: "",
    issueDate: "",
    duration: "",
    description: "",
    imageUrl: null,
    storagePath: null,
    sortOrder: nextOrder,
  };
}

export function CertificatesManager({
  initialCertificates,
  fromDatabase,
}: {
  initialCertificates: CertificateRecord[];
  fromDatabase: boolean;
}) {
  const [items, setItems] = useState<CertificateRecord[]>(initialCertificates);
  const [editing, setEditing] = useState<CertificateRecord | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!previewUrl) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setPreviewUrl(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [previewUrl]);
  const [uploading, setUploading] = useState(false);
  const [banner, setBanner] = useState<FeedbackMessage | null>(
    fromDatabase
      ? null
      : {
          type: "info",
          title: "PREFILLED ACHIEVEMENTS",
          text: "Showing NPTEL Elite Certification and Tech Yuva 11.0. Upload real certificate scans and save to persist.",
        }
  );

  const handleUploadImage = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !editing) return;

    setUploading(true);
    setBanner(null);

    const fd = new FormData();
    fd.append("file", file);
    fd.append("folder", "certificates");

    const res = await adminRequest<{ publicUrl: string; storagePath: string }>(
      "/api/admin/upload",
      { method: "POST", body: fd }
    );

    setUploading(false);
    e.target.value = "";

    if (!res.ok) {
      setBanner({ type: "error", title: "IMAGE UPLOAD FAILED", text: res.error });
      return;
    }

    setEditing((prev) =>
      prev
        ? {
            ...prev,
            imageUrl: res.data.publicUrl,
            storagePath: res.data.storagePath,
          }
        : prev
    );
    setBanner({
      type: "success",
      text: "Certificate image uploaded. Click Save Certificate to publish.",
    });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;

    if (!editing.title.trim() || !editing.issuer.trim()) {
      setBanner({
        type: "error",
        text: "Achievement title and issuing organization are required.",
      });
      return;
    }

    setBusy(true);
    setBanner(null);

    const res = await adminRequest<CertificateRecord>("/api/admin/certificates", {
      method: "POST",
      body: JSON.stringify(editing),
    });

    setBusy(false);
    if (!res.ok) {
      setBanner({ type: "error", title: "SAVE FAILED", text: res.error });
      return;
    }

    setItems((prev) => {
      const idx = prev.findIndex((c) => c.id === editing.id || c.id === res.data.id);
      if (idx >= 0) {
        return prev.map((c, i) => (i === idx ? res.data : c));
      }
      return [...prev, res.data];
    });
    setEditing(null);
    setBanner({
      type: "success",
      title: "CERTIFICATE SAVED",
      text: `"${res.data.title}" saved to Supabase.`,
    });
  };

  const handleDelete = async (cert: CertificateRecord) => {
    if (!window.confirm(`Delete certificate "${cert.title}"?`)) return;

    setBusy(true);
    const res = await adminRequest<{ id: string }>(
      `/api/admin/certificates?id=${encodeURIComponent(cert.id)}`,
      { method: "DELETE" }
    );
    setBusy(false);

    if (!res.ok) {
      setBanner({ type: "error", title: "DELETE FAILED", text: res.error });
      return;
    }

    setItems((prev) => prev.filter((c) => c.id !== cert.id));
    setBanner({ type: "success", text: `Deleted "${cert.title}".` });
  };

  const handleMove = async (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= items.length) return;

    const list = [...items];
    const [moved] = list.splice(index, 1);
    list.splice(target, 0, moved);
    const reordered = list.map((item, idx) => ({
      ...item,
      sortOrder: idx + 1,
    }));

    setBusy(true);
    for (const cert of reordered) {
      const res = await adminRequest<CertificateRecord>("/api/admin/certificates", {
        method: "POST",
        body: JSON.stringify(cert),
      });
      if (!res.ok) {
        setBusy(false);
        setBanner({ type: "error", title: "REORDER FAILED", text: res.error });
        return;
      }
    }
    setBusy(false);
    setItems(reordered);
    setBanner({ type: "success", text: "Certificate display order updated." });
  };

  return (
    <div className={adminStyles.pageStack}>
      <header className={adminStyles.pageHeader}>
        <div>
          <p className={adminStyles.pageEyebrow}>04 / CERTIFICATES &amp; ACHIEVEMENTS</p>
          <h1 className={adminStyles.pageTitle}>Certificates &amp; Achievements</h1>
          <p className={adminStyles.pageSubtitle}>
            Upload genuine certificate scans, manage issuing details, and reorder display.
          </p>
        </div>
        <Button
          variant="primary"
          size="md"
          onClick={() => setEditing(createEmptyCertificate(items.length + 1))}
        >
          Add Certificate
        </Button>
      </header>

      <AdminBanner message={banner} />

      <div className={adminStyles.tableList}>
        {items.map((cert, idx) => (
          <div key={cert.id || cert.title} className={adminStyles.tableRow}>
            <div>
              <strong>{cert.title}</strong>
              <p className={adminStyles.cardHint}>
                {cert.issuer} · {cert.issueDate || "Date unset"}
              </p>
            </div>
            <div className={adminStyles.rowActions}>
              {cert.imageUrl ? (
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setPreviewUrl(cert.imageUrl)}
                >
                  View Image
                </Button>
              ) : null}
              <Button
                size="sm"
                variant="outline"
                disabled={busy || idx === 0}
                onClick={() => handleMove(idx, -1)}
              >
                Up
              </Button>
              <Button
                size="sm"
                variant="outline"
                disabled={busy || idx === items.length - 1}
                onClick={() => handleMove(idx, 1)}
              >
                Down
              </Button>
              <Button
                size="sm"
                variant="secondary"
                onClick={() => setEditing({ ...cert })}
              >
                Edit
              </Button>
              <Button
                size="sm"
                variant="text"
                disabled={busy}
                onClick={() => handleDelete(cert)}
              >
                Delete
              </Button>
            </div>
          </div>
        ))}
      </div>

      {editing ? (
        <Surface level={1} padding="lg">
          <form className={adminStyles.sectionCard} onSubmit={handleSave}>
            <div className={adminStyles.rowActions} style={{ justifyContent: "space-between" }}>
              <h2 className={adminStyles.cardTitle}>
                {editing.id ? `Edit: ${editing.title}` : "New Certificate"}
              </h2>
              <Button type="button" variant="text" size="sm" onClick={() => setEditing(null)}>
                Cancel
              </Button>
            </div>

            <div className={adminStyles.gridTwo}>
              <FormField label="Achievement / Certificate Title" required>
                {(props) => (
                  <Input
                    {...props}
                    value={editing.title}
                    onChange={(e) =>
                      setEditing((c) => (c ? { ...c, title: e.target.value } : c))
                    }
                  />
                )}
              </FormField>

              <FormField label="Course / Competition Subtitle">
                {(props) => (
                  <Input
                    {...props}
                    value={editing.subtitle}
                    onChange={(e) =>
                      setEditing((c) => (c ? { ...c, subtitle: e.target.value } : c))
                    }
                  />
                )}
              </FormField>

              <FormField label="Issuing Organization" required>
                {(props) => (
                  <Input
                    {...props}
                    value={editing.issuer}
                    onChange={(e) =>
                      setEditing((c) => (c ? { ...c, issuer: e.target.value } : c))
                    }
                  />
                )}
              </FormField>

              <FormField label="Issue Date / Period">
                {(props) => (
                  <Input
                    {...props}
                    value={editing.issueDate}
                    onChange={(e) =>
                      setEditing((c) => (c ? { ...c, issueDate: e.target.value } : c))
                    }
                  />
                )}
              </FormField>

              <FormField label="Duration (optional)">
                {(props) => (
                  <Input
                    {...props}
                    value={editing.duration}
                    onChange={(e) =>
                      setEditing((c) => (c ? { ...c, duration: e.target.value } : c))
                    }
                  />
                )}
              </FormField>
            </div>

            <FormField label="Description / Result">
              {(props) => (
                <Textarea
                  {...props}
                  value={editing.description}
                  onChange={(e) =>
                    setEditing((c) =>
                      c ? { ...c, description: e.target.value } : c
                    )
                  }
                />
              )}
            </FormField>

            <div>
              <p className={adminStyles.cardHint} style={{ marginBottom: 8 }}>
                Certificate Image Preview
              </p>
              <div className={adminStyles.previewThumb} style={{ marginBottom: 8 }}>
                {editing.imageUrl ? (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    src={editing.imageUrl}
                    alt="Certificate preview"
                    className={adminStyles.previewImg}
                  />
                ) : (
                  <span className={adminStyles.cardHint}>No image uploaded</span>
                )}
              </div>
              <div className={adminStyles.rowActions}>
                <label style={{ cursor: "pointer" }}>
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    onChange={handleUploadImage}
                    disabled={uploading}
                    className="sr-only"
                  />
                  <span className={adminStyles.badge}>
                    {uploading ? "Uploading..." : "Upload Certificate Image"}
                  </span>
                </label>
                {editing.imageUrl ? (
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => setPreviewUrl(editing.imageUrl)}
                  >
                    Full-Size View
                  </Button>
                ) : null}
              </div>
            </div>

            <Button type="submit" variant="primary" size="md" disabled={busy}>
              {busy ? "Saving..." : "Save Certificate"}
            </Button>
          </form>
        </Surface>
      ) : null}

      {previewUrl ? (
        <div
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 70,
            backgroundColor: "rgba(11, 12, 14, 0.85)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "var(--space-4)",
          }}
          onClick={() => setPreviewUrl(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Full certificate view"
            style={{
              maxWidth: "56rem",
              width: "100%",
              backgroundColor: "var(--bg-surface-1)",
              padding: "var(--space-4)",
              borderRadius: "var(--radius-md)",
              border: "1px solid var(--border-strong)",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className={adminStyles.rowActions} style={{ justifyContent: "space-between", marginBottom: 12 }}>
              <strong>Certificate Full-Size View</strong>
              <Button size="sm" variant="outline" onClick={() => setPreviewUrl(null)}>
                Close
              </Button>
            </div>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={previewUrl}
              alt="Full-size certificate"
              style={{ width: "100%", maxHeight: "75dvh", objectFit: "contain" }}
            />
          </div>
        </div>
      ) : null}
    </div>
  );
}
