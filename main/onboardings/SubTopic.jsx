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

const PROGRAMMING_OPTIONS = [
  { id: 'python', label: 'Python', icon: 'logo-python' },
  { id: 'java', label: 'Java', icon: 'cafe-outline' },
  { id: 'c', label: 'C', icon: 'code-outline' },
  { id: 'cpp', label: 'C++', icon: 'code-slash-outline' },
  { id: 'rust', label: 'Rust', icon: 'settings-outline' },
  { id: 'go', label: 'Go Lang', icon: 'paper-plane-outline' },
];

const WEB_OPTIONS = [
  { id: 'fullstack', label: 'Full Stack', icon: 'layers-outline' },
  { id: 'frontend', label: 'Frontend', icon: 'color-wand-outline' },
  { id: 'backend', label: 'Backend', icon: 'server-outline' },
];

export default function SubTopic({ navigation }) {
  const { roadmapData, updateRoadmapData } = useRoadmap();
  
  const isProgramming = roadmapData.topic === 'programming';
  const isWebDev = roadmapData.topic === 'webdev';
  
  const options = isProgramming ? PROGRAMMING_OPTIONS : (isWebDev ? WEB_OPTIONS : []);
  
  const [selected, setSelected] = useState(roadmapData.subTopic || (options[0]?.id || ''));

  const handleContinue = () => {
    updateRoadmapData({ subTopic: selected });
    navigation?.navigate('Level');
  };

  const handleBack = () => {
    navigation?.goBack();
  };

  if (!isProgramming && !isWebDev) {
    return (
      <View style={{flex: 1, justifyContent: 'center', alignItems: 'center'}}>
        <Text>No subtopic needed</Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />
      <View style={styles.container}>
        <View style={styles.headerRow}>
          <TouchableOpacity onPress={handleBack} style={styles.backBtn} activeOpacity={0.7}>
            <Ionicons name="chevron-back" size={22} color="#222" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Specialization</Text>
          <View style={styles.backBtn} />
        </View>

        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
          <Text style={styles.question}>
            {isProgramming ? 'Which programming language do you want to learn?' : 'What web development path do you want to focus on?'}
          </Text>
          <Text style={styles.subtitle}>
            Select a specialization to tailor your roadmap.
          </Text>

          <View style={styles.list}>
            {options.map((opt) => {
              const isSelected = selected === opt.id;
              return (
                <TouchableOpacity
                  key={opt.id}
                  style={[styles.card, isSelected && styles.cardSelected]}
                  onPress={() => setSelected(opt.id)}
                  activeOpacity={0.85}
                >
                  <View style={[styles.iconWrap, isSelected && styles.iconWrapSelected]}>
                    <Ionicons
                      name={opt.icon}
                      size={22}
                      color={isSelected ? '#fff' : '#6b7280'}
                    />
                  </View>
                  <Text style={[styles.cardLabel, isSelected && styles.cardLabelSelected]}>
                    {opt.label}
                  </Text>
                  {isSelected && (
                    <View style={styles.checkIcon}>
                      <Ionicons name="checkmark-circle" size={24} color="#fff" />
                    </View>
                  )}
                </TouchableOpacity>
              );
            })}
          </View>
        </ScrollView>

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
  safeArea: { flex: 1, backgroundColor: '#fff' },
  container: { flex: 1, paddingHorizontal: 20 },
  headerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingTop: 14, marginBottom: 6 },
  headerTitle: { fontSize: 18, fontWeight: '700', color: '#111827' },
  backBtn: { width: 36, height: 36, alignItems: 'center', justifyContent: 'center' },
  scroll: { paddingBottom: 20 },
  question: { fontSize: 20, fontWeight: '700', color: '#111827', marginTop: 22 },
  subtitle: { fontSize: 13.5, color: '#6b7280', marginTop: 6, lineHeight: 20, marginBottom: 24 },
  list: { gap: 12 },
  card: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', borderRadius: 16, padding: 16, borderWidth: 1.5, borderColor: '#e5e7eb', position: 'relative' },
  cardSelected: { backgroundColor: '#2563EB', borderColor: '#2563EB', shadowColor: '#2563EB', shadowOpacity: 0.2, shadowRadius: 8, shadowOffset: { width: 0, height: 4 }, elevation: 4 },
  iconWrap: { width: 44, height: 44, borderRadius: 12, backgroundColor: '#f3f4f6', alignItems: 'center', justifyContent: 'center', marginRight: 14 },
  iconWrapSelected: { backgroundColor: 'rgba(255,255,255,0.2)' },
  cardLabel: { fontSize: 16, fontWeight: '600', color: '#111827', flex: 1 },
  cardLabelSelected: { color: '#fff' },
  checkIcon: { marginLeft: 'auto' },
  footer: { paddingVertical: 16, paddingBottom: 24, borderTopWidth: 1, borderTopColor: '#f3f4f6' },
  continueBtn: { backgroundColor: '#2563EB', borderRadius: 12, paddingVertical: 15, alignItems: 'center', shadowColor: '#2563EB', shadowOpacity: 0.3, shadowRadius: 8, shadowOffset: { width: 0, height: 3 }, elevation: 4 },
  continueBtnText: { fontSize: 16, fontWeight: '700', color: '#fff', letterSpacing: 0.2 },
});
