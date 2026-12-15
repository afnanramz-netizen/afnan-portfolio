/** A calm placeholder shown for an instant while a case study arrives. */
export default function Loading() {
  return (
    <div role="status" aria-live="polite" className="px-5 pb-24 pt-32 sm:px-8 md:px-12 md:pt-40 lg:px-16">
      <span className="sr-only">Loading the case study</span>
      <div className="mx-auto grid max-w-[1500px] gap-12 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-5">
          <div className="skeleton h-4 w-40 rounded-full" />
          <div className="skeleton h-24 w-full rounded-2xl" />
          <div className="skeleton h-6 w-3/4 rounded-full" />
        </div>
        <div className="skeleton aspect-[16/10] rounded-[2rem] lg:col-span-7" />
      </div>
    </div>
  );
}
