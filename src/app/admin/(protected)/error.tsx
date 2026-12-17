"use client";

import React from "react";
import { AdminBanner } from "@/components/admin/AdminFeedback";
import adminStyles from "@/components/admin/AdminUI.module.css";
import { Button, ButtonLink } from "@/components/ui/Button";

export default function AdminError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className={adminStyles.pageStack}>
      <AdminBanner
        message={{
          type: "error",
          title: "ADMIN VIEW ERROR",
          text: error.message || "Unable to load this admin section.",
        }}
      />
      <div className={adminStyles.rowActions}>
        <Button variant="primary" size="sm" onClick={reset}>
          Retry Section
        </Button>
        <ButtonLink href="/admin" variant="outline" size="sm">
          Back to Overview
        </ButtonLink>
      </div>
    </div>
  );
}
