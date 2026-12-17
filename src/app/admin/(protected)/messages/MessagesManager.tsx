"use client";

import React, { useState } from "react";
import { AdminBanner, type FeedbackMessage } from "@/components/admin/AdminFeedback";
import adminStyles from "@/components/admin/AdminUI.module.css";
import { Surface } from "@/components/layout/Surface";
import { Button, ButtonLink } from "@/components/ui/Button";
import { adminRequest } from "@/lib/services/adminApi";
import type { ContactMessageRecord } from "@/types/admin";

export function MessagesManager({
  initialMessages,
  schemaReady,
}: {
  initialMessages: ContactMessageRecord[];
  schemaReady: boolean;
}) {
  const [messages, setMessages] =
    useState<ContactMessageRecord[]>(initialMessages);
  const [filterUnread, setFilterUnread] = useState(false);
  const [activeId, setActiveId] = useState<string | null>(
    initialMessages[0]?.id ?? null
  );
  const [busy, setBusy] = useState(false);
  const [banner, setBanner] = useState<FeedbackMessage | null>(
    schemaReady
      ? null
      : {
          type: "info",
          title: "CONTACT TABLE NOT INITIALIZED",
          text: "Run supabase/schema.sql in Supabase to enable storing and reading contact messages.",
        }
  );

  const visibleMessages = filterUnread
    ? messages.filter((m) => !m.isRead)
    : messages;
  const activeMessage =
    messages.find((m) => m.id === activeId) ?? visibleMessages[0] ?? null;

  const handleToggleRead = async (msg: ContactMessageRecord) => {
    setBusy(true);
    setBanner(null);

    const res = await adminRequest<{ id: string; isRead: boolean }>(
      "/api/admin/messages",
      {
        method: "PATCH",
        body: JSON.stringify({ id: msg.id, isRead: !msg.isRead }),
      }
    );

    setBusy(false);
    if (!res.ok) {
      setBanner({ type: "error", title: "UPDATE FAILED", text: res.error });
      return;
    }

    setMessages((prev) =>
      prev.map((m) => (m.id === msg.id ? { ...m, isRead: !msg.isRead } : m))
    );
  };

  const handleDelete = async (msg: ContactMessageRecord) => {
    if (!window.confirm(`Delete message from ${msg.senderName}?`)) return;

    setBusy(true);
    setBanner(null);

    const res = await adminRequest<{ id: string }>(
      `/api/admin/messages?id=${encodeURIComponent(msg.id)}`,
      { method: "DELETE" }
    );

    setBusy(false);
    if (!res.ok) {
      setBanner({ type: "error", title: "DELETE FAILED", text: res.error });
      return;
    }

    setMessages((prev) => prev.filter((m) => m.id !== msg.id));
    if (activeId === msg.id) setActiveId(null);
    setBanner({ type: "success", text: "Message deleted." });
  };

  const unreadCount = messages.filter((m) => !m.isRead).length;

  return (
    <div className={adminStyles.pageStack}>
      <header className={adminStyles.pageHeader}>
        <div>
          <p className={adminStyles.pageEyebrow}>07 / CONTACT INBOX</p>
          <h1 className={adminStyles.pageTitle}>Contact Messages</h1>
          <p className={adminStyles.pageSubtitle}>
            {messages.length} total · {unreadCount} unread
          </p>
        </div>

        <div className={adminStyles.rowActions}>
          <Button
            size="sm"
            variant={!filterUnread ? "primary" : "outline"}
            onClick={() => setFilterUnread(false)}
          >
            All ({messages.length})
          </Button>
          <Button
            size="sm"
            variant={filterUnread ? "primary" : "outline"}
            onClick={() => setFilterUnread(true)}
          >
            Unread ({unreadCount})
          </Button>
        </div>
      </header>

      <AdminBanner message={banner} />

      {visibleMessages.length === 0 ? (
        <div className={adminStyles.emptyState}>
          {filterUnread
            ? "No unread messages."
            : "No contact messages have been submitted yet."}
        </div>
      ) : (
        <div className={adminStyles.gridTwo}>
          <div className={adminStyles.tableList}>
            {visibleMessages.map((msg) => (
              <button
                key={msg.id}
                type="button"
                className={adminStyles.tableRow}
                style={{
                  textAlign: "left",
                  width: "100%",
                  backgroundColor:
                    activeMessage?.id === msg.id
                      ? "var(--bg-surface-2)"
                      : "transparent",
                }}
                onClick={() => setActiveId(msg.id)}
              >
                <div>
                  <strong>{msg.senderName}</strong>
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
              </button>
            ))}
          </div>

          {activeMessage ? (
            <Surface level={1} padding="lg" className={adminStyles.sectionCard}>
              <div className={adminStyles.rowActions} style={{ justifyContent: "space-between" }}>
                <div>
                  <h2 className={adminStyles.cardTitle}>
                    {activeMessage.subject || "No Subject"}
                  </h2>
                  <p className={adminStyles.cardHint}>
                    From {activeMessage.senderName} ({activeMessage.senderEmail})
                  </p>
                  <p className={adminStyles.cardHint}>
                    Received: {new Date(activeMessage.createdAt).toLocaleString()}
                  </p>
                </div>
                <span
                  className={`${adminStyles.badge} ${
                    !activeMessage.isRead ? adminStyles.badgeAccent : ""
                  }`}
                >
                  {activeMessage.isRead ? "Read" : "Unread"}
                </span>
              </div>

              <div
                style={{
                  padding: "var(--space-4)",
                  borderRadius: "var(--radius-sm)",
                  border: "1px solid var(--border-subtle)",
                  backgroundColor: "var(--bg-surface-2)",
                  whiteSpace: "pre-wrap",
                  fontSize: "var(--text-sm)",
                  lineHeight: "var(--leading-normal)",
                }}
              >
                {activeMessage.message}
              </div>

              <div className={adminStyles.rowActions}>
                <ButtonLink
                  href={`mailto:${activeMessage.senderEmail}?subject=${encodeURIComponent(
                    `Re: ${activeMessage.subject || "Portfolio Inquiry"}`
                  )}`}
                  variant="primary"
                  size="sm"
                >
                  Reply via Email
                </ButtonLink>
                <Button
                  size="sm"
                  variant="outline"
                  disabled={busy}
                  onClick={() => handleToggleRead(activeMessage)}
                >
                  {activeMessage.isRead ? "Mark Unread" : "Mark Read"}
                </Button>
                <Button
                  size="sm"
                  variant="text"
                  disabled={busy}
                  onClick={() => handleDelete(activeMessage)}
                >
                  Delete
                </Button>
              </div>
            </Surface>
          ) : null}
        </div>
      )}
    </div>
  );
}
