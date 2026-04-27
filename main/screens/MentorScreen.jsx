import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  StatusBar,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  FlatList,
} from 'react-native';
import { Ionicons, MaterialCommunityIcons, Feather } from '@expo/vector-icons';

// ─── Bottom Tab Bar ────────────────────────────────────────────────────────────
const BottomTabBar = ({ activeTab = 'Mentor', navigation }) => {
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

// ─── Quick Help Card ──────────────────────────────────────────────────────────
const QuickHelpCard = ({ icon, title, description, onPress }) => (
  <TouchableOpacity style={styles.quickCard} activeOpacity={0.8} onPress={onPress}>
    <View style={styles.quickIconWrap}>{icon}</View>
    <View style={styles.quickText}>
      <Text style={styles.quickTitle}>{title}</Text>
      <Text style={styles.quickDesc}>{description}</Text>
    </View>
    <Ionicons name="chevron-forward" size={16} color="#D1D5DB" />
  </TouchableOpacity>
);

// ─── Main MentorScreen ────────────────────────────────────────────────────────
export default function MentorScreen({ navigation }) {
  const [inputText, setInputText] = useState('');
  const inputRef = useRef(null);

  const quickHelp = [
    {
      icon: <Ionicons name="bulb-outline" size={20} color="#2563EB" />,
      title: 'Explain a Concept',
      description: 'Break down complex topics into simple terms',
    },
    {
      icon: <Feather name="code" size={18} color="#2563EB" />,
      title: 'Review my Code',
      description: 'Get feedback on efficiency and best practices',
    },
    {
      icon: <MaterialCommunityIcons name="clipboard-list-outline" size={20} color="#2563EB" />,
      title: 'Quiz Me',
      description: 'Test your knowledge on current topics',
    },
  ];

  const handleSend = () => {
    if (inputText.trim()) {
      // Handle send logic here
      setInputText('');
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

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={0}
      >
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* Mentor Profile Card */}
          <View style={styles.mentorCard}>
            <View style={styles.mentorIconWrap}>
              <View style={styles.mentorIconCircle}>
                <Ionicons name="school" size={28} color="#2563EB" />
              </View>
              <View style={styles.onlineDot} />
            </View>
            <View style={styles.mentorInfo}>
              <Text style={styles.mentorName}>AI Learning Mentor</Text>
              <Text style={styles.mentorStatus}>
                <Text style={styles.onlineText}>Always online</Text>
                {' • Analyzing your Python Roadmap'}
              </Text>
            </View>
          </View>

          {/* Insight Bubble */}
          <View style={styles.insightBubble}>
            <View style={styles.insightIconWrap}>
              <Ionicons name="information-circle" size={18} color="#2563EB" />
            </View>
            <Text style={styles.insightText}>
              "I've noticed you're spending more time on{' '}
              <Text style={styles.insightBold}>Data Structures</Text>. Would you like a deep dive
              into Binary Trees or more practice problems?"
            </Text>
          </View>

          {/* Quick Help */}
          <Text style={styles.sectionLabel}>Quick help</Text>

          {quickHelp.map((item, idx) => (
            <QuickHelpCard
              key={idx}
              {...item}
              onPress={() => setInputText(item.title + ': ')}
            />
          ))}
        </ScrollView>

        {/* Input Bar */}
        <View style={styles.inputBar}>
          <TouchableOpacity style={styles.micBtn} activeOpacity={0.7}>
            <Ionicons name="mic-outline" size={20} color="#9CA3AF" />
          </TouchableOpacity>
          <TextInput
            ref={inputRef}
            style={styles.input}
            placeholder="Ask your mentor anything..."
            placeholderTextColor="#9CA3AF"
            value={inputText}
            onChangeText={setInputText}
            multiline={false}
            returnKeyType="send"
            onSubmitEditing={handleSend}
          />
          <TouchableOpacity
            style={[styles.sendBtn, inputText.trim() ? styles.sendBtnActive : styles.sendBtnInactive]}
            activeOpacity={0.85}
            onPress={handleSend}
          >
            <Ionicons name="arrow-forward" size={18} color="#fff" />
          </TouchableOpacity>
        </View>

        <BottomTabBar activeTab="Mentor" navigation={navigation} />
      </KeyboardAvoidingView>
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
  scrollContent: { paddingHorizontal: 20, paddingTop: 16, paddingBottom: 16 },

  // Mentor Card
  mentorCard: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  mentorIconWrap: {
    position: 'relative',
    marginRight: 12,
  },
  mentorIconCircle: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: '#EFF6FF',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#BFDBFE',
  },
  onlineDot: {
    position: 'absolute',
    bottom: 2,
    right: 2,
    width: 11,
    height: 11,
    borderRadius: 6,
    backgroundColor: '#22C55E',
    borderWidth: 2,
    borderColor: '#F8FAFF',
  },
  mentorInfo: { flex: 1 },
  mentorName: { fontSize: 16, fontWeight: '700', color: '#111827', marginBottom: 2 },
  mentorStatus: { fontSize: 12, color: '#6B7280' },
  onlineText: { color: '#22C55E', fontWeight: '600' },

  // Insight Bubble
  insightBubble: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: '#fff',
    borderRadius: 14,
    padding: 14,
    marginBottom: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 2,
    borderLeftWidth: 3,
    borderLeftColor: '#2563EB',
  },
  insightIconWrap: { marginRight: 10, marginTop: 1 },
  insightText: { flex: 1, fontSize: 13.5, color: '#374151', lineHeight: 20 },
  insightBold: { fontWeight: '700', color: '#111827' },

  // Section
  sectionLabel: {
    fontSize: 15,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 12,
  },

  // Quick Card
  quickCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 14,
    padding: 16,
    marginBottom: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 2,
  },
  quickIconWrap: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: '#EFF6FF',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  quickText: { flex: 1 },
  quickTitle: { fontSize: 14, fontWeight: '600', color: '#111827', marginBottom: 2 },
  quickDesc: { fontSize: 12, color: '#6B7280' },

  // Input Bar
  inputBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    marginHorizontal: 20,
    marginBottom: 12,
    borderRadius: 28,
    paddingHorizontal: 14,
    paddingVertical: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 4,
  },
  micBtn: { marginRight: 8 },
  input: {
    flex: 1,
    fontSize: 14,
    color: '#111827',
    paddingVertical: 2,
  },
  sendBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 8,
  },
  sendBtnActive: { backgroundColor: '#2563EB' },
  sendBtnInactive: { backgroundColor: '#93C5FD' },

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