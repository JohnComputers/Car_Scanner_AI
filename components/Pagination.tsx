import Link from "next/link";
import { Icon } from "./Icon";

export function Pagination({
  basePath,
  params,
  page,
  pageCount,
  total,
  pageSize,
}: {
  basePath: string;
  params: Record<string, string | undefined>;
  page: number;
  pageCount: number;
  total: number;
  pageSize: number;
}) {
  if (pageCount <= 1) {
    return (
      <div className="mono-label px-1 py-2">
        {total.toLocaleString()} result{total === 1 ? "" : "s"}
      </div>
    );
  }
  const href = (p: number) => {
    const sp = new URLSearchParams();
    for (const [k, v] of Object.entries(params)) if (v) sp.set(k, v);
    sp.set("page", String(p));
    return `${basePath}?${sp.toString()}`;
  };
  const from = (page - 1) * pageSize + 1;
  const to = Math.min(total, page * pageSize);

  return (
    <div className="flex items-center justify-between gap-3 py-1">
      <span className="mono-label">
        {from.toLocaleString()}–{to.toLocaleString()} of {total.toLocaleString()}
      </span>
      <div className="flex items-center gap-1.5">
        {page > 1 ? (
          <Link href={href(page - 1)} className="btn px-2.5 py-1.5">
            <Icon name="ChevronLeft" size={14} />
          </Link>
        ) : (
          <span className="btn cursor-not-allowed px-2.5 py-1.5 opacity-40">
            <Icon name="ChevronLeft" size={14} />
          </span>
        )}
        <span className="mono-label px-2">
          {page} / {pageCount}
        </span>
        {page < pageCount ? (
          <Link href={href(page + 1)} className="btn px-2.5 py-1.5">
            <Icon name="ChevronRight" size={14} />
          </Link>
        ) : (
          <span className="btn cursor-not-allowed px-2.5 py-1.5 opacity-40">
            <Icon name="ChevronRight" size={14} />
          </span>
        )}
      </div>
    </div>
  );
}
