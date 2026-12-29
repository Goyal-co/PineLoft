import { LocationDetails, SectionHeading, SubpageNav } from "@/components/SiteSections";

export default function LocationPage() {
  return (
    <div className="min-h-screen bg-card">
      <SubpageNav />
      <main className="mx-auto max-w-7xl px-4 pb-24 pt-10 sm:px-8">
        <SectionHeading eyebrow="Our Location" center>
          IVC Road, Devanahalli, <span className="italic text-accent">Bengaluru</span>
        </SectionHeading>
        <LocationDetails />
      </main>
    </div>
  );
}
