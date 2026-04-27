import React, { useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  StatusBar,
  Image,
  Dimensions,
} from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';

const { width } = Dimensions.get('window');

// ─── Bottom Tab Bar ────────────────────────────────────────────────────────────
const BottomTabBar = ({ activeTab = 'Roadmap', navigation }) => {
  const tabs = [
    { name: 'Home', icon: 'home-outline', iconActive: 'home', route: 'Home' },
    { name: 'Roadmap', icon: 'map-outline', iconActive: 'map', route: 'Roadmap' },
    { name: 'Mentor', icon: 'school-outline', iconActive: 'school', route: 'Mentor' },
    { name: 'Tasks', icon: 'checkbox-outline', iconActive: 'checkbox', route: 'Tasks' },
    { name: 'Profile', icon: 'person-circle-outline', iconActive: 'person-circle', route: 'Profile' },
  ];

  return (
    <View style={styles.tabBar}>
      {tabs.map((tab) => {
        const isActive = tab.name === activeTab;
        return (
          <TouchableOpacity
            key={tab.name}
            style={styles.tabItem}
            onPress={() => navigation?.navigate?.(tab.route)}
            activeOpacity={0.7}
          >
            <Ionicons
              name={isActive ? tab.iconActive : tab.icon}
              size={22}
              color={isActive ? '#2563EB' : '#9CA3AF'}
            />
            <Text style={[styles.tabLabel, isActive && styles.tabLabelActive]}>
              {tab.name}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
};

// ─── Phase Item ───────────────────────────────────────────────────────────────
const PhaseItem = ({ phase, title, items }) => (
  <View style={styles.phaseSection}>
    <View style={styles.phaseHeader}>
      <View style={styles.phaseIconWrap}>
        <Ionicons name="checkmark-circle" size={18} color="#2563EB" />
      </View>
      <View style={styles.phaseHeaderText}>
        <Text style={styles.phaseLabel}>{phase}</Text>
        <Text style={styles.phaseTitle}>{title}</Text>
      </View>
    </View>
    {items.map((item, idx) => (
      <RoadmapCard key={idx} {...item} />
    ))}
  </View>
);

// ─── Roadmap Card ─────────────────────────────────────────────────────────────
const RoadmapCard = ({ title, level, duration, status, thumbnailBg }) => {
  const isCompleted = status === 'COMPLETED';
  const isInProgress = status === 'IN PROGRESS';

  return (
    <View style={styles.roadmapCard}>
      {/* Thumbnail */}
      <View style={[styles.thumbnail, { backgroundColor: thumbnailBg || '#1E3A5F' }]}>
        {/* Decorative code lines */}
        <View style={styles.thumbLines}>
          {[...Array(5)].map((_, i) => (
            <View
              key={i}
              style={[
                styles.thumbLine,
                { width: `${40 + Math.random() * 40}%`, opacity: 0.4 + i * 0.08 },
              ]}
            />
          ))}
        </View>
        <View style={styles.thumbDuration}>
          <Ionicons name="time-outline" size={10} color="#fff" />
          <Text style={styles.thumbDurationText}>{duration}</Text>
        </View>
      </View>
      {/* Info */}
      <Text style={styles.cardTitle}>{title}</Text>
      <View style={styles.cardMeta}>
        <View style={styles.levelBadge}>
          <Text style={styles.levelText}>{level}</Text>
        </View>
        <View style={styles.durationChip}>
          <Ionicons name="time-outline" size={11} color="#6B7280" />
          <Text style={styles.durationText}> {duration}</Text>
        </View>
        {isCompleted && (
          <View style={styles.completedBadge}>
            <Ionicons name="checkmark-circle" size={13} color="#2563EB" />
            <Text style={styles.completedText}> COMPLETED</Text>
          </View>
        )}
        {isInProgress && (
          <View style={styles.inProgressBadge}>
            <Ionicons name="play-circle" size={13} color="#F59E0B" />
            <Text style={styles.inProgressText}> IN PROGRESS</Text>
          </View>
        )}
      </View>
    </View>
  );
};

// ─── Main RoadmapScreen ────────────────────────────────────────────────────────
export default function RoadmapScreen({ navigation }) {
  const phases = [
    {
      phase: 'PHASE 1',
      title: 'Fundamentals',
      items: [
        {
          title: 'Linear Algebra for Neural Networks',
          level: 'Beginner',
          duration: '30 mins',
          status: 'COMPLETED',
          thumbnailBg: '#0F2744',
        },
        {
          title: 'Python & NumPy Essentials',
          level: 'Beginner',
          duration: '45 mins',
          status: 'COMPLETED',
          thumbnailBg: '#14532D',
        },
      ],
    },
    {
      phase: 'PHASE 2',
      title: 'Core ML Concepts',
      items: [
        {
          title: 'Supervised Learning Algorithms',
          level: 'Intermediate',
          duration: '60 mins',
          status: 'IN PROGRESS',
          thumbnailBg: '#1E1B4B',
        },
        {
          title: 'Model Evaluation & Metrics',
          level: 'Intermediate',
          duration: '40 mins',
          status: null,
          thumbnailBg: '#3B1F0A',
        },
      ],
    },
  ];

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="dark-content" backgroundColor="#F8FAFF" />

      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <View style={styles.avatar}>
            <Ionicons name="person" size={16} color="#fff" />
          </View>
          <Text style={styles.appTitle}>Learning Path</Text>
        </View>
        <TouchableOpacity style={styles.bellBtn} activeOpacity={0.7}>
          <Ionicons name="notifications-outline" size={22} color="#374151" />
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Title */}
        <Text style={styles.screenTitle}>Mastering AI{'\n'}Engineering</Text>
        <Text style={styles.screenSub}>
          A curated progression path from fundamental mathematics to deploying large language models.
        </Text>

        {/* Overall Progress */}
        <View style={styles.progressRow}>
          <Text style={styles.progressLabel}>Overall Progress</Text>
          <Text style={styles.progressPercent}>45%</Text>
        </View>
        <View style={styles.progressTrack}>
          <View style={[styles.progressFill, { width: '45%' }]} />
        </View>

        {/* Phases */}
        {phases.map((phase, idx) => (
          <PhaseItem key={idx} {...phase} />
        ))}
      </ScrollView>

      <BottomTabBar activeTab="Roadmap" navigation={navigation} />
    </SafeAreaView>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#F8FAFF' },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 8,
    backgroundColor: '#F8FAFF',
  },
  headerLeft: { flexDirection: 'row', alignItems: 'center' },
  avatar: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: '#2563EB',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 8,
  },
  appTitle: { fontSize: 15, fontWeight: '600', color: '#111827' },
  bellBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },

  scroll: { flex: 1 },
  scrollContent: { paddingHorizontal: 20, paddingTop: 16, paddingBottom: 24 },

  screenTitle: {
    fontSize: 26,
    fontWeight: '700',
    color: '#2563EB',
    lineHeight: 32,
    marginBottom: 8,
  },
  screenSub: {
    fontSize: 13,
    color: '#6B7280',
    lineHeight: 19,
    marginBottom: 20,
  },

  progressRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  progressLabel: { fontSize: 13, color: '#374151', fontWeight: '500' },
  progressPercent: { fontSize: 13, color: '#374151', fontWeight: '600' },
  progressTrack: {
    height: 5,
    backgroundColor: '#E5E7EB',
    borderRadius: 3,
    marginBottom: 28,
  },
  progressFill: {
    height: 5,
    backgroundColor: '#2563EB',
    borderRadius: 3,
  },

  // Phase
  phaseSection: { marginBottom: 24 },
  phaseHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 14,
  },
  phaseIconWrap: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#EFF6FF',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  phaseHeaderText: {},
  phaseLabel: { fontSize: 11, color: '#2563EB', fontWeight: '600', letterSpacing: 0.5 },
  phaseTitle: { fontSize: 15, fontWeight: '700', color: '#111827' },

  // Card
  roadmapCard: {
    backgroundColor: '#fff',
    borderRadius: 14,
    overflow: 'hidden',
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.07,
    shadowRadius: 8,
    elevation: 3,
  },
  thumbnail: {
    height: 120,
    justifyContent: 'flex-end',
    padding: 10,
  },
  thumbLines: {
    position: 'absolute',
    top: 14,
    left: 14,
    right: 14,
  },
  thumbLine: {
    height: 6,
    backgroundColor: '#fff',
    borderRadius: 3,
    marginBottom: 7,
  },
  thumbDuration: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-end',
    backgroundColor: 'rgba(0,0,0,0.45)',
    borderRadius: 8,
    paddingHorizontal: 7,
    paddingVertical: 3,
  },
  thumbDurationText: { fontSize: 10, color: '#fff', marginLeft: 3, fontWeight: '500' },

  cardTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#111827',
    paddingHorizontal: 14,
    paddingTop: 12,
    paddingBottom: 8,
    lineHeight: 20,
  },
  cardMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    paddingHorizontal: 14,
    paddingBottom: 14,
    gap: 8,
  },
  levelBadge: {
    backgroundColor: '#F3F4F6',
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  levelText: { fontSize: 11, color: '#374151', fontWeight: '500' },
  durationChip: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  durationText: { fontSize: 11, color: '#6B7280' },
  completedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    marginLeft: 4,
  },
  completedText: { fontSize: 11, color: '#2563EB', fontWeight: '600' },
  inProgressBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    marginLeft: 4,
  },
  inProgressText: { fontSize: 11, color: '#F59E0B', fontWeight: '600' },

  // Tab Bar
  tabBar: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: '#F3F4F6',
    paddingBottom: 8,
    paddingTop: 8,
  },
  tabItem: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  tabLabel: { fontSize: 10, color: '#9CA3AF', marginTop: 3, fontWeight: '500' },
  tabLabelActive: { color: '#2563EB', fontWeight: '600' },
});