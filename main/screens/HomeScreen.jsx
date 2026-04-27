import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  StatusBar,
} from 'react-native';
import { Ionicons, MaterialCommunityIcons, Feather } from '@expo/vector-icons';

// ─── Bottom Tab Bar ────────────────────────────────────────────────────────────
const BottomTabBar = ({ activeTab = 'Home', navigation }) => {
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

// ─── Step Indicator ────────────────────────────────────────────────────────────
const StepIndicators = () => (
  <View style={styles.stepRow}>
    <View style={styles.stepCompleted}>
      <Ionicons name="checkmark" size={12} color="#fff" />
    </View>
    <View style={[styles.stepCompleted, { marginLeft: 6 }]}>
      <Ionicons name="checkmark" size={12} color="#fff" />
    </View>
    <View style={[styles.stepActive, { marginLeft: 6 }]}>
      <Ionicons name="play" size={10} color="#fff" />
    </View>
    <View style={[styles.stepLocked, { marginLeft: 6 }]}>
      <Ionicons name="lock-closed" size={10} color="#9CA3AF" />
    </View>
  </View>
);

// ─── Main HomeScreen ───────────────────────────────────────────────────────────
export default function HomeScreen({ navigation }) {
  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="dark-content" backgroundColor="#F8FAFF" />

      {/* ── Header ── */}
      <View style={styles.header}>

        <TouchableOpacity style={styles.bellBtn} activeOpacity={0.7} onPress={() => navigation?.navigate?.('Notification')}>
          <Ionicons name="notifications-outline" size={22} color="#374151" />
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* ── Welcome ── */}
        <Text style={styles.welcomeTitle}>Welcome back, Alex</Text>
        <Text style={styles.welcomeSub}>Your intellectual journey continues today.</Text>

        {/* ── Stats Row ── */}
        <View style={styles.statsRow}>
          <View style={styles.statChip}>
            <Text style={styles.statIcon}>🔥</Text>
            <View>
              <Text style={styles.statLabel}>Streak</Text>
              <Text style={styles.statValue}>12 Days</Text>
            </View>
          </View>
          <View style={[styles.statChip, { marginLeft: 12 }]}>
            <Ionicons name="flash" size={16} color="#FBBF24" />
            <View style={{ marginLeft: 6 }}>
              <Text style={styles.statLabel}>XP</Text>
              <Text style={styles.statValue}>2,450</Text>
            </View>
          </View>
        </View>

        {/* ── Current Path Card ── */}
        <View style={styles.pathCard}>
          <View style={styles.pathCardHeader}>
            <View style={styles.currentPathBadge}>
              <Text style={styles.currentPathBadgeText}>Current Path</Text>
            </View>
            <Text style={styles.progressPercent}>64%</Text>
          </View>

          <Text style={styles.pathTitle}>Advanced Machine{'\n'}Learning</Text>

          {/* Progress Bar */}
          <View style={styles.progressBarTrack}>
            <View style={styles.progressBarFill} />
          </View>

          {/* Step Indicators */}
          <StepIndicators />

          {/* Resume Button */}
          <TouchableOpacity
            style={styles.resumeBtn}
            activeOpacity={0.85}
            onPress={() => navigation?.navigate?.('Roadmap')}
          >
            <Text style={styles.resumeBtnText}>Resume Learning</Text>
            <Ionicons name="arrow-forward" size={18} color="#fff" style={{ marginLeft: 8 }} />
          </TouchableOpacity>
        </View>

        {/* ── Today's Task Card ── */}
        <TouchableOpacity
          activeOpacity={0.9}
          onPress={() => navigation?.navigate?.('Tasks')}
        >
          <View style={styles.taskCard}>
            <View style={styles.taskCardHeader}>
              <MaterialCommunityIcons name="clipboard-list-outline" size={18} color="#fff" />
              <Text style={styles.taskCardLabel}>  Today's Task</Text>
            </View>
            <Text style={styles.taskTitle}>Neural Network Backpropagation</Text>
            <Text style={styles.taskDesc}>
              Complete the interactive coding exercise on chain rule applications.
            </Text>
            <View style={styles.taskMeta}>
              <View style={styles.taskMetaChip}>
                <Text style={styles.taskMetaText}>15 mins</Text>
              </View>
              <View style={[styles.taskMetaChip, styles.taskMetaChipPractice]}>
                <Text style={styles.taskMetaText}>Practice</Text>
              </View>
            </View>
          </View>
        </TouchableOpacity>
      </ScrollView>

      {/* ── Bottom Tab Bar ── */}
      <BottomTabBar activeTab="Home" navigation={navigation} />
    </SafeAreaView>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: '#F8FAFF',
  },

  // Header
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 8,
    backgroundColor: '#F8FAFF',
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#2563EB',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 8,
  },
  appTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
    letterSpacing: 0.1,
  },
  bellBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },

  // Scroll
  scroll: { flex: 1 },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 20,
  },

  // Welcome
  welcomeTitle: {
    fontSize: 26,
    fontWeight: '700',
    color: '#111827',
    letterSpacing: -0.3,
    marginBottom: 4,
  },
  welcomeSub: {
    fontSize: 13.5,
    color: '#6B7280',
    marginBottom: 20,
  },

  // Stats
  statsRow: {
    flexDirection: 'row',
    marginBottom: 20,
  },
  statChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  statIcon: { fontSize: 16, marginRight: 6 },
  statLabel: { fontSize: 11, color: '#9CA3AF', fontWeight: '500' },
  statValue: { fontSize: 14, fontWeight: '700', color: '#111827', marginTop: 1 },

  // Path Card
  pathCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 18,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.07,
    shadowRadius: 8,
    elevation: 3,
  },
  pathCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  currentPathBadge: {
    backgroundColor: '#EFF6FF',
    borderRadius: 20,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  currentPathBadgeText: {
    fontSize: 12,
    color: '#3B82F6',
    fontWeight: '500',
  },
  progressPercent: { fontSize: 14, color: '#374151', fontWeight: '600' },
  pathTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#111827',
    lineHeight: 26,
    marginBottom: 14,
  },

  // Progress Bar
  progressBarTrack: {
    height: 6,
    backgroundColor: '#E5E7EB',
    borderRadius: 3,
    marginBottom: 16,
  },
  progressBarFill: {
    width: '64%',
    height: 6,
    backgroundColor: '#2563EB',
    borderRadius: 3,
  },

  // Step Indicators
  stepRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 18,
  },
  stepCompleted: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#2563EB',
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepActive: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#2563EB',
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepLocked: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    justifyContent: 'center',
  },

  // Resume Button
  resumeBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#2563EB',
    borderRadius: 12,
    paddingVertical: 14,
  },
  resumeBtnText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#fff',
    letterSpacing: 0.2,
  },

  // Task Card
  taskCard: {
    backgroundColor: '#2563EB',
    borderRadius: 16,
    padding: 18,
    marginBottom: 8,
  },
  taskCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  taskCardLabel: { fontSize: 13, fontWeight: '600', color: '#BFDBFE' },
  taskTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: '#fff',
    marginBottom: 8,
    lineHeight: 22,
  },
  taskDesc: {
    fontSize: 13,
    color: '#BFDBFE',
    lineHeight: 19,
    marginBottom: 14,
  },
  taskMeta: { flexDirection: 'row' },
  taskMetaChip: {
    backgroundColor: 'rgba(255,255,255,0.18)',
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 5,
    marginRight: 8,
  },
  taskMetaChipPractice: { backgroundColor: 'rgba(255,255,255,0.18)' },
  taskMetaText: { fontSize: 12, color: '#fff', fontWeight: '500' },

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