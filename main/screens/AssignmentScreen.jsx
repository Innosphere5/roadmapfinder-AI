import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  StatusBar,
  Modal,
  Animated,
  Pressable,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import * as DocumentPicker from 'expo-document-picker';
import * as ImagePicker from 'expo-image-picker';

// ─── Bottom Tab Bar ────────────────────────────────────────────────────────────
import BottomTabBar from '../components/BottomTabBar';

// ─── Status Badge ─────────────────────────────────────────────────────────────
const StatusBadge = ({ status }) => {
  const isApproved = status === 'APPROVED' || status === 'SUBMITTED';
  return (
    <View style={[styles.statusBadge, isApproved ? styles.statusSubmitted : styles.statusPending]}>
      <Text style={[styles.statusText, isApproved ? styles.statusTextSubmitted : styles.statusTextPending]}>
        {status}
      </Text>
    </View>
  );
};

// ─── Upload Zone ──────────────────────────────────────────────────────────────
const UploadZone = ({ type, file, onPress }) => {
  const isCode = type === 'code';
  const isFilled = !!file;

  return (
    <TouchableOpacity
      style={[styles.uploadZone, isFilled && styles.uploadZoneFilled]}
      onPress={onPress}
      activeOpacity={0.75}
    >
      {/* Icon container */}
      <View style={[styles.uzIconWrap, isCode ? styles.uzIconCode : styles.uzIconImg]}>
        {isCode ? (
          <Ionicons name="code-slash-outline" size={20} color="#2563EB" />
        ) : (
          <Ionicons name="image-outline" size={20} color="#F59E0B" />
        )}
      </View>

      {/* Meta */}
      <View style={styles.uzMeta}>
        <Text style={styles.uzName}>{isCode ? 'Code file' : 'Output screenshot'}</Text>
        <Text style={styles.uzHint} numberOfLines={1}>
          {isFilled
            ? file.name
            : isCode
              ? '.py  .js  .html  .css — tap to upload'
              : '.png  .jpg  — terminal or notebook'}
        </Text>
      </View>

      {/* Action indicator */}
      {isFilled ? (
        <View style={styles.uzCheck}>
          <Ionicons name="checkmark" size={13} color="#fff" />
        </View>
      ) : (
        <View style={styles.uzAdd}>
          <Ionicons name="add" size={18} color="#9CA3AF" />
        </View>
      )}

      {/* File type badge */}
      {isFilled && (
        <View style={styles.fileBadge}>
          <Text style={styles.fileBadgeText}>
            {isCode ? 'CODE' : 'IMG'}
          </Text>
        </View>
      )}
    </TouchableOpacity>
  );
};

