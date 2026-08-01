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
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useRoadmap } from '../../context/RoadmapContext';

const TOPICS = [
  {
    id: 'fullstack',
    label: 'Full Stack',
    sublabel: 'End-to-End Web Development',
    icon: 'layers-outline',
  },
  {
    id: 'frontend',
    label: 'Frontend',
    sublabel: 'UI & Client-Side Logic',
    icon: 'color-wand-outline',
  },
  {
    id: 'backend',
    label: 'Backend',
    sublabel: 'Servers, DBs & APIs',
    icon: 'server-outline',
  },
  {
    id: 'ux-design',
    label: 'UX Design',
    sublabel: 'User Experience & Interface Design',
    icon: 'brush-outline',
  },

];

export default function Topic({ navigation }) {
  const { roadmapData, updateRoadmapData } = useRoadmap();
  const [selected, setSelected] = useState(roadmapData.topic || 'fullstack');

  const handleContinue = () => {
    updateRoadmapData({ topic: selected, subTopic: '' }); // reset subTopic
    navigation?.navigate('Language');
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />
      <View style={styles.container}>
        {/* Progress Bar */}
        <View style={styles.progressBarTrack}>
          <View style={[styles.progressBarFill, { width: '16.6%' }]} />
        </View>

        {/* Header */}
        <View style={styles.headerRow}>
          <Text style={styles.headerTitle}>Learning Path</Text>
          <Text style={styles.stepLabel}>Step 1 of 6</Text>
          <TouchableOpacity style={styles.avatarBtn} activeOpacity={0.8}>
            <View style={styles.avatar}>
              <Ionicons name="person" size={18} color="#fff" />
            </View>
          </TouchableOpacity>
        </View>

        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
          {/* Title */}
          <Text style={styles.question}>What do you want to learn?</Text>
          <Text style={styles.subtitle}>
            Select your primary interest to personalize your AI-guided learning journey.
          </Text>

          {/* Grid */}
          <View style={styles.grid}>
            {TOPICS.map((topic) => {
              const isSelected = selected === topic.id;
              return (
                <TouchableOpacity
                  key={topic.id}
                  style={[styles.card, isSelected && styles.cardSelected]}
                  onPress={() => setSelected(topic.id)}
                  activeOpacity={0.85}
                >
                  {isSelected && (
                    <View style={styles.checkBadge}>
                      <Ionicons name="checkmark" size={12} color="#fff" />
                    </View>
                  )}
                  <View style={[styles.cardIconWrap, isSelected && styles.cardIconWrapSelected]}>
                    <Ionicons
                      name={topic.icon}
                      size={24}
                      color={isSelected ? '#fff' : '#2563EB'}
                    />
                  </View>
                  <Text style={[styles.cardLabel, isSelected && styles.cardLabelSelected]}>
                    {topic.label}
                  </Text>
                  <Text style={[styles.cardSub, isSelected && styles.cardSubSelected]}>
                    {topic.sublabel}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          {/* Dots */}
          <View style={styles.dotsRow}>
            <View style={[styles.dot, styles.dotActive]} />
            <View style={styles.dot} />
            <View style={styles.dot} />
          </View>
        </ScrollView>

        {/* Footer */}
        <View style={styles.footer}>
          <TouchableOpacity style={styles.continueBtn} onPress={handleContinue} activeOpacity={0.88}>
            <Text style={styles.continueBtnText}>Continue</Text>
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#fff',
  },
  container: {
    flex: 1,
    backgroundColor: '#fff',
    paddingHorizontal: 20,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 14,
    marginBottom: 6,
  },
  progressBarTrack: {
    height: 4,
    backgroundColor: '#e0e4ef',
    borderRadius: 2,
    marginTop: 8,
    marginBottom: 2,
    marginHorizontal: -20,
  },
  progressBarFill: {
    height: 4,
    backgroundColor: '#2563EB',
    borderRadius: 2,
  },
  stepLabel: {
    fontSize: 13,
    color: '#888',
    fontWeight: '500',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#111827',
  },
  avatarBtn: {},
  avatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#9ca3af',
    alignItems: 'center',
    justifyContent: 'center',
  },
  scroll: {
    paddingBottom: 20,
  },
  question: {
    fontSize: 17,
    fontWeight: '700',
    color: '#111827',
    marginTop: 22,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 13,
    color: '#6b7280',
    textAlign: 'center',
    marginTop: 6,
    lineHeight: 19,
    marginBottom: 24,
    paddingHorizontal: 8,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 14,
    justifyContent: 'space-between',
  },
  card: {
    width: '47%',
    backgroundColor: '#f3f4f6',
    borderRadius: 16,
    padding: 16,
    paddingBottom: 18,
    borderWidth: 1.5,
    borderColor: '#e5e7eb',
    position: 'relative',
    minHeight: 130,
  },
  cardSelected: {
    backgroundColor: '#2563EB',
    borderColor: '#2563EB',
    shadowColor: '#2563EB',
    shadowOpacity: 0.25,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 5,
  },
  checkBadge: {
    position: 'absolute',
    top: 10,
    right: 10,
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: 'rgba(255,255,255,0.3)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardIconWrap: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: '#eff6ff',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  cardIconWrapSelected: {
    backgroundColor: 'rgba(255,255,255,0.2)',
  },
  cardLabel: {
    fontSize: 14,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 4,
  },
  cardLabelSelected: {
    color: '#fff',
  },
  cardSub: {
    fontSize: 11.5,
    color: '#6b7280',
    lineHeight: 16,
  },
  cardSubSelected: {
    color: 'rgba(255,255,255,0.8)',
  },
  dotsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    marginTop: 24,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#d1d5db',
  },
  dotActive: {
    width: 20,
    backgroundColor: '#2563EB',
    borderRadius: 3,
  },
  footer: {
    paddingVertical: 16,
    paddingBottom: 24,
    alignItems: 'center',
  },
  continueBtn: {
    backgroundColor: '#2563EB',
    borderRadius: 12,
    paddingVertical: 13,
    paddingHorizontal: 40,
    shadowColor: '#2563EB',
    shadowOpacity: 0.3,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
    elevation: 4,
  },
  continueBtnText: {
    fontSize: 15,
    fontWeight: '700',
    color: '#fff',
    letterSpacing: 0.2,
  },
});