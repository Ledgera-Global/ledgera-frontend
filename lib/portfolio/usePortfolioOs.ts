"use client";
import { useEffect, useState } from "react";
import { fetchJson } from "@/lib/api/client";

import type {
  CapitalAllocation,
  PortfolioCompaniesResponse,
  PortfolioComparison,
  PortfolioListResponse,
  PortfolioMembershipSummary,
  PortfolioOverview,
} from "@/lib/types/portfolioOs";

/**
 * Data loading for the Portfolio OS screens.
 *
 * Kept out of the page components so the loading rules are stated once: every
 * fetch passes a `null` fallback, and `null` is rendered as an explicit failure
 * rather than as an empty portfolio. An empty portfolio and an unreachable
 * backend look identical if you treat a failed load as zero companies, and on a
 * screen that decides where capital goes, that is the one confusion worth
 * designing against.
 */

export interface PortfolioListState {
  portfolios: PortfolioMembershipSummary[];
  loading: boolean;
  failed: boolean;
}

/** The portfolios the caller belongs to. Drives the picker. */
export function usePortfolioList(): PortfolioListState {
  const [portfolios, setPortfolios] = useState<PortfolioMembershipSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const result = await fetchJson<PortfolioListResponse | null>(
        "/api/portfolio",
        null
      );
      if (cancelled) return;
      if (result === null) {
        setFailed(true);
      } else {
        setPortfolios(result.portfolios);
      }
      setLoading(false);
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  return { portfolios, loading, failed };
}

export interface PortfolioDashboardState {
  overview: PortfolioOverview | null;
  companies: PortfolioCompaniesResponse | null;
  allocation: CapitalAllocation | null;
  loading: boolean;
  failed: boolean;
}

/**
 * The three panels of the dashboard for one portfolio, loaded in parallel.
 *
 * All three come from the same scoped company set, so they are fetched together
 * and reported together: a page showing an overview from one portfolio beside a
 * capital allocation from another would be worse than a page showing neither.
 */
export function usePortfolioDashboard(
  portfolioId: string | null
): PortfolioDashboardState {
  const [overview, setOverview] = useState<PortfolioOverview | null>(null);
  const [companies, setCompanies] = useState<PortfolioCompaniesResponse | null>(
    null
  );
  const [allocation, setAllocation] = useState<CapitalAllocation | null>(null);
  const [failed, setFailed] = useState(false);
  const [loadedId, setLoadedId] = useState<string | null>(null);

  useEffect(() => {
    if (!portfolioId) return;
    let isCancelled = false;

    void (async () => {
      const base = `/api/portfolio/${encodeURIComponent(portfolioId)}`;
      const [overviewResult, companiesResult, allocationResult] =
        await Promise.all([
          fetchJson<PortfolioOverview | null>(`${base}/overview`, null),
          fetchJson<PortfolioCompaniesResponse | null>(`${base}/companies`, null),
          fetchJson<CapitalAllocation | null>(`${base}/capital-allocation`, null),
        ]);
      if (isCancelled) return;

      // Stamped with the portfolio the three panels belong to, so a late
      // response cannot be shown under a different portfolio's heading.
      setLoadedId(portfolioId);
      if (
        overviewResult === null ||
        companiesResult === null ||
        allocationResult === null
      ) {
        setFailed(true);
      } else {
        setOverview(overviewResult);
        setCompanies(companiesResult);
        setAllocation(allocationResult);
      }
    })();

    return () => {
      isCancelled = true;
    };
  }, [portfolioId]);

  // The figures are stamped with the portfolio they came from. Clearing state
  // inside the effect would mean a synchronous render pass on every selection
  // change; deriving it means one portfolio's numbers can never be shown under
  // another portfolio's heading while the next load is in flight.
  const isCurrent = loadedId === portfolioId;

  return {
    overview: isCurrent ? overview : null,
    companies: isCurrent ? companies : null,
    allocation: isCurrent ? allocation : null,
    loading: portfolioId === null ? false : !isCurrent,
    failed: isCurrent ? failed : false,
  };
}

/** One comparison matrix for one portfolio. */
export function usePortfolioComparison(portfolioId: string) {
  const [comparison, setComparison] = useState<PortfolioComparison | null>(null);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      setFailed(false);
      const result = await fetchJson<PortfolioComparison | null>(
        `/api/portfolio/${encodeURIComponent(portfolioId)}/comparison`,
        null
      );
      if (cancelled) return;
      if (result === null) {
        setFailed(true);
      } else {
        setComparison(result);
      }
      setLoading(false);
    })();
    return () => {
      cancelled = true;
    };
  }, [portfolioId]);

  return { comparison, loading, failed };
}
