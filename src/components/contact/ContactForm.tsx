"use client";

import React, { useState } from "react";
import { Button } from "@/components/ui/Button";
import { FormField, Input, Textarea } from "@/components/ui/FormField";
import styles from "./ContactForm.module.css";

interface ContactValues {
  name: string;
  email: string;
  subject: string;
  message: string;
  website: string; // Honeypot field
}

type ContactErrors = Partial<Record<keyof ContactValues, string>>;

export interface ContactFormProps {
  recipientEmail: string;
  onSubmitValidated?: (values: ContactValues) => Promise<void> | void;
}

const INITIAL_VALUES: ContactValues = {
  name: "",
  email: "",
  subject: "",
  message: "",
  website: "",
};

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validateForm(values: ContactValues): ContactErrors {
  const errors: ContactErrors = {};

  if (!values.name.trim()) {
    errors.name = "Please enter your name.";
  } else if (values.name.trim().length < 2) {
    errors.name = "Name must be at least 2 characters.";
  }

  if (!values.email.trim()) {
    errors.email = "Please enter your email address.";
  } else if (!EMAIL_PATTERN.test(values.email.trim())) {
    errors.email = "Please enter a valid email address.";
  }

  if (!values.subject.trim()) {
    errors.subject = "Please include a short subject.";
  } else if (values.subject.trim().length < 3) {
    errors.subject = "Subject must be at least 3 characters.";
  }

  if (!values.message.trim()) {
    errors.message = "Please enter your message.";
  } else if (values.message.trim().length < 10) {
    errors.message = "Message must be at least 10 characters.";
  }

  return errors;
}

/**
 * Reusable contact form with client-side validation, Supabase API submission,
 * and honest mailto fallback when database persistence is awaiting setup.
 */
export function ContactForm({
  recipientEmail,
  onSubmitValidated,
}: ContactFormProps) {
  const [values, setValues] = useState<ContactValues>(INITIAL_VALUES);
  const [errors, setErrors] = useState<ContactErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [statusBanner, setStatusBanner] = useState<{
    mode: "saved" | "fallback";
    values: ContactValues;
    detail: string;
  } | null>(null);

  const handleChange =
    (field: keyof ContactValues) =>
    (
      event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
    ) => {
      const nextValue = event.target.value;
      setValues((prev) => ({ ...prev, [field]: nextValue }));
      if (errors[field]) {
        setErrors((prev) => ({ ...prev, [field]: undefined }));
      }
      if (statusBanner) {
        setStatusBanner(null);
      }
    };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const validationErrors = validateForm(values);

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      setStatusBanner(null);
      return;
    }

    setErrors({});
    setSubmitting(true);

    try {
      if (onSubmitValidated) {
        await onSubmitValidated(values);
      }

      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });

      const payload = (await response.json()) as {
        ok?: boolean;
        error?: string;
        data?: { received?: boolean; emailNotification?: string };
      };

      if (response.ok && payload.ok) {
        const emailNote =
          payload.data?.emailNotification === "sent"
            ? " An email notification was also sent."
            : "";
        setStatusBanner({
          mode: "saved",
          values,
          detail: `Your message has been stored securely in Avanish's inbox.${emailNote}`,
        });
        setValues(INITIAL_VALUES);
        return;
      }

      setStatusBanner({
        mode: "fallback",
        values,
        detail:
          payload.error ??
          "Backend contact storage is awaiting database setup. Use the pre-filled email link below.",
      });
    } catch {
      setStatusBanner({
        mode: "fallback",
        values,
        detail:
          "Unable to reach the contact endpoint right now. Use the pre-filled email link below.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const mailtoHref = statusBanner
    ? `mailto:${recipientEmail}?subject=${encodeURIComponent(
        statusBanner.values.subject
      )}&body=${encodeURIComponent(
        `From: ${statusBanner.values.name} (${statusBanner.values.email})\n\n${statusBanner.values.message}`
      )}`
    : `mailto:${recipientEmail}`;

  return (
    <form className={styles.form} onSubmit={handleSubmit} noValidate>
      {/* Hidden honeypot field for basic automated spam filtering */}
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          left: "-9999px",
          width: 1,
          height: 1,
          overflow: "hidden",
        }}
      >
        <label htmlFor="contact-website-trap">Website</label>
        <input
          id="contact-website-trap"
          type="text"
          name="website"
          tabIndex={-1}
          autoComplete="off"
          value={values.website}
          onChange={handleChange("website")}
        />
      </div>

      <div className={styles.rowTwoCol}>
        <FormField label="Name" required error={errors.name}>
          {(props) => (
            <Input
              {...props}
              name="name"
              autoComplete="name"
              placeholder="Your name"
              value={values.name}
              onChange={handleChange("name")}
              disabled={submitting}
            />
          )}
        </FormField>

        <FormField label="Email" required error={errors.email}>
          {(props) => (
            <Input
              {...props}
              type="email"
              name="email"
              autoComplete="email"
              placeholder="you@example.com"
              value={values.email}
              onChange={handleChange("email")}
              disabled={submitting}
            />
          )}
        </FormField>
      </div>

      <FormField label="Subject" required error={errors.subject}>
        {(props) => (
          <Input
            {...props}
            name="subject"
            placeholder="Internship, project collaboration, or inquiry"
            value={values.subject}
            onChange={handleChange("subject")}
            disabled={submitting}
          />
        )}
      </FormField>

      <FormField
        label="Message"
        required
        error={errors.message}
        hint="Minimum 10 characters."
      >
        {(props) => (
          <Textarea
            {...props}
            name="message"
            placeholder="Write your message here..."
            value={values.message}
            onChange={handleChange("message")}
            disabled={submitting}
          />
        )}
      </FormField>

      {statusBanner ? (
        <div
          className={styles.feedbackBanner}
          role="status"
          aria-live="polite"
        >
          <span className={styles.feedbackTitle}>
            {statusBanner.mode === "saved"
              ? "MESSAGE SENT"
              : "FORM VALIDATED — BACKEND PENDING"}
          </span>
          <p className={styles.feedbackText}>{statusBanner.detail}</p>
          {statusBanner.mode === "fallback" ? (
            <a href={mailtoHref} className={styles.feedbackLink}>
              Open pre-filled email to {recipientEmail}
            </a>
          ) : null}
        </div>
      ) : null}

      <div className={styles.footerRow}>
        <span className={styles.note}>
          Direct email: {recipientEmail}
        </span>
        <Button type="submit" variant="primary" size="md" disabled={submitting}>
          {submitting ? "Sending..." : "Send Message"}
        </Button>
      </div>
    </form>
  );
}
