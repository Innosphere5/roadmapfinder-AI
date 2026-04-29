import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  StatusBar,
  Dimensions,
  Alert,
} from 'react-native';
import { Ionicons, MaterialCommunityIcons, Feather } from '@expo/vector-icons';
import { useAuth } from '../../context/AuthContext';

const { width } = Dimensions.get('window');

// ─── Bottom Tab Bar ────────────────────────────────────────────────────────────
const BottomTabBar = ({ activeTab = 'Profile', navigation }) => {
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

// ─── Stat Item ────────────────────────────────────────────────────────────────
const StatItem = ({ icon, value, label }) => (
  <View style={styles.statItem}>
    <View style={styles.statIconWrap}>{icon}</View>
    <Text style={styles.statValue}>{value}</Text>
    <Text style={styles.statLabel}>{label}</Text>
  </View>
);

// ─── Completed Phase Row ──────────────────────────────────────────────────────
const CompletedPhaseRow = ({ icon, title, date }) => (
  <View style={styles.phaseRow}>
    <View style={styles.phaseIconWrap}>{icon}</View>
    <View style={styles.phaseRowText}>
      <Text style={styles.phaseRowTitle}>{title}</Text>
      <Text style={styles.phaseRowDate}>{date}</Text>
    </View>
    <View style={styles.phaseCheck}>
      <Ionicons name="checkmark-circle" size={22} color="#2563EB" />
    </View>
  </View>
);

// ─── Settings Row ─────────────────────────────────────────────────────────────
const SettingRow = ({ icon, label, onPress }) => (
  <TouchableOpacity style={styles.settingRow} activeOpacity={0.7} onPress={onPress}>
    <View style={styles.settingIconWrap}>{icon}</View>
    <Text style={styles.settingLabel}>{label}</Text>
    <Ionicons name="chevron-forward" size={16} color="#9CA3AF" />
  </TouchableOpacity>
);

// ─── Main ProfileScreen ────────────────────────────────────────────────────────
export default function ProfileScreen({ navigation }) {
  const { user, signOut } = useAuth();
  
  const completedPhases = [
    {
      icon: <Ionicons name="git-branch-outline" size={16} color="#2563EB" />,
      title: 'Foundations of Neural Networks',
      date: 'Completed March 15, 2024',
    },
    {
      icon: <Feather name="code" size={16} color="#2563EB" />,
      title: 'Advanced Python for ML',
      date: 'Completed Feb 2, 2024',
    },
    {
      icon: <MaterialCommunityIcons name="sigma" size={16} color="#2563EB" />,
      title: 'Calculus & Linear Algebra',
      date: 'Completed Jan 12, 2024',
    },
  ];

  const settingsItems = [
    {
      icon: <Ionicons name="person-outline" size={18} color="#6B7280" />,
      label: 'Personal Information',
    },
    {
      icon: <Ionicons name="lock-closed-outline" size={18} color="#6B7280" />,
      label: 'Password & Security',
    },
    {
      icon: <Ionicons name="notifications-outline" size={18} color="#6B7280" />,
      label: 'Notification Preferences',
    },
    {
      icon: <Ionicons name="globe-outline" size={18} color="#6B7280" />,
      label: 'Language',
    },
  ];

  const handleSettingPress = (label) => {
    Alert.alert(label, 'This feature is coming soon.');
  };

  const handleSignOut = async () => {
    try {
      await signOut();
    } catch (error) {
      Alert.alert('Error', 'An unexpected error occurred during sign out');
      console.error(error);
    }
  };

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
        {/* ── Profile Hero ── */}
        <View style={styles.profileHero}>
          {/* Avatar with blue ring */}
          <View style={styles.avatarRing}>
            <View style={styles.profileAvatarBg}>
              <Ionicons name="person" size={48} color="#6B7280" />
            </View>
            <TouchableOpacity style={styles.editAvatarBtn} activeOpacity={0.8}>
              <Ionicons name="pencil" size={12} color="#fff" />
            </TouchableOpacity>
          </View>

          <Text style={styles.profileName}>
            {user?.firstName ? `${user.firstName} ${user.lastName || ''}` : user?.primaryEmailAddress?.emailAddress?.split('@')[0] || 'Learner'}
          </Text>
          <Text style={[styles.profileBio, { marginBottom: 12, fontWeight: '500', color: '#2563EB' }]}>
            {user?.primaryEmailAddress?.emailAddress}
          </Text>

          {/* Track Badges */}
          <View style={styles.badgeRow}>
            <View style={styles.trackBadge}>
              <Text style={styles.trackBadgeText}>AI/ML Specialist Track</Text>
            </View>
            <View style={[styles.trackBadge, { marginLeft: 8 }]}>
              <Text style={styles.trackBadgeText}>Senior Level</Text>
            </View>
          </View>

          <Text style={styles.profileBio}>
            Passionate about building ethical AI systems and mastering deep learning architectures.
            Currently focusing on Natural Language Processing.
          </Text>
        </View>

        {/* ── Overall Progress Card ── */}
        <View style={styles.progressCard}>
          <Text style={styles.progressCardLabel}>Overall Progress</Text>
          <Text style={styles.progressCardPercent}>74%</Text>
          <View style={styles.progressTrack}>
            <View style={[styles.progressFill, { width: '74%' }]} />
          </View>
        </View>

        {/* ── Stats Row ── */}
        <View style={styles.statsCard}>
          <StatItem
            icon={<Ionicons name="time-outline" size={20} color="#2563EB" />}
            value="124"
            label="Hours Learned"
          />
          <View style={styles.statDivider} />
          <StatItem
            icon={<MaterialCommunityIcons name="certificate-outline" size={20} color="#F59E0B" />}
            value="12"
            label="Certificates"
          />
        </View>

        {/* ── Completed Phases ── */}
        <View style={styles.sectionCard}>
          <View style={styles.sectionCardHeader}>
            <Text style={styles.sectionCardTitle}>Completed Phases</Text>
            <TouchableOpacity activeOpacity={0.7}>
              <Text style={styles.viewAll}>View All</Text>
            </TouchableOpacity>
          </View>

          {completedPhases.map((phase, idx) => (
            <React.Fragment key={idx}>
              <CompletedPhaseRow {...phase} />
              {idx < completedPhases.length - 1 && <View style={styles.divider} />}
            </React.Fragment>
          ))}
        </View>

        {/* ── Account Settings ── */}
        <View style={styles.sectionCard}>
          <Text style={styles.sectionCardTitle}>Account Settings</Text>
          {settingsItems.map((item, idx) => (
            <React.Fragment key={idx}>
              <SettingRow {...item} onPress={() => handleSettingPress(item.label)} />
              {idx < settingsItems.length - 1 && <View style={styles.divider} />}
            </React.Fragment>
          ))}
        </View>

        {/* Sign Out */}
        <TouchableOpacity
          style={styles.signOutBtn}
          activeOpacity={0.8}
          onPress={() =>
            Alert.alert('Sign Out', 'Are you sure you want to sign out?', [
              { text: 'Cancel', style: 'cancel' },
              { text: 'Sign Out', style: 'destructive', onPress: handleSignOut },
            ])
          }
        >
          <Ionicons name="log-out-outline" size={18} color="#EF4444" />
          <Text style={styles.signOutText}>Sign Out</Text>
        </TouchableOpacity>
      </ScrollView>

      <BottomTabBar activeTab="Profile" navigation={navigation} />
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

  // Profile Hero
  profileHero: {
    alignItems: 'center',
    marginBottom: 20,
  },
  avatarRing: {
    width: 90,
    height: 90,
    borderRadius: 45,
    borderWidth: 3,
    borderColor: '#2563EB',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
    position: 'relative',
  },
  profileAvatarBg: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#E5E7EB',
    alignItems: 'center',
    justifyContent: 'center',
  },
  editAvatarBtn: {
    position: 'absolute',
    bottom: 2,
    right: 2,
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#2563EB',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#F8FAFF',
  },
  profileName: {
    fontSize: 22,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 10,
  },
  badgeRow: {
    flexDirection: 'row',
    marginBottom: 12,
  },
  trackBadge: {
    backgroundColor: '#EFF6FF',
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderWidth: 1,
    borderColor: '#BFDBFE',
  },
  trackBadgeText: {
    fontSize: 12,
    color: '#2563EB',
    fontWeight: '500',
  },
  profileBio: {
    fontSize: 13,
    color: '#6B7280',
    textAlign: 'center',
    lineHeight: 19,
    paddingHorizontal: 10,
  },

  // Progress Card
  progressCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 18,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 2,
  },
  progressCardLabel: {
    fontSize: 13,
    color: '#6B7280',
    fontWeight: '500',
    marginBottom: 4,
  },
  progressCardPercent: {
    fontSize: 36,
    fontWeight: '800',
    color: '#111827',
    marginBottom: 10,
    letterSpacing: -1,
  },
  progressTrack: {
    height: 6,
    backgroundColor: '#E5E7EB',
    borderRadius: 3,
  },
  progressFill: {
    height: 6,
    backgroundColor: '#2563EB',
    borderRadius: 3,
  },

  // Stats Card
  statsCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 18,
    flexDirection: 'row',
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 2,
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
  },
  statIconWrap: {
    width: 38,
    height: 38,
    borderRadius: 10,
    backgroundColor: '#EFF6FF',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  statValue: {
    fontSize: 22,
    fontWeight: '800',
    color: '#111827',
    marginBottom: 2,
  },
  statLabel: {
    fontSize: 12,
    color: '#6B7280',
    fontWeight: '500',
  },
  statDivider: {
    width: 1,
    backgroundColor: '#F3F4F6',
    marginVertical: 4,
  },

  // Section Card
  sectionCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 18,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 2,
  },
  sectionCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionCardTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 16,
  },
  viewAll: {
    fontSize: 13,
    color: '#2563EB',
    fontWeight: '500',
  },

  // Completed Phase Row
  phaseRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
  },
  phaseIconWrap: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: '#EFF6FF',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  phaseRowText: { flex: 1 },
  phaseRowTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 2,
  },
  phaseRowDate: { fontSize: 12, color: '#9CA3AF' },
  phaseCheck: { marginLeft: 8 },

  divider: {
    height: 1,
    backgroundColor: '#F3F4F6',
    marginHorizontal: -2,
  },

  // Settings Row
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 13,
  },
  settingIconWrap: {
    width: 34,
    height: 34,
    borderRadius: 8,
    backgroundColor: '#F9FAFB',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  settingLabel: {
    flex: 1,
    fontSize: 14,
    color: '#374151',
    fontWeight: '500',
  },

  // Sign Out
  signOutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FEF2F2',
    borderRadius: 14,
    paddingVertical: 14,
    marginBottom: 8,
    gap: 8,
  },
  signOutText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#EF4444',
  },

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