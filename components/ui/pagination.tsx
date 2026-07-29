import { ChevronLeft, ChevronRight } from "lucide-react";

export function Pagination({
  page,
  totalPages,
  onChange,
}: {
  page: number;
  totalPages: number;
  onChange: (page: number) => void;
}) {
  const pages = Array.from({ length: totalPages }, (_, index) => index + 1).filter(
    (value) =>
      value === 1 ||
      value === totalPages ||
      Math.abs(value - page) <= 1,
  );

  return (
    <nav className="pagination" aria-label="Pagination">
      <button
        className="page-button"
        onClick={() => onChange(page - 1)}
        disabled={page === 1}
        aria-label="Previous page"
      >
        <ChevronLeft size={17} />
      </button>
      {pages.map((value, index) => {
        const previous = pages[index - 1];
        return (
          <span key={value} style={{ display: "contents" }}>
            {previous && value - previous > 1 ? <span>…</span> : null}
            <button
              className={`page-button ${value === page ? "active" : ""}`}
              onClick={() => onChange(value)}
              aria-current={value === page ? "page" : undefined}
            >
              {value}
            </button>
          </span>
        );
      })}
      <button
        className="page-button"
        onClick={() => onChange(page + 1)}
        disabled={page === totalPages}
        aria-label="Next page"
      >
        <ChevronRight size={17} />
      </button>
    </nav>
  );
}
