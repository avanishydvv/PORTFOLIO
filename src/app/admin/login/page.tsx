import type { Metadata } from "next";
import NextLink from "next/link";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { LoginForm } from "./LoginForm";
import styles from "./page.module.css";

export const metadata: Metadata = {
  title: "Admin Sign In — Avanish Yadav",
  description: "Protected portfolio administration login.",
};

export default async function AdminLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; next?: string }>;
}) {
  const params = await searchParams;
  const supabaseConfigured = isSupabaseConfigured();

  return (
    <div className={styles.wrapper}>
      <header className={styles.topNav}>
        <NextLink href="/" className={styles.backLink}>
          <span aria-hidden="true">&larr;</span>
          <span>Back to Portfolio</span>
        </NextLink>
        <ThemeToggle />
      </header>

      <div className={styles.center}>
        <LoginForm
          supabaseConfigured={supabaseConfigured}
          initialErrorCode={params.error}
          redirectTarget={params.next}
        />
      </div>

      <p className={styles.footerNote}>
        Protected by Supabase Auth &amp; server-controlled{" "}
        <code>app_metadata.role</code>.
      </p>
    </div>
  );
}
