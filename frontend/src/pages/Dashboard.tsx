import { useCallback, useEffect, useState } from "react";
import {
  Link2,
  MousePointerClick,
  CheckCircle2,
  Clock,
  Plus,
  Search,
} from "lucide-react";
import { Layout } from "../components/layout/Layout";
import { StatCard } from "../components/links/StatCard";
import { LinksTable } from "../components/links/LinksTable";
import { CreateLinkModal } from "../components/links/CreateLinkModal";
import { EditLinkModal } from "../components/links/EditLinkModal";
import { ConfirmDialog } from "../components/ui/ConfirmDialog";
import { Pagination } from "../components/ui/Pagination";
import { Button } from "../components/ui/Button";
import { Input } from "../components/ui/Input";
import { useDebounce } from "../hooks/useDebounce";
import { useToast } from "../hooks/useToast";
import { getApiErrorMessage } from "../api/client";
import { getDashboardStats } from "../api/dashboard.api";
import { listLinks, deleteLink, updateLink } from "../api/links.api";
import {
  DashboardStats,
  Link,
  LinkStatusFilter,
  PaginationMeta,
} from "../types";

const STATUS_TABS: { label: string; value: LinkStatusFilter }[] = [
  { label: "All", value: "all" },
  { label: "Active", value: "active" },
  { label: "Disabled", value: "disabled" },
  { label: "Expired", value: "expired" },
];

export function DashboardPage() {
  const { showToast } = useToast();

  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [links, setLinks] = useState<Link[]>([]);
  const [meta, setMeta] = useState<PaginationMeta>({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 1,
  });
  const [isLoadingLinks, setIsLoadingLinks] = useState(true);
  const [isLoadingStats, setIsLoadingStats] = useState(true);

  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 350);
  const [status, setStatus] = useState<LinkStatusFilter>("all");
  const [page, setPage] = useState(1);

  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [editingLink, setEditingLink] = useState<Link | null>(null);
  const [deletingLink, setDeletingLink] = useState<Link | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const fetchStats = useCallback(async () => {
    setIsLoadingStats(true);
    try {
      const data = await getDashboardStats();
      setStats(data);
    } catch (err) {
      showToast(getApiErrorMessage(err), "error");
    } finally {
      setIsLoadingStats(false);
    }
  }, [showToast]);

  const fetchLinks = useCallback(async () => {
    setIsLoadingLinks(true);
    try {
      const { items, meta: nextMeta } = await listLinks({
        search: debouncedSearch || undefined,
        page,
        limit: 10,
        status,
      });
      setLinks(items);
      setMeta(nextMeta);
    } catch (err) {
      showToast(getApiErrorMessage(err), "error");
    } finally {
      setIsLoadingLinks(false);
    }
  }, [debouncedSearch, page, status, showToast]);

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  useEffect(() => {
    fetchLinks();
  }, [fetchLinks]);

  useEffect(() => {
    setPage(1);
  }, [debouncedSearch, status]);

  async function handleToggleActive(link: Link) {
    try {
      await updateLink(link.id, { isActive: !link.isActive });
      showToast(link.isActive ? "Link disabled" : "Link enabled");
      fetchLinks();
      fetchStats();
    } catch (err) {
      showToast(getApiErrorMessage(err), "error");
    }
  }

  async function handleConfirmDelete() {
    if (!deletingLink) return;
    setIsDeleting(true);
    try {
      await deleteLink(deletingLink.id);
      showToast("Link deleted");
      setDeletingLink(null);
      fetchLinks();
      fetchStats();
    } catch (err) {
      showToast(getApiErrorMessage(err), "error");
    } finally {
      setIsDeleting(false);
    }
  }

  function handleLinkMutated() {
    fetchLinks();
    fetchStats();
  }

  return (
    <Layout>
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-semibold text-text">
            Dashboard
          </h1>
          <p className="mt-1 text-sm text-muted">
            Create, monitor, and manage your campaign links.
          </p>
        </div>
        <Button onClick={() => setIsCreateOpen(true)}>
          <Plus size={16} />
          New link
        </Button>
      </div>

      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Total Links"
          value={stats?.totalLinks ?? 0}
          icon={<Link2 size={16} />}
          isLoading={isLoadingStats}
        />
        <StatCard
          label="Total Clicks"
          value={stats?.totalClicks ?? 0}
          icon={<MousePointerClick size={16} />}
          accent="mint"
          isLoading={isLoadingStats}
        />
        <StatCard
          label="Active Links"
          value={stats?.activeLinks ?? 0}
          icon={<CheckCircle2 size={16} />}
          accent="mint"
          isLoading={isLoadingStats}
        />
        <StatCard
          label="Expired Links"
          value={stats?.expiredLinks ?? 0}
          icon={<Clock size={16} />}
          accent="amber"
          isLoading={isLoadingStats}
        />
      </div>

      <div className="rounded-xl border border-border bg-surface shadow-card">
        <div className="flex flex-col gap-3 border-b border-border p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative w-full sm:max-w-xs">
            <Search
              size={15}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-muted"
            />
            <Input
              placeholder="Search by title or URL"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9"
            />
          </div>
          <div className="flex gap-1 rounded-lg bg-bg p-1">
            {STATUS_TABS.map((tab) => (
              <button
                key={tab.value}
                onClick={() => setStatus(tab.value)}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                  status === tab.value
                    ? "bg-surface text-text"
                    : "text-muted hover:text-text"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <LinksTable
          links={links}
          isLoading={isLoadingLinks}
          onEdit={setEditingLink}
          onDelete={setDeletingLink}
          onToggleActive={handleToggleActive}
        />

        {links.length > 0 && <Pagination meta={meta} onPageChange={setPage} />}
      </div>

      <CreateLinkModal
        isOpen={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        onCreated={handleLinkMutated}
      />

      <EditLinkModal
        isOpen={!!editingLink}
        link={editingLink}
        onClose={() => setEditingLink(null)}
        onUpdated={handleLinkMutated}
      />

      <ConfirmDialog
        isOpen={!!deletingLink}
        title="Delete this link?"
        description={`"${deletingLink?.title}" will be removed from your dashboard. This can't be undone from the UI.`}
        confirmLabel="Delete"
        isLoading={isDeleting}
        onConfirm={handleConfirmDelete}
        onClose={() => setDeletingLink(null)}
      />
    </Layout>
  );
}
