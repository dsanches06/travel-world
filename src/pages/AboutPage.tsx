import PageSection from "../components/ui/PageSection";

export default function AboutPage() {
  return (
    <PageSection className="content-page" id="sobre" title="Sobre a TravelWorld">
      <div className="about-placeholder" aria-hidden="true">
        <span className="skeleton-line about-placeholder-line" />
        <span className="skeleton-line about-placeholder-line about-placeholder-line-short" />
        <span className="skeleton-line about-placeholder-line" />
      </div>
    </PageSection>
  );
}