// ─── Submit Modal ──────────────────────────────────────────────────────────────
const SubmitModal = ({ visible, task, onClose, onConfirm, isSubmitting }) => {
  const [codeFile, setCodeFile] = useState(null);
  const [imageFile, setImageFile] = useState(null);
  const slideAnim = useRef(new Animated.Value(500)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;

  React.useEffect(() => {
    if (visible) {
      setCodeFile(null);
      setImageFile(null);
      Animated.parallel([
        Animated.timing(fadeAnim, { toValue: 1, duration: 220, useNativeDriver: true }),
        Animated.spring(slideAnim, { toValue: 0, speed: 18, bounciness: 4, useNativeDriver: true }),
      ]).start();
    } else {
      Animated.parallel([
        Animated.timing(fadeAnim, { toValue: 0, duration: 180, useNativeDriver: true }),
        Animated.timing(slideAnim, { toValue: 500, duration: 200, useNativeDriver: true }),
      ]).start();
    }
  }, [visible]);

  const pickCode = async () => {
    const result = await DocumentPicker.getDocumentAsync({
      type: [
        'text/plain',
        'text/html',
        'text/css',
        'application/javascript',
        'text/javascript',
        'application/json',
        'application/x-python-code',
        'text/x-python',
        'text/x-c',
        'text/x-c++src',
      ],
      copyToCacheDirectory: true,
    });
    if (!result.canceled && result.assets?.[0]) {
      setCodeFile(result.assets[0]);
    }
  };

  const pickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') return;
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 0.85,
    });
    if (!result.canceled && result.assets?.[0]) {
      setImageFile({ name: result.assets[0].fileName || 'output.png', uri: result.assets[0].uri });
    }
  };

  const canSubmit = codeFile || imageFile;

  return (
    <Modal transparent visible={visible} onRequestClose={onClose} animationType="none">
      <Animated.View style={[styles.modalOverlay, { opacity: fadeAnim }]}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} />

        <Animated.View style={[styles.sheet, { transform: [{ translateY: slideAnim }] }]}>
          {/* Handle */}
          <View style={styles.sheetHandle} />

          {/* Header */}
          <View style={styles.sheetHeader}>
            <Text style={styles.sheetTitle}>Submit your work</Text>
            <Text style={styles.sheetSub}>Upload files to complete this task</Text>
            <View style={styles.taskPill}>
              <View style={styles.taskPillDot} />
              <Text style={styles.taskPillText} numberOfLines={1}>{task?.title}</Text>
            </View>
          </View>

          {/* Upload zones */}
          <View style={styles.uploadSection}>
            <Text style={styles.uploadLabel}>ATTACHMENTS</Text>
            <UploadZone type="code" file={codeFile} onPress={pickCode} />
            <UploadZone type="image" file={imageFile} onPress={pickImage} />
          </View>

          {/* Hint banner */}
          <View style={styles.noteBanner}>
            <Ionicons name="information-circle-outline" size={15} color="#F59E0B" style={{ marginTop: 1 }} />
            <Text style={styles.noteText}>
              At least one file (Code or Output) is required to complete this assignment.
            </Text>
          </View>

          {/* Actions */}
          <View style={styles.sheetActions}>
            <TouchableOpacity style={styles.btnCancel} onPress={onClose} activeOpacity={0.8}>
              <Text style={styles.btnCancelText}>Cancel</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.btnConfirm, (!canSubmit || isSubmitting) && styles.btnConfirmDisabled]}
              onPress={() => canSubmit && !isSubmitting && onConfirm({ codeFile, imageFile })}
              activeOpacity={canSubmit ? 0.88 : 1}
            >
              <Text style={styles.btnConfirmText}>{isSubmitting ? 'Submitting...' : 'Submit task'}</Text>
              {!isSubmitting && <Ionicons name="arrow-forward" size={16} color="#fff" />}
            </TouchableOpacity>
          </View>
        </Animated.View>
      </Animated.View>
    </Modal>
  );
};

// ─── Task Card ────────────────────────────────────────────────────────────────
const TaskCard = ({ task, onSubmit }) => {
  const isPending = task.status === 'PENDING';
  const isApproved = task.status === 'APPROVED' || task.status === 'SUBMITTED';
  const isLocked = task.isLocked;

  return (
    <View style={[styles.taskCard, isApproved && styles.taskCardSubmitted, isLocked && { opacity: 0.7 }]}>
      <View style={styles.taskCardTop}>
        <StatusBadge status={isLocked ? 'LOCKED' : task.status} />
        <Text style={styles.taskDue}>
          {isLocked ? 'Awaiting Phase Completion' : isPending ? `Due in ${task.due}` : `Completed`}
        </Text>
      </View>

      <Text style={styles.taskTitle}>{task.title}</Text>
      <Text style={styles.taskDesc}>{task.description}</Text>

      {task.raw?.expected_output && (
        <View style={{ marginBottom: 12, backgroundColor: '#F3F4F6', padding: 8, borderRadius: 8 }}>
          <Text style={{ fontSize: 12, fontWeight: '600', color: '#4B5563', marginBottom: 4 }}>Expected Output:</Text>
          <Text style={{ fontSize: 12, color: '#6B7280' }}>{task.raw.expected_output}</Text>
        </View>
      )}

      <View style={styles.tagsRow}>
        {task.tags.map((tag, idx) => (
          <View key={idx} style={styles.tagChip}>
            <Text style={styles.tagText}>{tag}</Text>
          </View>
        ))}
      </View>

      {isLocked ? (
        <View style={[styles.submitBtn, { backgroundColor: '#E2E8F0', flexDirection: 'row', gap: 6, justifyContent: 'center' }]}>
          <Ionicons name="lock-closed" size={16} color="#64748B" />
          <Text style={[styles.submitBtnText, { color: '#64748B' }]}>Complete phase to unlock</Text>
        </View>
      ) : isPending ? (
        <TouchableOpacity style={styles.submitBtn} activeOpacity={0.85} onPress={() => onSubmit(task)}>
          <Text style={styles.submitBtnText}>Submit Task</Text>
        </TouchableOpacity>
      ) : null}

      {isApproved && (
        <View style={styles.submittedRow}>
          <Ionicons name="checkmark-circle" size={16} color="#22C55E" />
          <Text style={styles.submittedLabel}> Assignment Approved</Text>
        </View>
      )}
    </View>
  );
};

