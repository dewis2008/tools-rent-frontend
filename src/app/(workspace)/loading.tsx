export default function WorkspaceLoading() {
  return (
    <main
      aria-busy="true"
      aria-label="Loading workspace"
      className="animate-pulse px-4 py-6 sm:px-6 lg:px-8 lg:py-7"
    >
      <div className="border-b border-charcoal/20 pb-5">
        <div className="h-2.5 w-28 bg-charcoal/15" />
        <div className="mt-3 h-9 w-64 bg-charcoal/15" />
      </div>
      <div className="mt-5 grid border-l border-t border-charcoal/20 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <div
            className="h-29 border-r border-b border-charcoal/20 bg-bone-light p-4"
            key={index}
          >
            <div className="h-2 w-24 bg-charcoal/12" />
            <div className="mt-6 h-7 w-20 bg-charcoal/12" />
          </div>
        ))}
      </div>
      <div className="mt-7 h-80 border border-charcoal/20 bg-bone-light" />
    </main>
  );
}
