import React, { useRef, useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  StatusBar,
  Animated,
  Easing,
  Dimensions,
  TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import { useRoadmap } from '../../context/RoadmapContext';
import { useAuth } from '../../context/AuthContext';
import { generateRoadmap } from '../../lib/GroqService';

const { width } = Dimensions.get('window');

const STEPS = [
  { id: 'cognitive', label: 'Cognitive Load Assessment', icon: 'analytics-outline' },
  { id: 'prereq', label: 'Prerequisite Mapping', icon: 'git-branch-outline' },
  { id: 'final', label: 'Final Validation', icon: 'shield-checkmark-outline' },
];

// Global timeout for the entire generation process
const GENERATION_TIMEOUT_MS = 60000;

export default function Generate({ navigation }) {
  const { roadmapData, setGeneratedRoadmap, refreshRoadmap } = useRoadmap();
  const { user } = useAuth();
  const userId = user?.id;

  const [activeStep, setActiveStep] = useState(0);
  const [progress, setProgress] = useState(0);
  const [done, setDone] = useState(false);
  const [error, setError] = useState(null);

  const progressAnim = useRef(new Animated.Value(0)).current;
  const spinAnim = useRef(new Animated.Value(0)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const orbitAnim = useRef(new Animated.Value(0)).current;
  const titleSlide = useRef(new Animated.Value(30)).current;

  // Step card anims
  const stepAnims = useRef(STEPS.map(() => new Animated.Value(0))).current;

  // We need to keep track of if the component is mounted to prevent state updates after unmount
  const isMounted = useRef(true);

  useEffect(() => {
    isMounted.current = true;
    
    // Entrance
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 500, useNativeDriver: true }),
      Animated.timing(titleSlide, { toValue: 0, duration: 500, useNativeDriver: true }),
    ]).start();

    // Orbit loop
    Animated.loop(
      Animated.timing(orbitAnim, {
        toValue: 1,
        duration: 3000,
        easing: Easing.linear,
        useNativeDriver: true,
      })
    ).start();

    // Spin the center icon
    Animated.loop(
      Animated.timing(spinAnim, {
        toValue: 1,
        duration: 6000,
        easing: Easing.linear,
        useNativeDriver: true,
      })
    ).start();

    // Pulse
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, { toValue: 1.08, duration: 900, useNativeDriver: true }),
        Animated.timing(pulseAnim, { toValue: 1, duration: 900, useNativeDriver: true }),
      ])
    ).start();

    const controller = new AbortController();

    const startGeneration = async () => {
      try {
        // Step 0: Assessment
        setActiveStep(0);
        updateProgress(15, 1000);
        
        // Timeout wrapper
        const timeoutPromise = new Promise((_, reject) => {
            setTimeout(() => reject(new Error('Generation process timed out (took longer than 60s). Please try again.')), GENERATION_TIMEOUT_MS);
        });

        const processPromise = async () => {
          // Pre-flight check: see if a roadmap with exact params already exists
          try {
            const backendUrl = process.env.EXPO_PUBLIC_BACKEND_URL || 'http://localhost:3000';
            const checkRes = await fetch(`${backendUrl}/api/roadmap/${userId}`, { signal: controller.signal });
            if (checkRes.ok) {
              const existing = await checkRes.json();
              if (
                existing && 
                existing.skill === roadmapData.topic && 
                existing.level === roadmapData.level && 
                existing.goal === roadmapData.goal &&
                existing.language === roadmapData.language
              ) {
                console.log("[Generate] Pre-flight check hit: identical roadmap already exists.");
                if (isMounted.current) {
                  setGeneratedRoadmap(existing);
                  updateProgress(100, 500);
                  setTimeout(() => {
                    if (isMounted.current) setDone(true);
                    setTimeout(() => {
                      if (isMounted.current) navigation.replace("Roadmap");
                    }, 1000);
                  }, 500);
                }
                return true; // skip AI generation and DB save
              }
            }
          } catch (checkErr) {
            console.warn("[Generate] Pre-flight check failed, proceeding with generation:", checkErr);
          }

          if (!isMounted.current) return false;

          // Actually call the API (Gemini/Groq)
          console.log("[Generate] Calling AI provider...");
          const roadmap = await generateRoadmap(roadmapData);
          
          if (!isMounted.current) return false;

          // Step 1: Prerequisite Mapping (halfway through)
          setActiveStep(1);
          updateProgress(65, 1000);
          
          // Save to Database
          try {
            console.log("[Generate] Saving to backend...");
            const backendUrl = process.env.EXPO_PUBLIC_BACKEND_URL || 'http://localhost:3000';
            const response = await fetch(`${backendUrl}/api/roadmap`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                userId: userId || "clerk_id_placeholder",
                roadmapData,
                generatedJson: roadmap
              }),
              signal: controller.signal
            });
            const saveResult = await response.json();
            console.log("[Generate] Roadmap saved to DB:", saveResult);

            if (!isMounted.current) return false;

            if (saveResult?.limitReached) {
              throw new Error("You have already generated a roadmap. Limit is 1 per user.");
            }

            // Re-fetch from backend so context has real Supabase UUIDs
            if (saveResult?.roadmapId && userId) {
              const refetchRes = await fetch(`${backendUrl}/api/roadmap/${userId}`, { signal: controller.signal });
              if (refetchRes.ok) {
                const freshData = await refetchRes.json();
                if (freshData) {
                  setGeneratedRoadmap(freshData);
                  console.log("[Generate] Roadmap re-fetched with DB IDs.");
                }
              }
            } else {
              // Fallback
              setGeneratedRoadmap(roadmap);
            }
          } catch (dbErr) {
            console.error("[Generate] Failed to save to DB:", dbErr);
            if (isMounted.current) setGeneratedRoadmap(roadmap); // Proceed with in-memory
          }

          if (!isMounted.current) return false;

          // Step 2: Final Validation
          setActiveStep(2);
          updateProgress(90, 800);

          // Completion
          updateProgress(100, 500);
          setTimeout(() => {
            if (isMounted.current) setDone(true);
            setTimeout(() => {
              if (isMounted.current) navigation.replace("Roadmap");
            }, 1000);
          }, 500);

          return true;
        };

        await Promise.race([processPromise(), timeoutPromise]);

      } catch (err) {
        console.error("[Generate] Generation failed:", err);
        if (isMounted.current) {
          let safeMsg = "Failed to generate roadmap. Please try again.";
          if (err.message && (err.message.toLowerCase().includes('quota') || err.message.toLowerCase().includes('api') || err.message.includes('Failed with'))) {
            safeMsg = "We're experiencing high traffic. Please try again in a moment.";
          } else if (err.message) {
            safeMsg = err.message;
          }
          setError(safeMsg);
        }
      }
    };

    const updateProgress = (toValue, duration) => {
      if (!isMounted.current) return;
      setProgress(toValue);
      Animated.timing(progressAnim, {
        toValue: toValue / 100,
        duration: duration,
        useNativeDriver: false,
      }).start();

      // Show the step card
      const stepIdx = toValue > 30 ? (toValue > 65 ? 2 : 1) : 0;
      Animated.spring(stepAnims[stepIdx], {
        toValue: 1,
        useNativeDriver: true,
        damping: 12,
        stiffness: 100,
      }).start();
    };

    startGeneration();

    // Show first step card initially
    Animated.timing(stepAnims[0], {
      toValue: 1,
      duration: 400,
      delay: 200,
      useNativeDriver: true,
    }).start();

    return () => {
      isMounted.current = false;
      controller.abort();
    };
  }, []);

  const spin = spinAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  const orbit = orbitAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  const progressWidth = progressAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0%', '100%'],
  });

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <StatusBar barStyle="dark-content" backgroundColor="#F8F9FF" />

      <Animated.View style={[styles.content, { opacity: fadeAnim }]}>
        {/* Animated Icon Cluster */}
        <View style={styles.iconCluster}>
          {/* Orbit ring */}
          <View style={styles.orbitRing} />

          {/* Orbiting badges */}
          <Animated.View
            style={[
              styles.orbitDot,
              {
                transform: [
                  { rotate: orbit },
                  { translateX: 52 },
                ],
              },
            ]}
          >
            <View style={styles.badge}>
              <Ionicons name="checkmark-circle" size={14} color="#22C55E" />
              <Text style={styles.badgeText}>Profile Parsed</Text>
            </View>
          </Animated.View>

          <Animated.View
            style={[
              styles.orbitDot,
              styles.orbitDotBottom,
              {
                transform: [
                  { rotate: orbit },
                  { translateX: -52 },
                ],
              },
            ]}
          >
            <View style={[styles.badge, styles.badgeBottom]}>
              <Ionicons name="search" size={12} color="#3B5BDB" />
              <Text style={styles.badgeText}>Scanning Modules</Text>
            </View>
          </Animated.View>

          {/* Center Icon */}
          <Animated.View
            style={[
              styles.centerIconWrap,
              { transform: [{ scale: pulseAnim }] },
            ]}
          >
            <View style={styles.centerIcon}>
              <Ionicons name="navigate" size={32} color="#3B5BDB" />
            </View>
          </Animated.View>
        </View>

        {/* Title */}
        <Animated.View style={{ transform: [{ translateY: titleSlide }] }}>
          <Text style={styles.title}>
            {error ? 'Oops! Something went wrong' : (done ? 'Roadmap Ready!' : 'Building your\npersonalized roadmap...')}
          </Text>
          <Text style={styles.subtitle}>
            {error || 'Curating best resources + structuring your journey'}
          </Text>
          {error && (
            <TouchableOpacity 
              style={styles.retryBtn} 
              onPress={() => navigation.replace('Generate')}
            >
              <Text style={styles.retryText}>Try Again</Text>
            </TouchableOpacity>
          )}
        </Animated.View>

        {/* Progress Bar */}
        <View style={styles.progressSection}>
          <View style={styles.progressLabelRow}>
            <Text style={styles.progressLabel}>PROCESSING</Text>
            <Text style={styles.progressPercent}>{progress}%</Text>
          </View>
          <View style={styles.progressTrack}>
            <Animated.View style={[styles.progressFill, { width: progressWidth }]}>
              <View style={styles.progressShimmer} />
            </Animated.View>
          </View>
        </View>

        {/* Step Cards */}
        <View style={styles.stepList}>
          {STEPS.map((step, i) => {
            const isActive = i === activeStep && !done && !error;
            const isComplete = i < activeStep || done;

            return (
              <Animated.View
                key={step.id}
                style={[
                  styles.stepCard,
                  isActive && styles.stepCardActive,
                  isComplete && styles.stepCardComplete,
                  {
                    opacity: stepAnims[i].interpolate({
                      inputRange: [0, 1],
                      outputRange: [0.4, 1],
                    }),
                    transform: [
                      {
                        translateX: stepAnims[i].interpolate({
                          inputRange: [0, 1],
                          outputRange: [16, 0],
                        }),
                      },
                    ],
                  },
                ]}
              >
                <View
                  style={[
                    styles.stepIconWrap,
                    isActive && styles.stepIconWrapActive,
                    isComplete && styles.stepIconWrapComplete,
                  ]}
                >
                  <Ionicons
                    name={isComplete ? 'checkmark' : step.icon}
                    size={18}
                    color={isComplete ? '#fff' : isActive ? '#3B5BDB' : '#94A3B8'}
                  />
                </View>
                <Text
                  style={[
                    styles.stepLabel,
                    isActive && styles.stepLabelActive,
                    isComplete && styles.stepLabelComplete,
                  ]}
                >
                  {step.label}
                </Text>
                {isActive && (
                  <View style={styles.stepSpinner}>
                    <Animated.View
                      style={{
                        transform: [{ rotate: spin }],
                        width: 16,
                        height: 16,
                        borderRadius: 8,
                        borderWidth: 2,
                        borderColor: '#3B5BDB',
                        borderTopColor: 'transparent',
                      }}
                    />
                  </View>
                )}
              </Animated.View>
            );
          })}
        </View>

        {/* Footer Label */}
        <Text style={styles.footerTag}>AI-Powered Optimization Engine v2.4</Text>
      </Animated.View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: '#F8F9FF',
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 20,
    alignItems: 'center',
  },
  iconCluster: {
    width: 140,
    height: 140,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 28,
    position: 'relative',
  },
  orbitRing: {
    position: 'absolute',
    width: 120,
    height: 120,
    borderRadius: 60,
    borderWidth: 1.5,
    borderColor: '#C7D2FE',
    borderStyle: 'dashed',
  },
  orbitDot: {
    position: 'absolute',
    top: '50%',
    left: '50%',
  },
  orbitDotBottom: {
    top: '55%',
    left: '45%',
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 20,
    paddingHorizontal: 8,
    paddingVertical: 4,
    gap: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 4,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  badgeBottom: {
    borderColor: '#C7D2FE',
  },
  badgeText: {
    fontSize: 10,
    fontWeight: '600',
    color: '#475569',
  },
  centerIconWrap: {
    position: 'absolute',
  },
  centerIcon: {
    width: 72,
    height: 72,
    borderRadius: 22,
    backgroundColor: '#EEF2FF',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2.5,
    borderColor: '#A5B4FC',
    shadowColor: '#3B5BDB',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.2,
    shadowRadius: 14,
    elevation: 8,
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    color: '#0F172A',
    textAlign: 'center',
    lineHeight: 36,
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 14,
    color: '#64748B',
    textAlign: 'center',
    marginTop: 8,
    lineHeight: 20,
    paddingHorizontal: 20,
  },
  progressSection: {
    width: '100%',
    marginTop: 28,
  },
  progressLabelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  progressLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: '#94A3B8',
    letterSpacing: 1,
  },
  progressPercent: {
    fontSize: 13,
    fontWeight: '800',
    color: '#3B5BDB',
  },
  progressTrack: {
    height: 8,
    backgroundColor: '#E2E8F0',
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#3B5BDB',
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressShimmer: {
    position: 'absolute',
    right: 0,
    top: 0,
    bottom: 0,
    width: 24,
    backgroundColor: 'rgba(255,255,255,0.35)',
    borderRadius: 4,
  },
  stepList: {
    width: '100%',
    marginTop: 20,
    gap: 10,
  },
  stepCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 14,
    padding: 14,
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
    gap: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 1,
  },
  stepCardActive: {
    borderColor: '#3B5BDB',
    backgroundColor: '#F0F4FF',
    shadowColor: '#3B5BDB',
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  stepCardComplete: {
    borderColor: '#DCFCE7',
    backgroundColor: '#F0FDF4',
  },
  stepIconWrap: {
    width: 36,
    height: 36,
    borderRadius: 11,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepIconWrapActive: {
    backgroundColor: '#EEF2FF',
  },
  stepIconWrapComplete: {
    backgroundColor: '#22C55E',
  },
  stepLabel: {
    flex: 1,
    fontSize: 14,
    fontWeight: '600',
    color: '#94A3B8',
  },
  stepLabelActive: {
    color: '#3B5BDB',
  },
  stepLabelComplete: {
    color: '#15803D',
  },
  stepSpinner: {
    width: 20,
    height: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  footerTag: {
    marginTop: 20,
    fontSize: 11,
    color: '#CBD5E1',
    fontWeight: '500',
    letterSpacing: 0.3,
  },
  retryBtn: {
    marginTop: 20,
    backgroundColor: '#3B5BDB',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 12,
    alignSelf: 'center',
    shadowColor: '#3B5BDB',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  retryText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 14,
  },
});