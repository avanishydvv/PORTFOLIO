"use client";

import React, { useState } from "react";
import { AdminBanner, type FeedbackMessage } from "@/components/admin/AdminFeedback";
import adminStyles from "@/components/admin/AdminUI.module.css";
import { Surface } from "@/components/layout/Surface";
import { Button } from "@/components/ui/Button";
import { FormField, Input } from "@/components/ui/FormField";
import { adminRequest } from "@/lib/services/adminApi";
import type { SkillCategory, SkillRecord } from "@/types/admin";

const CATEGORIES: SkillCategory[] = [
  "Programming Languages",
  "Frontend",
  "Tools",
];

export function SkillsManager({
  initialSkills,
  fromDatabase,
}: {
  initialSkills: SkillRecord[];
  fromDatabase: boolean;
}) {
  const [skills, setSkills] = useState<SkillRecord[]>(initialSkills);
  const [newName, setNewName] = useState("");
  const [newCategory, setNewCategory] = useState<SkillCategory>(
    "Programming Languages"
  );
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState("");
  const [editCategory, setEditCategory] = useState<SkillCategory>(
    "Programming Languages"
  );
  const [busy, setBusy] = useState(false);
  const [banner, setBanner] = useState<FeedbackMessage | null>(
    fromDatabase
      ? null
      : {
          type: "info",
          title: "INITIAL SKILLS PREFILLED",
          text: "Showing your confirmed initial skills. Adding, editing, or reordering will sync them into Supabase.",
        }
  );

  const handleAddSkill = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) {
      setBanner({ type: "error", text: "Enter a skill name before adding." });
      return;
    }

    setBusy(true);
    setBanner(null);

    const res = await adminRequest<SkillRecord>("/api/admin/skills", {
      method: "POST",
      body: JSON.stringify({
        name: newName.trim(),
        category: newCategory,
        sortOrder: skills.length + 1,
      }),
    });

    setBusy(false);
    if (!res.ok) {
      setBanner({ type: "error", title: "ADD FAILED", text: res.error });
      return;
    }

    const reloadRes = await adminRequest<{ skills: SkillRecord[] }>(
      "/api/admin/skills"
    );
    if (reloadRes.ok) {
      setSkills(reloadRes.data.skills);
    } else {
      setSkills((prev) => [...prev, res.data]);
    }
    setNewName("");
    setBanner({
      type: "success",
      title: "SKILL ADDED",
      text: `"${res.data.name}" saved to ${res.data.category}.`,
    });
  };

  const handleSaveEdit = async (skill: SkillRecord) => {
    if (!editName.trim()) {
      setBanner({ type: "error", text: "Skill name cannot be empty." });
      return;
    }

    setBusy(true);
    setBanner(null);

    if (skill.id.startsWith("seed-skill-")) {
      const seedRes = await adminRequest<SkillRecord[]>("/api/admin/skills", {
        method: "PATCH",
        body: JSON.stringify({ action: "seed" }),
      });
      if (!seedRes.ok) {
        setBusy(false);
        setBanner({ type: "error", title: "SYNC FAILED", text: seedRes.error });
        return;
      }
      const target = seedRes.data.find((s) => s.sortOrder === skill.sortOrder);
      if (!target) {
        setBusy(false);
        return;
      }
      skill = target;
    }

    const res = await adminRequest<SkillRecord>("/api/admin/skills", {
      method: "PUT",
      body: JSON.stringify({
        id: skill.id,
        name: editName.trim(),
        category: editCategory,
        sortOrder: skill.sortOrder,
      }),
    });

    setBusy(false);
    if (!res.ok) {
      setBanner({ type: "error", title: "UPDATE FAILED", text: res.error });
      return;
    }

    setSkills((prev) => prev.map((s) => (s.id === res.data.id ? res.data : s)));
    setEditingId(null);
    setBanner({ type: "success", title: "SKILL UPDATED", text: "Changes saved." });
  };

  const handleDelete = async (skill: SkillRecord) => {
    if (!window.confirm(`Delete skill "${skill.name}"?`)) return;

    setBusy(true);
    setBanner(null);

    const res = await adminRequest<{ id: string }>(
      `/api/admin/skills?id=${encodeURIComponent(skill.id)}`,
      { method: "DELETE" }
    );

    setBusy(false);
    if (!res.ok) {
      setBanner({ type: "error", title: "DELETE FAILED", text: res.error });
      return;
    }

    setSkills((prev) => prev.filter((s) => s.id !== skill.id));
    setBanner({ type: "success", text: `Deleted "${skill.name}".` });
  };

  const handleMove = async (index: number, direction: -1 | 1) => {
    const targetIdx = index + direction;
    if (targetIdx < 0 || targetIdx >= skills.length) return;

    const reordered = [...skills];
    const [moved] = reordered.splice(index, 1);
    reordered.splice(targetIdx, 0, moved);
    const updated = reordered.map((item, idx) => ({
      ...item,
      sortOrder: idx + 1,
    }));

    setBusy(true);
    const res = await adminRequest<SkillRecord[]>("/api/admin/skills", {
      method: "PATCH",
      body: JSON.stringify({ orderedIds: updated }),
    });
    setBusy(false);

    if (!res.ok) {
      setBanner({ type: "error", title: "REORDER FAILED", text: res.error });
      return;
    }

    setSkills(updated);
    setBanner({ type: "success", text: "Skill order saved." });
  };

  return (
    <div className={adminStyles.pageStack}>
      <header className={adminStyles.pageHeader}>
        <div>
          <p className={adminStyles.pageEyebrow}>02 / SKILLS CRUD</p>
          <h1 className={adminStyles.pageTitle}>Skills Management</h1>
          <p className={adminStyles.pageSubtitle}>
            Add, edit, categorize, reorder, or remove verified technical skills.
          </p>
        </div>
      </header>

      <AdminBanner message={banner} />

      <Surface level={1} padding="lg">
        <form className={adminStyles.gridThree} onSubmit={handleAddSkill}>
          <FormField label="New Skill Name" required>
            {(props) => (
              <Input
                {...props}
                placeholder="e.g., TypeScript"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                disabled={busy}
              />
            )}
          </FormField>

          <FormField label="Category">
            {(props) => (
              <select
                id={props.id}
                className={adminStyles.select}
                value={newCategory}
                onChange={(e) => setNewCategory(e.target.value as SkillCategory)}
                disabled={busy}
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            )}
          </FormField>

          <div style={{ display: "flex", alignItems: "flex-end" }}>
            <Button type="submit" variant="primary" size="md" disabled={busy}>
              Add Skill
            </Button>
          </div>
        </form>
      </Surface>

      <div className={adminStyles.tableList}>
        {skills.map((skill, idx) => {
          const isEditing = editingId === skill.id;
          return (
            <div key={skill.id} className={adminStyles.tableRow}>
              {isEditing ? (
                <div className={adminStyles.rowActions} style={{ flex: 1 }}>
                  <Input
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    style={{ maxWidth: "14rem" }}
                    aria-label="Edit skill name"
                  />
                  <select
                    className={adminStyles.select}
                    style={{ maxWidth: "14rem" }}
                    value={editCategory}
                    onChange={(e) =>
                      setEditCategory(e.target.value as SkillCategory)
                    }
                    aria-label="Edit skill category"
                  >
                    {CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                  <Button
                    size="sm"
                    variant="primary"
                    disabled={busy}
                    onClick={() => handleSaveEdit(skill)}
                  >
                    Save
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => setEditingId(null)}
                  >
                    Cancel
                  </Button>
                </div>
              ) : (
                <>
                  <div>
                    <strong style={{ fontFamily: "var(--font-mono)" }}>
                      {skill.name}
                    </strong>{" "}
                    <span className={adminStyles.badge}>{skill.category}</span>
                  </div>
                  <div className={adminStyles.rowActions}>
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={busy || idx === 0}
                      onClick={() => handleMove(idx, -1)}
                      aria-label={`Move ${skill.name} up`}
                    >
                      Up
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={busy || idx === skills.length - 1}
                      onClick={() => handleMove(idx, 1)}
                      aria-label={`Move ${skill.name} down`}
                    >
                      Down
                    </Button>
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => {
                        setEditingId(skill.id);
                        setEditName(skill.name);
                        setEditCategory(skill.category);
                      }}
                    >
                      Edit
                    </Button>
                    <Button
                      size="sm"
                      variant="text"
                      disabled={busy}
                      onClick={() => handleDelete(skill)}
                    >
                      Delete
                    </Button>
                  </div>
                </>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
