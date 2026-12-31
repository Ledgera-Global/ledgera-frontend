"use client";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";

type Location = {
  id: string;
  name: string;
  address: string | null;
  _count?: {
    technicians: number;
    jobs: number;
  };
};

type LocationSwitcherProps = {
  companyId: string;
};

export default function LocationSwitcher({ companyId }: LocationSwitcherProps) {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();

  const currentLocationId = searchParams.get("locationId");
  const [locations, setLocations] = useState<Location[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      if (companyId === "companyA") {
        // Demo mode - show a single location
        setLocations([{ id: "", name: "All locations", address: null }]);
        setLoading(false);
        return;
      }
      try {
        const token = sessionStorage.getItem("ledgera_auth")
          ? JSON.parse(sessionStorage.getItem("ledgera_auth")!).token
          : null;
        const headers: Record<string, string> = { "content-type": "application/json" };
        if (token) headers["authorization"] = `Bearer ${token}`;

        // Same-origin proxy. `connect-src 'self'` in vercel.json blocks a
        // direct call to the backend origin, which is why this switcher always
        // fell back to "All locations" in production. The token still travels
        // as `authorization`; the proxy forwards it and the backend remains the
        // gate on who may read these locations.
        const res = await fetch(`/api/locations/${encodeURIComponent(companyId)}`, {
          headers,
        });
        if (!res.ok) throw new Error("Failed to load locations");
        const json = await res.json();
        if (!cancelled) {
          setLocations([
            { id: "", name: "All locations", address: null },
            ...json.locations,
          ]);
        }
      } catch {
        if (!cancelled) {
          setLocations([{ id: "", name: "All locations", address: null }]);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    load();
    return () => { cancelled = true; };
  }, [companyId]);

  const activeLocation = currentLocationId
    ? locations.find((l) => l.id === currentLocationId)
    : locations[0];

  function selectLocation(locationId: string) {
    const params = new URLSearchParams(searchParams.toString());
    if (locationId) {
      params.set("locationId", locationId);
    } else {
      params.delete("locationId");
    }
    router.push(`${pathname}?${params.toString()}`);
    setOpen(false);
  }

  if (loading || locations.length <= 1) {
    return null; // No switcher needed if only one location (default)
  }

  return (
    <div className="relative">
      <button
        type="button"
        aria-expanded={open}
        aria-haspopup="listbox"
        onClick={() => setOpen(!open)}
        className="flex items-center gap-2 rounded-[4px] border border-led-line bg-led-white px-3 py-2 text-xs text-led-graphite transition-colors hover:border-led-capital hover:text-led-capital"
      >
        <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" d="M15 10.5a3 3 0 11-6 0 3 3 0 016 0z" />
          <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1115 0z" />
        </svg>
        <span className="max-w-[120px] truncate">
          {activeLocation?.name ?? "All locations"}
        </span>
        <svg className={`h-3 w-3 transition-transform ${open ? "rotate-180" : ""}`} fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
        </svg>
      </button>

      {open && (
        <>
          <button
            type="button"
            aria-label="Close location selector"
            className="fixed inset-0 z-10 cursor-default"
            onClick={() => setOpen(false)}
          />
          <div
            role="listbox"
            aria-label="Select location"
            className="absolute right-0 top-full z-20 mt-1 w-56 rounded-[6px] border border-led-line bg-led-white py-1 shadow-lg"
          >
            {locations.map((loc) => {
              const selected = loc.id === currentLocationId || (!currentLocationId && !loc.id);
              return (
                <button
                  key={loc.id}
                  type="button"
                  role="option"
                  aria-selected={selected}
                  onClick={() => selectLocation(loc.id)}
                  className={`flex w-full items-center gap-3 px-4 py-2.5 text-left text-sm transition-colors ${
                    selected
                      ? "bg-led-capital/10 text-led-forest"
                      : "text-led-graphite hover:bg-led-ivory hover:text-led-capital"
                  }`}
                >
                  <svg className="h-4 w-4 shrink-0" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M15 10.5a3 3 0 11-6 0 3 3 0 016 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1115 0z" />
                  </svg>
                  <div className="min-w-0">
                    <p className="truncate">{loc.name}</p>
                    {loc._count && (
                      <p className="text-xs text-led-slate">
                        {loc._count.technicians} techs · {loc._count.jobs} jobs
                      </p>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
