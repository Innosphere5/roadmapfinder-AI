/**
 * ProfileScreen.jsx
 *
 * Production-ready profile screen for RoadmapFinder AI.
 *
 * Features:
 *  - Real progress data derived from RoadmapContext (user_progress records)
 *  - Persistent Edit Profile: display name, bio, profile image
 *    → Image stored as base64 in expo-secure-store → survives app restarts
 *  - Account Settings card REMOVED per product requirement
 *  - Completed Phases list uses real backend data only
 */

import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  StatusBar,
  Alert,
  Modal,
  TextInput,
  Image,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Animated,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons, MaterialCommunityIcons, Feather } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import * as SecureStore from 'expo-secure-store';

import { useAuth } from '../../context/AuthContext';
import { useRoadmap } from '../../context/RoadmapContext';
import BottomTabBar from '../components/BottomTabBar';

// ─── Constants ────────────────────────────────────────────────────────────────
const { width } = Dimensions.get('window');
const BLUE = '#2563EB';
const NAVY = '#0F172A';
const BG = '#F1F5F9';
const CARD_BG = '#FFFFFF';
const BORDER = '#E2E8F0';

// SecureStore keys
// Keys will be dynamically generated based on userId

// ─── Helpers ──────────────────────────────────────────────────────────────────
function formatLevel(level = '') {
  const map = {
    beginner: 'Beginner Level',
    intermediate: 'Intermediate Level',
    advanced: 'Advanced Level',
    senior: 'Senior Level',
  };
  return map[level?.toLowerCase()] || level || 'Learner';
}

function formatSkill(skill = '') {
  const map = {
    aiml: 'AI / ML Track',
    web: 'Web Dev Track',
    uiux: 'UI/UX Design Track',
    programming: 'Programming Track',
  };
  return map[skill?.toLowerCase()] || skill || 'Learning Track';
}