// ─── Main Screen ──────────────────────────────────────────────────────────────
import { useRoadmap } from '../../context/RoadmapContext';

export default function AssignmentScreen({ navigation }) {
  const { generatedRoadmap, markAssignmentCompleted } = useRoadmap();
  const [tasks, setTasks] = useState([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedTask, setSelectedTask] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  React.useEffect(() => {
    if (generatedRoadmap) {
      console.log("AssignmentScreen received roadmap:", JSON.stringify(generatedRoadmap, null, 2));
      let allAssignments = [];
      const sections = generatedRoadmap.phases || generatedRoadmap.modules || [];
      
      console.log(`[AssignmentScreen] Found ${sections.length} phases/modules - expecting ${sections.length} assignments (1 per phase)`);
      
      sections.forEach((section, sIdx) => {
        // 1. Skip "Job Ready Projects" phase as requested
        const title = (section.phase || section.title || '').toLowerCase();
        if (title.includes('job ready')) {
          console.log(`[AssignmentScreen] Skipping phase: ${title}`);
          return;
        }

        // CRITICAL: Only use phase-level assignments (exactly 1 per phase by design)
        const phaseAssignments = section.assignments || [];
        
        // Log phase assignment info
        console.log(`[AssignmentScreen] Phase ${sIdx} (${section.title}): Found ${phaseAssignments.length} assignment(s)`);
        
        // If no assignment at phase level, that's a problem - log it
        if (phaseAssignments.length === 0) {
          console.warn(`[AssignmentScreen] ⚠️ Phase ${sIdx} (${section.title}) has NO assignments! This should not happen.`);
          return; // Skip this phase since it has no assignment
        }

        // Take ONLY the first assignment per phase (should be exactly 1 by backend design)
        if (phaseAssignments.length > 0) {
          const assign = phaseAssignments[0];
          const isCompleted = assign.user_assignments && assign.user_assignments.length > 0;
          
          allAssignments.push({
            id: assign.id || `phase-${sIdx}`,
            originalId: assign.id,
            status: isCompleted ? 'APPROVED' : 'PENDING',
            due: 'Ongoing',
            title: assign.title || `${section.title} - Assignment`,
            description: assign.problem || assign.description || 'Complete the assignment requirements.',
            tags: [assign.level || 'beginner', section.phase || section.title || 'Phase'].filter(Boolean),
            raw: assign,
            isLocked: !section.is_completed,
            phaseIndex: sIdx,
            phaseName: section.title || `Phase ${sIdx + 1}`
          });
          
          console.log(`[AssignmentScreen] ✅ Phase ${sIdx}: Added assignment "${assign.title}"`);
        }
      });
      
      console.log(`[AssignmentScreen] Total assignments collected: ${allAssignments.length} (expected: ${sections.filter(s => !s.title.toLowerCase().includes('job ready')).length})`);
      
      if (allAssignments.length === 0) {
        console.warn('[AssignmentScreen] ⚠️ No assignments found! Roadmap may not have been generated properly.');
      }
      
      setTasks(allAssignments);
    }
  }, [generatedRoadmap]);

  const handleSubmit = (task) => {
    setSelectedTask(task);
    setModalVisible(true);
  };

  const handleConfirm = async ({ codeFile, imageFile }) => {
    if (!selectedTask?.originalId) {
      setModalVisible(false);
      return;
    }
    
    setIsSubmitting(true);
    const result = await markAssignmentCompleted(selectedTask.originalId);
    setIsSubmitting(false);
    
    if (result.success) {
      setModalVisible(false);
      // Wait for re-fetch from context to update the UI
    } else {
      console.error('Failed to submit assignment:', result.error);
      alert('Failed to submit assignment. Please try again.');
      setModalVisible(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <StatusBar barStyle="dark-content" backgroundColor="#F8FAFF" />



      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.screenTitle}>Active Tasks</Text>
        <Text style={styles.screenSub}>Stay on track with your curriculum and projects.</Text>

        {tasks.length > 0 ? (
          tasks.map((task) => (
            <TaskCard key={task.id} task={task} onSubmit={handleSubmit} />
          ))
        ) : (
          <View style={{ padding: 20, alignItems: 'center', marginTop: 40 }}>
            <Ionicons name="document-text-outline" size={48} color="#CBD5E1" />
            <Text style={{ marginTop: 16, fontSize: 16, fontWeight: '600', color: '#64748B' }}>No Assignments Found</Text>
            <Text style={{ marginTop: 8, fontSize: 13, color: '#94A3B8', textAlign: 'center' }}>
              Your generated roadmap doesn't have any specific assignments attached yet.
            </Text>
          </View>
        )}
      </ScrollView>

      <BottomTabBar activeTab="Tasks" navigation={navigation} />

      <SubmitModal
        visible={modalVisible}
        task={selectedTask}
        onClose={() => setModalVisible(false)}
        onConfirm={handleConfirm}
        isSubmitting={isSubmitting}
      />
    </SafeAreaView>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#F8FAFF' },

  // Header
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 20, paddingTop: 12, paddingBottom: 8, backgroundColor: '#F8FAFF',
  },
  headerLeft: { flexDirection: 'row', alignItems: 'center' },
  avatar: {
    width: 30, height: 30, borderRadius: 15, backgroundColor: '#2563EB',
    alignItems: 'center', justifyContent: 'center', marginRight: 8,
  },
  appTitle: { fontSize: 15, fontWeight: '600', color: '#111827' },
  bellBtn: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },

  // Scroll
  scroll: { flex: 1 },
  scrollContent: { paddingHorizontal: 20, paddingTop: 16, paddingBottom: 24 },
  screenTitle: { fontSize: 26, fontWeight: '700', color: '#111827', marginBottom: 4, letterSpacing: -0.3 },
  screenSub: { fontSize: 13, color: '#6B7280', marginBottom: 22, lineHeight: 19 },

  // Task Card
  taskCard: {
    backgroundColor: '#fff', borderRadius: 16, padding: 18, marginBottom: 14,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.07, shadowRadius: 8, elevation: 3,
  },
  taskCardSubmitted: { opacity: 0.85 },
  taskCardTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 },
  statusBadge: { borderRadius: 6, paddingHorizontal: 9, paddingVertical: 3 },
  statusPending: { backgroundColor: '#FEF3C7' },
  statusSubmitted: { backgroundColor: '#DCFCE7' },
  statusText: { fontSize: 11, fontWeight: '700', letterSpacing: 0.4 },
  statusTextPending: { color: '#D97706' },
  statusTextSubmitted: { color: '#16A34A' },
  taskDue: { fontSize: 12, color: '#6B7280', fontWeight: '500' },
  taskTitle: { fontSize: 16, fontWeight: '700', color: '#111827', marginBottom: 8, lineHeight: 22 },
  taskDesc: { fontSize: 13, color: '#6B7280', lineHeight: 19, marginBottom: 14 },
  tagsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 16 },
  tagChip: { backgroundColor: '#F3F4F6', borderRadius: 20, paddingHorizontal: 12, paddingVertical: 5 },
  tagText: { fontSize: 12, color: '#374151', fontWeight: '500' },
  submitBtn: { backgroundColor: '#2563EB', borderRadius: 12, paddingVertical: 14, alignItems: 'center' },
  submitBtnText: { fontSize: 15, fontWeight: '600', color: '#fff', letterSpacing: 0.2 },
  submittedRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 6 },
  submittedLabel: { fontSize: 13, color: '#22C55E', fontWeight: '600' },

  // Modal overlay
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(17,24,39,0.45)',
    justifyContent: 'flex-end',
  },

  // Bottom Sheet
  sheet: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingBottom: Platform.OS === 'ios' ? 36 : 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.1,
    shadowRadius: 20,
    elevation: 24,
  },
  sheetHandle: {
    width: 36, height: 4, backgroundColor: '#E5E7EB',
    borderRadius: 2, alignSelf: 'center', marginTop: 12, marginBottom: 20,
  },
  sheetHeader: {
    paddingHorizontal: 20,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  sheetTitle: { fontSize: 18, fontWeight: '700', color: '#111827', marginBottom: 3 },
  sheetSub: { fontSize: 13, color: '#9CA3AF', marginBottom: 10 },
  taskPill: {
    flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-start',
    backgroundColor: '#EFF6FF', borderRadius: 20,
    paddingHorizontal: 10, paddingVertical: 5, gap: 6, maxWidth: '92%',
  },
  taskPillDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: '#2563EB' },
  taskPillText: { fontSize: 12, fontWeight: '600', color: '#1D4ED8', flexShrink: 1 },

  // Upload
  uploadSection: { paddingHorizontal: 20, paddingTop: 18, paddingBottom: 4 },
  uploadLabel: {
    fontSize: 10, fontWeight: '700', color: '#9CA3AF',
    letterSpacing: 0.8, marginBottom: 12,
  },
  uploadZone: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    borderWidth: 1.5, borderStyle: 'dashed', borderColor: '#D1D5DB',
    borderRadius: 14, padding: 14, marginBottom: 10,
    position: 'relative', overflow: 'hidden',
  },
  uploadZoneFilled: {
    borderStyle: 'solid', borderColor: '#22C55E', backgroundColor: '#F0FDF4',
  },
  uzIconWrap: { width: 40, height: 40, borderRadius: 11, alignItems: 'center', justifyContent: 'center' },
  uzIconCode: { backgroundColor: '#EFF6FF' },
  uzIconImg: { backgroundColor: '#FFF7ED' },
  uzMeta: { flex: 1 },
  uzName: { fontSize: 13, fontWeight: '600', color: '#111827', marginBottom: 2 },
  uzHint: { fontSize: 11, color: '#9CA3AF' },
  uzCheck: {
    width: 22, height: 22, borderRadius: 11,
    backgroundColor: '#22C55E', alignItems: 'center', justifyContent: 'center',
  },
  uzAdd: {
    width: 28, height: 28, borderRadius: 14,
    borderWidth: 1.5, borderColor: '#D1D5DB',
    alignItems: 'center', justifyContent: 'center',
  },
  fileBadge: {
    position: 'absolute', top: 8, right: 8,
    backgroundColor: '#EFF6FF', borderRadius: 4,
    paddingHorizontal: 7, paddingVertical: 2,
  },
  fileBadgeText: { fontSize: 9, fontWeight: '700', color: '#1D4ED8', letterSpacing: 0.3 },

  // Note banner
  noteBanner: {
    flexDirection: 'row', gap: 8, alignItems: 'flex-start',
    marginHorizontal: 20, marginTop: 4, marginBottom: 4,
    backgroundColor: '#FFFBEB', borderWidth: 1, borderColor: '#FEF3C7',
    borderRadius: 12, padding: 12,
  },
  noteText: { flex: 1, fontSize: 12, color: '#92400E', lineHeight: 17 },

  // Sheet actions
  sheetActions: {
    flexDirection: 'row', gap: 10,
    paddingHorizontal: 20, paddingTop: 16,
  },
  btnCancel: {
    flex: 1, borderWidth: 1.5, borderColor: '#E5E7EB',
    borderRadius: 12, paddingVertical: 14, alignItems: 'center',
  },
  btnCancelText: { fontSize: 14, fontWeight: '600', color: '#374151' },
  btnConfirm: {
    flex: 2, backgroundColor: '#2563EB',
    borderRadius: 12, paddingVertical: 14,
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8,
  },
  btnConfirmDisabled: { backgroundColor: '#93C5FD' },
  btnConfirmText: { fontSize: 14, fontWeight: '600', color: '#fff' },

  // Tab Bar styles moved to shared component
});