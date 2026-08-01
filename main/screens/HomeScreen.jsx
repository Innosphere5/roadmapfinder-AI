import React, { useMemo, useEffect, useRef } from 'react';
import {
    View, Text, StyleSheet, ScrollView, TouchableOpacity,
    StatusBar, Platform, Animated, Image
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRoadmap } from '../../context/RoadmapContext';
import { useAuth } from '../../context/AuthContext';
import BottomTabBar from '../components/BottomTabBar';

const BLUE = '#2563EB';
const NAVY = '#0F172A';
const LIGHT_BG = '#F1F5F9';

function getGreeting() {
    const h = new Date().getHours();
    if (h < 12) return 'Good morning,';
    if (h < 17) return 'Good afternoon,';
    return 'Good evening,';
}

// ── Day Labels ─────────────────────────────────────────────────────────────────
const DAY_LABELS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

function WeekTracker({ streak = 4 }) {
    const today = new Date().getDay(); // 0 = Sunday
    return (
        <View style={wt.row}>
            {DAY_LABELS.map((label, i) => {
                const isToday = i === today;
                const isDone = i < today && i >= today - streak;
                return (
                    <View key={i} style={wt.col}>
                        <Text style={[wt.label, isToday && wt.labelToday]}>{label}</Text>
                        <View style={[
                            wt.circle,
                            isToday ? wt.circleToday : isDone ? wt.circleDone : wt.circleEmpty
                        ]}>
                            {isDone && <Ionicons name="checkmark" size={10} color="#fff" />}
                            {isToday && <View style={wt.todayDot} />}
                        </View>
                    </View>
                );
            })}
        </View>
    );
}
const wt = StyleSheet.create({
    row: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 12 },
    col: { alignItems: 'center', gap: 4 },
    label: { fontSize: 10, fontWeight: '700', color: 'rgba(255,255,255,0.55)', letterSpacing: 0.2 },
    labelToday: { color: '#fff' },
    circle: {
        width: 30, height: 30, borderRadius: 15,
        alignItems: 'center', justifyContent: 'center',
    },
    circleToday: { backgroundColor: '#fff' },
    circleDone: { backgroundColor: '#60A5FA' },
    circleEmpty: { backgroundColor: 'rgba(255,255,255,0.12)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.18)' },
    todayDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: BLUE },
});

// ── Difficulty Badge ───────────────────────────────────────────────────────────
function DiffBadge({ level = 'intermediate' }) {
    const cfg = {
        beginner: { bg: '#DCFCE7', color: '#16A34A' },
        intermediate: { bg: '#FEF9C3', color: '#CA8A04' },
        advanced: { bg: '#FEE2E2', color: '#DC2626' },
    }[level?.toLowerCase()] || { bg: '#EEF2FF', color: '#4F46E5' };
    return (
        <View style={[db.badge, { backgroundColor: cfg.bg }]}>
            <Text style={[db.txt, { color: cfg.color }]}>{level?.toUpperCase()}</Text>
        </View>
    );
}
const db = StyleSheet.create({
    badge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6 },
    txt: { fontSize: 9, fontWeight: '800', letterSpacing: 0.4 },
});

// ── Phase Emoji ────────────────────────────────────────────────────────────────
function phaseEmoji(phaseTitle = '') {
    const t = phaseTitle.toLowerCase();
    if (t.includes('found') || t.includes('web') || t.includes('html')) return '🌐';
    if (t.includes('dsa') || t.includes('algo')) return '🧠';
    if (t.includes('front') || t.includes('react') || t.includes('ui')) return '🎨';
    if (t.includes('back') || t.includes('server') || t.includes('api')) return '⚙️';
    if (t.includes('database') || t.includes('sql') || t.includes('mongo')) return '🗄️';
    if (t.includes('devops') || t.includes('deploy') || t.includes('cloud')) return '☁️';
    if (t.includes('system') || t.includes('design')) return '🏗️';
    if (t.includes('ai') || t.includes('ml') || t.includes('machine')) return '🤖';
    if (t.includes('project') || t.includes('job') || t.includes('career')) return '🚀';
    if (t.includes('math') || t.includes('stat')) return '📐';
    return '📚';
}

