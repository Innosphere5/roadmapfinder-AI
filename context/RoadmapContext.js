import React, { createContext, useState, useContext, useEffect, useMemo, useCallback } from 'react';
import { useAuth } from './AuthContext';
import { supabase } from '../lib/supabase';

const RoadmapContext = createContext();

// ─── Default empty stats shape ────────────────────────────────────────────────
// Mirrors exactly what computeProgress() used to return so every screen
// that destructures progressStats keeps working without any changes.
const EMPTY_STATS = {
  totalTopics: 0,
  completedTopics: 0,
  totalPhases: 0,
  completedPhasesCount: 0,
  completedPhasesDetails: [],
  overallPercent: 0,
  estimatedHoursLearned: 0,
  skill: '',
  level: '',
  xp: 0,
  streak: 0,
  currentPhaseIdx: 0,
  currentPhase: null,
  nextPhase: null,
  nextTopic: null,
  activeAssignment: null,
  phases: [],
};

// ─── Derive lightweight UI fields from the raw roadmap object ─────────────────
// This does NOT calculate XP / streak / hours — those now come from the DB.
// It only derives the structural fields that are needed for rendering
// (currentPhase, nextTopic, phases list, etc.) which are cheaply computed
// from data that is already in memory.
function deriveStructuralStats(roadmap, userStats) {
  if (!roadmap) return { ...EMPTY_STATS };

  // ── CRITICAL FIX: AI JSON uses "modules", backend uses "phases" ──────────
  // The Groq prompt returns { modules: [...] } but Supabase JOIN returns
  // { phases: [...] }. Previously only "phases" was checked, so freshly
  // generated roadmaps (stored as raw AI JSON) always showed totalPhases = 0
  // → HomeScreen showed the empty "No roadmap yet" card.
  const rawPhases = roadmap.phases || roadmap.modules || [];

  // Normalise phase shape
  const phases = rawPhases.map((p) => ({
    ...p,
    name: p.title || p.phase || 'Phase',
    topics: p.topics || [],
    assignments: p.assignments || [],
  }));

  let totalTopics = 0;
  const completedPhasesDetails = [];
  let currentPhaseIdx = roadmap.current_phase_idx ?? 0;
  let nextTopic = null;
  let activeAssignment = null;

  phases.forEach((phase, idx) => {
    const topics = phase.topics || [];
    totalTopics += topics.length;

    // Count how many topics in this phase are done
    const completedInPhase = topics.filter((t) => (t.user_progress || []).length > 0);
    const isPhaseComplete =
      phase.is_completed === true ||
      (topics.length > 0 && completedInPhase.length === topics.length);

    if (isPhaseComplete) {
      completedPhasesDetails.push({
        title: phase.name,
        completedAt: phase.completed_at || null,
      });
    }

    // Find the first incomplete topic in the current active phase
    if (!nextTopic && idx === currentPhaseIdx) {
      const incomplete = topics.find((t) => (t.user_progress || []).length === 0);
      if (incomplete) nextTopic = incomplete;
    }

    // If all topics done but assignment pending, surface it
    const assignments = phase.assignments || [];
    if (
      topics.length > 0 &&
      completedInPhase.length === topics.length &&
      assignments.length > 0
    ) {
      const assgn = assignments[0];
      const aProg = assgn.user_progress || [];
      if (aProg.length === 0 && !activeAssignment) {
        activeAssignment = assgn;
      }
    }
  });

  // Safe bounds
  if (currentPhaseIdx >= phases.length) currentPhaseIdx = Math.max(phases.length - 1, 0);
  if (currentPhaseIdx < 0) currentPhaseIdx = 0;

  // Use pre-calculated values from Supabase columns where available,
  // fall back to counting locally if the columns haven't been populated yet.
  const completedTopics = phases.reduce(
    (acc, p) =>
      acc + (p.topics || []).filter((t) => (t.user_progress || []).length > 0).length,
    0
  );

  const overallPercent = totalTopics > 0
    ? Math.round((completedTopics / totalTopics) * 100)
    : 0;

  return {
    totalTopics,
    completedTopics,
    totalPhases: phases.length,
    completedPhasesCount: completedPhasesDetails.length,
    completedPhasesDetails,
    overallPercent,
    // XP / streak / hours come from the user_stats endpoint, NOT computed here
    estimatedHoursLearned: Math.round(userStats.total_hours_learned ?? 0),
    xp: userStats.xp ?? 0,
    streak: userStats.streak ?? 0,
    skill: roadmap.skill || '',
    level: roadmap.level || '',
    currentPhaseIdx,
    currentPhase: phases[currentPhaseIdx] || null,
    nextPhase: phases[currentPhaseIdx + 1] || null,
    nextTopic,
    activeAssignment,
    phases,
  };
}

