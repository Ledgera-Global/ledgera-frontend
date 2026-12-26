import { Architecture } from "@/components/home/Architecture";
import { DecisionIntelligence } from "@/components/home/DecisionIntelligence";
import { FinancialIntelligence } from "@/components/home/FinancialIntelligence";
import { Hero } from "@/components/home/Hero";
import { ImplementationCta } from "@/components/home/ImplementationCta";
import { IndustryIntelligence } from "@/components/home/IndustryIntelligence";
import { IntegrationsStatus } from "@/components/home/IntegrationsStatus";
import { Outcomes } from "@/components/home/Outcomes";
import { Personas } from "@/components/home/Personas";
import { ProductDemo } from "@/components/home/ProductDemo";
import { SecurityGovernance } from "@/components/home/SecurityGovernance";
import { SiteFooter } from "@/components/site/SiteFooter";
import { SiteHeader } from "@/components/site/SiteHeader";

// The public homepage, composed from the LIDS section contract
// (docs/design-system.md §6.1). Copy, links, and every illustrative figure live
// in lib/home/homeContent.ts.
export default function Home() {
  return (
    <>
      <SiteHeader />
      <main>
        <Hero />
        <Outcomes />
        <ProductDemo />
        <FinancialIntelligence />
        <DecisionIntelligence />
        <Personas />
        <Architecture />
        <IndustryIntelligence />
        <IntegrationsStatus />
        <SecurityGovernance />
        <ImplementationCta />
      </main>
      <SiteFooter />
    </>
  );
}
