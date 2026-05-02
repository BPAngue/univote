import { useEffect, useMemo, useState } from "react"
import api from "../../api"
import { PieChart, chartColor } from "../../components/AuditorCharts/PieChart.jsx"
import styles from "./AuditorElectionResults.module.css"

function formatPct(n) {
    if (typeof n !== "number" || Number.isNaN(n)) return "0%"
    return `${n.toFixed(2)}%`
}

function PieLegend({ slices }) {
    return (
        <ul className={styles.pieLegend}>
            {slices.map((s, i) => (
                <li key={`${s.label}-${i}`} className={styles.pieLegendItem}>
                    <span
                        className={styles.pieSwatch}
                        style={{ backgroundColor: s.color }}
                        aria-hidden
                    />
                    <span className={styles.pieLegendLabel}>{s.label}</span>
                </li>
            ))}
        </ul>
    )
}

export default function AuditorElectionResults({ electionId }) {
    const [data, setData] = useState(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState("")

    useEffect(() => {
        let cancelled = false
        const load = async () => {
            setLoading(true)
            setError("")
            try {
                const res = await api.get(
                    `/api/auditor/election-results/${electionId}/`
                )
                if (!cancelled) setData(res.data)
            } catch (err) {
                const detail = err.response?.data?.detail
                if (!cancelled) {
                    setData(null)
                    setError(
                        typeof detail === "string"
                            ? detail
                            : "Could not load election results."
                    )
                }
            } finally {
                if (!cancelled) setLoading(false)
            }
        }
        if (electionId != null) load()
        return () => {
            cancelled = true
        }
    }, [electionId])

    const degreeSlices = useMemo(() => {
        const rows = data?.degree_programs ?? []
        return rows.map((d, i) => ({
            label: d.program,
            value: d.voted,
            color: chartColor(i),
        }))
    }, [data])

    const turnoutPct = useMemo(() => {
        const cast = data?.ballots_cast ?? 0
        const elig = data?.eligible_voters ?? 0
        if (!elig) return 0
        return Math.round((cast / elig) * 10000) / 100
    }, [data])

    const chairBlock = useMemo(
        () => data?.positions?.find((p) => p.position === "Chairperson"),
        [data]
    )
    const viceBlock = useMemo(
        () => data?.positions?.find((p) => p.position === "Vice Chairperson"),
        [data]
    )
    const councilBlock = useMemo(
        () => data?.positions?.find((p) => p.position === "Councilor"),
        [data]
    )

    function positionSlices(block) {
        const choices = block?.choices ?? []
        return choices.map((c, i) => ({
            label: c.name,
            value: c.votes,
            color: chartColor(i),
        }))
    }

    function PositionSection({ block }) {
        if (!block) return null
        const slices = positionSlices(block)
        const totalVotes = slices.reduce((a, s) => a + s.value, 0)
        return (
            <section className={styles.positionSection}>
                <h3 className={styles.positionTitle}>{block.position}</h3>
                <div className={styles.positionBody}>
                    <div className={styles.whiteCard}>
                        <PieChart slices={slices} size={200} />
                        <PieLegend slices={slices.filter((s) => s.value > 0)} />
                    </div>
                    <div className={styles.positionStats}>
                        {(block.choices ?? []).map((c) => (
                            <p key={`${c.name}-${c.abstain}-${c.candidate_voter_id}`}>
                                <strong>{c.name}:</strong>{" "}
                                <span className={styles.statNums}>
                                    {c.votes} votes ({formatPct(c.pct_of_ballots_cast)})
                                </span>
                            </p>
                        ))}
                        {!totalVotes ? (
                            <p className={styles.muted}>No votes recorded for this seat.</p>
                        ) : null}
                    </div>
                </div>
            </section>
        )
    }

    if (loading) {
        return <p className={styles.centerNote}>Loading results…</p>
    }
    if (error) {
        return (
            <p className={styles.errorNote} role="alert">
                {error}
            </p>
        )
    }
    if (!data) {
        return <p className={styles.centerNote}>No data.</p>
    }

    const ballots = data.ballots_cast ?? 0
    const eligible = data.eligible_voters ?? 0

    return (
        <div className={styles.root}>
            <section className={styles.degreeSection}>
                <h3 className={styles.sectionHeading}>Voters per degree program</h3>
                <div className={styles.degreeGrid}>
                    <div className={styles.whiteCard}>
                        <PieChart slices={degreeSlices} size={240} />
                        <PieLegend slices={degreeSlices.filter((s) => s.value > 0)} />
                    </div>
                    <div className={styles.degreeStats}>
                        <p className={styles.bigStatLabel}>No. of voters</p>
                        <p className={styles.bigStatValue}>
                            {ballots} out of {eligible}{" "}
                            <span className={styles.pctMuted}>
                                ({formatPct(turnoutPct)})
                            </span>
                        </p>
                        <p className={styles.subHeading}>Voters per degree program</p>
                        <div className={styles.programList}>
                            {(data.degree_programs ?? []).map((d) => (
                                <p key={d.program}>
                                    <strong>{d.program}:</strong>{" "}
                                    <span className={styles.statNums}>
                                        {d.voted} out of {d.eligible} (
                                        {formatPct(d.pct_of_ballots_cast)})
                                    </span>
                                </p>
                            ))}
                        </div>
                        {!ballots ? (
                            <p className={styles.muted}>
                                No ballots cast in this election yet — charts will fill as
                                voters submit.
                            </p>
                        ) : null}
                    </div>
                </div>
            </section>

            <section className={styles.candidateSections}>
                <h3 className={styles.sectionHeading}>Results by position</h3>
                <div className={styles.chairViceRow}>
                    <PositionSection block={chairBlock} />
                    <PositionSection block={viceBlock} />
                </div>
                <PositionSection block={councilBlock} />
            </section>

            <section className={styles.yearHint} aria-label="Year level data">
                <p className={styles.muted}>
                    Year-level splits for bar charts and analytics use the same{" "}
                    <code>year_level</code> field on voters (populated via CSV or admin).
                    This tab focuses on degree turnout and positional tallies.
                </p>
            </section>
        </div>
    )
}
