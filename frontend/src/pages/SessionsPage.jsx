import { useMemo, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router";
import { useUser } from "@clerk/react";
import {
  ArrowRightIcon,
  CheckIcon,
  Clock3Icon,
  CopyIcon,
  CrownIcon,
  HistoryIcon,
  LinkIcon,
  LockIcon,
  MailIcon,
  PlusIcon,
  SearchIcon,
  UsersIcon,
  XIcon,
} from "lucide-react";
import toast from "react-hot-toast";
import AppNavbar from "../components/Navbar/AppNavbar";
import Footer from "../components/Footer/Footer";
import CreateSessionModal from "../components/CreateSessionModal/CreateSessionModal";
import { Button } from "../components/ui/Button";
import { DifficultyBadge, StatusBadge } from "../components/ui/Badge";
import { EmptyState, ErrorState, SkeletonBox } from "../components/ui/StateViews";
import {
  useAcceptInvitation,
  useActiveSessions,
  useCreateSession,
  useMyInvitations,
  useMyRecentSessions,
  useMySessions,
  useRejectInvitation,
} from "../hooks/useSessions";

const DIFFICULTIES = ["All", "Easy", "Medium", "Hard"];

function formatCreatedTime(dateStr) {
  if (!dateStr) return "";
  return new Date(dateStr).toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function formatDurationBadge(seconds) {
  if (!seconds || seconds <= 0) return null;
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}m ${secs}s`;
}

function parseJoinTarget(rawInput) {
  const trimmed = rawInput.trim();
  if (!trimmed) return null;

  try {
    if (trimmed.startsWith("http://") || trimmed.startsWith("https://")) {
      const url = new URL(trimmed);
      const match = url.pathname.match(/\/session\/([a-zA-Z0-9_-]+)/);
      if (match) {
        const inv = url.searchParams.get("invite") || "";
        return {
          path: inv ? `/session/${match[1]}?invite=${encodeURIComponent(inv)}` : `/session/${match[1]}`,
        };
      }
    }
  } catch {
    // fallback
  }

  const pathMatch = trimmed.match(/\/session\/([a-zA-Z0-9_-]+)(?:\?invite=([a-zA-Z0-9_-]+))?/);
  if (pathMatch) {
    return {
      path: pathMatch[2]
        ? `/session/${pathMatch[1]}?invite=${encodeURIComponent(pathMatch[2])}`
        : `/session/${pathMatch[1]}`,
    };
  }

  if (/^[a-fA-F0-9]{24}$/.test(trimmed) || /^[a-fA-F0-9]{8,16}$/.test(trimmed)) {
    return { path: `/session/${trimmed}?invite=${encodeURIComponent(trimmed)}` };
  }

  return null;
}

export default function SessionsPage() {
  const { user } = useUser();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const initialTab = searchParams.get("tab");
  const [tab, setTab] = useState(
    ["all", "active", "mine", "invitations", "completed"].includes(initialTab)
      ? initialTab
      : "all"
  );
  const [search, setSearch] = useState("");
  const [difficulty, setDifficulty] = useState("All");
  const [joinInput, setJoinInput] = useState("");
  const [joinError, setJoinError] = useState("");
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [expandedTimelineId, setExpandedTimelineId] = useState(null);

  const {
    data: activeData,
    isLoading: loadingActive,
    isError: errorActive,
    refetch: refetchActive,
  } = useActiveSessions();
  const {
    data: myData,
    isLoading: loadingMine,
    isError: errorMine,
    refetch: refetchMine,
  } = useMySessions();
  const {
    data: completedData,
    isLoading: loadingCompleted,
    isError: errorCompleted,
    refetch: refetchCompleted,
  } = useMyRecentSessions();
  const {
    data: invData,
    isLoading: loadingInv,
  } = useMyInvitations(true);

  const createSessionMutation = useCreateSession();
  const acceptInvMutation = useAcceptInvitation();
  const rejectInvMutation = useRejectInvitation();

  const invitations = invData?.invitations || [];
  const pendingInvCount = invitations.filter((i) => i.status === "pending").length;

  const allLiveSessions = useMemo(() => {
    const byId = new Map();

    // 1. User's own live meetings (private + public waiting/active rooms)
    const myLive = (myData?.sessions || [])
      .filter((s) => s.status === "waiting" || s.status === "active")
      .sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));

    for (const s of myLive) {
      byId.set(s._id, s);
    }

    // 2. Private live meetings the user is invited to
    const invList = invData?.invitations || [];
    for (const inv of invList) {
      const sess = inv.sessionId;
      if (
        (inv.status === "pending" || inv.status === "accepted") &&
        sess &&
        (sess.status === "waiting" || sess.status === "active") &&
        !byId.has(sess._id)
      ) {
        byId.set(sess._id, {
          ...sess,
          host: inv.inviterId,
          visibility: sess.visibility || "private",
          inviteCode: sess.inviteCode || inv.token,
          invitationStatus: inv.status,
          _pendingInvitation: inv.status === "pending" ? inv : null,
          createdAt: sess.createdAt || inv.createdAt,
        });
      }
    }

    // 3. Open public live meetings
    const publicLive = (activeData?.sessions || [])
      .filter((s) => s.status === "waiting" || s.status === "active")
      .sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));

    for (const s of publicLive) {
      if (!byId.has(s._id)) {
        byId.set(s._id, s);
      }
    }

    return Array.from(byId.values());
  }, [myData, invData, activeData]);

  const TABS = [
    {
      key: "all",
      label: allLiveSessions.length > 0 ? `All Meetings (${allLiveSessions.length})` : "All Meetings",
    },
    { key: "active", label: "Public Rooms" },
    { key: "mine", label: "My Sessions" },
    {
      key: "invitations",
      label: pendingInvCount > 0 ? `Invitations (${pendingInvCount})` : "Invitations",
    },
    { key: "completed", label: "History" },
  ];

  const sourceList = useMemo(() => {
    if (tab === "all") return allLiveSessions;
    if (tab === "active") return activeData?.sessions || [];
    if (tab === "mine") return myData?.sessions || [];
    if (tab === "completed") return completedData?.sessions || [];
    return [];
  }, [tab, allLiveSessions, activeData, myData, completedData]);

  const isLoading =
    (tab === "all" && (loadingActive || loadingMine)) ||
    (tab === "active" && loadingActive) ||
    (tab === "mine" && loadingMine) ||
    (tab === "invitations" && loadingInv) ||
    (tab === "completed" && loadingCompleted);

  const isError =
    (tab === "all" && errorActive && errorMine) ||
    (tab === "active" && errorActive) ||
    (tab === "mine" && errorMine) ||
    (tab === "completed" && errorCompleted);

  const filteredSessions = useMemo(() => {
    const q = search.trim().toLowerCase();
    return sourceList.filter((s) => {
      if (difficulty !== "All" && s.difficulty?.toLowerCase() !== difficulty.toLowerCase()) {
        return false;
      }
      if (q) {
        const hay = `${s.problem || ""} ${s.interviewType || ""} ${s.host?.name || ""} ${s._id || ""}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [sourceList, difficulty, search]);

  const handleJoinById = (e) => {
    e.preventDefault();
    const target = parseJoinTarget(joinInput);
    if (!target) {
      setJoinError("Enter a valid shareable invite link, session ID, or invite code.");
      return;
    }
    setJoinError("");
    navigate(target.path);
  };

  const handleCopyInvite = (session) => {
    const base = `${window.location.origin}/session/${session._id}`;
    const url = session.inviteCode
      ? `${base}?invite=${encodeURIComponent(session.inviteCode)}`
      : base;
    navigator.clipboard?.writeText(url);
    toast.success("Shareable invite link copied");
  };

  const handleAcceptInvitation = async (inv) => {
    const res = await acceptInvMutation.mutateAsync(inv._id);
    if (res?.session?._id) {
      const code = res.session.inviteCode || inv.token;
      navigate(
        code
          ? `/session/${res.session._id}?invite=${encodeURIComponent(code)}`
          : `/session/${res.session._id}`
      );
    }
  };

  return (
    <div className="min-h-screen bg-[#11110F] text-[#EAE9E3] flex flex-col">
      <AppNavbar />

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="text-xs font-mono uppercase tracking-wider text-[#C49A65]">
              Mock Interviews
            </p>
            <h1 className="text-2xl font-semibold tracking-tight text-[#EAE9E3] mt-1">
              Practice with a Partner
            </h1>
            <p className="text-sm text-[#A09E95] mt-1">
              Create private email-invited or public mock interviews across DSA, HR, Technical, and
              Mixed Placement rounds.
            </p>
          </div>

          <Button variant="primary" size="md" onClick={() => setShowCreateModal(true)}>
            <PlusIcon className="w-4 h-4" />
            Create Interview
          </Button>
        </div>

        {/* Join via Link or ID */}
        <form
          onSubmit={handleJoinById}
          className="bg-[#1B1B18] border border-[#302F29] rounded-xl p-4 flex flex-col sm:flex-row items-stretch sm:items-center gap-3"
        >
          <div className="flex-1 relative">
            <LinkIcon className="w-4 h-4 text-[#77766F] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={joinInput}
              onChange={(e) => {
                setJoinInput(e.target.value);
                if (joinError) setJoinError("");
              }}
              placeholder="Paste a shareable link, session ID, or private invite code..."
              className="w-full h-9 pl-9 pr-3 rounded-lg bg-[#151512] border border-[#302F29] text-sm text-[#EAE9E3] placeholder-[#77766F] focus:outline-none focus:border-[#9A87E8]"
            />
          </div>
          <Button type="submit" variant="secondary" size="md">
            Join Session
            <ArrowRightIcon className="w-4 h-4" />
          </Button>
        </form>
        {joinError && <p className="text-xs text-[#D66B6B] -mt-3">{joinError}</p>}

        {/* Tabs & Filters */}
        <div className="bg-[#1B1B18] border border-[#302F29] rounded-xl p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1.5">
              {TABS.map((t) => (
                <button
                  key={t.key}
                  type="button"
                  onClick={() => setTab(t.key)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                    tab === t.key
                      ? "bg-[#9A87E8]/15 text-[#9A87E8] border border-[#9A87E8]/35"
                      : "bg-[#151512] text-[#A09E95] hover:text-[#EAE9E3] border border-[#302F29]"
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            {tab !== "invitations" && (
              <div className="flex items-center gap-1 bg-[#151512] border border-[#302F29] rounded-lg p-1">
                {DIFFICULTIES.map((diff) => (
                  <button
                    key={diff}
                    type="button"
                    onClick={() => setDifficulty(diff)}
                    className={`px-2.5 h-7 rounded text-xs font-medium transition-colors cursor-pointer ${
                      difficulty === diff
                        ? "bg-[#22221E] text-[#EAE9E3] border border-[#302F29]"
                        : "text-[#77766F] hover:text-[#EAE9E3]"
                    }`}
                  >
                    {diff}
                  </button>
                ))}
              </div>
            )}
          </div>

          {tab !== "invitations" && (
            <div className="relative">
              <SearchIcon className="w-4 h-4 text-[#77766F] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search sessions by title, type, host name, or session ID..."
                className="w-full h-9 pl-9 pr-3 rounded-lg bg-[#151512] border border-[#302F29] text-sm text-[#EAE9E3] placeholder-[#77766F] focus:outline-none focus:border-[#9A87E8]"
              />
            </div>
          )}
        </div>

        {/* Invitations Inbox Tab */}
        {tab === "invitations" ? (
          isLoading ? (
            <div className="space-y-3">
              <SkeletonBox className="h-20" />
              <SkeletonBox className="h-20" />
            </div>
          ) : invitations.length === 0 ? (
            <EmptyState
              icon={<MailIcon className="w-5 h-5" />}
              title="No interview invitations"
              description="When someone invites you via email to a private mock interview, it will appear here."
            />
          ) : (
            <div className="space-y-3">
              {invitations.map((inv) => {
                const sess = inv.sessionId;
                return (
                  <div
                    key={inv._id}
                    className="bg-[#1B1B18] border border-[#302F29] rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-semibold text-[#EAE9E3]">
                          {sess?.problem || "Private Interview"}
                        </span>
                        {sess?.interviewType && (
                          <StatusBadge variant="accent">
                            {sess.interviewType.toUpperCase()}
                          </StatusBadge>
                        )}
                        <StatusBadge
                          variant={
                            inv.status === "accepted"
                              ? "success"
                              : inv.status === "pending"
                                ? "gold"
                                : "error"
                          }
                        >
                          {inv.status}
                        </StatusBadge>
                      </div>
                      <div className="text-xs text-[#77766F]">
                        Invited by <strong className="text-[#EAE9E3]">{inv.inviterId?.name || "Host"}</strong>
                        {sess?.totalDurationMinutes ? ` · ${sess.totalDurationMinutes} min` : ""}
                        {sess?.scheduledFor ? ` · Scheduled: ${formatCreatedTime(sess.scheduledFor)}` : ""}
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      {inv.status === "pending" && sess ? (
                        <>
                          <Button
                            type="button"
                            variant="danger"
                            size="sm"
                            disabled={rejectInvMutation.isPending}
                            onClick={() => rejectInvMutation.mutate(inv._id)}
                          >
                            <XIcon className="w-3.5 h-3.5" />
                            Decline
                          </Button>
                          <Button
                            type="button"
                            variant="primary"
                            size="sm"
                            disabled={acceptInvMutation.isPending}
                            onClick={() => handleAcceptInvitation(inv)}
                          >
                            <CheckIcon className="w-3.5 h-3.5" />
                            Accept & Enter
                          </Button>
                        </>
                      ) : inv.status === "accepted" && sess ? (
                        <Link
                          to={`/session/${sess._id}?invite=${encodeURIComponent(
                            sess.inviteCode || inv.token
                          )}`}
                        >
                          <Button variant="secondary" size="sm">
                            Enter Room
                          </Button>
                        </Link>
                      ) : null}
                    </div>
                  </div>
                );
              })}
            </div>
          )
        ) : isLoading ? (
          <div className="space-y-3">
            {[...Array(4)].map((_, i) => (
              <SkeletonBox key={i} className="h-20" />
            ))}
          </div>
        ) : isError ? (
          <ErrorState
            title="Unable to load sessions"
            message="There was a problem reaching the sessions API."
            onRetry={() => {
              if (tab === "all") {
                refetchActive();
                refetchMine();
              } else if (tab === "active") refetchActive();
              else if (tab === "mine") refetchMine();
              else refetchCompleted();
            }}
          />
        ) : filteredSessions.length === 0 ? (
          <EmptyState
            icon={<UsersIcon className="w-5 h-5" />}
            title={
              tab === "all"
                ? "No live meetings right now"
                : tab === "active"
                  ? "No open public rooms right now"
                  : tab === "mine"
                    ? "You haven't hosted or joined any sessions yet"
                    : "No completed or cancelled sessions yet"
            }
            description="Create a DSA, HR, Technical, or Mixed interview session and invite a partner."
            action={
              <Button variant="primary" size="sm" onClick={() => setShowCreateModal(true)}>
                <PlusIcon className="w-3.5 h-3.5" />
                Create Interview
              </Button>
            }
          />
        ) : (
          <div className="space-y-3">
            {filteredSessions.map((s) => {
              const isHostRole = s.host?.clerkId === user?.id;
              const isPartRole = s.participant?.clerkId === user?.id;
              const isMine = isHostRole || isPartRole;
              const isFull = Boolean(s.participant) && !isMine;
              const isClosed = s.status === "completed" || s.status === "cancelled";
              const durationStr = formatDurationBadge(s.durationSeconds);
              const showTimeline = expandedTimelineId === s._id;

              return (
                <div
                  key={s._id}
                  className="bg-[#1B1B18] border border-[#302F29] rounded-xl p-4 space-y-3"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="min-w-0 space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-semibold text-[#EAE9E3]">
                          {s.problem}
                        </span>
                        <StatusBadge variant="accent">
                          {(s.interviewType || "dsa").toUpperCase()}
                        </StatusBadge>
                        <DifficultyBadge difficulty={s.difficulty} />
                        <StatusBadge
                          variant={
                            s.status === "active"
                              ? "success"
                              : s.status === "waiting"
                                ? "gold"
                                : s.status === "cancelled"
                                  ? "error"
                                  : "neutral"
                          }
                        >
                          {s.status === "waiting"
                            ? "Waiting Room"
                            : s.status.charAt(0).toUpperCase() + s.status.slice(1)}
                        </StatusBadge>
                        {s.visibility === "private" && (
                          <StatusBadge variant="neutral">
                            <LockIcon className="w-3 h-3" />
                            Private
                          </StatusBadge>
                        )}
                        {isMine && (
                          <StatusBadge variant="accent">
                            {isHostRole ? "Host" : "Candidate"}
                          </StatusBadge>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#77766F]">
                        <span className="inline-flex items-center gap-1">
                          <CrownIcon className="w-3.5 h-3.5 text-[#C49A65]" />
                          Host: {s.host?.name || "Host"}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <UsersIcon className="w-3.5 h-3.5" />
                          {s.participant ? "2/2" : "1/2"} participants
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Clock3Icon className="w-3.5 h-3.5" />
                          {formatCreatedTime(s.createdAt)}
                        </span>
                        {s.invitationStatus === "pending" && (
                          <span className="text-[#D5A64D]">Invite pending</span>
                        )}
                        {durationStr && (
                          <span className="font-mono text-[#A09E95]">
                            Duration: {durationStr}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      {s.timeline?.length > 0 && (
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() =>
                            setExpandedTimelineId(showTimeline ? null : s._id)
                          }
                        >
                          <HistoryIcon className="w-3.5 h-3.5" />
                          Timeline ({s.timeline.length})
                        </Button>
                      )}

                      {!isClosed && (
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => handleCopyInvite(s)}
                          title="Copy invite link"
                        >
                          <CopyIcon className="w-3.5 h-3.5" />
                          Invite
                        </Button>
                      )}

                      {s._pendingInvitation ? (
                        <Button
                          type="button"
                          variant="primary"
                          size="sm"
                          disabled={acceptInvMutation.isPending}
                          onClick={() => handleAcceptInvitation(s._pendingInvitation)}
                        >
                          <CheckIcon className="w-3.5 h-3.5" />
                          Accept & Enter
                        </Button>
                      ) : isClosed ? (
                        isMine && s.status === "completed" ? (
                          <Link to={`/session/${s._id}`}>
                            <Button variant="secondary" size="sm">
                              View Report
                            </Button>
                          </Link>
                        ) : (
                          <StatusBadge variant="neutral">
                            {s.status === "cancelled" ? "Cancelled" : "Ended"}
                          </StatusBadge>
                        )
                      ) : isFull ? (
                        <StatusBadge variant="warning">Full (2/2)</StatusBadge>
                      ) : (
                        <Link
                          to={
                            s.inviteCode
                              ? `/session/${s._id}?invite=${encodeURIComponent(s.inviteCode)}`
                              : `/session/${s._id}`
                          }
                        >
                          <Button variant={isMine ? "secondary" : "primary"} size="sm">
                            {isMine ? "Rejoin" : "Join"}
                            <ArrowRightIcon className="w-3.5 h-3.5" />
                          </Button>
                        </Link>
                      )}
                    </div>
                  </div>

                  {showTimeline && s.timeline?.length > 0 && (
                    <div className="pt-3 border-t border-[#262520] space-y-1.5">
                      {s.timeline.map((ev, idx) => (
                        <div
                          key={idx}
                          className="flex items-center justify-between text-xs text-[#A09E95]"
                        >
                          <span>
                            <strong className="text-[#EAE9E3]">{ev.actorName}:</strong>{" "}
                            {ev.detail || ev.event}
                          </span>
                          <span className="font-mono text-[11px] text-[#77766F]">
                            {new Date(ev.timestamp).toLocaleTimeString([], {
                              hour: "2-digit",
                              minute: "2-digit",
                            })}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </main>

      <Footer />

      <CreateSessionModal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        onCreateRoom={(payload) => createSessionMutation.mutateAsync(payload)}
        isCreating={createSessionMutation.isPending}
        onEnterRoom={(sessionId) => navigate(`/session/${sessionId}`)}
      />
    </div>
  );
}
