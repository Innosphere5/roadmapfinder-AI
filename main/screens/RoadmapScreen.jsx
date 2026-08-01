import React, { useRef, useState, useEffect, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  StatusBar,
  Image,
  Dimensions,
  Modal,
  Pressable,
  Animated,
  Platform,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons, MaterialCommunityIcons, FontAwesome5 } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import YoutubePlayer from 'react-native-youtube-iframe';
import BottomTabBar from '../components/BottomTabBar';
import { useRoadmap } from '../../context/RoadmapContext';

const { width, height } = Dimensions.get('window');

// ─── Constants & Demo Data ───────────────────────────────────────────────────
const PRIMARY = '#2563EB';
const ACCENT = '#3B82F6';
const DARK = '#111827';
const LIGHT = '#F8FAFF';
const BORDER = '#E2E8F0';

// ─── Topic Card Component ──────────────────────────────────────────────────

const TopicCard = ({ topic, onPlay, onLockedPress }) => {
  const hasVideo = !!topic.youtubeId;
  const isLocked = topic.isLocked;
  const [imgLoading, setImgLoading] = useState(true);

  return (
    <TouchableOpacity
      style={[styles.topicCard, isLocked && { opacity: 0.65 }]}
      onPress={() => {
        if (isLocked) {
          if (onLockedPress) onLockedPress();
          return;
        }
        if (hasVideo) onPlay(topic);
      }}
      activeOpacity={isLocked ? 1 : 0.7}
    >
      <View style={styles.topicHeader}>
        <View style={styles.topicInfo}>
          <Text style={styles.topicTitle}>{topic.title}</Text>
          <View style={styles.topicMeta}>
            <View style={[styles.diffBadge, { backgroundColor: getDiffColor(topic.difficulty) + '12' }]}>
              <Text style={[styles.diffText, { color: getDiffColor(topic.difficulty) }]}>{topic.difficulty.toUpperCase()}</Text>
            </View>
            {topic.isCompleted && (
              <View style={[styles.diffBadge, { backgroundColor: '#10B98112' }]}>
                <Text style={[styles.diffText, { color: '#10B981' }]}>COMPLETED</Text>
              </View>
            )}
            {isLocked && (
              <View style={[styles.diffBadge, { backgroundColor: '#64748B12' }]}>
                <Text style={[styles.diffText, { color: '#64748B' }]}>LOCKED</Text>
              </View>
            )}
          </View>
        </View>
        {hasVideo && (
          <View style={styles.videoPreview}>
            {imgLoading && (
              <View style={[StyleSheet.absoluteFill, { alignItems: 'center', justifyContent: 'center', backgroundColor: '#E2E8F0', zIndex: 1 }]}>
                <ActivityIndicator size="small" color="#2563EB" />
              </View>
            )}
            <Image
              source={{ uri: `https://img.youtube.com/vi/${topic.youtubeId}/mqdefault.jpg` }}
              style={[styles.previewImg, imgLoading && { opacity: 0 }]}
              onLoad={() => setImgLoading(false)}
              onError={() => setImgLoading(false)}
            />
            {!isLocked && (
              <View style={styles.playOverlay}>
                <View style={styles.playIconBox}>
                  <Ionicons name="play" size={12} color="#fff" />
                </View>
              </View>
            )}
            {isLocked && (
              <View style={[styles.playOverlay, { backgroundColor: 'rgba(0,0,0,0.2)' }]}>
                <View style={[styles.playIconBox, { backgroundColor: 'rgba(0,0,0,0.5)' }]}>
                  <Ionicons name="lock-closed" size={12} color="#fff" />
                </View>
              </View>
            )}
          </View>
        )}
      </View>
      <Text style={styles.topicDescription} numberOfLines={2}>{topic.description}</Text>

      {isLocked && (
        <View style={styles.watchBadge}>
          <Text style={[styles.watchText, { color: '#64748B' }]}>Locked</Text>
          <Ionicons name="lock-closed" size={12} color="#64748B" />
        </View>
      )}
      {hasVideo && !topic.isCompleted && !isLocked && (
        <View style={styles.watchBadge}>
          <Text style={styles.watchText}>Start Lesson</Text>
          <Ionicons name="chevron-forward" size={12} color={PRIMARY} />
        </View>
      )}
      {hasVideo && topic.isCompleted && (
        <View style={styles.watchBadge}>
          <Text style={[styles.watchText, { color: '#10B981' }]}>Completed</Text>
          <Ionicons name="checkmark-circle" size={14} color="#10B981" />
        </View>
      )}
    </TouchableOpacity>
  );
};

