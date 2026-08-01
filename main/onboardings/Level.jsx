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

const LEVELS = [
  {
    id: 'student',
    label: 'Student',
    description: 'Currently studying and building foundational knowledge.',
    icon: 'school-outline',
    recommended: false,
  },
  {
    id: 'freelancer',
    label: 'Freelancer',
    description: 'Working independently and looking to expand skillsets.',
    icon: 'laptop-outline',
    recommended: true,
  },
  {
    id: 'experienced',
    label: 'Experienced',
    description: 'Professional looking to master advanced concepts.',
    icon: 'briefcase-outline',
    recommended: false,
  },
  {
    id: 'other',
    label: 'Other',
    description: 'Learning for fun or exploring new opportunities.',
    icon: 'compass-outline',
    recommended: false,
  },
];

export default function Level({ navigation }) {
  const { roadmapData, updateRoadmapData } = useRoadmap();
  const [selected, setSelected] = useState(roadmapData.level || 'student');

  const handleContinue = () => {
    updateRoadmapData({ level: selected });
    navigation?.navigate('Goal');
  };

  const handleBack = () => {
    navigation?.goBack();
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />
      <View style={styles.container}>
        {/* Progress Bar */}
        <View style={styles.progressBarTrack}>
          <View style={[styles.progressBarFill, { width: '50%' }]} />
        </View>

        {/* Header */}
        <View style={styles.headerRow}>
          <TouchableOpacity onPress={handleBack} style={styles.backBtn} activeOpacity={0.7}>
            <Ionicons name="chevron-back" size={22} color="#222" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Learning Path</Text>
          <Text style={styles.stepLabel}>Step 3 of 4</Text>
          <View style={styles.avatar}>
            <Ionicons name="person" size={16} color="#fff" />
          </View>
        </View>

        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
          <Text style={styles.title}>Select your level</Text>
          <Text style={styles.subtitle}>
            We'll tailor your educational journey based on your current experience and goals.
          </Text>

          <View style={styles.levelList}>
            {LEVELS.map((level) => {
              const isSelected = selected === level.id;
              return (
                <TouchableOpacity
                  key={level.id}
                  style={[styles.card, isSelected && styles.cardSelected]}
                  onPress={() => setSelected(level.id)}
                  activeOpacity={0.85}
                >
                  {level.recommended && (
                    <View style={styles.recommendedBadge}>
                      <Text style={styles.recommendedText}>RECOMMENDED</Text>
                    </View>
                  )}

                  <View style={styles.cardTop}>
                    <View style={[styles.iconWrap, isSelected && styles.iconWrapSelected]}>
                      <Ionicons
                        name={level.icon}
                        size={22}
                        color={isSelected ? '#fff' : '#6b7280'}
                      />
                    </View>
                    {!isSelected && (
                      <View style={styles.radioOuter}>
                        <View style={styles.radioInner} />
                      </View>
                    )}
                    {isSelected && (
                      <View style={styles.checkCircle}>
                        <Ionicons name="checkmark" size={14} color="#fff" />
                      </View>
                    )}
                  </View>

                  <Text style={[styles.cardLabel, isSelected && styles.cardLabelSelected]}>
                    {level.label}
                  </Text>
                  <Text style={[styles.cardDesc, isSelected && styles.cardDescSelected]}>
                    {level.description}
                  </Text>

                  {isSelected && (
                    <TouchableOpacity style={styles.currentSelectionRow} activeOpacity={0.7}>
                      <Text style={styles.currentSelectionText}>Current Selection</Text>
                      <Ionicons name="chevron-forward" size={14} color="rgba(255,255,255,0.8)" />
                    </TouchableOpacity>
                  )}
                </TouchableOpacity>
              );
            })}
          </View>
        </ScrollView>

        {/* Footer */}
        <View style={styles.footer}>
          <TouchableOpacity
            style={styles.continueBtn}
            onPress={handleContinue}
            activeOpacity={0.88}
          >
            <Text style={styles.continueBtnText}>Continue</Text>
            <Ionicons name="arrow-forward" size={16} color="#fff" style={{ marginLeft: 6 }} />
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
    paddingTop: 12,
    marginBottom: 4,
    gap: 6,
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
    marginRight: 8,
  },
  backBtn: {
    width: 34,
    height: 34,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    flex: 1,
    fontSize: 17,
    fontWeight: '700',
    color: '#111827',
    marginLeft: 2,
  },
  helpBtn: {
    width: 34,
    height: 34,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatar: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: '#9ca3af',
    alignItems: 'center',
    justifyContent: 'center',
  },
  scroll: {
    paddingBottom: 40,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: '#111827',
    marginTop: 24,
    letterSpacing: -0.2,
  },
  subtitle: {
    fontSize: 13.5,
    color: '#6b7280',
    marginTop: 8,
    lineHeight: 20,
    marginBottom: 28,
  },
  levelList: {
    gap: 14,
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 18,
    borderWidth: 1.5,
    borderColor: '#e5e7eb',
    position: 'relative',
    shadowColor: '#000',
    shadowOpacity: 0.04,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 1,
  },
  cardSelected: {
    backgroundColor: '#2563EB',
    borderColor: '#2563EB',
    shadowColor: '#2563EB',
    shadowOpacity: 0.3,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 5 },
    elevation: 6,
  },
  recommendedBadge: {
    position: 'absolute',
    top: -12,
    alignSelf: 'center',
    backgroundColor: '#f97316',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 20,
    zIndex: 1,
  },
  recommendedText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#fff',
    letterSpacing: 0.8,
  },
  cardTop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  iconWrap: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: '#f3f4f6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconWrapSelected: {
    backgroundColor: 'rgba(255,255,255,0.2)',
  },
  radioOuter: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: '#d1d5db',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
  radioInner: {
    width: 0,
    height: 0,
  },
  checkCircle: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: 'rgba(255,255,255,0.25)',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
  cardLabel: {
    fontSize: 16,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 6,
  },
  cardLabelSelected: {
    color: '#fff',
  },
  cardDesc: {
    fontSize: 13,
    color: '#6b7280',
    lineHeight: 19,
  },
  cardDescSelected: {
    color: 'rgba(255,255,255,0.82)',
  },
  currentSelectionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 14,
    gap: 2,
  },
  currentSelectionText: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.85)',
    fontWeight: '600',
  },
  footer: {
    paddingVertical: 16,
    paddingBottom: 28,
    borderTopWidth: 1,
    borderTopColor: '#f3f4f6',
  },
  continueBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#2563EB',
    borderRadius: 14,
    paddingVertical: 15,
    shadowColor: '#2563EB',
    shadowOpacity: 0.35,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 6,
  },
  continueBtnText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#fff',
    letterSpacing: 0.2,
  },
});