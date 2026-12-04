export function AmbientBackground() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
    >
      {/* Fixed center anchor — stays constant across scrolling and route changes */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 md:left-[calc(50%+136px)]">
        {/* Outer purple aura */}
        <div className="calcite-substance-outer relative flex items-center justify-center">
          {/* Organic slowly-morphing purple-whitish substance */}
          <div className="calcite-substance-mid flex items-center justify-center">
            {/* Luminous whitish-lavender inner core */}
            <div className="calcite-substance-core" />
          </div>
        </div>
      </div>
    </div>
  )
}
