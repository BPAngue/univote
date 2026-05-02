import { useCallback, useEffect, useState } from "react"
import { useNavigate } from "react-router-dom"
import LogoutButton from "../../components/LogoutButton.jsx"
import Card from "../../components/Card/Card.jsx"
import api from "../../api"
import thumbsUp from "../../assets/thumbs-up.png"
import styles from './VoterDashboard.module.css'

function extractFieldErrors(data) {
    if (!data || typeof data !== "object") return "Something went wrong. Please try again."
    if (typeof data.detail === "string") return data.detail
    const firstKey = Object.keys(data)[0]
    const val = data[firstKey]
    if (Array.isArray(val)) return val[0] || "Please check your input."
    if (typeof val === "string") return val
    return "Please check your input."
}

function VoterDashboard() {
    const navigate = useNavigate()
    const [meLoading, setMeLoading] = useState(true)
    const [mustChangePassword, setMustChangePassword] = useState(false)
    const [currentPassword, setCurrentPassword] = useState("")
    const [newPassword, setNewPassword] = useState("")
    const [confirmPassword, setConfirmPassword] = useState("")
    const [pwError, setPwError] = useState("")
    const [pwSaving, setPwSaving] = useState(false)
    const [hasVotingReceipt, setHasVotingReceipt] = useState(false)

    const refreshMe = useCallback(async () => {
        setMeLoading(true)
        try {
            const res = await api.get("/api/me/")
            setMustChangePassword(Boolean(res.data.must_change_password))
        } catch {
            setMustChangePassword(false)
        } finally {
            setMeLoading(false)
        }
    }, [])

    useEffect(() => {
        document.body.classList.add("dashboard-bg");
        document.body.classList.remove("login-bg");
        return () => document.body.classList.remove("dashboard-bg");
    }, []);

    useEffect(() => {
        refreshMe()
    }, [refreshMe])

    useEffect(() => {
        if (meLoading || mustChangePassword) {
            setHasVotingReceipt(false)
            return
        }
        let cancelled = false
        api
            .get("/api/voters/voting-receipt/")
            .then((res) => {
                if (!cancelled) setHasVotingReceipt(Boolean(res.data?.ballot))
            })
            .catch(() => {
                if (!cancelled) setHasVotingReceipt(false)
            })
        return () => {
            cancelled = true
        }
    }, [meLoading, mustChangePassword])

    const handleChangePassword = async (e) => {
        e.preventDefault()
        if (pwSaving) return
        setPwError("")
        setPwSaving(true)
        try {
            await api.post("/api/change-password/", {
                current_password: currentPassword,
                new_password: newPassword,
                new_password_confirm: confirmPassword,
            })
            setCurrentPassword("")
            setNewPassword("")
            setConfirmPassword("")
            await refreshMe()
        } catch (err) {
            const data = err.response?.data
            setPwError(extractFieldErrors(data))
        } finally {
            setPwSaving(false)
        }
    }

    return (
        <div className={styles.voterDashboard}>
            <LogoutButton />
            <Card
                className={styles.voterDashboardCard}
                title="UniVote"
                description="University-wide Student Council Election Management System"
            >
                {meLoading ? (
                    <p className={styles.voterLoading}>Loading your account…</p>
                ) : mustChangePassword ? (
                    <div className={styles.passwordGate}>
                        <p className={styles.passwordGateTitle}>
                            Set a new password to continue
                        </p>
                        <p className={styles.passwordGateHint}>
                            Log in with your university email and your <strong>student number</strong>{" "}
                            as the current password, then choose a new password you have not used before
                            (it cannot be your student number).
                        </p>
                        <form className={styles.passwordForm} onSubmit={handleChangePassword}>
                            <label className={styles.passwordLabel}>
                                Current password
                                <input
                                    type="text"
                                    className={styles.passwordInput}
                                    value={currentPassword}
                                    onChange={(e) => setCurrentPassword(e.target.value)}
                                    required
                                    autoComplete="current-password"
                                    spellCheck={false}
                                    disabled={pwSaving}
                                />
                            </label>
                            <label className={styles.passwordLabel}>
                                New password
                                <input
                                    type="text"
                                    className={styles.passwordInput}
                                    value={newPassword}
                                    onChange={(e) => setNewPassword(e.target.value)}
                                    required
                                    minLength={8}
                                    autoComplete="new-password"
                                    spellCheck={false}
                                    disabled={pwSaving}
                                />
                            </label>
                            <label className={styles.passwordLabel}>
                                Confirm new password
                                <input
                                    type="text"
                                    className={styles.passwordInput}
                                    value={confirmPassword}
                                    onChange={(e) => setConfirmPassword(e.target.value)}
                                    required
                                    minLength={8}
                                    autoComplete="new-password"
                                    spellCheck={false}
                                    disabled={pwSaving}
                                />
                            </label>
                            {pwError && (
                                <p className={styles.passwordError} role="alert">
                                    {pwError}
                                </p>
                            )}
                            <button
                                type="submit"
                                className={styles.passwordSubmit}
                                disabled={pwSaving}
                            >
                                {pwSaving ? "Saving…" : "Update password"}
                            </button>
                        </form>
                    </div>
                ) : (
                    <div>
                        <button
                            className={styles.voterVoteButton}
                            type="button"
                            onClick={() =>
                                navigate(
                                    hasVotingReceipt
                                        ? "/voter-receipt"
                                        : "/voter-vote"
                                )
                            }
                        >
                            <img src={thumbsUp} alt="" />
                            {hasVotingReceipt
                                ? "View Voting Receipt"
                                : "Vote"}
                        </button>
                    </div>
                )}
            </Card>
        </div>
    );
}

export default VoterDashboard
