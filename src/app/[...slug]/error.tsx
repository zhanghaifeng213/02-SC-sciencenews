"use client";

export default function ErrorPage({ reset }: { reset: () => void }) {
  return <main style={{ minHeight: "70vh", display: "grid", placeItems: "center", padding: 24, textAlign: "center" }}>
    <div><h1>Science News is temporarily unavailable</h1><p style={{ margin: "14px 0" }}>The source content service did not respond. Please try again.</p><button onClick={reset} style={{ padding: "10px 18px" }}>Try again</button></div>
  </main>;
}
