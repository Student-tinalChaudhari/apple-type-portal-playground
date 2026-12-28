import { createFileRoute } from "@tanstack/react-router";
import { DocPage } from "@/components/site/prose";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/terms")({
  head: () => seo("Terms", "Terms for using the ImpactConnect prototype portal."),
  component: TermsPage,
});

const SECTIONS = [
  { h: "Using the portal", p: ["ImpactConnect is a college project prototype for a controlled pilot. Use it lawfully and give accurate information."] },
  { h: "Accounts and roles", p: ["Each account acts within its role. Organisations are responsible for the documents and project information they submit."] },
  { h: "Content you publish", li: ["Do not publish names, phone numbers, identity documents or home addresses of beneficiaries.", "Do not make unsupported impact claims or promise guaranteed funding.", "Photos and stories need consent and are moderated before publication."] },
  { h: "No payments", p: ["The portal records interest and pledges only. It does not collect, hold or route money."] },
  { h: "Moderation", p: ["Administrators may return, reject, suspend or unpublish a profile or project, with a recorded reason."] },
  { h: "Changes", p: ["These terms may change as the pilot develops. The date of the latest version is shown here: 26 December 2026."] },
];

function TermsPage() {
  return <DocPage eyebrow="Trust and privacy" title="Terms of use" lead="Plain terms for a pilot prototype." sections={SECTIONS} />;
}