const getDiffColor = (diff) => {
  switch (diff?.toLowerCase()) {
    case 'student': return '#10B981';
    case 'freelancer': return '#F59E0B';
    case 'experienced': return '#EF4444';
    default: return '#64748B';
  }
};

// ─── Main RoadmapScreen ──────────────────────────────────────────────────────

export default function RoadmapScreen({ navigation }) {
  const { generatedRoadmap, markTopicCompleted, progressStats } = useRoadmap();
  const [activeTopic, setActiveTopic] = useState(null);
  const scrollY = useRef(new Animated.Value(0)).current;
  const playerRef = useRef(null);

  // ── Toast notification state ────────────────────────────────────────────────
  const [toast, setToast] = useState({ visible: false, message: '', type: 'success' });
  const toastAnim = useRef(new Animated.Value(0)).current;

  const showToast = (message, type = 'success') => {
    setToast({ visible: true, message, type });
    Animated.sequence([
      Animated.timing(toastAnim, { toValue: 1, duration: 350, useNativeDriver: true }),
      Animated.delay(2600),
      Animated.timing(toastAnim, { toValue: 0, duration: 300, useNativeDriver: true }),
    ]).start(() => setToast({ visible: false, message: '', type: 'success' }));
  };

  // ── Derive live isCompleted from generatedRoadmap (not the stale snapshot) ──
  // Bug fix: activeTopic is captured at modal-open time, so after the optimistic
  // update flips user_progress in generatedRoadmap the snapshot still shows the
  // old value. We read the live value from context instead.
  const liveIsCompleted = useMemo(() => {
    if (!activeTopic?.id || !generatedRoadmap) return activeTopic?.isCompleted ?? false;
    for (const phase of (generatedRoadmap.phases || [])) {
      const found = (phase.topics || []).find(t => t.id === activeTopic.id);
      if (found) return (found.user_progress || []).length > 0;
    }
    return activeTopic?.isCompleted ?? false;
  }, [activeTopic, generatedRoadmap]);

  // Use generated roadmap if available, otherwise show empty state text
  const displayRoadmap = generatedRoadmap || { title: 'No Roadmap', description: 'Please generate a roadmap to see topics.', phases: [] };

  // Process data to match structure
  let allPreviousCompleted = true;
  const roadmapData = {
    title: displayRoadmap.title || displayRoadmap.skill || 'Learning Path',
    description: displayRoadmap.description || 'Master your craft with industry-standard curriculum.',
    phases: (displayRoadmap.phases || displayRoadmap.modules || []).map(p => ({
      ...p,
      title: p.title || p.phase || 'Module',
      topics: (p.topics || []).map(t => {
        let youtubeId = t.youtubeId || null;
        if (!youtubeId && t.videos && t.videos.length > 0) {
          youtubeId = t.videos[0].youtube_id;
        } else if (!youtubeId && t.resources) {
          const videoRes = t.resources.find(r => r.type === 'video' || (r.url && r.url.includes('youtube.com')));
          if (videoRes) {
            const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|\&v=)([^#\&\?]*).*/;
            const match = videoRes.url.match(regExp);
            youtubeId = (match && match[2].length === 11) ? match[2] : null;
          }
        }

        const isCompleted = t.user_progress && t.user_progress.length > 0;
        const isLocked = !allPreviousCompleted;
        if (!isCompleted) {
          allPreviousCompleted = false;
        }

        return {
          id: t.id,
          title: typeof t === 'string' ? t : (t.title || 'Topic'),
          description: t.description || 'Expert-led lessons covering core industry concepts.',
          difficulty: t.difficulty || 'Student',
          estimated_time: t.estimated_time || '45 mins',
          youtubeId,
          isCompleted,
          isLocked
        };
      })
    }))
  };

  const headerHeight = scrollY.interpolate({
    inputRange: [0, 80],
    outputRange: [190, 115],
    extrapolate: 'clamp',
  });

  const contentOpacity = scrollY.interpolate({
    inputRange: [0, 60],
    outputRange: [1, 0],
    extrapolate: 'clamp',
  });

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" />

      {/* Premium Header Architecture */}
      <Animated.View style={[styles.header, { height: headerHeight }]}>
        <SafeAreaView style={styles.headerSafe} edges={['top']}>
          <View style={styles.headerTop}>
            <TouchableOpacity onPress={() => navigation.goBack()} style={styles.actionBtn}>
              <Ionicons name="chevron-back" size={24} color={DARK} />
            </TouchableOpacity>
            <View style={styles.titleContainer}>

              <Text style={styles.titleText} numberOfLines={1}>{roadmapData.title}</Text>
            </View>
            <TouchableOpacity style={styles.actionBtn}>
              <Ionicons name="ellipsis-vertical" size={20} color={DARK} />
            </TouchableOpacity>
          </View>

          <Animated.View style={[styles.headerMetrics, { opacity: contentOpacity }]}>
            <View style={styles.metricItem}>
              <Text style={styles.metricVal}>{roadmapData.phases.length}</Text>
              <Text style={styles.metricLab}>Phases</Text>
            </View>
            <View style={styles.metricDivider} />
            <View style={styles.metricItem}>
              <Text style={styles.metricVal}>{roadmapData.phases.reduce((acc, p) => acc + p.topics.length, 0)}</Text>
              <Text style={styles.metricLab}>Topics</Text>
            </View>
            <View style={styles.metricDivider} />
            <View style={styles.metricItem}>
              <Text style={styles.metricVal}>{progressStats?.overallPercent || 0}%</Text>
              <Text style={styles.metricLab}>Mastered</Text>
            </View>
          </Animated.View>
        </SafeAreaView>
      </Animated.View>

      <Animated.ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        onScroll={Animated.event([{ nativeEvent: { contentOffset: { y: scrollY } } }], { useNativeDriver: false })}
        scrollEventThrottle={16}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.introWrapper}>
          <Text style={styles.descriptionText}>{roadmapData.description}</Text>
          <View style={styles.helpBanner}>
            <Ionicons name="play-circle" size={18} color={PRIMARY} />
            <Text style={styles.helpText}>Curated masterclasses included in every topic</Text>
          </View>
        </View>

        {roadmapData.phases.map((phase, pIdx) => (
          <View key={pIdx} style={styles.phaseBlock}>
            <View style={styles.phaseHeader}>
              <View style={[styles.phaseIcon, { backgroundColor: phase.color || PRIMARY }]}>
                <Text style={styles.phaseIdx}>{pIdx + 1}</Text>
              </View>
              <View style={styles.phaseHeadTxt}>
                <Text style={styles.phaseLabel}>STEP {pIdx + 1}</Text>
                <Text style={styles.phaseTitle}>{phase.title}</Text>
              </View>
              <View style={styles.durationPill}>
                <Text style={styles.durationText}>{phase.duration || 'Flexible'}</Text>
              </View>
            </View>

            <View style={styles.phaseBody}>
              <View style={[styles.timelineTrack, { backgroundColor: (phase.color || PRIMARY) + '25' }]} />
              <View style={styles.topicStack}>
                {phase.topics.map((topic, tIdx) => (
                  <TopicCard
                    key={tIdx}
                    topic={topic}
                    onPlay={(t) => setActiveTopic(t)}
                    onLockedPress={() => showToast('Complete previous topics to unlock this one.', 'warning')}
                  />
                ))}
              </View>
            </View>
          </View>
        ))}

        <View style={styles.bottomSpacer} />
      </Animated.ScrollView>

      <BottomTabBar activeTab="Roadmap" navigation={navigation} />

      {/* Modern Player Sheet */}
      <Modal
        visible={!!activeTopic}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setActiveTopic(null)}
      >
        <View style={styles.sheetModal}>
          <Pressable style={styles.sheetOverlay} onPress={() => setActiveTopic(null)} />
          <View style={styles.sheetBody}>
            <View style={styles.dragHandle} />
            <View style={styles.sheetHead}>
              <View style={{ flex: 1 }}>
                <Text style={styles.sheetSubtitle}>UNLOCKED LESSON</Text>
                <Text style={styles.sheetTitle} numberOfLines={1}>{activeTopic?.title || 'Mastery Workshop'}</Text>
              </View>
              <TouchableOpacity onPress={() => setActiveTopic(null)} style={styles.sheetCloseBtn}>
                <Ionicons name="close" size={24} color={DARK} />
              </TouchableOpacity>
            </View>

            <View style={styles.videoPlayerFrame}>
              {activeTopic?.youtubeId && (
                <YoutubePlayer
                  ref={playerRef}
                  height={(width - 48) * 0.5625}
                  play={true}
                  videoId={activeTopic.youtubeId}
                  onChangeState={(state) => {
                    if (state === 'ended') setActiveTopic(null);
                  }}
                />
              )}
            </View>

            <TouchableOpacity
              style={styles.actionButton}
              onPress={async () => {
                if (!activeTopic?.id) {
                  // Topic has no DB id — roadmap may not be synced yet
                  setActiveTopic(null);
                  showToast('⚠️ Topic not synced. Try refreshing.', 'warning');
                  return;
                }
                if (liveIsCompleted) {
                  // Already done — just close
                  setActiveTopic(null);
                  return;
                }

                // Get video duration
                let videoDurationSeconds = 0;
                if (playerRef.current) {
                  try {
                    videoDurationSeconds = await playerRef.current.getCurrentTime();
                  } catch (e) {
                    console.log('Could not get current time:', e);
                  }
                }

                // Close modal first so the user sees the toast behind it
                const topicTitle = activeTopic.title;
                const topicId = activeTopic.id;
                setActiveTopic(null);
                const result = await markTopicCompleted(topicId, videoDurationSeconds);
                if (result?.success === false) {
                  showToast('Error marking lesson as completed', 'warning');
                } else {
                  showToast(`🎉 "${topicTitle}" marked as completed!`);
                }
              }}
            >
              <LinearGradient
                colors={liveIsCompleted ? ['#10B981', '#059669'] : [PRIMARY, ACCENT]}
                style={styles.gradientBtn}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
              >
                <Text style={styles.btnText}>
                  {liveIsCompleted ? 'Already Completed ✓' : 'Complete Lesson'}
                </Text>
                <Ionicons name="checkmark-done" size={20} color="#fff" />
              </LinearGradient>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* ── Animated In-App Toast ─────────────────────────────────────────── */}
      {toast.visible && (
        <Animated.View
          pointerEvents="none"
          style={[
            styles.toastContainer,
            {
              opacity: toastAnim,
              transform: [{
                translateY: toastAnim.interpolate({
                  inputRange: [0, 1],
                  outputRange: [-24, 0],
                }),
              }],
              backgroundColor: toast.type === 'warning' ? '#F59E0B' : '#10B981',
            },
          ]}
        >
          <Ionicons
            name={toast.type === 'warning' ? 'warning-outline' : 'checkmark-circle'}
            size={22}
            color="#fff"
          />
          <Text style={styles.toastText}>{toast.message}</Text>
        </Animated.View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: LIGHT },

  // Header
  header: {
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: BORDER,
    zIndex: 1000,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.03,
    shadowRadius: 12,
    elevation: 8,
  },
  headerSafe: { flex: 1 },
  headerTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    height: 65,
  },
  actionBtn: {
    width: 44,
    height: 44,
    borderRadius: 15,
    backgroundColor: '#F8FAFF',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#F1F5F9',
  },
  titleContainer: { flex: 1, alignItems: 'center' },
  subtitle: { fontSize: 9, fontWeight: '800', color: PRIMARY, letterSpacing: 2, marginBottom: 2 },
  titleText: { fontSize: 19, fontWeight: '900', color: DARK },

  headerMetrics: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 35,
    marginTop: 18,
  },
  metricItem: { alignItems: 'center' },
  metricVal: { fontSize: 19, fontWeight: '900', color: DARK },
  metricLab: { fontSize: 11, color: '#94A3B8', fontWeight: '700', marginTop: 1 },
  metricDivider: { width: 1, height: 26, backgroundColor: BORDER },

  // Scroll
  scroll: { flex: 1 },
  scrollContent: { paddingTop: 25, paddingBottom: 130 },

  introWrapper: {
    paddingHorizontal: 30,
    marginBottom: 40,
    alignItems: 'center',
  },
  descriptionText: {
    fontSize: 14,
    color: '#64748B',
    lineHeight: 22,
    textAlign: 'center',
    marginBottom: 18,
  },
  helpBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: '#EFF6FF',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: '#DBEAFE',
  },
  helpText: { fontSize: 12, fontWeight: '700', color: PRIMARY },

  // Phase
  phaseBlock: {
    marginBottom: 45,
    paddingHorizontal: 20,
  },
  phaseHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 25,
  },
  phaseIcon: {
    width: 42,
    height: 42,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.15,
    shadowRadius: 10,
    elevation: 6,
  },
  phaseIdx: { color: '#fff', fontSize: 19, fontWeight: '900' },
  phaseHeadTxt: { flex: 1 },
  phaseLabel: { fontSize: 10, fontWeight: '800', color: '#94A3B8', letterSpacing: 1.5, marginBottom: 2 },
  phaseTitle: { fontSize: 20, fontWeight: '900', color: DARK },
  durationPill: {
    backgroundColor: '#fff',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: BORDER,
  },
  durationText: { fontSize: 11, color: '#64748B', fontWeight: '800' },

  phaseBody: {
    flexDirection: 'row',
    paddingLeft: 20,
  },
  timelineTrack: {
    width: 2,
    borderRadius: 1,
    marginRight: 25,
  },
  topicStack: {
    flex: 1,
    gap: 18,
  },

  // Topic Card
  topicCard: {
    backgroundColor: '#fff',
    borderRadius: 24,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.06,
    shadowRadius: 20,
    elevation: 4,
    borderWidth: 1,
    borderColor: '#F1F5F9',
  },
  topicHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 15,
  },
  topicInfo: { flex: 1, paddingRight: 15 },
  topicTitle: { fontSize: 17, fontWeight: '800', color: DARK, marginBottom: 8, lineHeight: 22 },
  topicMeta: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  diffBadge: { paddingHorizontal: 10, paddingVertical: 5, borderRadius: 10 },
  diffText: { fontSize: 10, fontWeight: '800' },
  timeLabel: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  timeText: { fontSize: 12, color: '#64748B', fontWeight: '700' },

  videoPreview: {
    width: 100,
    height: 64,
    borderRadius: 15,
    overflow: 'hidden',
    backgroundColor: '#000',
  },
  previewImg: { width: '100%', height: '100%', opacity: 0.8 },
  playOverlay: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(0,0,0,0.1)',
  },
  playIconBox: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: 'rgba(255,255,255,0.4)',
    alignItems: 'center',
    justifyContent: 'center',
  },

  topicDescription: {
    fontSize: 13,
    color: '#64748B',
    lineHeight: 20,
    marginBottom: 18,
  },
  watchBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  watchText: { fontSize: 13, fontWeight: '800', color: PRIMARY },

  bottomSpacer: { height: 40 },

  // Toast
  toastContainer: {
    position: 'absolute',
    top: Platform.OS === 'ios' ? 60 : 48,
    left: 20,
    right: 20,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 20,
    paddingVertical: 15,
    borderRadius: 20,
    zIndex: 9999,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.25,
    shadowRadius: 20,
    elevation: 25,
  },
  toastText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '700',
    flex: 1,
    lineHeight: 20,
  },

  // Player Sheet
  sheetModal: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.65)',
    justifyContent: 'flex-end',
  },
  sheetOverlay: { ...StyleSheet.absoluteFillObject },
  sheetBody: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 40,
    borderTopRightRadius: 40,
    paddingBottom: Platform.OS === 'ios' ? 45 : 30,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -15 },
    shadowOpacity: 0.2,
    shadowRadius: 30,
    elevation: 30,
  },
  dragHandle: {
    width: 48,
    height: 6,
    backgroundColor: BORDER,
    borderRadius: 10,
    alignSelf: 'center',
    marginTop: 15,
    marginBottom: 25,
  },
  sheetHead: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 28,
    marginBottom: 25,
  },
  sheetSubtitle: { fontSize: 10, fontWeight: '800', color: PRIMARY, letterSpacing: 2, marginBottom: 5 },
  sheetTitle: { fontSize: 22, fontWeight: '900', color: DARK },
  sheetCloseBtn: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#F8FAFF',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#F1F5F9',
  },
  videoPlayerFrame: {
    marginHorizontal: 24,
    borderRadius: 24,
    overflow: 'hidden',
    backgroundColor: '#000',
    aspectRatio: 16 / 9,
    justifyContent: 'center',
  },
  actionButton: {
    marginTop: 35,
    marginHorizontal: 28,
    height: 66,
    borderRadius: 22,
    overflow: 'hidden',
  },
  gradientBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  btnText: { color: '#fff', fontSize: 17, fontWeight: '800' },
});