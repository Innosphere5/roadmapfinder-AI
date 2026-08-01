import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRoadmap } from '../../context/RoadmapContext';

const GOALS = [
  {
    id: 'fun',
    label: 'For Fun',
    description: 'Learning as a hobby or personal interest.',
    icon: 'happy-outline',
  },
  {
    id: 'explore',
    label: 'Explore',
    description: 'Discovering new fields and possibilities.',
    icon: 'compass-outline',
  },
  {
    id: 'job',
    label: 'Job',
    description: 'Advancing your career or finding a new role.',
    icon: 'briefcase-outline',
    check: true,
  },
  {
    id: 'startup',
    label: 'Startup',
    description: 'Building your own product or company.',
    icon: 'rocket-outline',
  },
];

export default function Goal({ navigation }) {
  const { roadmapData, updateRoadmapData } = useRoadmap();
  const [selected, setSelected] = useState(roadmapData.goal || 'explore');

  const handleGenerate = () => {
    updateRoadmapData({ goal: selected });
    navigation?.navigate('Generate');
  };

  const handleBack = () => {
    navigation?.goBack();
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <StatusBar barStyle="dark-content" backgroundColor="#f5f6fa" />
      <View style={styles.container}>
        {/* Header */}
        <View style={styles.headerRow}>
          <TouchableOpacity onPress={handleBack} style={styles.backBtn} activeOpacity={0.7}>
            <Ionicons name="chevron-back" size={22} color="#222" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Learning Path</Text>
          <View style={styles.progressPill}>
            <View style={styles.progressPillFill} />
          </View>
          <Text style={styles.stepText}>Step 4 of 4</Text>
        </View>

        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
          {/* AI Icon */}
          <View style={styles.heroIconWrap}>
            <View style={styles.heroIcon}>
              <Ionicons name="hardware-chip-outline" size={36} color="#2563EB" />
            </View>
          </View>

          <Text style={styles.title}>Why are you learning?</Text>
          <Text style={styles.subtitle}>
            We'll tailor your roadmap based on your ultimate objective.
          </Text>

          {/* Goal Options */}
          <View style={styles.goalList}>
            {GOALS.map((goal) => {
              const isSelected = selected === goal.id;
              return (
                <TouchableOpacity
                  key={goal.id}
                  style={[styles.goalCard, isSelected && styles.goalCardSelected]}
                  onPress={() => setSelected(goal.id)}
                  activeOpacity={0.85}
                >
                  <View style={[styles.goalIconWrap, isSelected && styles.goalIconWrapSelected]}>
                    <Ionicons
                      name={goal.icon}
                      size={20}
                      color={isSelected ? '#2563EB' : '#9ca3af'}
                    />
                  </View>
                  <View style={styles.goalTextWrap}>
                    <Text style={[styles.goalLabel, isSelected && styles.goalLabelSelected]}>
                      {goal.label}
                    </Text>
                    <Text style={[styles.goalDesc, isSelected && styles.goalDescSelected]}>
                      {goal.description}
                    </Text>
                  </View>
                  {goal.check && (
                    <View style={styles.checkCircle}>
                      <Ionicons name="checkmark" size={13} color="#2563EB" />
                    </View>
                  )}
                </TouchableOpacity>
              );
            })}
          </View>
        </ScrollView>

        {/* Generate Button */}
        <View style={styles.footer}>
          <TouchableOpacity style={styles.generateBtn} onPress={handleGenerate} activeOpacity={0.88}>
            <Text style={styles.generateBtnText}>Generate My Roadmap</Text>
            <Ionicons name="sparkles" size={16} color="#fff" style={{ marginLeft: 6 }} />
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#f5f6fa',
  },
  container: {
    flex: 1,
    backgroundColor: '#f5f6fa',
    paddingHorizontal: 20,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: 12,
    marginBottom: 4,
    gap: 6,
  },
  backBtn: {
    width: 34,
    height: 34,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#111827',
    marginRight: 8,
  },
  progressPill: {
    flex: 1,
    height: 4,
    backgroundColor: '#e5e7eb',
    borderRadius: 2,
  },
  progressPillFill: {
    width: '83%',
    height: 4,
    backgroundColor: '#2563EB',
    borderRadius: 2,
  },
  stepText: {
    fontSize: 12,
    color: '#9ca3af',
    fontWeight: '500',
    marginLeft: 4,
  },
  scroll: {
    paddingBottom: 20,
  },
  heroIconWrap: {
    alignItems: 'center',
    marginTop: 28,
    marginBottom: 16,
  },
  heroIcon: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: '#eff6ff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: 24,
    fontWeight: '800',
    color: '#111827',
    textAlign: 'center',
    letterSpacing: -0.3,
  },
  subtitle: {
    fontSize: 13.5,
    color: '#6b7280',
    textAlign: 'center',
    marginTop: 8,
    lineHeight: 20,
    marginBottom: 28,
  },
  goalList: {
    gap: 10,
  },
  goalCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 14,
    padding: 16,
    borderWidth: 1.5,
    borderColor: '#e5e7eb',
    shadowColor: '#000',
    shadowOpacity: 0.03,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 1 },
    elevation: 1,
  },
  goalCardSelected: {
    borderColor: '#1d4ed8',
    borderWidth: 2,
    backgroundColor: '#fff',
    shadowColor: '#2563EB',
    shadowOpacity: 0.12,
    shadowRadius: 8,
    elevation: 3,
  },
  goalIconWrap: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: '#f3f4f6',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },
  goalIconWrapSelected: {
    backgroundColor: '#eff6ff',
  },
  goalTextWrap: {
    flex: 1,
  },
  goalLabel: {
    fontSize: 14.5,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 3,
  },
  goalLabelSelected: {
    color: '#1d4ed8',
  },
  goalDesc: {
    fontSize: 12.5,
    color: '#9ca3af',
    lineHeight: 17,
  },
  goalDescSelected: {
    color: '#6b7280',
  },
  checkCircle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#dbeafe',
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 8,
  },
  footer: {
    paddingVertical: 16,
    paddingBottom: 28,
  },
  generateBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#2563EB',
    borderRadius: 14,
    paddingVertical: 16,
    shadowColor: '#2563EB',
    shadowOpacity: 0.35,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 6,
  },
  generateBtnText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#fff',
    letterSpacing: 0.1,
  },
});