function formatCompletedDate(isoString) {
  if (!isoString) return '';
  try {
    return new Date(isoString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  } catch {
    return '';
  }
}

// ─── Sub-components ───────────────────────────────────────────────────────────

const StatItem = ({ icon, value, label }) => (
  <View style={styles.statItem}>
    <View style={styles.statIconWrap}>{icon}</View>
    <Text style={styles.statValue}>{value}</Text>
    <Text style={styles.statLabel}>{label}</Text>
  </View>
);

const CompletedPhaseRow = ({ title, date }) => (
  <View style={styles.phaseRow}>
    <View style={styles.phaseIconWrap}>
      <Ionicons name="checkmark-done" size={16} color={BLUE} />
    </View>
    <View style={styles.phaseRowText}>
      <Text style={styles.phaseRowTitle} numberOfLines={2}>{title}</Text>
      {date ? (
        <Text style={styles.phaseRowDate}>Completed {date}</Text>
      ) : (
        <Text style={styles.phaseRowDate}>Completed</Text>
      )}
    </View>
    <Ionicons name="checkmark-circle" size={22} color="#22C55E" />
  </View>
);

// ─── Edit Profile Modal ───────────────────────────────────────────────────────

const EditProfileModal = ({ visible, onClose, onSave, initialName, initialBio, initialImageUri, userId }) => {
  const [name, setName] = useState(initialName);
  const [bio, setBio] = useState(initialBio);
  const [imageUri, setImageUri] = useState(initialImageUri);
  const [saving, setSaving] = useState(false);
  const [pickingImage, setPickingImage] = useState(false);

  // Sync with parent values when modal opens
  useEffect(() => {
    if (visible) {
      setName(initialName);
      setBio(initialBio);
      setImageUri(initialImageUri);
    }
  }, [visible, initialName, initialBio, initialImageUri]);

  const handlePickImage = useCallback(async () => {
    try {
      setPickingImage(true);
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission Required', 'Please allow photo library access to set a profile picture.');
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.5, // Keep quality low to stay within SecureStore limits
        base64: true, // We need base64 for persistence
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        const asset = result.assets[0];
        // Store uri locally for immediate display; save base64 on "Save"
        setImageUri({ uri: asset.uri, base64: asset.base64 });
      }
    } catch (err) {
      console.error('Image picker error:', err);
      Alert.alert('Error', 'Could not open image library. Please try again.');
    } finally {
      setPickingImage(false);
    }
  }, []);

  const handleSave = useCallback(async () => {
    if (!name.trim()) {
      Alert.alert('Name Required', 'Please enter a display name.');
      return;
    }
    setSaving(true);
    try {
      if (!userId) throw new Error("User ID is missing");
      await SecureStore.setItemAsync(`${userId}_profile_display_name`, name.trim());
      await SecureStore.setItemAsync(`${userId}_profile_bio`, bio.trim());

      if (imageUri?.base64) {
        // Store the raw base64 string
        await SecureStore.setItemAsync(`${userId}_profile_image_b64`, imageUri.base64);
      } else if (imageUri === null) {
        // User removed image
        await SecureStore.deleteItemAsync(`${userId}_profile_image_b64`);
      }
      // If imageUri is still a string (uri only, no base64 change), leave stored image as-is

      onSave({ name: name.trim(), bio: bio.trim(), imageUri });
      onClose();
    } catch (err) {
      console.error('SecureStore save error:', err);
      Alert.alert('Save Failed', 'Could not save profile changes. Please try again.');
    } finally {
      setSaving(false);
    }
  }, [name, bio, imageUri, onSave, onClose, userId]);

  const handleRemoveImage = useCallback(() => {
    Alert.alert('Remove Photo', 'Remove your profile picture?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Remove', style: 'destructive', onPress: () => setImageUri(null) },
    ]);
  }, []);

  const slideAnim = useRef(new Animated.Value(600)).current;

  useEffect(() => {
    if (visible) {
      Animated.spring(slideAnim, {
        toValue: 0,
        useNativeDriver: true,
        tension: 65,
        friction: 10,
      }).start();
    } else {
      slideAnim.setValue(600);
    }
  }, [visible]);

  const avatarSource = imageUri?.uri
    ? { uri: imageUri.uri }
    : imageUri && typeof imageUri === 'string'
    ? { uri: `data:image/jpeg;base64,${imageUri}` }
    : null;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
      statusBarTranslucent
    >
      <KeyboardAvoidingView
        style={styles.modalOverlay}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <TouchableOpacity style={styles.modalBackdrop} activeOpacity={1} onPress={onClose} />
        <Animated.View style={[styles.modalSheet, { transform: [{ translateY: slideAnim }] }]}>
          {/* Handle */}
          <View style={styles.sheetHandle} />

          {/* Header */}
          <View style={styles.modalHeader}>
            <TouchableOpacity onPress={onClose} style={styles.modalCloseBtn} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
              <Ionicons name="close" size={20} color="#6B7280" />
            </TouchableOpacity>
            <Text style={styles.modalTitle}>Edit Profile</Text>
            <TouchableOpacity
              onPress={handleSave}
              style={[styles.modalSaveBtn, saving && styles.modalSaveBtnDisabled]}
              disabled={saving}
            >
              {saving ? (
                <ActivityIndicator size="small" color="#fff" />
              ) : (
                <Text style={styles.modalSaveTxt}>Save</Text>
              )}
            </TouchableOpacity>
          </View>

          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.modalBody}
            keyboardShouldPersistTaps="handled"
          >
            {/* Avatar Picker */}
            <View style={styles.avatarPickerSection}>
              <TouchableOpacity
                style={styles.avatarPickerWrap}
                activeOpacity={0.8}
                onPress={handlePickImage}
                disabled={pickingImage}
              >
                {pickingImage ? (
                  <View style={styles.avatarPickerPlaceholder}>
                    <ActivityIndicator size="small" color={BLUE} />
                  </View>
                ) : avatarSource ? (
                  <Image source={avatarSource} style={styles.avatarPickerImg} />
                ) : (
                  <View style={styles.avatarPickerPlaceholder}>
                    <Ionicons name="person" size={40} color="#9CA3AF" />
                  </View>
                )}
                <View style={styles.avatarCameraOverlay}>
                  <Ionicons name="camera" size={14} color="#fff" />
                </View>
              </TouchableOpacity>

              <Text style={styles.avatarPickerHint}>Tap to change photo</Text>

              {avatarSource && (
                <TouchableOpacity onPress={handleRemoveImage} style={styles.removePhotoBtn}>
                  <Text style={styles.removePhotoTxt}>Remove Photo</Text>
                </TouchableOpacity>
              )}
            </View>

            {/* Display Name */}
            <View style={styles.fieldGroup}>
              <Text style={styles.fieldLabel}>Display Name</Text>
              <TextInput
                style={styles.fieldInput}
                value={name}
                onChangeText={setName}
                placeholder="Your name"
                placeholderTextColor="#9CA3AF"
                maxLength={50}
                returnKeyType="next"
                autoCapitalize="words"
              />
            </View>

            {/* Bio */}
            <View style={styles.fieldGroup}>
              <Text style={styles.fieldLabel}>Bio</Text>
              <TextInput
                style={[styles.fieldInput, styles.fieldTextArea]}
                value={bio}
                onChangeText={setBio}
                placeholder="Tell us about your learning journey..."
                placeholderTextColor="#9CA3AF"
                maxLength={160}
                multiline
                numberOfLines={4}
                textAlignVertical="top"
                returnKeyType="done"
              />
              <Text style={styles.charCount}>{bio.length}/160</Text>
            </View>
          </ScrollView>
        </Animated.View>
      </KeyboardAvoidingView>
    </Modal>
  );
};

