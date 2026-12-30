import type {
    AuthorityClass,
    DecisionActionProposal,
    ScenarioDefinition,
} from "@/lib/types/decisions";

/**
 * The backend's closed action registry, mirrored for labels and input shape.
 *
 * `materialityCeilingCents` mirrors the authority registry. It is not a second
 * authorization decision: the backend remains the only authority. Showing it
 * here lets the form ask for the amount the backend needs and explain why a
 * larger amount may escalate.
 */
export interface ActionChoice {
    action: string;
    label: string;
    description: string;
    monetary: boolean;
    minimumAuthority: AuthorityClass;
    materialityCeilingCents: number | null;
}

const OPERATING_CEILING_CENTS = 2_500_000;
const CONTROLLER_CEILING_CENTS = 25_000_000;

export const ACTION_CHOICES: readonly ActionChoice[] = [
    {
        action: "flag_anomaly",
        label: "Flag an anomaly",
        description: "Mark a figure for human review.",
        monetary: false,
        minimumAuthority: "autonomous",
        materialityCeilingCents: null,
    },
    {
        action: "generate_recommendation",
        label: "Generate a recommendation",
        description: "Produce a suggested intervention; changes nothing by itself.",
        monetary: false,
        minimumAuthority: "autonomous",
        materialityCeilingCents: null,
    },
    {
        action: "forecast_cash",
        label: "Forecast cash",
        description: "Project cash balances from current obligations.",
        monetary: false,
        minimumAuthority: "autonomous",
        materialityCeilingCents: null,
    },
    {
        action: "compute_valuation",
        label: "Compute valuation",
        description: "Price the business or a component for information.",
        monetary: false,
        minimumAuthority: "autonomous",
        materialityCeilingCents: null,
    },
    {
        action: "issue_reconciliation_report",
        label: "Issue a reconciliation report",
        description: "Report where two ledgers disagree.",
        monetary: false,
        minimumAuthority: "autonomous",
        materialityCeilingCents: null,
    },
    {
        action: "adjust_operating_parameter",
        label: "Adjust an operating parameter",
        description: "Change a scheduling, dispatch or pricing threshold.",
        monetary: true,
        minimumAuthority: "managerial",
        materialityCeilingCents: OPERATING_CEILING_CENTS,
    },
    {
        action: "create_purchase_recommendation",
        label: "Create a purchase recommendation",
        description: "Propose a purchase order. A human still places it.",
        monetary: true,
        minimumAuthority: "operational",
        materialityCeilingCents: OPERATING_CEILING_CENTS,
    },
    {
        action: "issue_customer_credit",
        label: "Issue a customer credit",
        description: "Grant a credit or refund against a receivable.",
        monetary: true,
        minimumAuthority: "managerial",
        materialityCeilingCents: CONTROLLER_CEILING_CENTS,
    },
    {
        action: "release_payment",
        label: "Release a payment",
        description: "Release funds to a vendor or from a customer account.",
        monetary: true,
        minimumAuthority: "financial",
        materialityCeilingCents: CONTROLLER_CEILING_CENTS,
    },
    {
        action: "move_material_capital",
        label: "Move material capital",
        description: "Reallocate working capital between entities, accounts or uses.",
        monetary: false,
        minimumAuthority: "executive",
        materialityCeilingCents: null,
    },
    {
        action: "originate_debt",
        label: "Originate debt",
        description: "Incur or restructure an obligation of the business.",
        monetary: false,
        minimumAuthority: "board",
        materialityCeilingCents: null,
    },
    {
        action: "approve_acquisition",
        label: "Approve an acquisition",
        description: "Commit capital to acquiring another business.",
        monetary: false,
        minimumAuthority: "board",
        materialityCeilingCents: null,
    },
];

export function actionChoice(action: string): ActionChoice | undefined {
    return ACTION_CHOICES.find((choice) => choice.action === action);
}

/**
 * Parses a non-negative dollar amount into integer cents.
 *
 * The empty string is not zero: an operator who has not stated an amount has
 * not proposed a zero-dollar action. Fractional cents are rejected rather than
 * rounded, because a rounded amount would be a different proposal from the one
 * the operator approved.
 */
function parseAmountCents(raw: string): number | null {
    const trimmed = raw.trim();
    if (!/^\d+(\.\d{1,2})?$/.test(trimmed)) return null;

    const [whole, fraction = ""] = trimmed.split(".");
    const cents =
        Number(whole) * 100 + Number(fraction.padEnd(2, "0"));
    return Number.isSafeInteger(cents) ? cents : null;
}

export function buildActionProposal(
    action: string,
    amountUsd: string,
    rationale: string
): DecisionActionProposal | null {
    const choice = actionChoice(action);
    if (!choice) return null;

    const trimmedRationale = rationale.trim();
    if (trimmedRationale.length === 0) return null;

    let amountCents: number | null = null;
    if (choice.monetary) {
        amountCents = parseAmountCents(amountUsd);
        if (amountCents === null) return null;
    }

    return {
        action: choice.action,
        amountCents,
        rationale: trimmedRationale,
    };
}

export const SCENARIO_TEMPLATES = [
    {
        id: "remove-labor-double-count",
        label: "Remove a labour double-count",
        description:
            "Model payroll as the total and job labour as a subset, so the duplicated labour deduction is removed.",
        assumption:
            "Job labour is already included in payroll. Removing the job-cost labour line leaves payroll as the single deduction.",
        basis: "Management review of how job labour and payroll are recorded.",
    },
    {
        id: "illustrative-uplift",
        label: "Model a 0.2-point multiple uplift",
        description:
            "Illustrate how a better operational profile could affect the valuation range.",
        assumption:
            "Measured operating improvements support a 0.2-point movement in the applied multiple.",
        basis: "Explicit scenario assumption; not a measured market outcome.",
    },
] as const;

export type ScenarioTemplateId = (typeof SCENARIO_TEMPLATES)[number]["id"];

export function buildScenario(
    templateId: ScenarioTemplateId,
    name: string,
    assumptionStatement: string,
    basis: string,
    amount: number
): ScenarioDefinition | null {
    const template = SCENARIO_TEMPLATES.find((item) => item.id === templateId);
    if (!template) return null;

    if (name.trim().length === 0 || assumptionStatement.trim().length === 0) {
        return null;
    }
    if (!Number.isFinite(amount) || amount <= 0) return null;

    const assumption = {
        id: `${templateId}:assumption`,
        statement: assumptionStatement.trim(),
        basis: basis.trim() || null,
    };

    if (templateId === "remove-labor-double-count") {
        return {
            id: templateId,
            name: name.trim(),
            description: template.description,
            assumptions: [assumption],
            // Direct labour is removed from the bridge, not increased. The
            // engine treats costs as positive magnitudes and adds deltas.
            deltas: { directLabor: -Math.abs(amount) },
            upliftPoints: 0,
        };
    }

    return {
        id: templateId,
        name: name.trim(),
        description: template.description,
        assumptions: [assumption],
        upliftPoints: amount,
    };
}
