"use client";

import { useEffect } from "react";

/** Last-resort boundary: must render its own html/body (root layout failed). */
export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("[global]", error);
  }, [error]);

  return (
    <html lang="bn">
      <body
        style={{
          margin: 0,
          minHeight: "100vh",
          display: "grid",
          placeItems: "center",
          background: "#f7f3e9",
          color: "#10221e",
          fontFamily: "system-ui, sans-serif",
          padding: "1rem",
        }}
      >
        <main
          style={{
            maxWidth: "32rem",
            border: "2px solid #10221e",
            boxShadow: "6px 6px 0 #10221e",
            background: "#f7f3e9",
            padding: "2rem",
          }}
        >
          <h1 style={{ marginTop: 0 }}>কিছু একটা ভুল হয়েছে</h1>
          <p style={{ lineHeight: 1.7 }}>
            দুঃখিত, পাতাটি লোড করা যায়নি। আবার চেষ্টা করুন — সমস্যা থেকে গেলে
            কিছুক্ষণ পরে ফিরে আসুন।
          </p>
          {error.digest ? <p>ত্রুটি কোড: {error.digest}</p> : null}
          <button
            onClick={reset}
            style={{
              minHeight: "2.75rem",
              border: "2px solid #10221e",
              background: "#b93418",
              color: "#fff",
              fontWeight: 700,
              padding: "0.5rem 1rem",
              cursor: "pointer",
            }}
            type="button"
          >
            আবার চেষ্টা করুন
          </button>
        </main>
      </body>
    </html>
  );
}