// ─── Main ProfileScreen ────────────────────────────────────────────────────────
export default function ProfileScreen({ navigation }) {
  const { user, signOut, profile, updateProfile, loading: authLoading } = useAuth();
  const { progressStats, roadmapData } = useRoadmap();

  // ── Global profile state ──
  const { displayName, bio, profileImageB64 } = profile || {};
  const [editModalVisible, setEditModalVisible] = useState(false);

  // ── Derived display values ──
  const resolvedName = displayName ||
    (user?.firstName ? `${user.firstName} ${user.lastName || ''}`.trim() : null) ||
    user?.username ||
    user?.primaryEmailAddress?.emailAddress?.split('@')[0] ||
    'Learner';

  const resolvedBio = bio || '';
  const email = user?.primaryEmailAddress?.emailAddress || '';

  const initials = resolvedName.charAt(0).toUpperCase();

  // Profile image source
  const avatarImageSource = profileImageB64
    ? { uri: `data:image/jpeg;base64,${profileImageB64}` }
    : null;

  // ── Real progress from RoadmapContext ──
  const {
    overallPercent,
    estimatedHoursLearned,
    completedPhasesCount,
    completedPhasesDetails,
    skill,
    level,
  } = progressStats;

  // Fallback skill/level from roadmapData onboarding answers if not in roadmap object
  const displaySkill = skill || roadmapData?.topic || '';
  const displayLevel = level || roadmapData?.level || '';

  // ── Handlers ──
  const handleSaveProfile = useCallback((data) => {
    if (updateProfile) {
      updateProfile(data);
    }
  }, [updateProfile]);

  const handleSignOut = useCallback(async () => {
    try {
      await signOut();
    } catch (error) {
      Alert.alert('Error', 'An unexpected error occurred during sign out.');
      console.error('Sign out error:', error);
    }
  }, [signOut]);

  const confirmSignOut = useCallback(() => {
    Alert.alert(
      'Sign Out',
      'Are you sure you want to sign out?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Sign Out', style: 'destructive', onPress: handleSignOut },
      ],
      { cancelable: true },
    );
  }, [handleSignOut]);

  // ── Edit modal data passthrough ──
  // We pass the current imageUri in a format EditProfileModal can use
  const modalImageUri = profileImageB64
    ? profileImageB64  // raw base64 string — modal will rebuild the data URI for display
    : null;

  if (authLoading) {
    return (
      <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={BLUE} />
        </View>
        <BottomTabBar activeTab="Profile" navigation={navigation} />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <StatusBar barStyle="dark-content" backgroundColor={BG} />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* ── Profile Hero ── */}
        <View style={styles.profileHero}>
          {/* Avatar */}
          <TouchableOpacity
            style={styles.avatarRing}
            activeOpacity={0.85}
            onPress={() => setEditModalVisible(true)}
            accessibilityLabel="Edit profile picture"
          >
            {avatarImageSource ? (
              <Image source={avatarImageSource} style={styles.avatarImage} />
            ) : (
              <View style={styles.profileAvatarBg}>
                <Text style={styles.avatarInitials}>{initials}</Text>
              </View>
            )}
            <View style={styles.editAvatarBtn}>
              <Ionicons name="pencil" size={11} color="#fff" />
            </View>
          </TouchableOpacity>

          {/* Name */}
          <Text style={styles.profileName}>{resolvedName}</Text>

          {/* Email */}
          {email ? (
            <Text style={styles.profileEmail}>{email}</Text>
          ) : null}

          {/* Track Badges — real data */}
          {(displaySkill || displayLevel) ? (
            <View style={styles.badgeRow}>
              {displaySkill ? (
                <View style={styles.trackBadge}>
                  <Text style={styles.trackBadgeText}>{formatSkill(displaySkill)}</Text>
                </View>
              ) : null}
              {displayLevel ? (
                <View style={[styles.trackBadge, styles.trackBadgeSecondary]}>
                  <Text style={[styles.trackBadgeText, styles.trackBadgeTextSecondary]}>
                    {formatLevel(displayLevel)}
                  </Text>
                </View>
              ) : null}
            </View>
          ) : null}

          {/* Bio */}
          {resolvedBio ? (
            <Text style={styles.profileBio}>{resolvedBio}</Text>
          ) : (
            <TouchableOpacity
              onPress={() => setEditModalVisible(true)}
              style={styles.addBioBtn}
              activeOpacity={0.7}
            >
              <Feather name="edit-3" size={12} color={BLUE} />
              <Text style={styles.addBioTxt}>Add a bio</Text>
            </TouchableOpacity>
          )}

          {/* Edit Profile Button */}
          <TouchableOpacity
            style={styles.editProfileBtn}
            activeOpacity={0.8}
            onPress={() => setEditModalVisible(true)}
          >
            <Feather name="edit-2" size={13} color={BLUE} />
            <Text style={styles.editProfileTxt}>Edit Profile</Text>
          </TouchableOpacity>
        </View>

        {/* ── Overall Progress Card — REAL DATA ── */}
        <View style={styles.progressCard}>
          <View style={styles.progressCardTop}>
            <Text style={styles.progressCardLabel}>Overall Progress</Text>
            <View style={styles.progressLevelPill}>
              <Text style={styles.progressLevelTxt}>{formatLevel(displayLevel)}</Text>
            </View>
          </View>
          <Text style={styles.progressCardPercent}>{overallPercent}%</Text>
          <View style={styles.progressTrack}>
            <Animated.View
              style={[
                styles.progressFill,
                { width: `${Math.min(overallPercent, 100)}%` },
              ]}
            />
          </View>
          {overallPercent === 0 && (
            <Text style={styles.progressHint}>Start learning to track your progress</Text>
          )}
        </View>

        {/* ── Stats Row — REAL DATA ── */}
        <View style={styles.statsCard}>
          <StatItem
            icon={<Ionicons name="time-outline" size={20} color={BLUE} />}
            value={estimatedHoursLearned > 0 ? `${estimatedHoursLearned}h` : '—'}
            label="Hours Learned"
          />
          <View style={styles.statDivider} />
          <StatItem
            icon={<MaterialCommunityIcons name="flag-checkered" size={20} color="#F59E0B" />}
            value={completedPhasesCount > 0 ? String(completedPhasesCount) : '—'}
            label="Phases Done"
          />
        </View>

        {/* ── Completed Phases — REAL DATA ── */}
        <View style={styles.sectionCard}>
          <View style={styles.sectionCardHeader}>
            <Text style={styles.sectionCardTitle}>Completed Phases</Text>
          </View>

          {completedPhasesDetails.length === 0 ? (
            <View style={styles.emptyPhaseState}>
              <Text style={styles.emptyPhaseEmoji}>🎯</Text>
              <Text style={styles.emptyPhaseTitle}>No phases completed yet</Text>
              <Text style={styles.emptyPhaseDesc}>
                Keep learning — your completed phases will appear here.
              </Text>
              <TouchableOpacity
                style={styles.goToRoadmapBtn}
                activeOpacity={0.8}
                onPress={() => navigation?.navigate?.('Roadmap')}
              >
                <Text style={styles.goToRoadmapTxt}>View Roadmap</Text>
                <Ionicons name="arrow-forward" size={13} color={BLUE} />
              </TouchableOpacity>
            </View>
          ) : (
            completedPhasesDetails.map((phase, idx) => (
              <React.Fragment key={idx}>
                <CompletedPhaseRow
                  title={phase.title}
                  date={formatCompletedDate(phase.completedAt)}
                />
                {idx < completedPhasesDetails.length - 1 && (
                  <View style={styles.divider} />
                )}
              </React.Fragment>
            ))
          )}
        </View>

        {/* ── Sign Out ── */}
        <TouchableOpacity
          style={styles.signOutBtn}
          activeOpacity={0.8}
          onPress={confirmSignOut}
        >
          <Ionicons name="log-out-outline" size={18} color="#EF4444" />
          <Text style={styles.signOutText}>Sign Out</Text>
        </TouchableOpacity>

        <Text style={styles.versionTxt}>RoadmapFinder AI • v1.0</Text>
      </ScrollView>

      {/* ── Edit Profile Modal ── */}
      <EditProfileModal
        visible={editModalVisible}
        onClose={() => setEditModalVisible(false)}
        onSave={handleSaveProfile}
        initialName={displayName || (user?.firstName ? `${user.firstName} ${user.lastName || ''}`.trim() : '')}
        initialBio={bio}
        initialImageUri={modalImageUri}
        userId={user?.id}
      />

      <BottomTabBar activeTab="Profile" navigation={navigation} />
    </SafeAreaView>
  );
}


