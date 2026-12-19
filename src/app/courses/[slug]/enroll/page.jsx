"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import courses from "@/data/courses.json";
import styles from "./enroll.module.css";
import { useState } from "react";

export default function EnrollPage({ params }) {
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const routeParams = useParams();
  const routeSlug = routeParams?.slug;
  const slug =
    typeof routeSlug === "string"
      ? routeSlug
      : Array.isArray(routeSlug)
        ? routeSlug[0]
        : params?.slug;

  if (!slug) {
    return (
      <main className={styles.wrapper}>
        <div className={styles.container}>
          <p className={styles.muted}>Loading course…</p>
        </div>
      </main>
    );
  }
  const course = courses.find((c) => c.slug === slug);
  if (!course) return <main className={styles.wrapper}><div className={styles.container}><p className={styles.muted}>Course not found.</p></div></main>;

  const thumbnailPath = course.img || `/courseThumbnail/${course.slug}.jpg`;

  return (
    <main className={styles.wrapper}>
      <div className={styles.container}>
        <div className={styles.breadcrumbs}>
          <Link href="/courses">Courses</Link>
          <span>/</span>
          <Link href={`/courses/${course.slug}`}>{course.title}</Link>
          <span>/</span>
          <span>Enroll</span>
        </div>

        <div className={styles.grid}>
          <section className={styles.formCard}>
            <h1>Enroll in {course.title}</h1>
            <p className={styles.subtext}>Fill in your details and our team will reach out with the next steps.</p>
            <form
              className={styles.form}
              onSubmit={async (e) => {
                e.preventDefault();
                setError("");
                setSubmitted(false);

                const form = e.currentTarget;
                const formData = new FormData(form);
                const name = String(formData.get("name") || "").trim();
                const email = String(formData.get("email") || "").trim();
                const phone = String(formData.get("phone") || "").trim();
                const goal = String(formData.get("goal") || "").trim();
                const notes = String(formData.get("notes") || "").trim();

                if (!name || !email || !phone) {
                  setError("Please fill name, phone and email.");
                  return;
                }

                const payload = {
                  name,
                  email,
                  phone,
                  // Keep same shape as popup form so the existing Google Sheet mapping works.
                  interest: course.title,
                  // Extra metadata (Apps Script can store/ignore as configured)
                  source: "enroll",
                  courseSlug: course.slug,
                  courseTitle: course.title,
                  goal,
                  notes,
                };

                try {
                  setSubmitting(true);
                  const response = await fetch("/api/submit-demo", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify(payload),
                  });

                  if (!response.ok) {
                    setError("Failed to submit enrollment. Try again later.");
                    return;
                  }

                  setSubmitted(true);
                  form.reset();
                } catch {
                  setError("Failed to submit enrollment. Try again later.");
                } finally {
                  setSubmitting(false);
                }
              }}
            >
              <label>
                Full name
                <input type="text" name="name" placeholder="Your name" required />
              </label>
              <label>
                Email
                <input type="email" name="email" placeholder="you@example.com" required />
              </label>
              <label>
                Phone number
                <input type="tel" name="phone" placeholder="+91 98765 43210" required />
              </label>
              <label>
                What do you want to achieve?
                <textarea name="goal" rows={3} placeholder="Describe your goals"></textarea>
              </label>
              <label>
                Additional notes
                <textarea name="notes" rows={3} placeholder="Anything else we should know?" />
              </label>
              <button type="submit" className={styles.submitButton} disabled={submitting}>
                {submitting ? "Submitting…" : "Submit enrollment"}
              </button>
              <p className={styles.muted}>
                {submitted
                  ? "Thanks! We will reach out soon."
                  : error
                    ? error
                    : "By submitting, you agree to be contacted about this course."}
              </p>
            </form>
          </section>

          <aside className={styles.priceCard}>
            <div className={styles.cardThumbnail}>
              <img src={thumbnailPath} alt={course.title} className={styles.cardImage} />
            </div>

            <div className={styles.compactInfo}>
              <div className={styles.infoRow}>
                <span className={styles.infoLabel}>Duration</span>
                <span className={styles.infoValue}>{course.duration} months</span>
              </div>
              <div className={styles.infoRow}>
                <span className={styles.infoLabel}>Rating</span>
                <span className={styles.infoValue}>⭐ {course.rating} ({course.ratingsCount})</span>
              </div>
              <div className={styles.infoRow}>
                <span className={styles.infoLabel}>Instructor</span>
                <span className={styles.infoValue}>{course.author}</span>
              </div>
            </div>

            <div className={styles.divider}></div>


            <div className={styles.includes}>
              <h3 className={styles.includesTitle}>This course includes:</h3>
              <ul className={styles.includesList}>
                <li>
                  <svg className={styles.includeIcon} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
                  </svg>
                  <span>Lifetime access</span>
                </li>
                <li>
                  <svg className={styles.includeIcon} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                    <polyline points="14 2 14 8 20 8" />
                  </svg>
                  <span>Certificate of completion</span>
                </li>
                <li>
                  <svg className={styles.includeIcon} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                    <circle cx="9" cy="7" r="4" />
                  </svg>
                  <span>Mentor support</span>
                </li>
              </ul>
            </div>

            <Link href={`/courses/${course.slug}`} className={styles.backLink}>← Back to course</Link>
          </aside>
        </div>
      </div>
    </main>
  );
}
