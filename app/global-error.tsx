"use client";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="en">
      <body>
        <main className="page-main">
          <section className="section">
            <div className="container">
              <div className="empty-state">
                <div>
                  <p className="eyebrow">SkillSwap</p>
                  <h1>We could not render this page.</h1>
                  <p>Please try once more. A refresh is also safe.</p>
                  <button
                    className="btn btn-primary"
                    type="button"
                    onClick={reset}
                  >
                    Try again
                  </button>
                </div>
              </div>
            </div>
          </section>
        </main>
      </body>
    </html>
  );
}