// ── Home Screen ────────────────────────────────────────────────────────────────
export default function HomeScreen({ navigation }) {
    const { generatedRoadmap, loadingRoadmap, progressStats } = useRoadmap();
    const { user, profile } = useAuth();
    const fadeAnim = useRef(new Animated.Value(0)).current;

    useEffect(() => {
        Animated.timing(fadeAnim, { toValue: 1, duration: 400, useNativeDriver: true }).start();
    }, []);

    // ── Real data from RoadmapContext ──
    const {
        totalTopics,
        completedTopics,
        totalPhases,
        completedPhasesCount,
        overallPercent,
        skill: rsSkill,
        xp,
        streak,
        currentPhaseIdx,
        currentPhase,
        nextPhase,
        nextTopic,
        activeAssignment,
        phases
    } = progressStats || {};

    const hasRoadmap = totalPhases > 0;
    const skill = rsSkill || generatedRoadmap?.skill || 'Your Learning Path';

    // ── Profile Data ──
    const { displayName, profileImageB64 } = profile || {};
    const firstName = displayName || user?.firstName || user?.username || 'Learner';
    const initials = firstName.charAt(0).toUpperCase();

    const avatarSource = profileImageB64
        ? { uri: `data:image/jpeg;base64,${profileImageB64}` }
        : null;

    return (
        <SafeAreaView style={s.safe} edges={['top', 'bottom']}>
            <StatusBar barStyle="dark-content" backgroundColor={LIGHT_BG} />

            <Animated.ScrollView
                style={s.scroll}
                contentContainerStyle={s.content}
                showsVerticalScrollIndicator={false}
                opacity={fadeAnim}
            >
                {/* ──────────── HEADER ──────────── */}
                <View style={s.header}>
                    <View>
                        <Text style={s.greeting}>{getGreeting()}</Text>
                        <Text style={s.userName}>{firstName} 👋</Text>
                    </View>
                    <View style={s.headerRight}>
                        <TouchableOpacity
                            style={s.iconBtn}
                            onPress={() => navigation?.navigate?.('Notification')}
                        >
                            <Ionicons name="notifications-outline" size={18} color="#475569" />
                            <View style={s.badge} />
                        </TouchableOpacity>
                        <TouchableOpacity
                            style={s.avatar}
                            onPress={() => navigation?.navigate?.('Profile')}
                        >
                            {avatarSource ? (
                                <Image source={avatarSource} style={s.avatarImg} />
                            ) : (
                                <Text style={s.avatarTxt}>{initials}</Text>
                            )}
                        </TouchableOpacity>
                    </View>
                </View>

                {/* ──────────── STATS BANNER (Redesigned) ──────────── */}
                <View style={s.statsBanner}>

                    {/* Top row: 3 stats side by side */}
                    <View style={s.statsTopRow}>

                        {/* 🔥 Streak */}
                        <View style={s.statBlock}>
                            <View style={s.statIconRow}>
                                <Text style={s.statEmoji}>🔥</Text>
                                <Text style={s.statValue}>{streak}</Text>
                            </View>
                            <Text style={s.statLabel}>Day Streak</Text>
                        </View>

                        <View style={s.statDivider} />

                        {/* ⚡ XP */}
                        <View style={s.statBlock}>
                            <View style={s.statIconRow}>
                                <Text style={s.statEmoji}>⚡</Text>
                                <Text style={s.statValue}>{xp.toLocaleString()}</Text>
                            </View>
                            <Text style={s.statLabel}>XP Earned</Text>
                        </View>

                        <View style={s.statDivider} />

                        {/* 📚 Topics */}
                        <View style={s.statBlock}>
                            <View style={s.statIconRow}>
                                <Text style={s.statEmoji}>📚</Text>
                                <Text style={s.statValue}>{completedTopics || 0}</Text>
                            </View>
                            <Text style={s.statLabel}>Topics Done</Text>
                        </View>
                    </View>

                    {/* Divider */}
                    <View style={s.bannerHDivider} />

                    {/* Bottom: weekly day tracker */}
                    <View>
                        <Text style={s.weekTitle}>This Week's Activity</Text>
                        <WeekTracker streak={streak || 0} />
                    </View>
                </View>

                {/* ──────────── CURRENT LEARNING PATH ──────────── */}
                <View style={s.sectionRow}>
                    <Text style={s.sectionTitle}>Current path</Text>
                    <TouchableOpacity onPress={() => navigation?.navigate?.('Roadmap')}>
                        <Text style={s.sectionLink}>View roadmap →</Text>
                    </TouchableOpacity>
                </View>

                {hasRoadmap ? (
                    <View style={s.pathCard}>
                        {/* Top: skill + icon */}
                        <View style={s.pathTop}>
                            <View style={{ flex: 1, paddingRight: 12 }}>
                                <View style={s.phasePill}>
                                    <Text style={s.phasePillTxt}>
                                        PHASE {(currentPhaseIdx || 0) + 1} OF {totalPhases}
                                    </Text>
                                </View>
                                <Text style={s.pathTitle}>{skill}</Text>
                                <Text style={s.pathMeta}>
                                    {totalTopics} topics across {totalPhases} phases
                                </Text>
                            </View>
                            <View style={s.pathEmoji}>
                                <Text style={{ fontSize: 30 }}>
                                    {phaseEmoji(currentPhase?.name)}
                                </Text>
                            </View>
                        </View>

                        {/* Current phase name */}
                        {currentPhase && (
                            <View style={s.currentPhaseBox}>
                                <Ionicons name="bookmark" size={13} color={BLUE} />
                                <Text style={s.currentPhaseTitle}>
                                    Now: {currentPhase.name}
                                </Text>
                                {currentPhase.duration ? (
                                    <View style={s.durationPill}>
                                        <Ionicons name="time-outline" size={10} color="#64748B" />
                                        <Text style={s.durationTxt}>{currentPhase.duration}</Text>
                                    </View>
                                ) : null}
                            </View>
                        )}

                        {/* Phase progress dots */}
                        <View style={s.dotsWrap}>
                            <View style={s.dotsLine} />
                            <View style={s.dotsRow}>
                                {Array.from({ length: totalPhases }).map((_, i) => {
                                    const done = i < currentPhaseIdx;
                                    const current = i === currentPhaseIdx;
                                    return (
                                        <View key={i} style={[s.dot, done ? s.dotDone : current ? s.dotCurrent : s.dotLocked]}>
                                            {done
                                                ? <Ionicons name="checkmark" size={11} color="#fff" />
                                                : current
                                                    ? <View style={s.dotInner} />
                                                    : <View style={s.dotInnerLocked} />}
                                        </View>
                                    );
                                })}
                            </View>
                        </View>

                        {/* CTA */}
                        <TouchableOpacity
                            style={s.continueBtn}
                            activeOpacity={0.85}
                            onPress={() => navigation?.navigate?.('Roadmap')}
                        >
                            <Text style={s.continueTxt}>Continue Learning</Text>
                            <View style={s.continueArrow}>
                                <Ionicons name="arrow-forward" size={14} color={NAVY} />
                            </View>
                        </TouchableOpacity>
                    </View>
                ) : (
                    /* No roadmap yet */
                    <TouchableOpacity
                        style={s.emptyCard}
                        activeOpacity={0.8}
                        onPress={() => navigation?.navigate?.('Roadmap')}
                    >
                        <Text style={{ fontSize: 40, marginBottom: 10 }}>🗺️</Text>
                        <Text style={s.emptyTitle}>No roadmap yet</Text>
                        <Text style={s.emptyDesc}>
                            Generate your personalised learning roadmap to get started.
                        </Text>
                        <View style={s.emptyBtn}>
                            <Text style={s.emptyBtnTxt}>Generate Roadmap</Text>
                            <Ionicons name="arrow-forward" size={13} color="#fff" />
                        </View>
                    </TouchableOpacity>
                )}

                {/* ──────────── ACTIVE ASSIGNMENT ──────────── */}
                {activeAssignment && (
                    <>
                        <View style={s.sectionRow}>
                            <Text style={s.sectionTitle}>Unlock Phase: Assignment</Text>
                        </View>

                        <View style={s.taskCard}>
                            <View style={s.taskRow}>
                                <View style={s.taskIconBox}>
                                    <Ionicons name="code-slash" size={20} color={BLUE} />
                                </View>
                                <View style={{ flex: 1 }}>
                                    <View style={s.taskMeta}>
                                        <View style={s.tagBlue}>
                                            <Text style={s.tagBlueTxt}>ASSIGNMENT</Text>
                                        </View>
                                        {activeAssignment.level && (
                                            <DiffBadge level={activeAssignment.level} />
                                        )}
                                    </View>
                                    <Text style={s.taskTitle}>{activeAssignment.title}</Text>
                                    <Text style={s.taskDesc} numberOfLines={2}>
                                        {activeAssignment.problem}
                                    </Text>
                                </View>
                            </View>

                            {/* Requirements preview */}
                            {activeAssignment.requirements?.length > 0 && (
                                <View style={s.reqBox}>
                                    <Text style={s.reqHeader}>What you'll build:</Text>
                                    {activeAssignment.requirements.slice(0, 2).map((r, i) => (
                                        <View key={i} style={s.reqRow}>
                                            <Ionicons name="checkmark-circle" size={13} color="#22C55E" />
                                            <Text style={s.reqTxt} numberOfLines={1}>{r}</Text>
                                        </View>
                                    ))}
                                    {activeAssignment.requirements.length > 2 && (
                                        <Text style={s.reqMore}>
                                            +{activeAssignment.requirements.length - 2} more requirements
                                        </Text>
                                    )}
                                </View>
                            )}

                            <View style={s.taskFooter}>
                                <View style={s.submissionRow}>
                                    <Ionicons name="camera-outline" size={13} color="#64748B" />
                                    <Text style={s.submissionTxt}>
                                        {activeAssignment.submission_type || 'code + output'}
                                    </Text>
                                </View>
                                <TouchableOpacity
                                    style={s.startBtn}
                                    activeOpacity={0.8}
                                    onPress={() => navigation?.navigate?.('Roadmap')}
                                >
                                    <Text style={s.startTxt}>Start</Text>
                                    <Ionicons name="arrow-forward" size={12} color="#fff" />
                                </TouchableOpacity>
                            </View>
                        </View>
                    </>
                )}

                {/* ──────────── UP NEXT TOPIC ──────────── */}
                {!activeAssignment && nextTopic && (
                    <>
                        <View style={s.sectionRow}>
                            <Text style={s.sectionTitle}>Up next</Text>
                        </View>

                        <TouchableOpacity
                            style={s.nextCard}
                            activeOpacity={0.8}
                            onPress={() => navigation?.navigate?.('Roadmap')}
                        >
                            <View style={s.nextIconBox}>
                                <Text style={{ fontSize: 20 }}>
                                    {phaseEmoji(currentPhase?.name)}
                                </Text>
                            </View>
                            <View style={{ flex: 1 }}>
                                <Text style={s.nextLbl}>NEXT TOPIC</Text>
                                <Text style={s.nextTitle}>{nextTopic.title}</Text>
                                <View style={s.nextMetaRow}>
                                    {nextTopic.estimated_time && (
                                        <View style={s.nextMeta}>
                                            <Ionicons name="time-outline" size={11} color="#94A3B8" />
                                            <Text style={s.nextTime}>{nextTopic.estimated_time}</Text>
                                        </View>
                                    )}
                                    {nextTopic.difficulty && (
                                        <DiffBadge level={nextTopic.difficulty} />
                                    )}
                                </View>
                            </View>
                            <View style={s.nextArrow}>
                                <Ionicons name="chevron-forward" size={15} color="#64748B" />
                            </View>
                        </TouchableOpacity>
                    </>
                )}

                {/* ──────────── ALL PHASES OVERVIEW ──────────── */}
                {hasRoadmap && phases && phases.length > 0 && (
                    <>
                        <View style={s.sectionRow}>
                            <Text style={s.sectionTitle}>Roadmap overview</Text>
                            <TouchableOpacity onPress={() => navigation?.navigate?.('Roadmap')}>
                                <Text style={s.sectionLink}>See all →</Text>
                            </TouchableOpacity>
                        </View>

                        <ScrollView
                            horizontal
                            showsHorizontalScrollIndicator={false}
                            style={{ marginBottom: 8 }}
                            contentContainerStyle={{ paddingRight: 4 }}
                        >
                            {phases.map((phase, i) => {
                                const isCurrent = i === currentPhaseIdx;
                                const isDone = i < currentPhaseIdx;
                                return (
                                    <TouchableOpacity
                                        key={i}
                                        style={[s.phaseCard, isCurrent && s.phaseCardActive]}
                                        activeOpacity={0.8}
                                        onPress={() => navigation?.navigate?.('Roadmap')}
                                    >
                                        {/* Status badge */}
                                        <View style={[
                                            s.phaseStatus,
                                            isDone ? s.phaseStatusDone
                                                : isCurrent ? s.phaseStatusActive
                                                    : s.phaseStatusLocked
                                        ]}>
                                            {isDone
                                                ? <Ionicons name="checkmark" size={10} color="#fff" />
                                                : isCurrent
                                                    ? <Ionicons name="play" size={9} color="#fff" />
                                                    : <Ionicons name="lock-closed" size={9} color="#94A3B8" />}
                                        </View>

                                        <Text style={{ fontSize: 26, marginBottom: 8 }}>
                                            {phaseEmoji(phase.name)}
                                        </Text>
                                        <Text style={s.phaseNum}>Phase {i + 1}</Text>
                                        <Text style={s.phaseName} numberOfLines={2}>{phase.name}</Text>
                                        <Text style={s.phaseTopicCount}>
                                            {phase.topics.length} topics
                                        </Text>
                                        {phase.duration && (
                                            <View style={s.phaseDurRow}>
                                                <Ionicons name="time-outline" size={10} color="#94A3B8" />
                                                <Text style={s.phaseDur}>{phase.duration}</Text>
                                            </View>
                                        )}
                                    </TouchableOpacity>
                                );
                            })}
                        </ScrollView>
                    </>
                )}

            </Animated.ScrollView>

            <BottomTabBar navigation={navigation} activeTab="Home" />
        </SafeAreaView>
    );
}

