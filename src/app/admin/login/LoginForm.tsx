"use client";

import { useRouter } from "next/navigation";
import React, { useState } from "react";
import { AdminBanner, type FeedbackMessage } from "@/components/admin/AdminFeedback";
import { Button } from "@/components/ui/Button";
import { FormField, Input } from "@/components/ui/FormField";
import { cn } from "@/lib/cn";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import styles from "./page.module.css";

interface LoginFormProps {
  supabaseConfigured: boolean;
  initialErrorCode?: string;
  redirectTarget?: string;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function LoginForm({
  supabaseConfigured,
  initialErrorCode,
  redirectTarget,
}: LoginFormProps) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<{
    email?: string;
    password?: string;
  }>({});

  const initialBanner: FeedbackMessage | null =
    initialErrorCode === "forbidden"
      ? {
          type: "error",
          title: "ACCESS DENIED",
          text: "Your account does not have server-controlled admin privileges (app_metadata.role = 'admin').",
        }
      : initialErrorCode === "unconfigured"
      ? {
          type: "info",
          title: "SUPABASE SETUP REQUIRED",
          text: "Configure Supabase environment variables to enable admin sign-in.",
        }
      : null;

  const [banner, setBanner] = useState<FeedbackMessage | null>(initialBanner);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const errors: { email?: string; password?: string } = {};
    if (!email.trim() || !EMAIL_PATTERN.test(email.trim())) {
      errors.email = "Enter a valid administrator email address.";
    }
    if (!password || password.length < 6) {
      errors.password = "Enter your password (minimum 6 characters).";
    }

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    setFieldErrors({});
    setBanner(null);

    const supabase = createSupabaseBrowserClient();
    if (!supabase) {
      setBanner({
        type: "error",
        title: "SUPABASE NOT CONFIGURED",
        text: "NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY must be configured in .env.local.",
      });
      return;
    }

    setLoading(true);
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (error || !data.user) {
        setBanner({
          type: "error",
          title: "AUTHENTICATION FAILED",
          text: error?.message ?? "Invalid email or password.",
        });
        return;
      }

      if (data.user.app_metadata?.role !== "admin") {
        await supabase.auth.signOut();
        setBanner({
          type: "error",
          title: "UNAUTHORIZED ROLE",
          text: "This account is authenticated but lacks app_metadata.role = 'admin'.",
        });
        return;
      }

      const safeNext =
        redirectTarget && redirectTarget.startsWith("/admin")
          ? redirectTarget
          : "/admin";
      router.replace(safeNext);
      router.refresh();
    } catch (err) {
      setBanner({
        type: "error",
        title: "SIGN-IN ERROR",
        text:
          err instanceof Error
            ? err.message
            : "Unable to complete sign-in request.",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.card}>
      <div className={styles.header}>
        <span className={styles.eyebrowRow}>
          <span className={styles.dot} aria-hidden="true" />
          <span>ADMINISTRATION · SUPABASE AUTH</span>
        </span>
        <h1 className={styles.title}>Admin Sign In</h1>
        <p className={styles.subtitle}>
          Sign in with an authorized administrator account to manage portfolio
          content, media assets, and contact messages.
        </p>
      </div>

      <AdminBanner message={banner} />

      <form className={styles.form} onSubmit={handleSubmit} noValidate>
        <FormField label="Admin Email" required error={fieldErrors.email}>
          {(props) => (
            <Input
              {...props}
              type="email"
              name="email"
              autoComplete="email"
              placeholder="admin@domain.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={loading}
            />
          )}
        </FormField>

        <FormField label="Password" required error={fieldErrors.password}>
          {(props) => (
            <div className={styles.passwordWrap}>
              <Input
                {...props}
                type={showPassword ? "text" : "password"}
                name="password"
                autoComplete="current-password"
                placeholder="Enter password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={loading}
                className={cn(styles.passwordInput)}
              />
              <button
                type="button"
                className={styles.togglePassword}
                onClick={() => setShowPassword((prev) => !prev)}
                aria-pressed={showPassword}
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? "Hide" : "Show"}
              </button>
            </div>
          )}
        </FormField>

        <Button type="submit" variant="primary" size="md" disabled={loading}>
          {loading ? "Authenticating..." : "Sign In to Dashboard"}
        </Button>
      </form>

      {!supabaseConfigured ? (
        <div className={styles.configNote}>
          <span className={styles.configTitle}>
            REQUIRED ENVIRONMENT VARIABLES (.env.local)
          </span>
          <p>
            No fake login is enabled. Add your Supabase project credentials and
            run <code>supabase/schema.sql</code> to unlock admin access:
          </p>
          <ul className={styles.envList}>
            <li>NEXT_PUBLIC_SUPABASE_URL</li>
            <li>NEXT_PUBLIC_SUPABASE_ANON_KEY</li>
            <li>SUPABASE_SERVICE_ROLE_KEY (server-only)</li>
          </ul>
        </div>
      ) : null}
    </div>
  );
}
