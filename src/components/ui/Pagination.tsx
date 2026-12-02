import { ChevronLeft, ChevronRight } from "lucide-react";

export const ITEMS_PER_PAGE = 12;

type PaginationProps = {
  page: number;
  total: number;
  pageSize: number;
  ariaLabel: string;
  onChange: (page: number) => void;
};

function getPaginationItems(page: number, totalPages: number): Array<number | "..."> {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, index) => index + 1);
  }

  if (page <= 3) {
    return [1, 2, 3, 4, "...", totalPages];
  }

  if (page >= totalPages - 2) {
    return [1, "...", totalPages - 3, totalPages - 2, totalPages - 1, totalPages];
  }

  return [1, "...", page - 1, page, page + 1, "...", totalPages];
}

export default function Pagination({
  page,
  total,
  pageSize,
  ariaLabel,
  onChange,
}: PaginationProps) {
  const totalPages = Math.ceil(total / pageSize);

  if (totalPages <= 1) {
    return null;
  }

  return (
    <nav className="destination-pagination" aria-label={ariaLabel}>
      <button
        type="button"
        className="destination-page-button"
        aria-label="Página anterior"
        onClick={() => onChange(Math.max(1, page - 1))}
        disabled={page === 1}
      >
        <ChevronLeft size={18} aria-hidden="true" />
      </button>
      {getPaginationItems(page, totalPages).map((item, index) =>
        item === "..." ? (
          <span
            className="destination-page-ellipsis"
            key={`ellipsis-${index}`}
            aria-hidden="true"
          >
            …
          </span>
        ) : (
          <button
            type="button"
            className="destination-page-button"
            key={item}
            aria-label={`Página ${item}`}
            aria-current={item === page ? "page" : undefined}
            onClick={() => onChange(item)}
          >
            {item}
          </button>
        ),
      )}
      <button
        type="button"
        className="destination-page-button"
        aria-label="Próxima página"
        onClick={() => onChange(Math.min(totalPages, page + 1))}
        disabled={page === totalPages}
      >
        <ChevronRight size={18} aria-hidden="true" />
      </button>
    </nav>
  );
}
