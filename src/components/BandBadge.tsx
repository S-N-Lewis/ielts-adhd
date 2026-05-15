export default function BandBadge({ band }: { band: number }) {
  const color = band >= 7 ? '#2ed573' : band >= 6 ? '#ffa502' : '#ff4757'
  return (
    <div className="inline-flex items-center gap-1.5">
      <span
        className="text-3xl font-black tabular-nums"
        style={{ color }}
      >
        {band.toFixed(1)}
      </span>
      <span className="text-xs font-medium" style={{ color: '#6b6b80' }}>BAND</span>
    </div>
  )
}
