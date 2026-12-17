"use client";

import React, { useState } from "react";
import { AdminBanner, type FeedbackMessage } from "@/components/admin/AdminFeedback";
import adminStyles from "@/components/admin/AdminUI.module.css";
import { Surface } from "@/components/layout/Surface";
import { Button } from "@/components/ui/Button";
import { FormField, Input, Textarea } from "@/components/ui/FormField";
import { adminRequest } from "@/lib/services/adminApi";
import type { AdminProjectRow } from "@/lib/services/adminRepositories";

function createBlankProject(nextOrder: number): AdminProjectRow {
  const index = String(nextOrder).padStart(2, "0");
  return {
    id: `draft-${Date.now()}`,
    slug: "",
    order: nextOrder,
    featured: false,
    visible: true,
    index,
    title: "",
    fullTitle: "",
    category: "Web Application",
    statusLabel: "In Development",
    visualMotif: "organ-grid",
    shortDescription: "",
    overview: "",
    problemStatement: "",
    solution: "",
    solutionDecisions: [],
    frontHighlights: [],
    backFeatures: [],
    featureGroups: [],
    currentStack: [{ layer: "Core Stack", technologies: [] }],
    technicalAccuracyNote: "",
    contextSpecs: [],
    learningAndContribution: [],
    githubUrl: "",
    liveDemoUrl: null,
    thumbnailStem: "",
    expectedThumbnailPath: "",
    screenshotSlots: [],
    thumbnailUrl: null,
    thumbnailStoragePath: null,
    screenshots: [],
  };
}

