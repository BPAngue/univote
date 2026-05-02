import { useCallback, useEffect, useMemo, useState } from "react"
import DashboardLayout from "../../components/DashboardLayout/DashboardLayout.jsx"
import api from "../../api"
import upSeal from "../../assets/UP-Seal.png"
import styles from "./VoterVotePage.module.css"

const POSITIONS = ["Chairperson", "Vice Chairperson", "Councilor"]
const MAX_COUNCILORS = 7

function positionSidebarLabel(position) {
    if (position === "Councilor") return "Councilors"
    return position
}

function abstainLabel(position) {
    return `ABSTAIN FROM ${position.toUpperCase()}`
}

function abstainButtonText(position, isAbstaining) {
    if (isAbstaining) return "Remove Abstention"
    return abstainLabel(position)
}

function initialSelectionForPosition(position) {
    return position === "Councilor" ? [] : null
}

function instructionForPosition(position) {
    if (position === "Councilor") {
        return `(Choose at most ${MAX_COUNCILORS} candidates)`
    }
    return "(Choose only 1)"
}

export default function VoterVotePage() {
    const [loading, setLoading] = useState(true)
    const [fetchError, setFetchError] = useState("")
    const [voterPublicId, setVoterPublicId] = useState("")
    const [election, setElection] = useState(null)
    const [candidates, setCandidates] = useState([])
    const [activePosition, setActivePosition] = useState(POSITIONS[0])
    const [selectionByPosition, setSelectionByPosition] = useState(() =>
        Object.fromEntries(POSITIONS.map((p) => [p, initialSelectionForPosition(p)]))
    )
    const [abstainByPosition, setAbstainByPosition] = useState(() =>
        Object.fromEntries(POSITIONS.map((p) => [p, false]))
    )
    const [expandedVoterIds, setExpandedVoterIds] = useState(() => new Set())

    const loadBallot = useCallback(async () => {
        setLoading(true)
        setFetchError("")
        try {
            const res = await api.get("/api/voters/ballot-session/")
            setVoterPublicId(res.data.voter_public_id || "")
            setElection(res.data.election ?? null)
            setCandidates(Array.isArray(res.data.candidates) ? res.data.candidates : [])
        } catch (err) {
            const detail = err.response?.data?.detail
            setFetchError(
                typeof detail === "string"
                    ? detail
                    : "Could not load the ballot. Please try again."
            )
            setVoterPublicId("")
            setElection(null)
            setCandidates([])
        } finally {
            setLoading(false)
        }
    }, [])

    useEffect(() => {
        document.body.classList.add("dashboard-bg")
        document.body.classList.remove("login-bg")
        return () => document.body.classList.remove("dashboard-bg")
    }, [])

    useEffect(() => {
        loadBallot()
    }, [loadBallot])

    const forActivePosition = useMemo(
        () => candidates.filter((c) => c.position === activePosition),
        [candidates, activePosition]
    )

    const councilorSelection = selectionByPosition.Councilor

    const toggleExpanded = (voterId) => {
        setExpandedVoterIds((prev) => {
            const next = new Set(prev)
            if (next.has(voterId)) next.delete(voterId)
            else next.add(voterId)
            return next
        })
    }

    const handleSelectSingle = (voterId) => {
        setAbstainByPosition((prev) => ({ ...prev, [activePosition]: false }))
        setSelectionByPosition((prev) => ({ ...prev, [activePosition]: voterId }))
    }

    const toggleCouncilor = (voterId) => {
        setAbstainByPosition((prev) => ({ ...prev, Councilor: false }))
        setSelectionByPosition((prev) => {
            const cur = prev.Councilor
            const list = Array.isArray(cur) ? cur : []
            const idx = list.indexOf(voterId)
            if (idx >= 0) {
                return { ...prev, Councilor: list.filter((id) => id !== voterId) }
            }
            if (list.length >= MAX_COUNCILORS) {
                return prev
            }
            return { ...prev, Councilor: [...list, voterId] }
        })
    }

    const handleAbstain = () => {
        const nextAbstain = !abstainByPosition[activePosition]
        setAbstainByPosition((prev) => ({
            ...prev,
            [activePosition]: nextAbstain,
        }))
        if (nextAbstain) {
            setSelectionByPosition((prev) => ({
                ...prev,
                [activePosition]: initialSelectionForPosition(activePosition),
            }))
        }
    }

    const sidebar = (
        <>
            <div className={styles.voterIdBlock}>
                <p className={styles.voterIdLabel}>Voter ID</p>
                <p className={styles.voterIdValue}>
                    {loading ? "Loading…" : voterPublicId || "—"}
                </p>
            </div>
            {POSITIONS.map((pos) => (
                <button
                    key={pos}
                    type="button"
                    className={activePosition === pos ? "active" : ""}
                    onClick={() => setActivePosition(pos)}
                >
                    {positionSidebarLabel(pos)}
                </button>
            ))}
            <button
                type="button"
                className={
                    abstainByPosition[activePosition] ? "abstainActive" : ""
                }
                onClick={handleAbstain}
            >
                {abstainButtonText(
                    activePosition,
                    abstainByPosition[activePosition]
                )}
            </button>
            <div className={styles.sidebarSubmit}>
                <button
                    type="button"
                    className="submitVote"
                    disabled={!election}
                >
                    SUBMIT
                </button>
            </div>
        </>
    )

    return (
        <DashboardLayout sidebar={sidebar}>
            <div className={styles.mainInner}>
                <header className={styles.headerBlock}>
                    <h1 className={styles.electionTitle}>
                        {election?.name ?? "Student Council Elections"}
                    </h1>
                    <h2 className={styles.positionLine}>{activePosition}</h2>
                    <p className={styles.instruction}>
                        {instructionForPosition(activePosition)}
                    </p>
                    {activePosition === "Councilor" && election ? (
                        <p className={styles.councilorPickHint}>
                            Selected:{" "}
                            {abstainByPosition.Councilor
                                ? 0
                                : councilorSelection.length}{" "}
                            / {MAX_COUNCILORS}
                        </p>
                    ) : null}
                </header>

                {fetchError && (
                    <p className={styles.errorText} role="alert">
                        {fetchError}
                    </p>
                )}

                {loading ? (
                    <p className={styles.loading}>Loading ballot…</p>
                ) : !election ? (
                    <p className={styles.noElectionBanner}>
                        Voting is not open right now. Either no election has been
                        published yet, voting has not started, or the voting period
                        has ended.
                    </p>
                ) : (
                    <>
                        <h3 className={styles.sectionTitle}>List of Candidates</h3>
                        <div className={styles.candidateList}>
                            {forActivePosition.length === 0 ? (
                                <p className={styles.loading}>
                                    No candidates are listed for this position.
                                </p>
                            ) : (
                                forActivePosition.map((c) => {
                                    const expanded = expandedVoterIds.has(c.voter_id)
                                    const description =
                                        (c.description || "").trim() || "—"

                                    const isCouncilorSlot = activePosition === "Councilor"
                                    const abstain = abstainByPosition[activePosition]

                                    let selected = false
                                    let choiceDisabled = false
                                    if (isCouncilorSlot) {
                                        const list = Array.isArray(councilorSelection)
                                            ? councilorSelection
                                            : []
                                        selected =
                                            list.includes(c.voter_id) && !abstain
                                        choiceDisabled =
                                            abstain ||
                                            (!selected &&
                                                list.length >= MAX_COUNCILORS)
                                    } else {
                                        selected =
                                            selectionByPosition[activePosition] ===
                                                c.voter_id && !abstain
                                        choiceDisabled = abstain
                                    }

                                    return (
                                        <article key={c.voter_id} className={styles.card}>
                                            <img
                                                className={styles.cardSeal}
                                                src={upSeal}
                                                alt=""
                                            />
                                            <div className={styles.cardBody}>
                                                <h4 className={styles.cardName}>
                                                    {c.full_name ||
                                                        `${c.first_name || ""} ${c.last_name || ""}`.trim()}
                                                </h4>
                                                <p className={styles.meta}>
                                                    <strong>Alias:</strong>{" "}
                                                    {c.alias || "—"}
                                                    <br />
                                                    <strong>Party:</strong>{" "}
                                                    {c.party || "—"}
                                                    <br />
                                                    <strong>Running for:</strong>{" "}
                                                    {c.position || "—"}
                                                </p>
                                                <p
                                                    className={`${styles.description} ${expanded ? "" : styles.descriptionCollapsed}`}
                                                >
                                                    {description}
                                                </p>
                                            </div>
                                            <div className={styles.cardActions}>
                                                <button
                                                    type="button"
                                                    className={styles.viewBtn}
                                                    onClick={() =>
                                                        toggleExpanded(c.voter_id)
                                                    }
                                                >
                                                    {expanded ? "Hide" : "View"}
                                                </button>
                                                <label
                                                    className={`${styles.choiceLabel} ${abstain ? styles.choiceLocked : ""}`}
                                                >
                                                    {isCouncilorSlot ? (
                                                        <input
                                                            type="checkbox"
                                                            checked={selected}
                                                            disabled={choiceDisabled}
                                                            onChange={() =>
                                                                toggleCouncilor(
                                                                    c.voter_id
                                                                )
                                                            }
                                                        />
                                                    ) : (
                                                        <input
                                                            type="radio"
                                                            name={`vote-${activePosition}`}
                                                            checked={selected}
                                                            disabled={choiceDisabled}
                                                            onChange={() =>
                                                                handleSelectSingle(
                                                                    c.voter_id
                                                                )
                                                            }
                                                        />
                                                    )}
                                                    Vote
                                                </label>
                                            </div>
                                        </article>
                                    )
                                })
                            )}
                        </div>
                    </>
                )}
            </div>
        </DashboardLayout>
    )
}
