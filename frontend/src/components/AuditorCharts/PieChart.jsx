const RAD_OFFSET = -90

function polar(cx, cy, r, angleDeg) {
    const rad = ((angleDeg + RAD_OFFSET) * Math.PI) / 180
    return [cx + r * Math.cos(rad), cy + r * Math.sin(rad)]
}

function wedgePath(cx, cy, r, startDeg, endDeg) {
    const [sx, sy] = polar(cx, cy, r, startDeg)
    const [ex, ey] = polar(cx, cy, r, endDeg)
    const delta = endDeg - startDeg
    const large = delta > 180 ? 1 : 0
    return `M ${cx} ${cy} L ${sx} ${sy} A ${r} ${r} 0 ${large} 1 ${ex} ${ey} Z`
}

export const AUDITOR_CHART_PALETTE = [
    "#891437",
    "#c94d66",
    "#e888a8",
    "#4a1942",
    "#2563eb",
    "#38bdf8",
    "#14b8a6",
    "#f97316",
    "#eab308",
    "#a855f7",
    "#6366f1",
    "#84cc16",
    "#ec4899",
    "#0d9488",
]

export function chartColor(index) {
    return AUDITOR_CHART_PALETTE[index % AUDITOR_CHART_PALETTE.length]
}

/**
 * @param {{ slices: { label: string, value: number, color: string }[], size?: number }} props
 */
export function PieChart({ slices, size = 220 }) {
    const cx = size / 2
    const cy = size / 2
    const r = size * 0.38
    const total = slices.reduce((a, s) => a + Math.max(0, s.value), 0)

    if (total <= 0) {
        return (
            <svg
                width={size}
                height={size}
                viewBox={`0 0 ${size} ${size}`}
                className="auditor-pie-empty"
                aria-hidden
            >
                <circle cx={cx} cy={cy} r={r} fill="#ececec" stroke="#ddd" strokeWidth="1" />
            </svg>
        )
    }

    let angle = 0
    const paths = []
    slices.forEach((s, i) => {
        const v = Math.max(0, s.value)
        if (v <= 0) return
        const delta = (v / total) * 360
        const d = wedgePath(cx, cy, r, angle, angle + delta)
        paths.push(
            <path
                key={`${s.label}-${i}`}
                d={d}
                fill={s.color}
                stroke="#ffffff"
                strokeWidth="2"
            />
        )
        angle += delta
    })

    return (
        <svg
            width={size}
            height={size}
            viewBox={`0 0 ${size} ${size}`}
            role="img"
            aria-label="Pie chart"
        >
            {paths}
        </svg>
    )
}
