import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  StatusBar,
  ScrollView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const COMMITMENTS = [
  {
    id: '15min',
    label: '15–30 min',
    sublabel: 'Casual Explorer',
    icon: 'time-outline',
    dots: 1,
  },
  {
    id: '1to2',
    label: '1–2 hours',
    sublabel: 'Steady Pace',
    icon: 'sunny-outline',
    dots: 2,
  },
  {
    id: '2to3',
    label: '2–3 hours',
    sublabel: 'Focused Learner',
    icon: 'ban-outline',
    dots: 2,
  },
  {
    id: '3plus',
    label: '3+ hours',
    sublabel: 'Deep Diver',
    icon: 'flame-outline',
    dots: 3,
  },
];

function DotIndicator({ count, active }) {
  return (
    <View style={dotStyles.row}>
      {[...Array(count)].map((_, i) => (
        <View
          key={i}
          style={[
            dotStyles.dot,
            active ? dotStyles.dotActive : dotStyles.dotInactive,
          ]}
        />
      ))}
    </View>
  );
}

const dotStyles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: 4,
    marginTop: 10,
  },
  dot: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
  },
  dotActive: {
    backgroundColor: 'rgba(255,255,255,0.6)',
  },
  dotInactive: {
    backgroundColor: '#d1d5db',
  },
});

export default function Commitment({ navigation }) {
  const [selected, setSelected] = useState('1to2');

  const handleContinue = () => {
    navigation?.navigate('Goal');
  };

  const handleSkip = () => {
    navigation?.navigate('Goal');
  };

  const handleBack = () => {
    navigation?.goBack();
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />
      <View style={styles.container}>
        {/* Header */}
        <View style={styles.headerRow}>
          <TouchableOpacity onPress={handleBack} style={styles.backBtn} activeOpacity={0.7}>
            <Ionicons name="chevron-back" size={22} color="#2563EB" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Learning Path</Text>
          <TouchableOpacity style={styles.avatarBtn} activeOpacity={0.8}>
            <View style={styles.avatar}>
              <Ionicons name="person" size={16} color="#fff" />
            </View>
          </TouchableOpacity>
        </View>

        {/* Progress */}
        <View style={styles.progressRow}>
          <Text style={styles.progressLabel}>STEP 4 OF 6</Text>
          <Text style={styles.progressPercent}>66%</Text>
        </View>
        <View style={styles.progressTrack}>
          <View style={[styles.progressFill, { width: '66%' }]} />
        </View>

        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
          <Text style={styles.question}>How much time can you give daily?</Text>
          <Text style={styles.subtitle}>
            Consistency is key to mastering new skills. Choose a commitment level that fits your
            current lifestyle.
          </Text>

          <View style={styles.cardList}>
            {COMMITMENTS.map((item) => {
              const isSelected = selected === item.id;
              return (
                <TouchableOpacity
                  key={item.id}
                  style={[styles.card, isSelected && styles.cardSelected]}
                  onPress={() => setSelected(item.id)}
                  activeOpacity={0.85}
                >
                  {isSelected && (
                    <View style={styles.checkBadge}>
                      <Ionicons name="checkmark" size={13} color="#fff" />
                    </View>
                  )}
                  <View style={[styles.iconCircle, isSelected && styles.iconCircleSelected]}>
                    <Ionicons
                      name={item.icon}
                      size={26}
                      color={isSelected ? '#2563EB' : '#9ca3af'}
                    />
                  </View>
                  <Text style={[styles.cardLabel, isSelected && styles.cardLabelSelected]}>
                    {item.label}
                  </Text>
                  <Text style={[styles.cardSub, isSelected && styles.cardSubSelected]}>
                    {item.sublabel}
                  </Text>
                  <DotIndicator count={item.dots} active={isSelected} />
                </TouchableOpacity>
              );
            })}
          </View>
        </ScrollView>

        {/* Footer */}
        <View style={styles.footer}>
          <TouchableOpacity onPress={handleSkip} style={styles.skipBtn} activeOpacity={0.7}>
            <Text style={styles.skipText}>Skip</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.continueBtn} onPress={handleContinue} activeOpacity={0.88}>
            <Text style={styles.continueBtnText}>Continue</Text>
            <Ionicons name="arrow-forward" size={16} color="#fff" style={{ marginLeft: 4 }} />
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
    marginBottom: 16,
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
    marginLeft: 4,
  },
  avatarBtn: {},
  avatar: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: '#374151',
    alignItems: 'center',
    justifyContent: 'center',
  },
  progressRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  progressLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: '#9ca3af',
    letterSpacing: 0.6,
  },
  progressPercent: {
    fontSize: 11,
    fontWeight: '700',
    color: '#2563EB',
  },
  progressTrack: {
    height: 4,
    backgroundColor: '#e5e7eb',
    borderRadius: 2,
    marginBottom: 22,
  },
  progressFill: {
    height: 4,
    backgroundColor: '#2563EB',
    borderRadius: 2,
  },
  scroll: {
    paddingBottom: 20,
  },
  question: {
    fontSize: 18,
    fontWeight: '700',
    color: '#111827',
    textAlign: 'center',
    lineHeight: 26,
  },
  subtitle: {
    fontSize: 13,
    color: '#6b7280',
    textAlign: 'center',
    marginTop: 8,
    lineHeight: 19,
    marginBottom: 24,
    paddingHorizontal: 4,
  },
  cardList: {
    gap: 12,
  },
  card: {
    backgroundColor: '#f9fafb',
    borderRadius: 16,
    padding: 20,
    borderWidth: 1.5,
    borderColor: '#e5e7eb',
    alignItems: 'center',
    position: 'relative',
  },
  cardSelected: {
    backgroundColor: '#fff',
    borderColor: '#2563EB',
    shadowColor: '#2563EB',
    shadowOpacity: 0.15,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 3 },
    elevation: 4,
  },
  checkBadge: {
    position: 'absolute',
    top: 12,
    right: 12,
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: '#2563EB',
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconCircle: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: '#f3f4f6',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  iconCircleSelected: {
    backgroundColor: '#eff6ff',
  },
  cardLabel: {
    fontSize: 16,
    fontWeight: '700',
    color: '#111827',
    textAlign: 'center',
  },
  cardLabelSelected: {
    color: '#1d4ed8',
  },
  cardSub: {
    fontSize: 12.5,
    color: '#9ca3af',
    marginTop: 3,
    textAlign: 'center',
  },
  cardSubSelected: {
    color: '#6b7280',
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 16,
    paddingBottom: 24,
    borderTopWidth: 1,
    borderTopColor: '#f3f4f6',
  },
  skipBtn: {
    paddingVertical: 10,
    paddingHorizontal: 8,
  },
  skipText: {
    fontSize: 15,
    color: '#6b7280',
    fontWeight: '500',
  },
  continueBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#2563EB',
    borderRadius: 12,
    paddingVertical: 13,
    paddingHorizontal: 28,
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