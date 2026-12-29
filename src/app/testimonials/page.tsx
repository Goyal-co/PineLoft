import { GuestReviews, SectionHeading, SubpageNav } from "@/components/SiteSections";

export default function TestimonialsPage() {
  return (
    <div className="min-h-screen bg-background">
      <SubpageNav />
      <main className="mx-auto max-w-7xl px-4 pb-24 pt-10 sm:px-8">
        <SectionHeading eyebrow="Guest Reviews" center>
          A Stay Worth <span className="italic text-accent">Coming Back To.</span>
        </SectionHeading>
        <GuestReviews />
      </main>
    </div>
  );
}
