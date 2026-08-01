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
import { Ionicons, MaterialCommunityIcons, FontAwesome5 } from '@expo/vector-icons';
import { useRoadmap } from '../../context/RoadmapContext';

const LANGUAGES = [
  {
    id: 'hindi',
    label: 'Hindi',
    sublabel: 'हिंदी',
    icon: 'earth',
    iconLib: 'Ionicons',
  },
  {
    id: 'english',
    label: 'English',
    sublabel: 'Universal Business Language',
    icon: 'language-outline',
    iconLib: 'Ionicons',
  },
  {
    id: 'hinglish',
    label: 'Hinglish',
    sublabel: 'Mix of Hindi and English',
    icon: 'chatbubbles-outline',
    iconLib: 'Ionicons',
  },
];

export default function Language({ navigation }) {
  const { roadmapData, updateRoadmapData } = useRoadmap();
  const [selected, setSelected] = useState(roadmapData.language || 'english');

  const handleNext = () => {
    updateRoadmapData({ language: selected });
    navigation?.navigate('Level');
  };

  const handleBack = () => {
    navigation?.goBack();
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <StatusBar barStyle="dark-content" backgroundColor="#f5f6fa" />
      <View style={styles.container}>
        {/* Progress Bar */}
        <View style={styles.progressBarTrack}>
          <View style={[styles.progressBarFill, { width: '33%' }]} />
        </View>

        {/* Header Row */}
        <View style={styles.headerRow}>
          <TouchableOpacity onPress={handleBack} style={styles.backBtn} activeOpacity={0.7}>
            <Ionicons name="chevron-back" size={22} color="#222" />
          </TouchableOpacity>
          <Text style={styles.stepLabel}>Step 2 of 6</Text>
        </View>

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
        >
          {/* Title */}
          <Text style={styles.title}>Choose your learning{'\n'}language</Text>
          <Text style={styles.subtitle}>
            We'll tailor your roadmap and exercises based on your preference.
          </Text>

          {/* Language Options */}
          <View style={styles.optionsList}>
            {LANGUAGES.map((lang) => {
              const isSelected = selected === lang.id;
              return (
                <TouchableOpacity
                  key={lang.id}
                  style={[styles.optionCard, isSelected && styles.optionCardSelected]}
                  onPress={() => setSelected(lang.id)}
                  activeOpacity={0.85}
                >
                  <View style={styles.optionLeft}>
                    <View style={[styles.iconCircle, isSelected && styles.iconCircleSelected]}>
                      <Ionicons
                        name={lang.icon}
                        size={20}
                        color={isSelected ? '#2563EB' : '#888'}
                      />
                    </View>
                    <View style={styles.optionTextWrap}>
                      <Text style={[styles.optionLabel, isSelected && styles.optionLabelSelected]}>
                        {lang.label}
                      </Text>
                      <Text style={[styles.optionSub, isSelected && styles.optionSubSelected]}>
                        {lang.sublabel}
                      </Text>
                    </View>
                  </View>
                  <View style={[styles.radio, isSelected && styles.radioSelected]}>
                    {isSelected && <View style={styles.radioDot} />}
                  </View>
                </TouchableOpacity>
              );
            })}
          </View>

          {/* AI Banner */}
          <View style={styles.aiBanner}>
            <View style={styles.aiBannerDots}>
              {[...Array(6)].map((_, i) => (
                <View key={i} style={styles.bannerDot} />
              ))}
            </View>
            <Ionicons name="sparkles" size={22} color="#2563EB" style={{ marginBottom: 6 }} />
            <Text style={styles.aiBannerText}>
              Adaptive AI adjusts terminology to your chosen language.
            </Text>
          </View>
        </ScrollView>
        {/* Sticky CTA — add outside ScrollView, inside container */}
        <View style={styles.ctaFooter}>
          <TouchableOpacity style={styles.continueBtn} onPress={handleNext} activeOpacity={0.85}>
            <Text style={styles.continueBtnText}>Continue</Text>
            <Ionicons name="arrow-forward" size={18} color="rgba(255,255,255,0.85)" />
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
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 14,
    marginBottom: 8,
  },
  backBtn: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepLabel: {
    fontSize: 13,
    color: '#888',
    fontWeight: '500',
  },
  scrollContent: {
    paddingBottom: 32,
  },
  title: {
    fontSize: 26,
    fontWeight: '700',
    color: '#111827',
    marginTop: 18,
    lineHeight: 34,
    letterSpacing: -0.3,
  },
  subtitle: {
    fontSize: 13.5,
    color: '#6b7280',
    marginTop: 8,
    lineHeight: 20,
    marginBottom: 28,
  },
  optionsList: {
    gap: 12,
  },
  optionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#fff',
    borderRadius: 14,
    paddingVertical: 16,
    paddingHorizontal: 16,
    borderWidth: 1.5,
    borderColor: '#e5e7eb',
    shadowColor: '#000',
    shadowOpacity: 0.04,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 1 },
    elevation: 1,
  },
  optionCardSelected: {
    borderColor: '#2563EB',
    backgroundColor: '#fff',
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  optionLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  iconCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#f3f4f6',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  iconCircleSelected: {
    backgroundColor: '#eff6ff',
  },
  optionTextWrap: {
    flex: 1,
  },
  optionLabel: {
    fontSize: 15,
    fontWeight: '600',
    color: '#111827',
  },
  optionLabelSelected: {
    color: '#1d4ed8',
  },
  optionSub: {
    fontSize: 12.5,
    color: '#9ca3af',
    marginTop: 2,
  },
  optionSubSelected: {
    color: '#6b7280',
  },
  radio: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: '#d1d5db',
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 8,
  },
  radioSelected: {
    borderColor: '#2563EB',
    backgroundColor: '#2563EB',
  },
  radioDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#fff',
  },
  aiBanner: {
    marginTop: 28,
    backgroundColor: '#e8edf8',
    borderRadius: 14,
    paddingVertical: 20,
    paddingHorizontal: 20,
    alignItems: 'center',
    overflow: 'hidden',
    position: 'relative',
  },
  aiBannerDots: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    position: 'absolute',
    top: 8,
    left: 10,
    gap: 10,
    opacity: 0.25,
    width: '100%',
  },
  bannerDot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#2563EB',
    margin: 4,
  },
  aiBannerText: {
    fontSize: 13,
    color: '#374151',
    textAlign: 'center',
    fontWeight: '500',
    lineHeight: 18,
  },
  // Add to StyleSheet:
  ctaFooter: {
    position: 'absolute', bottom: 0, left: 0, right: 0,
    paddingHorizontal: 20, paddingTop: 24, paddingBottom: 28,
    // use LinearGradient from expo-linear-gradient for the fade effect
  },
  continueBtn: {
    backgroundColor: '#2563EB', borderRadius: 14, height: 54,
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8,
  },
  continueBtnText: {
    color: '#fff', fontSize: 16, fontWeight: '600', letterSpacing: -0.1,
  },
});