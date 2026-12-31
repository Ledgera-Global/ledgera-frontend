import { Button } from "@/components/lids/Button";
import { Container } from "@/components/lids/Container";
import { SectionHeading } from "@/components/lids/SectionHeading";
import { SiteFooter } from "@/components/site/SiteFooter";
import { SiteHeader } from "@/components/site/SiteHeader";
import { ArchitectureMap } from "@/components/trust/ArchitectureMap";
import { ComplianceRoadmap } from "@/components/trust/ComplianceRoadmap";
import { ControlsGrid } from "@/components/trust/ControlsGrid";
import { EvidencePaths } from "@/components/trust/EvidencePaths";
import { SecurityJourney } from "@/components/trust/SecurityJourney";
import { SubprocessorTable } from "@/components/trust/SubprocessorTable";
import { TrustDocumentation } from "@/components/trust/TrustDocumentation";
import { TrustStatusGrid } from "@/components/trust/TrustStatusGrid";

export const metadata = {
  title: "Security & Trust - Ledgera Global",
  description:
    "Ledgera's security controls, verification paths, compliance roadmap, and subprocessors. Claims are separated from evidence and roadmap attestations.",
};

export default function TrustPage() {
  return (
    <div className="min-h-screen bg-led-ivory text-led-graphite">
      <SiteHeader />

      <main>
        <section className="border-b border-led-line">
          <Container className="py-16 md:py-20">
            <SectionHeading
              level="h1"
              eyebrow="Security & Trust"
              title="Trust claims with a way to check them."
              description="Active controls are separated from the compliance roadmap and from signed-out previews. Operational claims point to the read model or service status you can inspect. Ledgera does not claim certifications it does not hold."
              aside={
                <div className="flex flex-col gap-3 sm:flex-row">
                  <Button href="/trust#evidence-surfaces">
                    See verification paths
                  </Button>
                  <Button href="/contact" variant="secondary">
                    Contact security
                  </Button>
                </div>
              }
            />
          </Container>
        </section>

        <TrustStatusGrid />
        <EvidencePaths />
        <ArchitectureMap />
        <ControlsGrid />
        <ComplianceRoadmap />
        <SecurityJourney />
        <SubprocessorTable />
        <TrustDocumentation />
      </main>

      <SiteFooter />
    </div>
  );
}
