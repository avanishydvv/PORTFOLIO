import assert from "node:assert/strict";
import test from "node:test";
import type { User } from "@supabase/supabase-js";
import { checkRateLimit } from "@/lib/rateLimit";
import { sanitizeHttpUrl, validateFileSignature } from "@/lib/security";
import { serializeJsonLd } from "@/lib/seo";
import {
  getDefaultCertificates,
  getDefaultProfile,
  getDefaultProjects,
  getDefaultSkills,
  getDefaultSocialLinks,
} from "@/lib/services/defaults";
import { isAdminUser } from "@/lib/supabase/roles";

test("sanitizeHttpUrl allows http/https and rejects unsafe protocols", () => {
  assert.equal(sanitizeHttpUrl("https://github.com/avanishydvv"), "https://github.com/avanishydvv");
  assert.equal(sanitizeHttpUrl("http://localhost:3000"), "http://localhost:3000/");
  assert.equal(sanitizeHttpUrl("javascript:alert(1)"), null);
  assert.equal(sanitizeHttpUrl("data:text/html,<script>alert(1)</script>"), null);
  assert.equal(sanitizeHttpUrl("not-a-url"), null);
  assert.equal(sanitizeHttpUrl(""), null);
});

test("validateFileSignature enforces real magic bytes for PNG, JPEG, WEBP, PDF", () => {
  assert.equal(
    validateFileSignature(new Uint8Array([0x25, 0x50, 0x44, 0x46, 0x2d]), "pdf"),
    true
  );
  assert.equal(
    validateFileSignature(new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d]), "png"),
    true
  );
  assert.equal(
    validateFileSignature(new Uint8Array([0xff, 0xd8, 0xff, 0xe0]), "jpeg"),
    true
  );
  assert.equal(
    validateFileSignature(
      new Uint8Array([0x52, 0x49, 0x46, 0x46, 0, 0, 0, 0, 0x57, 0x45, 0x42, 0x50]),
      "webp"
    ),
    true
  );
  // Spoofed text file claiming to be PDF or PNG
  assert.equal(
    validateFileSignature(new Uint8Array([0x3c, 0x73, 0x63, 0x72]), "pdf"),
    false
  );
  assert.equal(
    validateFileSignature(new Uint8Array([0x3c, 0x73, 0x63, 0x72]), "png"),
    false
  );
});

test("checkRateLimit allows within quota and blocks overflow", () => {
  const key = `test-ip-${Date.now()}`;
  for (let i = 0; i < 3; i++) {
    assert.equal(checkRateLimit(key, 3, 60_000).allowed, true);
  }
  const blocked = checkRateLimit(key, 3, 60_000);
  assert.equal(blocked.allowed, false);
  assert.ok(blocked.retryAfterSeconds >= 1);
});

test("isAdminUser trusts app_metadata.role only and ignores user_metadata", () => {
  const realAdmin = {
    id: "1",
    app_metadata: { role: "admin" },
    user_metadata: {},
  } as unknown as User;

  const spoofedUser = {
    id: "2",
    app_metadata: { role: "user" },
    user_metadata: { role: "admin" },
  } as unknown as User;

  assert.equal(isAdminUser(realAdmin), true);
  assert.equal(isAdminUser(spoofedUser), false);
  assert.equal(isAdminUser(null), false);
});

test("serializeJsonLd escapes script closing characters", () => {
  const output = serializeJsonLd({ name: "</script><script>alert(1)</script>" });
  assert.equal(output.includes("</script>"), false);
  assert.equal(output.includes("\\u003c/script>"), true);
});

test("default portfolio records match verified content accuracy rules", () => {
  const profile = getDefaultProfile();
  assert.equal(profile.name, "Avanish Yadav");
  assert.equal(profile.email, "avanishydvv@gmail.com");

  const skillNames = getDefaultSkills().map((s) => s.name);
  assert.deepEqual(skillNames, [
    "C",
    "C++",
    "Java",
    "JavaScript",
    "HTML5",
    "CSS3",
    "Tailwind CSS",
    "Git",
    "GitHub",
  ]);

  const projects = getDefaultProjects();
  assert.equal(projects.length, 3);

  const jeevanPlus = projects.find((p) => p.slug === "jeevan-plus");
  assert.ok(jeevanPlus);
  assert.equal(
    JSON.stringify(jeevanPlus).toLowerCase().includes("blood donation"),
    false
  );
  assert.equal(
    jeevanPlus.technicalAccuracyNote.toLowerCase().includes("rule-based"),
    true
  );

  const timeArena = projects.find((p) => p.slug === "time-arena");
  assert.ok(timeArena);
  assert.equal(
    timeArena.technicalAccuracyNote.toLowerCase().includes("localstorage"),
    true
  );

  const jeevanSetu = projects.find((p) => p.slug === "jeevan-setu");
  assert.ok(jeevanSetu);
  assert.equal(jeevanSetu.liveDemoUrl, null);
  assert.equal(
    Boolean(jeevanSetu.disclaimer?.toLowerCase().includes("clinical judgment")),
    true
  );

  assert.equal(getDefaultCertificates().length, 2);
  assert.equal(getDefaultSocialLinks().length, 7);
});
