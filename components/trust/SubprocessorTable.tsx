import { Container } from "@/components/lids/Container";
import { DataTable } from "@/components/lids/DataTable";
import { SectionHeading } from "@/components/lids/SectionHeading";
import { subprocessors } from "@/lib/trust/content";

const rows = subprocessors.map((subprocessor) => ({
  name: subprocessor.name,
  role: subprocessor.role,
  region: subprocessor.region,
}));

export function SubprocessorTable() {
  return (
    <section
      aria-labelledby="subprocessors-heading"
      className="border-b border-led-line"
    >
      <Container className="led-section">
        <SectionHeading
          headingId="subprocessors-heading"
          eyebrow="Data sharing"
          title="Subprocessors"
          description="We share customer data only with subprocessors required to operate the service. We do not sell customer data. A full data processing agreement is available on request."
        />
        <div className="mt-8">
          <DataTable
            caption="Subprocessors used to operate Ledgera"
            columns={[
              { key: "name", label: "Subprocessor" },
              { key: "role", label: "Role" },
              { key: "region", label: "Region" },
            ]}
            rows={rows}
            minWidthClass="min-w-[640px]"
          />
        </div>
      </Container>
    </section>
  );
}