// ─────────────────────────────────────────────────────────────────────────────
const s = StyleSheet.create({
    safe: { flex: 1, backgroundColor: LIGHT_BG },
    scroll: { flex: 1 },
    content: {
        paddingHorizontal: 20,
        paddingTop: Platform.OS === 'ios' ? 10 : 20,
        paddingBottom: 100,
    },

    // ── Header ──
    header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 },
    greeting: { fontSize: 13, color: '#64748B', fontWeight: '500', marginBottom: 1 },
    userName: { fontSize: 22, fontWeight: '800', color: NAVY, letterSpacing: -0.5 },
    headerRight: { flexDirection: 'row', gap: 8, alignItems: 'center' },
    iconBtn: {
        width: 36, height: 36, borderRadius: 11, backgroundColor: '#fff',
        alignItems: 'center', justifyContent: 'center', position: 'relative',
        borderWidth: 1, borderColor: '#E2E8F0',
    },
    badge: {
        position: 'absolute', top: 6, right: 6,
        width: 8, height: 8, borderRadius: 4,
        backgroundColor: '#EF4444', borderWidth: 1.5, borderColor: LIGHT_BG,
    },
    avatar: {
        width: 36, height: 36, borderRadius: 11,
        backgroundColor: '#1E40AF', alignItems: 'center', justifyContent: 'center',
    },
    avatarTxt: { fontSize: 14, fontWeight: '800', color: '#fff' },
    avatarImg: { width: 36, height: 36, borderRadius: 11 },

    // ── Stats Banner (Redesigned) ──
    statsBanner: {
        backgroundColor: BLUE,
        borderRadius: 22,
        paddingHorizontal: 18,
        paddingTop: 18,
        paddingBottom: 16,
        marginBottom: 24,
        shadowColor: BLUE,
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.15,
        shadowRadius: 12,
        elevation: 8,
    },
    statsTopRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: 0,
    },
    statBlock: {
        flex: 1,
        alignItems: 'center',
    },
    statIconRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 5,
        marginBottom: 4,
    },
    statEmoji: { fontSize: 16 },
    statValue: {
        fontSize: 22,
        fontWeight: '900',
        color: '#fff',
        letterSpacing: -0.5,
    },
    statLabel: {
        fontSize: 10,
        fontWeight: '600',
        color: 'rgba(255,255,255,0.55)',
        letterSpacing: 0.2,
        textAlign: 'center',
    },
    statDivider: {
        width: 1,
        height: 40,
        backgroundColor: 'rgba(255,255,255,0.12)',
        marginHorizontal: 8,
    },
    bannerHDivider: {
        height: 1,
        backgroundColor: 'rgba(255,255,255,0.1)',
        marginVertical: 14,
    },
    weekTitle: {
        fontSize: 10,
        fontWeight: '700',
        color: 'rgba(255,255,255,0.55)',
        letterSpacing: 0.5,
        textTransform: 'uppercase',
    },

    // ── Section Header ──
    sectionRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
    sectionTitle: { fontSize: 15, fontWeight: '800', color: NAVY, letterSpacing: -0.3 },
    sectionLink: { fontSize: 12, fontWeight: '600', color: BLUE },

    // ── Path Card ──
    pathCard: {
        backgroundColor: '#fff',
        borderRadius: 22,
        overflow: 'hidden',
        borderWidth: 1,
        borderColor: '#E2E8F0',
        marginBottom: 22,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.03,
        shadowRadius: 10,
        elevation: 2,
    },
    pathTop: { padding: 18, flexDirection: 'row', alignItems: 'flex-start' },
    phasePill: {
        backgroundColor: '#EFF6FF',
        alignSelf: 'flex-start',
        paddingHorizontal: 10, paddingVertical: 4,
        borderRadius: 8, marginBottom: 8,
    },
    phasePillTxt: { fontSize: 9, fontWeight: '800', color: '#1D4ED8', letterSpacing: 0.5 },
    pathTitle: { fontSize: 17, fontWeight: '800', color: NAVY, lineHeight: 22, letterSpacing: -0.4, marginBottom: 4 },
    pathMeta: { fontSize: 11, color: '#64748B', fontWeight: '500' },
    pathEmoji: {
        width: 64, height: 64, borderRadius: 16,
        backgroundColor: '#EFF6FF',
        alignItems: 'center', justifyContent: 'center',
        flexShrink: 0,
    },

    currentPhaseBox: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        marginHorizontal: 18,
        marginBottom: 14,
        backgroundColor: '#EFF6FF',
        borderRadius: 10,
        paddingHorizontal: 12,
        paddingVertical: 8,
    },
    currentPhaseTitle: { fontSize: 12, fontWeight: '700', color: BLUE, flex: 1 },
    durationPill: { flexDirection: 'row', alignItems: 'center', gap: 3 },
    durationTxt: { fontSize: 10, color: '#64748B', fontWeight: '600' },

    // Phase dots
    dotsWrap: {
        paddingHorizontal: 18,
        paddingBottom: 16,
        position: 'relative',
    },
    dotsLine: {
        position: 'absolute',
        top: 11, left: 28, right: 28,
        height: 1.5, backgroundColor: '#E2E8F0', zIndex: 0,
    },
    dotsRow: { flexDirection: 'row', justifyContent: 'space-between', zIndex: 1 },
    dot: { width: 22, height: 22, borderRadius: 11, alignItems: 'center', justifyContent: 'center', backgroundColor: '#fff' },
    dotDone: { backgroundColor: BLUE },
    dotCurrent: { borderWidth: 2.5, borderColor: BLUE },
    dotLocked: { borderWidth: 1.5, borderColor: '#E2E8F0', backgroundColor: '#F8FAFC' },
    dotInner: { width: 8, height: 8, borderRadius: 4, backgroundColor: BLUE },
    dotInnerLocked: { width: 6, height: 6, borderRadius: 3, backgroundColor: '#CBD5E1' },

    continueBtn: {
        marginHorizontal: 18, marginBottom: 18,
        backgroundColor: '#2563EB', // Black CTA as per new design spec
        borderRadius: 14, paddingVertical: 13,
        flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10,
    },
    continueTxt: { color: '#fff', fontWeight: '700', fontSize: 14 },
    continueArrow: {
        width: 22, height: 22, borderRadius: 8,
        backgroundColor: 'white',
        alignItems: 'center', justifyContent: 'center',
    },

    // ── Empty State ──
    emptyCard: {
        backgroundColor: '#fff',
        borderRadius: 22,
        borderWidth: 1,
        borderColor: '#E2E8F0',
        padding: 28,
        alignItems: 'center',
        marginBottom: 22,
    },
    emptyTitle: { fontSize: 17, fontWeight: '800', color: NAVY, marginBottom: 8 },
    emptyDesc: { fontSize: 13, color: '#64748B', textAlign: 'center', lineHeight: 20, marginBottom: 20 },
    emptyBtn: {
        flexDirection: 'row', alignItems: 'center', gap: 6,
        backgroundColor: BLUE, paddingHorizontal: 20, paddingVertical: 12, borderRadius: 12,
    },
    emptyBtnTxt: { color: '#fff', fontWeight: '700', fontSize: 13 },

    // ── Task Card ──
    taskCard: {
        backgroundColor: '#fff',
        borderRadius: 20, padding: 16, marginBottom: 22,
        borderWidth: 1, borderColor: '#E2E8F0',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.03,
        shadowRadius: 10,
        elevation: 2,
    },
    taskRow: { flexDirection: 'row', gap: 12, marginBottom: 12 },
    taskIconBox: {
        width: 44, height: 44, borderRadius: 13,
        backgroundColor: '#EFF6FF',
        alignItems: 'center', justifyContent: 'center', alignSelf: 'flex-start',
    },
    taskMeta: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 5, flexWrap: 'wrap' },
    tagBlue: { backgroundColor: '#EFF6FF', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6 },
    tagBlueTxt: { fontSize: 9, fontWeight: '800', color: '#1D4ED8', letterSpacing: 0.4 },
    taskTitle: { fontSize: 15, fontWeight: '800', color: NAVY, marginBottom: 4, lineHeight: 20 },
    taskDesc: { fontSize: 12, color: '#64748B', lineHeight: 18 },

    reqBox: {
        backgroundColor: '#F8FAFC',
        borderRadius: 10,
        padding: 12,
        marginBottom: 12,
    },
    reqHeader: { fontSize: 10, fontWeight: '700', color: '#94A3B8', marginBottom: 6, letterSpacing: 0.3 },
    reqRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 4 },
    reqTxt: { fontSize: 12, color: '#334155', flex: 1 },
    reqMore: { fontSize: 11, color: BLUE, fontWeight: '600', marginTop: 2 },

    taskFooter: {
        flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
        paddingTop: 10, borderTopWidth: 1, borderTopColor: '#F1F5F9',
    },
    submissionRow: { flexDirection: 'row', alignItems: 'center', gap: 5 },
    submissionTxt: { fontSize: 10, color: '#64748B', fontWeight: '500' },
    startBtn: {
        flexDirection: 'row', alignItems: 'center', gap: 4,
        backgroundColor: '#000', paddingHorizontal: 16, paddingVertical: 9, borderRadius: 10,
    },
    startTxt: { color: '#fff', fontWeight: '700', fontSize: 12 },

    // ── Up Next Card ──
    nextCard: {
        flexDirection: 'row', alignItems: 'center', gap: 12,
        backgroundColor: '#fff',
        borderRadius: 18, padding: 14, marginBottom: 22,
        borderWidth: 1, borderColor: '#E2E8F0',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 3 },
        shadowOpacity: 0.03,
        shadowRadius: 8,
        elevation: 1,
    },
    nextIconBox: {
        width: 48, height: 48, borderRadius: 14,
        backgroundColor: '#FEF3C7',
        alignItems: 'center', justifyContent: 'center', flexShrink: 0,
    },
    nextLbl: { fontSize: 9, fontWeight: '700', color: '#D97706', letterSpacing: 0.5, marginBottom: 3 },
    nextTitle: { fontSize: 13, fontWeight: '700', color: NAVY, marginBottom: 4 },
    nextMetaRow: { flexDirection: 'row', alignItems: 'center', gap: 8, flexWrap: 'wrap' },
    nextMeta: { flexDirection: 'row', alignItems: 'center', gap: 3 },
    nextTime: { fontSize: 10, color: '#94A3B8', fontWeight: '500' },
    nextArrow: {
        width: 28, height: 28, borderRadius: 9,
        backgroundColor: '#fff', borderWidth: 1, borderColor: '#E2E8F0',
        alignItems: 'center', justifyContent: 'center',
    },

    // ── Phase Overview Cards (horizontal scroll) ──
    phaseCard: {
        backgroundColor: '#fff',
        borderRadius: 18,
        padding: 14,
        marginRight: 12,
        width: 150,
        borderWidth: 1,
        borderColor: '#E2E8F0',
        position: 'relative',
    },
    phaseCardActive: {
        borderColor: BLUE,
        borderWidth: 2,
        backgroundColor: '#F0F7FF',
    },
    phaseStatus: {
        position: 'absolute', top: 10, right: 10,
        width: 22, height: 22, borderRadius: 11,
        alignItems: 'center', justifyContent: 'center',
    },
    phaseStatusDone: { backgroundColor: '#22C55E' },
    phaseStatusActive: { backgroundColor: BLUE },
    phaseStatusLocked: { backgroundColor: '#F1F5F9', borderWidth: 1, borderColor: '#E2E8F0' },
    phaseNum: { fontSize: 10, fontWeight: '700', color: '#94A3B8', marginBottom: 2 },
    phaseName: { fontSize: 13, fontWeight: '800', color: NAVY, lineHeight: 18, marginBottom: 6 },
    phaseTopicCount: { fontSize: 11, fontWeight: '600', color: '#64748B', marginBottom: 4 },
    phaseDurRow: { flexDirection: 'row', alignItems: 'center', gap: 3 },
    phaseDur: { fontSize: 10, color: '#94A3B8', fontWeight: '500' },
});