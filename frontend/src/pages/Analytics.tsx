import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { ArrowLeft, MousePointerClick, Loader2 } from "lucide-react";
import { Layout } from "../components/layout/Layout";
import { DailyClicksChart } from "../components/analytics/DailyClicksChart";
import { DistributionChart } from "../components/analytics/DistributionChart";
import { StatCard } from "../components/links/StatCard";
import { getLinkAnalytics } from "../api/analytics.api";
import { LinkAnalytics } from "../types";
import { useToast } from "../hooks/useToast";
import { getApiErrorMessage } from "../api/client";

export function AnalyticsPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [analytics, setAnalytics] = useState<LinkAnalytics | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    (async () => {
      setIsLoading(true);
      try {
        const data = await getLinkAnalytics(id);
        setAnalytics(data);
      } catch (err) {
        showToast(getApiErrorMessage(err), "error");
        navigate("/");
      } finally {
        setIsLoading(false);
      }
    })();
  }, [id, navigate, showToast]);

  if (isLoading) {
    return (
      <Layout>
        <div className="flex h-64 items-center justify-center">
          <Loader2 className="animate-spin text-mint" size={24} />
        </div>
      </Layout>
    );
  }

  if (!analytics) return null;

  return (
    <Layout>
      <button
        onClick={() => navigate("/")}
        className="mb-4 flex items-center gap-1.5 text-sm text-muted hover:text-text"
      >
        <ArrowLeft size={15} />
        Back to dashboard
      </button>

      <div className="mb-6">
        <h1 className="font-display text-2xl font-semibold text-text">
          {analytics.link.title}
        </h1>
        <p className="mt-1 font-mono text-sm text-mint">
          /r/{analytics.link.shortCode}
        </p>
      </div>

      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard
          label="Total Clicks"
          value={analytics.totalClicks}
          icon={<MousePointerClick size={16} />}
          accent="mint"
        />
        <StatCard
          label="Top Referrer"
          value={analytics.topReferrers[0]?.name ?? "—"}
          icon={<MousePointerClick size={16} />}
        />
        <StatCard
          label="Top Country"
          value={analytics.countryDistribution[0]?.name ?? "—"}
          icon={<MousePointerClick size={16} />}
        />
      </div>

      <div className="mb-6 rounded-xl border border-border bg-surface p-5 shadow-card">
        <h2 className="mb-4 font-display text-sm font-semibold text-text">
          Daily clicks
        </h2>
        <DailyClicksChart data={analytics.dailyClicks} />
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="rounded-xl border border-border bg-surface p-5 shadow-card">
          <h2 className="mb-4 font-display text-sm font-semibold text-text">
            Top referrers
          </h2>
          <DistributionChart
            data={analytics.topReferrers}
            emptyLabel="Referrer sources will appear once this link is shared."
          />
        </div>
        <div className="rounded-xl border border-border bg-surface p-5 shadow-card">
          <h2 className="mb-4 font-display text-sm font-semibold text-text">
            Browser distribution
          </h2>
          <DistributionChart
            data={analytics.browserDistribution}
            emptyLabel="Browser data will appear after the first click."
          />
        </div>
        <div className="rounded-xl border border-border bg-surface p-5 shadow-card">
          <h2 className="mb-4 font-display text-sm font-semibold text-text">
            Device distribution
          </h2>
          <DistributionChart
            data={analytics.deviceDistribution}
            emptyLabel="Device data will appear after the first click."
          />
        </div>
        <div className="rounded-xl border border-border bg-surface p-5 shadow-card">
          <h2 className="mb-4 font-display text-sm font-semibold text-text">
            Country distribution
          </h2>
          <DistributionChart
            data={analytics.countryDistribution}
            emptyLabel="Country data will appear after the first click."
          />
        </div>
      </div>
    </Layout>
  );
}
