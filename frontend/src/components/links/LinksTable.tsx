import { useNavigate } from "react-router-dom";
import {
  Copy,
  Pencil,
  Power,
  PowerOff,
  Trash2,
  BarChart3,
  Link2Off,
} from "lucide-react";
import { Link } from "../../types";
import { Badge } from "../ui/Badge";
import { Skeleton } from "../ui/Skeleton";
import { EmptyState } from "../ui/EmptyState";
import {
  copyToClipboard,
  formatDate,
  isLinkExpired,
  truncate,
} from "../../lib/utils";
import { useToast } from "../../hooks/useToast";

interface LinksTableProps {
  links: Link[];
  isLoading: boolean;
  onEdit: (link: Link) => void;
  onDelete: (link: Link) => void;
  onToggleActive: (link: Link) => void;
}

function statusFor(link: Link): "active" | "disabled" | "expired" {
  if (isLinkExpired(link.expiresAt)) return "expired";
  if (!link.isActive) return "disabled";
  return "active";
}

interface RowActionsProps {
  link: Link;
  onCopy: (link: Link) => void;
  onEdit: (link: Link) => void;
  onDelete: (link: Link) => void;
  onToggleActive: (link: Link) => void;
}

function RowActions({
  link,
  onCopy,
  onEdit,
  onDelete,
  onToggleActive,
}: RowActionsProps) {
  const navigate = useNavigate();
  return (
    <div className="flex items-center gap-1">
      <button
        title="Copy short URL"
        onClick={() => onCopy(link)}
        className="rounded-md p-2 text-muted hover:bg-surface hover:text-text sm:p-1.5"
      >
        <Copy size={16} />
      </button>
      <button
        title="View analytics"
        onClick={() => navigate(`/analytics/${link.id}`)}
        className="rounded-md p-2 text-muted hover:bg-surface hover:text-text sm:p-1.5"
      >
        <BarChart3 size={16} />
      </button>
      <button
        title="Edit"
        onClick={() => onEdit(link)}
        className="rounded-md p-2 text-muted hover:bg-surface hover:text-text sm:p-1.5"
      >
        <Pencil size={16} />
      </button>
      <button
        title={link.isActive ? "Disable" : "Enable"}
        onClick={() => onToggleActive(link)}
        className="rounded-md p-2 text-muted hover:bg-surface hover:text-text sm:p-1.5"
      >
        {link.isActive ? <PowerOff size={16} /> : <Power size={16} />}
      </button>
      <button
        title="Delete"
        onClick={() => onDelete(link)}
        className="rounded-md p-2 text-muted hover:bg-danger/10 hover:text-danger sm:p-1.5"
      >
        <Trash2 size={16} />
      </button>
    </div>
  );
}

export function LinksTable({
  links,
  isLoading,
  onEdit,
  onDelete,
  onToggleActive,
}: LinksTableProps) {
  const { showToast } = useToast();

  async function handleCopy(link: Link) {
    const ok = await copyToClipboard(link.shortUrl);
    showToast(
      ok ? "Short URL copied" : "Couldn't copy — copy it manually",
      ok ? "success" : "error",
    );
  }

  if (isLoading) {
    return (
      <div className="divide-y divide-border">
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="flex items-center gap-4 px-4 py-4 sm:px-5">
            <Skeleton className="h-4 w-24 sm:w-40" />
            <Skeleton className="hidden h-4 w-56 sm:block" />
            <Skeleton className="h-4 w-16 sm:w-28" />
          </div>
        ))}
      </div>
    );
  }

  if (links.length === 0) {
    return (
      <EmptyState
        icon={<Link2Off size={22} />}
        title="No links yet"
        description="Create your first short link to start tracking clicks and campaign performance."
      />
    );
  }

  return (
    <>
      {/* Mobile: stacked cards (below sm breakpoint) */}
      <div className="divide-y divide-border sm:hidden">
        {links.map((link) => {
          const status = statusFor(link);
          return (
            <div key={link.id} className="flex flex-col gap-3 px-4 py-4">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium text-text">
                    {truncate(link.title, 28)}
                  </p>
                  <a
                    href={link.originalUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="block truncate text-xs text-muted hover:text-mint hover:underline"
                  >
                    {truncate(link.originalUrl, 40)}
                  </a>
                </div>
                <Badge variant={status}>
                  {status[0].toUpperCase() + status.slice(1)}
                </Badge>
              </div>

              <div className="flex items-center justify-between gap-2 font-mono text-xs text-mint">
                <span className="truncate">
                  {link.shortUrl.replace(/^https?:\/\//, "")}
                </span>
              </div>

              <div className="flex items-center justify-between text-xs text-muted">
                <span>{link.clickCount} clicks</span>
                <span>Created {formatDate(link.createdAt)}</span>
              </div>

              <div className="flex justify-end border-t border-border pt-2">
                <RowActions
                  link={link}
                  onCopy={handleCopy}
                  onEdit={onEdit}
                  onDelete={onDelete}
                  onToggleActive={onToggleActive}
                />
              </div>
            </div>
          );
        })}
      </div>

      {/* Desktop / tablet: table (sm and up) */}
      <div className="hidden overflow-x-auto sm:block">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border text-left text-xs uppercase tracking-wide text-muted">
              <th className="px-5 py-3 font-medium">Title</th>
              <th className="px-5 py-3 font-medium">Original URL</th>
              <th className="px-5 py-3 font-medium">Short URL</th>
              <th className="px-5 py-3 font-medium">Status</th>
              <th className="px-5 py-3 font-medium text-right">Clicks</th>
              <th className="px-5 py-3 font-medium">Created</th>
              <th className="px-5 py-3 font-medium text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {links.map((link) => {
              const status = statusFor(link);
              return (
                <tr
                  key={link.id}
                  className="hover:bg-surfaceHover/60 transition-colors"
                >
                  <td className="px-5 py-4 font-medium text-text">
                    {truncate(link.title, 32)}
                  </td>
                  <td className="px-5 py-4 text-muted">
                    <a
                      href={link.originalUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="hover:text-mint hover:underline"
                    >
                      {truncate(link.originalUrl, 42)}
                    </a>
                  </td>
                  <td className="px-5 py-4 font-mono text-xs text-mint">
                    {link.shortUrl.replace(/^https?:\/\//, "")}
                  </td>
                  <td className="px-5 py-4">
                    <Badge variant={status}>
                      {status[0].toUpperCase() + status.slice(1)}
                    </Badge>
                  </td>
                  <td className="px-5 py-4 text-right font-medium text-text">
                    {link.clickCount}
                  </td>
                  <td className="px-5 py-4 text-muted">
                    {formatDate(link.createdAt)}
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex justify-end">
                      <RowActions
                        link={link}
                        onCopy={handleCopy}
                        onEdit={onEdit}
                        onDelete={onDelete}
                        onToggleActive={onToggleActive}
                      />
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </>
  );
}
