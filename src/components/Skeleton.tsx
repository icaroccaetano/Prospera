const Pulso = ({ className }: { className: string }) => (
  <div className={`animate-pulse bg-gray-200 rounded ${className}`} />
)

export const SkeletonDashboard = () => (
  <div className="flex flex-col gap-6">
    <div className="bg-white rounded-xl border border-gray-200 p-5">
      <div className="grid grid-cols-3 gap-6">
        {[0, 1, 2].map(i => (
          <div key={i} className="flex flex-col gap-2">
            <Pulso className="h-3 w-16" />
            <Pulso className="h-6 w-24" />
          </div>
        ))}
      </div>
    </div>
    {[0, 1, 2].map(i => (
      <div key={i} className="bg-white rounded-xl border border-gray-200 p-5 flex flex-col gap-3">
        <Pulso className="h-3 w-20" />
        <Pulso className="h-4 w-full" />
        <Pulso className="h-4 w-3/4" />
      </div>
    ))}
  </div>
)
