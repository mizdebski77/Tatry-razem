export function TripCardSkeleton() {
  return (
    <div className="bg-white border border-gray-100 rounded-2xl p-5 animate-pulse shadow-sm">
      <div className="flex justify-between mb-3">
        <div className="h-5 bg-gray-200 rounded w-3/5" />
        <div className="h-5 bg-gray-200 rounded-full w-16" />
      </div>
      <div className="h-4 bg-gray-100 rounded w-2/5 mb-4" />
      <div className="flex gap-3 mb-4">
        <div className="h-3 bg-gray-100 rounded w-16" />
        <div className="h-3 bg-gray-100 rounded w-12" />
      </div>
      <div className="flex justify-between pt-3 border-t border-gray-100">
        <div className="h-4 bg-gray-100 rounded w-20" />
        <div className="h-4 bg-gray-100 rounded w-16" />
      </div>
      <div className="mt-3 h-1 bg-gray-100 rounded-full" />
    </div>
  )
}

export function TripGridSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
      {Array.from({ length: count }).map((_, i) => (
        <TripCardSkeleton key={i} />
      ))}
    </div>
  )
}

export function PageSkeleton() {
  return (
    <div className="page-container py-10 animate-pulse bg-[#f5f5f0] min-h-screen">
      <div className="h-8 bg-gray-200 rounded w-64 mb-2" />
      <div className="h-4 bg-gray-100 rounded w-40 mb-8" />
      <TripGridSkeleton />
    </div>
  )
}