export function ProjectsManager({
  initialProjects,
  fromDatabase,
}: {
  initialProjects: AdminProjectRow[];
  fromDatabase: boolean;
}) {
  const [projects, setProjects] = useState<AdminProjectRow[]>(initialProjects);
  const [selected, setSelected] = useState<AdminProjectRow | null>(null);
  const [techInput, setTechInput] = useState("");
  const [featuresInput, setFeaturesInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [banner, setBanner] = useState<FeedbackMessage | null>(
    fromDatabase
      ? null
      : {
          type: "info",
          title: "PREFILLED VERIFIED PROJECTS",
          text: "Showing Jeevan Plus, Time Arena, and JeevanSetu from Part 3. Saving edits writes them to Supabase.",
        }
  );

  const openEditor = (proj: AdminProjectRow) => {
    setSelected({ ...proj });
    setTechInput(
      proj.currentStack.flatMap((l) => l.technologies).join(", ")
    );
    setFeaturesInput(proj.backFeatures.join("\n"));
    setBanner(null);
  };

  const handleThumbnailUpload = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];
    if (!file || !selected) return;

    setUploading(true);
    setBanner(null);

    const fd = new FormData();
    fd.append("file", file);
    fd.append("folder", `projects/${selected.slug || "draft"}`);

    const res = await adminRequest<{ publicUrl: string; storagePath: string }>(
      "/api/admin/upload",
      { method: "POST", body: fd }
    );

    setUploading(false);
    event.target.value = "";

    if (!res.ok) {
      setBanner({ type: "error", title: "THUMBNAIL UPLOAD FAILED", text: res.error });
      return;
    }

    setSelected((prev) =>
      prev
        ? {
            ...prev,
            thumbnailUrl: res.data.publicUrl,
            thumbnailStoragePath: res.data.storagePath,
          }
        : prev
    );
    setBanner({
      type: "success",
      text: "Thumbnail uploaded. Save project to persist.",
    });
  };

  const handleScreenshotUpload = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];
    if (!file || !selected) return;

    setUploading(true);
    setBanner(null);

    const fd = new FormData();
    fd.append("file", file);
    fd.append("folder", `projects/${selected.slug || "draft"}/gallery`);

    const res = await adminRequest<{ publicUrl: string; storagePath: string }>(
      "/api/admin/upload",
      { method: "POST", body: fd }
    );

    setUploading(false);
    event.target.value = "";

    if (!res.ok) {
      setBanner({ type: "error", title: "SCREENSHOT UPLOAD FAILED", text: res.error });
      return;
    }

    setSelected((prev) =>
      prev
        ? {
            ...prev,
            screenshots: [
              ...prev.screenshots,
              {
                id: `shot-${Date.now()}`,
                caption: file.name.replace(/\.[^.]+$/, ""),
                url: res.data.publicUrl,
                storagePath: res.data.storagePath,
              },
            ],
          }
        : prev
    );
    setBanner({
      type: "success",
      text: "Screenshot added. Save project to persist.",
    });
  };

  const handleSaveProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selected) return;

    const normalizedSlug = selected.slug
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9-]+/g, "-")
      .replace(/^-|-$/g, "");

    if (!selected.title.trim() || !normalizedSlug || !selected.githubUrl.trim()) {
      setBanner({
        type: "error",
        text: "Title, URL slug, and GitHub URL are required.",
      });
      return;
    }

    const parsedTech = techInput
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);
    const parsedFeatures = featuresInput
      .split("\n")
      .map((f) => f.trim())
      .filter(Boolean);

    const updatedProject: AdminProjectRow = {
      ...selected,
      slug: normalizedSlug,
      frontHighlights: parsedTech.slice(0, 4),
      backFeatures: parsedFeatures,
      currentStack:
        selected.currentStack.length > 0
          ? [
              {
                layer: selected.currentStack[0].layer,
                technologies: parsedTech,
              },
              ...selected.currentStack.slice(1),
            ]
          : [{ layer: "Core Stack", technologies: parsedTech }],
    };

    setBusy(true);
    setBanner(null);

    const res = await adminRequest<AdminProjectRow>("/api/admin/projects", {
      method: "PUT",
      body: JSON.stringify(updatedProject),
    });

    setBusy(false);
    if (!res.ok) {
      setBanner({ type: "error", title: "SAVE PROJECT FAILED", text: res.error });
      return;
    }

    setProjects((prev) => {
      const exists = prev.some((p) => p.slug === res.data.slug);
      return exists
        ? prev.map((p) => (p.slug === res.data.slug ? res.data : p))
        : [...prev, res.data];
    });
    setSelected(res.data);
    setBanner({
      type: "success",
      title: "PROJECT SAVED",
      text: `${res.data.title} saved to Supabase.`,
    });
  };

  const handleDelete = async (proj: AdminProjectRow) => {
    if (!window.confirm(`Delete project "${proj.title}"? This cannot be undone.`)) {
      return;
    }

    setBusy(true);
    const res = await adminRequest<{ id: string }>(
      `/api/admin/projects?id=${encodeURIComponent(proj.id)}`,
      { method: "DELETE" }
    );
    setBusy(false);

    if (!res.ok) {
      setBanner({ type: "error", title: "DELETE FAILED", text: res.error });
      return;
    }

    setProjects((prev) => prev.filter((p) => p.id !== proj.id));
    if (selected?.id === proj.id) setSelected(null);
    setBanner({ type: "success", text: `Deleted "${proj.title}".` });
  };

  const handleMoveOrder = async (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= projects.length) return;

    const list = [...projects];
    const [moved] = list.splice(index, 1);
    list.splice(target, 0, moved);
    const reordered = list.map((p, i) => ({
      ...p,
      order: i + 1,
      index: String(i + 1).padStart(2, "0"),
    }));

    setBusy(true);
    for (const item of reordered) {
      const res = await adminRequest<AdminProjectRow>("/api/admin/projects", {
        method: "PUT",
        body: JSON.stringify(item),
      });
      if (!res.ok) {
        setBusy(false);
        setBanner({ type: "error", title: "REORDER FAILED", text: res.error });
        return;
      }
    }
    setBusy(false);
    setProjects(reordered);
    setBanner({ type: "success", text: "Project display order updated." });
  };

  return (
    <div className={adminStyles.pageStack}>
      <header className={adminStyles.pageHeader}>
        <div>
          <p className={adminStyles.pageEyebrow}>03 / PROJECTS CRUD</p>
          <h1 className={adminStyles.pageTitle}>Projects Management</h1>
          <p className={adminStyles.pageSubtitle}>
            Manage project details, visibility, featured state, display order,
            and uploaded screenshots.
          </p>
        </div>
        <Button
          variant="primary"
          size="md"
          onClick={() => openEditor(createBlankProject(projects.length + 1))}
        >
          Add Project
        </Button>
      </header>

      <AdminBanner message={banner} />

      <div className={adminStyles.tableList}>
        {projects.map((proj, idx) => (
          <div key={proj.slug || proj.id} className={adminStyles.tableRow}>
            <div>
              <div className={adminStyles.rowActions}>
                <span className={adminStyles.badge}>{proj.index}</span>
                <strong>{proj.title}</strong>
                {proj.featured ? (
                  <span className={`${adminStyles.badge} ${adminStyles.badgeAccent}`}>
                    Featured
                  </span>
                ) : null}
                <span className={adminStyles.badge}>
                  {proj.visible ? "Visible" : "Hidden"}
                </span>
              </div>
              <p className={adminStyles.cardHint} style={{ marginTop: 4 }}>
                /projects/{proj.slug} · {proj.statusLabel}
              </p>
            </div>

            <div className={adminStyles.rowActions}>
              <Button
                size="sm"
                variant="outline"
                disabled={busy || idx === 0}
                onClick={() => handleMoveOrder(idx, -1)}
              >
                Up
              </Button>
              <Button
                size="sm"
                variant="outline"
                disabled={busy || idx === projects.length - 1}
                onClick={() => handleMoveOrder(idx, 1)}
              >
                Down
              </Button>
              <Button
                size="sm"
                variant="secondary"
                onClick={() => openEditor(proj)}
              >
                Edit
              </Button>
              <Button
                size="sm"
                variant="text"
                disabled={busy}
                onClick={() => handleDelete(proj)}
              >
                Delete
              </Button>
            </div>
          </div>
        ))}
      </div>

      {selected ? (
        <Surface level={1} padding="lg">
          <form className={adminStyles.sectionCard} onSubmit={handleSaveProject}>
            <div className={adminStyles.rowActions} style={{ justifyContent: "space-between" }}>
              <h2 className={adminStyles.cardTitle}>
                {selected.title ? `Edit: ${selected.title}` : "New Project"}
              </h2>
              <Button
                type="button"
                variant="text"
                size="sm"
                onClick={() => setSelected(null)}
              >
                Close Editor
              </Button>
            </div>

            <div className={adminStyles.gridTwo}>
              <FormField label="Project Title" required>
                {(props) => (
                  <Input
                    {...props}
                    value={selected.title}
                    onChange={(e) =>
                      setSelected((p) => (p ? { ...p, title: e.target.value } : p))
                    }
                  />
                )}
              </FormField>

              <FormField label="URL Slug" required hint="e.g., jeevan-plus">
                {(props) => (
                  <Input
                    {...props}
                    value={selected.slug}
                    onChange={(e) =>
                      setSelected((p) => (p ? { ...p, slug: e.target.value } : p))
                    }
                  />
                )}
              </FormField>

              <FormField label="Full Title">
                {(props) => (
                  <Input
                    {...props}
                    value={selected.fullTitle}
                    onChange={(e) =>
                      setSelected((p) =>
                        p ? { ...p, fullTitle: e.target.value } : p
                      )
                    }
                  />
                )}
              </FormField>

              <FormField label="Category">
                {(props) => (
                  <Input
                    {...props}
                    value={selected.category}
                    onChange={(e) =>
                      setSelected((p) =>
                        p ? { ...p, category: e.target.value } : p
                      )
                    }
                  />
                )}
              </FormField>

              <FormField label="Status Label">
                {(props) => (
                  <Input
                    {...props}
                    value={selected.statusLabel}
                    onChange={(e) =>
                      setSelected((p) =>
                        p ? { ...p, statusLabel: e.target.value } : p
                      )
                    }
                  />
                )}
              </FormField>

              <FormField label="GitHub Repository URL" required>
                {(props) => (
                  <Input
                    {...props}
                    type="url"
                    value={selected.githubUrl}
                    onChange={(e) =>
                      setSelected((p) =>
                        p ? { ...p, githubUrl: e.target.value } : p
                      )
                    }
                  />
                )}
              </FormField>

              <FormField label="Live Demo URL (optional)">
                {(props) => (
                  <Input
                    {...props}
                    type="url"
                    placeholder="https://..."
                    value={selected.liveDemoUrl ?? ""}
                    onChange={(e) =>
                      setSelected((p) =>
                        p
                          ? {
                              ...p,
                              liveDemoUrl: e.target.value || null,
                            }
                          : p
                      )
                    }
                  />
                )}
              </FormField>

              <FormField
                label="Technologies (comma-separated)"
                hint="Displayed on card and stack section"
              >
                {(props) => (
                  <Input
                    {...props}
                    value={techInput}
                    onChange={(e) => setTechInput(e.target.value)}
                  />
                )}
              </FormField>
            </div>

            <div className={adminStyles.rowActions}>
              <label className={adminStyles.checkboxRow}>
                <input
                  type="checkbox"
                  className={adminStyles.checkbox}
                  checked={selected.featured}
                  onChange={(e) =>
                    setSelected((p) =>
                      p ? { ...p, featured: e.target.checked } : p
                    )
                  }
                />
                <span>Featured project</span>
              </label>

              <label className={adminStyles.checkboxRow}>
                <input
                  type="checkbox"
                  className={adminStyles.checkbox}
                  checked={selected.visible}
                  onChange={(e) =>
                    setSelected((p) =>
                      p ? { ...p, visible: e.target.checked } : p
                    )
                  }
                />
                <span>Visible on public portfolio</span>
              </label>
            </div>

            <FormField label="Short Description">
              {(props) => (
                <Textarea
                  {...props}
                  value={selected.shortDescription}
                  onChange={(e) =>
                    setSelected((p) =>
                      p ? { ...p, shortDescription: e.target.value } : p
                    )
                  }
                />
              )}
            </FormField>

            <FormField label="Project Overview">
              {(props) => (
                <Textarea
                  {...props}
                  value={selected.overview}
                  onChange={(e) =>
                    setSelected((p) => (p ? { ...p, overview: e.target.value } : p))
                  }
                />
              )}
            </FormField>

            <FormField label="Key Features (one per line)">
              {(props) => (
                <Textarea
                  {...props}
                  value={featuresInput}
                  onChange={(e) => setFeaturesInput(e.target.value)}
                />
              )}
            </FormField>

            <div className={adminStyles.gridTwo}>
              <div>
                <p className={adminStyles.cardHint} style={{ marginBottom: 8 }}>
                  Project Thumbnail
                </p>
                <div className={adminStyles.previewThumb} style={{ marginBottom: 8 }}>
                  {selected.thumbnailUrl ? (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img
                      src={selected.thumbnailUrl}
                      alt={`${selected.title} thumbnail`}
                      className={adminStyles.previewImg}
                    />
                  ) : (
                    <span className={adminStyles.cardHint}>No thumbnail uploaded</span>
                  )}
                </div>
                <label style={{ cursor: "pointer" }}>
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    onChange={handleThumbnailUpload}
                    disabled={uploading}
                    className="sr-only"
                  />
                  <span className={adminStyles.badge}>
                    {uploading ? "Uploading..." : "Upload Thumbnail"}
                  </span>
                </label>
              </div>

              <div>
                <p className={adminStyles.cardHint} style={{ marginBottom: 8 }}>
                  Gallery Screenshots ({selected.screenshots.length})
                </p>
                <label style={{ cursor: "pointer" }}>
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    onChange={handleScreenshotUpload}
                    disabled={uploading}
                    className="sr-only"
                  />
                  <span className={adminStyles.badge}>
                    {uploading ? "Uploading..." : "Add Screenshot"}
                  </span>
                </label>
                {selected.screenshots.length > 0 ? (
                  <div className={adminStyles.rowActions} style={{ marginTop: 10 }}>
                    {selected.screenshots.map((shot) => (
                      <div key={shot.id} style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={shot.url}
                          alt={shot.caption}
                          style={{
                            width: 96,
                            height: 60,
                            objectFit: "cover",
                            borderRadius: 4,
                            border: "1px solid var(--border-default)",
                          }}
                        />
                        <button
                          type="button"
                          className={adminStyles.cardHint}
                          onClick={() =>
                            setSelected((p) =>
                              p
                                ? {
                                    ...p,
                                    screenshots: p.screenshots.filter(
                                      (s) => s.id !== shot.id
                                    ),
                                  }
                                : p
                            )
                          }
                        >
                          Remove
                        </button>
                      </div>
                    ))}
                  </div>
                ) : null}
              </div>
            </div>

            <div className={adminStyles.rowActions}>
              <Button type="submit" variant="primary" size="md" disabled={busy}>
                {busy ? "Saving..." : "Save Project"}
              </Button>
            </div>
          </form>
        </Surface>
      ) : null}
    </div>
  );
}