// ─── Styles ───────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: BG,
  },
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },

  scroll: { flex: 1 },
  scrollContent: {
    paddingHorizontal: 18,
    paddingTop: 20,
    paddingBottom: 100,
  },

  // ── Profile Hero ──
  profileHero: {
    alignItems: 'center',
    backgroundColor: CARD_BG,
    borderRadius: 24,
    paddingTop: 28,
    paddingBottom: 20,
    paddingHorizontal: 20,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: BORDER,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  avatarRing: {
    width: 92,
    height: 92,
    borderRadius: 46,
    borderWidth: 3,
    borderColor: BLUE,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
    position: 'relative',
    overflow: 'visible',
  },
  avatarImage: {
    width: 84,
    height: 84,
    borderRadius: 42,
  },
  profileAvatarBg: {
    width: 84,
    height: 84,
    borderRadius: 42,
    backgroundColor: '#1E40AF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarInitials: {
    fontSize: 32,
    fontWeight: '800',
    color: '#fff',
  },
  editAvatarBtn: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: BLUE,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: CARD_BG,
  },
  profileName: {
    fontSize: 22,
    fontWeight: '800',
    color: NAVY,
    marginBottom: 4,
    letterSpacing: -0.3,
  },
  profileEmail: {
    fontSize: 13,
    fontWeight: '500',
    color: BLUE,
    marginBottom: 12,
  },
  badgeRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 8,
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
  trackBadgeSecondary: {
    backgroundColor: '#F0FDF4',
    borderColor: '#BBF7D0',
  },
  trackBadgeText: {
    fontSize: 12,
    color: BLUE,
    fontWeight: '600',
  },
  trackBadgeTextSecondary: {
    color: '#16A34A',
  },
  profileBio: {
    fontSize: 13,
    color: '#6B7280',
    textAlign: 'center',
    lineHeight: 20,
    paddingHorizontal: 8,
    marginBottom: 14,
  },
  addBioBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginBottom: 14,
  },
  addBioTxt: {
    fontSize: 13,
    color: BLUE,
    fontWeight: '600',
  },
  editProfileBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#EFF6FF',
    paddingHorizontal: 18,
    paddingVertical: 9,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#BFDBFE',
  },
  editProfileTxt: {
    fontSize: 13,
    fontWeight: '700',
    color: BLUE,
  },

  // ── Progress Card ──
  progressCard: {
    backgroundColor: CARD_BG,
    borderRadius: 20,
    padding: 18,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: BORDER,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2,
  },
  progressCardTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  progressCardLabel: {
    fontSize: 13,
    color: '#6B7280',
    fontWeight: '600',
  },
  progressLevelPill: {
    backgroundColor: '#F0FDF4',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#BBF7D0',
  },
  progressLevelTxt: {
    fontSize: 11,
    fontWeight: '700',
    color: '#16A34A',
  },
  progressCardPercent: {
    fontSize: 42,
    fontWeight: '900',
    color: NAVY,
    marginBottom: 10,
    letterSpacing: -1.5,
  },
  progressTrack: {
    height: 7,
    backgroundColor: '#E5E7EB',
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressFill: {
    height: 7,
    backgroundColor: BLUE,
    borderRadius: 4,
  },
  progressHint: {
    fontSize: 11,
    color: '#9CA3AF',
    marginTop: 8,
    fontWeight: '500',
  },

  // ── Stats Card ──
  statsCard: {
    backgroundColor: CARD_BG,
    borderRadius: 20,
    padding: 18,
    flexDirection: 'row',
    marginBottom: 12,
    borderWidth: 1,
    borderColor: BORDER,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2,
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
  },
  statIconWrap: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: '#EFF6FF',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  statValue: {
    fontSize: 24,
    fontWeight: '900',
    color: NAVY,
    marginBottom: 2,
    letterSpacing: -0.5,
  },
  statLabel: {
    fontSize: 11,
    color: '#6B7280',
    fontWeight: '600',
    textAlign: 'center',
  },
  statDivider: {
    width: 1,
    backgroundColor: BORDER,
    marginVertical: 4,
  },

  // ── Section Card ──
  sectionCard: {
    backgroundColor: CARD_BG,
    borderRadius: 20,
    padding: 18,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: BORDER,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2,
  },
  sectionCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  sectionCardTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: NAVY,
    letterSpacing: -0.2,
  },

  // ── Completed Phase Row ──
  phaseRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
  },
  phaseIconWrap: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: '#F0FDF4',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
    borderWidth: 1,
    borderColor: '#BBF7D0',
  },
  phaseRowText: { flex: 1 },
  phaseRowTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: NAVY,
    marginBottom: 2,
    lineHeight: 18,
  },
  phaseRowDate: {
    fontSize: 11,
    color: '#9CA3AF',
    fontWeight: '500',
  },

  // ── Empty Phase State ──
  emptyPhaseState: {
    alignItems: 'center',
    paddingVertical: 12,
  },
  emptyPhaseEmoji: {
    fontSize: 36,
    marginBottom: 10,
  },
  emptyPhaseTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: NAVY,
    marginBottom: 6,
  },
  emptyPhaseDesc: {
    fontSize: 12,
    color: '#9CA3AF',
    textAlign: 'center',
    lineHeight: 18,
    marginBottom: 14,
    paddingHorizontal: 12,
  },
  goToRoadmapBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: '#EFF6FF',
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#BFDBFE',
  },
  goToRoadmapTxt: {
    fontSize: 13,
    fontWeight: '700',
    color: BLUE,
  },

  divider: {
    height: 1,
    backgroundColor: '#F3F4F6',
    marginHorizontal: -2,
  },

  // ── Sign Out ──
  signOutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FEF2F2',
    borderRadius: 16,
    paddingVertical: 15,
    marginBottom: 12,
    gap: 8,
    borderWidth: 1,
    borderColor: '#FECACA',
  },
  signOutText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#EF4444',
  },

  versionTxt: {
    fontSize: 11,
    color: '#CBD5E1',
    textAlign: 'center',
    fontWeight: '500',
    marginBottom: 8,
  },

  // ── Edit Profile Modal ──
  modalOverlay: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  modalBackdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.45)',
  },
  modalSheet: {
    backgroundColor: CARD_BG,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingBottom: Platform.OS === 'ios' ? 40 : 28,
    maxHeight: '90%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -8 },
    shadowOpacity: 0.15,
    shadowRadius: 20,
    elevation: 20,
  },
  sheetHandle: {
    width: 40,
    height: 5,
    backgroundColor: '#E5E7EB',
    borderRadius: 3,
    alignSelf: 'center',
    marginTop: 12,
    marginBottom: 4,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  modalCloseBtn: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: '#F9FAFB',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: BORDER,
  },
  modalTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: NAVY,
    letterSpacing: -0.3,
  },
  modalSaveBtn: {
    backgroundColor: BLUE,
    paddingHorizontal: 18,
    paddingVertical: 9,
    borderRadius: 12,
    minWidth: 70,
    alignItems: 'center',
  },
  modalSaveBtnDisabled: {
    opacity: 0.65,
  },
  modalSaveTxt: {
    fontSize: 14,
    fontWeight: '700',
    color: '#fff',
  },
  modalBody: {
    paddingHorizontal: 24,
    paddingTop: 20,
    paddingBottom: 20,
  },

  // Avatar Picker
  avatarPickerSection: {
    alignItems: 'center',
    marginBottom: 28,
  },
  avatarPickerWrap: {
    width: 96,
    height: 96,
    borderRadius: 48,
    borderWidth: 3,
    borderColor: BLUE,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    overflow: 'visible',
    backgroundColor: '#F3F4F6',
    marginBottom: 10,
  },
  avatarPickerImg: {
    width: 88,
    height: 88,
    borderRadius: 44,
  },
  avatarPickerPlaceholder: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: '#E5E7EB',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarCameraOverlay: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: BLUE,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: CARD_BG,
  },
  avatarPickerHint: {
    fontSize: 12,
    color: '#9CA3AF',
    fontWeight: '500',
  },
  removePhotoBtn: {
    marginTop: 6,
  },
  removePhotoTxt: {
    fontSize: 12,
    color: '#EF4444',
    fontWeight: '600',
  },

  // Form Fields
  fieldGroup: {
    marginBottom: 20,
  },
  fieldLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: '#6B7280',
    letterSpacing: 0.3,
    textTransform: 'uppercase',
    marginBottom: 8,
  },
  fieldInput: {
    backgroundColor: '#F9FAFB',
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: BORDER,
    paddingHorizontal: 16,
    paddingVertical: 13,
    fontSize: 15,
    color: NAVY,
    fontWeight: '500',
  },
  fieldTextArea: {
    minHeight: 100,
    paddingTop: 13,
  },
  charCount: {
    fontSize: 11,
    color: '#9CA3AF',
    textAlign: 'right',
    marginTop: 5,
    fontWeight: '500',
  },
});