// ─── Provider ─────────────────────────────────────────────────────────────────
export const RoadmapProvider = ({ children }) => {
  const { user } = useAuth();

  const [roadmapData, setRoadmapData] = useState({
    topic: 'aiml',
    subTopic: '',
    level: 'beginner',
    commitment: '1to2',
    goal: 'job',
  });

  const [generatedRoadmap, setGeneratedRoadmap] = useState(null);
  const [loadingRoadmap, setLoadingRoadmap] = useState(false);
  const [roadmapFetched, setRoadmapFetched] = useState(false);

  // Separate state for user stats fetched from /api/user/stats
  const [userStats, setUserStats] = useState({
    xp: 0,
    streak: 0,
    last_activity_date: null,
    total_hours_learned: 0,
  });

  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);

  // ── Fetch helpers ────────────────────────────────────────────────────────────

  const getBackendUrl = () =>
    process.env.EXPO_PUBLIC_BACKEND_URL || 'http://localhost:3000';

  const fetchUserStats = useCallback(async (userId) => {
    try {
      const ts = new Date().getTime();
      const res = await fetch(`${getBackendUrl()}/api/user/stats/${userId}?_t=${ts}`, {
        headers: {
          'Cache-Control': 'no-cache, no-store, must-revalidate',
          'Pragma': 'no-cache',
          'Expires': '0'
        }
      });
      if (res.ok) {
        const data = await res.json();
        setUserStats(data);
      }
    } catch (err) {
      console.error('[RoadmapContext] fetchUserStats error:', err);
    }
  }, []);

  const fetchRoadmap = useCallback(async (userId) => {
    setLoadingRoadmap(true);
    try {
      const ts = new Date().getTime();
      const res = await fetch(`${getBackendUrl()}/api/roadmap/${userId}?_t=${ts}`, {
        headers: {
          'Cache-Control': 'no-cache, no-store, must-revalidate',
          'Pragma': 'no-cache',
          'Expires': '0'
        }
      });
      let data = await res.json();
      
      // ─── CRITICAL: Validate and ensure roadmap structure ─────────────────
      if (data) {
        const phases = data.phases || data.modules || [];
        console.log(`[RoadmapContext] Received roadmap with ${phases.length} phases/modules`);
        
        // Count assignments for debugging
        let totalAssignments = 0;
        phases.forEach((phase, idx) => {
          const phaseAssignments = phase.assignments || [];
          totalAssignments += phaseAssignments.length;
          console.log(`[RoadmapContext] Phase ${idx} (${phase.title}): ${phaseAssignments.length} assignments`);
        });
        
        console.log(`[RoadmapContext] Total assignments in roadmap: ${totalAssignments}`);
      }
      
      setGeneratedRoadmap(data || null);
    } catch (error) {
      console.error('[RoadmapContext] fetchRoadmap error:', error);
    } finally {
      setLoadingRoadmap(false);
      setRoadmapFetched(true);
    }
  }, []);

  const fetchNotifications = useCallback(async (userId) => {
    try {
      const ts = new Date().getTime();
      const res = await fetch(`${getBackendUrl()}/api/notifications/${userId}?_t=${ts}`);
      if (res.ok) {
        const data = await res.json();
        setNotifications(data);
        setUnreadCount(data.filter(n => !n.is_read).length);
      }
    } catch (err) {
      console.error('[RoadmapContext] fetchNotifications error:', err);
    }
  }, []);

  // ── Bootstrap on sign-in ─────────────────────────────────────────────────────
  // CRITICAL: This useEffect handles fetching user data when they sign in.
  // It also properly cleans up state when user logs out.
  useEffect(() => {
    if (user?.id) {
      console.log(`[RoadmapContext] User signed in: ${user.id}. Fetching fresh data...`);
      
      // CRITICAL FIX: Force fresh fetch (no cache) when user changes
      setGeneratedRoadmap(null);
      setUserStats({
        xp: 0,
        streak: 0,
        last_activity_date: null,
        total_hours_learned: 0,
      });
      setNotifications([]);
      setUnreadCount(0);
      setRoadmapFetched(false);
      
      // Now fetch fresh data for this user
      fetchRoadmap(user.id);
      fetchUserStats(user.id);
      fetchNotifications(user.id);

      // Listen for realtime notifications
      const channel = supabase
        .channel(`notifications-db-changes-${user.id}`)
        .on(
          'postgres_changes',
          { event: 'INSERT', schema: 'public', table: 'notifications', filter: `user_id=eq.${user.id}` },
          (payload) => {
            console.log('New notification received:', payload.new);
            setNotifications(prev => [payload.new, ...prev]);
            setUnreadCount(prev => prev + 1);
          }
        )
        .subscribe();

      return () => {
        supabase.removeChannel(channel);
      };
    } else {
      // User logged out - clear all data
      console.log('[RoadmapContext] User logged out. Clearing all data...');
      setGeneratedRoadmap(null);
      setUserStats({
        xp: 0,
        streak: 0,
        last_activity_date: null,
        total_hours_learned: 0,
      });
      setNotifications([]);
      setUnreadCount(0);
      setRoadmapFetched(false);
    }
  }, [user?.id, fetchRoadmap, fetchUserStats, fetchNotifications]);

  // ── Derived progress stats (no heavy math) ───────────────────────────────────
  const progressStats = useMemo(
    () => deriveStructuralStats(generatedRoadmap, userStats),
    [generatedRoadmap, userStats]
  );

  // ── Roadmap data updater ─────────────────────────────────────────────────────
  const updateRoadmapData = (newData) => {
    setRoadmapData((prev) => ({ ...prev, ...newData }));
  };

  // ── Mark topic as complete ────────────────────────────────────────────────────
  // Strategy: fire the backend call → on success, re-fetch roadmap + stats
  // so the UI reflects 100 % accurate server-side calculations.
  // Optimistic update is still applied for snappy UI feel.
  const markTopicCompleted = async (topicId, videoDurationSeconds = 0) => {
    console.log('[RoadmapContext] markTopicCompleted:', topicId, 'videoDurationSeconds:', videoDurationSeconds);
    console.log('[RoadmapContext] user object:', user);
    if (!user?.id || !topicId) {
      console.warn('[RoadmapContext] Missing user.id or topicId — aborting');
      return { success: false, error: 'Missing user ID or topic ID' };
    }

    // ── Optimistic update ──────────────────────────────────────────────────────
    // Instantly mark the topic as done in local state so the UI
    // feels responsive while the network round-trip completes.
    setGeneratedRoadmap((prev) => {
      if (!prev) return prev;
      const next = JSON.parse(JSON.stringify(prev)); // deep clone
      next.phases?.forEach((phase) => {
        phase.topics?.forEach((topic) => {
          if (topic.id === topicId) {
            if (!topic.user_progress) topic.user_progress = [];
            topic.user_progress.push({ created_at: new Date().toISOString() });
          }
        });
      });
      return next;
    });

    try {
      const res = await fetch(`${getBackendUrl()}/api/progress/complete`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: user.id, topicId, videoDurationSeconds }),
      });

      if (res.ok) {
        const result = await res.json();
        console.log('[RoadmapContext] backend result:', result);

        // Apply the authoritative stats from the server response immediately
        // (avoids needing a second round-trip for XP/streak updates)
        if (result.xp !== undefined) {
          setUserStats((prev) => ({
            ...prev,
            xp: result.xp,
            streak: result.streak ?? prev.streak,
            total_hours_learned: result.totalHoursLearned ?? prev.total_hours_learned,
          }));
        }

        // Re-fetch to sync phase flags, overall_percent, etc. from Supabase
        await Promise.all([fetchRoadmap(user.id), fetchUserStats(user.id)]);
        return { success: true };
      } else {
        const errText = await res.text();
        console.error('[RoadmapContext] server error:', res.status, errText);
        // Revert optimistic update by re-fetching truth from server
        await Promise.all([fetchRoadmap(user.id), fetchUserStats(user.id)]);
        return { success: false, error: errText };
      }
    } catch (error) {
      console.error('[RoadmapContext] network error:', error);
      // Revert
      await Promise.all([fetchRoadmap(user.id), fetchUserStats(user.id)]);
      return { success: false, error: error.message };
    }
  };

  const markAssignmentCompleted = async (assignmentId) => {
    if (!user?.id || !assignmentId) return { success: false, error: 'Missing ID' };

    try {
      const res = await fetch(`${getBackendUrl()}/api/assignments/complete`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: user.id, assignmentId }),
      });

      if (res.ok) {
        const result = await res.json();
        if (result.xp !== undefined) {
          setUserStats(prev => ({ ...prev, xp: result.xp }));
        }
        await Promise.all([fetchRoadmap(user.id), fetchUserStats(user.id)]);
        return { success: true };
      } else {
        const errText = await res.text();
        return { success: false, error: errText };
      }
    } catch (error) {
      console.error('[RoadmapContext] markAssignmentCompleted error:', error);
      return { success: false, error: error.message };
    }
  };

  const markNotificationsRead = async () => {
    if (!user?.id) return;
    try {
      const res = await fetch(`${getBackendUrl()}/api/notifications/read`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: user.id }),
      });
      if (res.ok) {
        setNotifications(prev => prev.map(n => ({ ...n, is_read: true })));
        setUnreadCount(0);
      }
    } catch (error) {
      console.error('Error marking notifications as read:', error);
    }
  };

  // ── Context value ─────────────────────────────────────────────────────────────
  return (
    <RoadmapContext.Provider
      value={{
        roadmapData,
        updateRoadmapData,
        generatedRoadmap,
        setGeneratedRoadmap,
        loadingRoadmap,
        roadmapFetched,
        progressStats,
        userStats,
        notifications,
        unreadCount,
        markTopicCompleted,
        markAssignmentCompleted,
        markNotificationsRead,
        refreshRoadmap: () => {
          if (user?.id) {
            fetchRoadmap(user.id);
            fetchUserStats(user.id);
            fetchNotifications(user.id);
          }
        },
      }}
    >
      {children}
    </RoadmapContext.Provider>
  );
};

export const useRoadmap = () => {
  const context = useContext(RoadmapContext);
  if (!context) {
    throw new Error('useRoadmap must be used within a RoadmapProvider');
  }
  return context;
};
