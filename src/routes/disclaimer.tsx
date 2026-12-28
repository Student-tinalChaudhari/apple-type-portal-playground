import { createFileRoute } from "@tanstack/react-router";
import { DocPage } from "@/components/site/prose";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/disclaimer")({
  head: () => seo("Disclaimer", "What ImpactConnect review labels, listings and pledges do and do not mean."),
  component: DisclaimerPage,
});

const SECTIONS = [
  { h: "Funding", p: ["Listing does not guarantee funding. A company's interest is not approval, and “Selected” means a decision recorded by the company; funding must be evidenced separately."] },
  { h: "Review labels", p: ["“Reviewed for Listing”, “Documents reviewed” and “Field visit completed” describe checks done by the platform. They are not a government accreditation, a legal certification or a ranking, and they have a review date and a refresh date."] },
  { h: "Due diligence", p: ["Companies must carry out their own legal, financial and operational due diligence. ImpactConnect does not decide whether a company is covered by Section 135, whether a project is CSR-eligible or whether an organisation is an eligible implementing agency."] },
  { h: "Money", p: ["ImpactConnect does not hold or route funds. A pledge is an intent, not money received. Pledged and received amounts are never added together."] },
  { h: "Receipts", p: ["Receipts and tax certificates are issued by the recipient organisation, where it is legally entitled to issue them."] },
  { h: "Sample data", p: ["All organisations, companies, people and figures in this prototype are synthetic demonstration data."] },
];

function DisclaimerPage() {
  return <DocPage eyebrow="Trust and privacy" title="Disclaimer" lead="What our labels and listings mean, and what they do not." sections={SECTIONS} />;
}
