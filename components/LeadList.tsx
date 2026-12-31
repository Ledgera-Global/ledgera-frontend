"use client";

export type Lead = {
  companyId: string;
  company: string;
  revenue: string;
  techs: number;
  score: number;
  tier: "HOT" | "WARM" | "COLD";
};

function tierStyles(tier: Lead["tier"]) {
  switch (tier) {
    case "HOT":
      return "bg-led-unfavorable/10 text-led-unfavorable border-led-unfavorable/30";
    case "WARM":
      return "bg-led-attention/10 text-led-attention border-led-attention/30";
    default:
      return "bg-led-unverified/10 text-led-unverified border-led-unverified/30";
  }
}

function scoreFillClass(score: Lead["score"]) {
  switch (score) {
    case 82:
      return "lead-score-fill-82";
    case 61:
      return "lead-score-fill-61";
    case 33:
      return "lead-score-fill-33";
    default:
      return "";
  }
}

export type LeadListProps = {
  leads?: Lead[];
  selectedCompanyId?: string;
  onSelect?: (companyId: string) => void;
};

export default function LeadList({
  leads = [],
  selectedCompanyId = "",
  onSelect = () => {},
}: LeadListProps) {
  return (
    <div>
      <div className="mb-4">
        <p className="text-xs uppercase tracking-[0.09em] text-led-slate">Booked Leads</p>
        <h2 className="mt-2 text-xl font-semibold text-led-graphite">Control Center</h2>
      </div>

      <div className="space-y-3">
        {leads.map((lead) => {
          const isSelected = lead.companyId === selectedCompanyId;

          return (
            <button
              key={lead.companyId}
              type="button"
              onClick={() => onSelect(lead.companyId)}
              className={[
                "w-full rounded-[6px] border p-4 text-left transition hover:border-led-capital hover:bg-led-ivory",
                isSelected
                  ? "border-led-capital/40 bg-led-capital/10"
                  : "border-led-line bg-led-white",
              ].join(" ")}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="font-semibold text-led-graphite">{lead.company}</h3>
                  <p className="text-sm text-led-slate">{lead.revenue}</p>
                  <p className="text-sm text-led-slate">{lead.techs} techs</p>
                </div>

                <span
                  className={`rounded-[4px] border px-2.5 py-1 text-xs font-semibold ${tierStyles(
                    lead.tier
                  )}`}
                >
                  {lead.tier}
                </span>
              </div>

              <div className="mt-3 h-2 w-full rounded-full bg-led-line">
                <div
                  className={`h-2 rounded-full bg-led-capital ${scoreFillClass(
                    lead.score
                  )}`}
                />
              </div>

              <p className="mt-2 text-xs text-led-unverified">Close probability {lead.score}%</p>
            </button>
          );
        })}
      </div>
    </div>
  );
}
