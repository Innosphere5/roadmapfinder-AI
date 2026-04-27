import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  StatusBar,
  Modal,
  Animated,
  Pressable,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as DocumentPicker from 'expo-document-picker';
import * as ImagePicker from 'expo-image-picker';

// ─── Bottom Tab Bar ────────────────────────────────────────────────────────────
const BottomTabBar = ({ activeTab = 'Tasks', navigation }) => {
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
            <Ionicons name={isActive ? tab.iconActive : tab.icon} size={22} color={isActive ? '#2563EB' : '#9CA3AF'} />
            <Text style={[styles.tabLabel, isActive && styles.tabLabelActive]}>{tab.name}</Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
};

// ─── Status Badge ─────────────────────────────────────────────────────────────
const StatusBadge = ({ status }) => {
  const isSubmitted = status === 'SUBMITTED';
  return (
    <View style={[styles.statusBadge, isSubmitted ? styles.statusSubmitted : styles.statusPending]}>
      <Text style={[styles.statusText, isSubmitted ? styles.statusTextSubmitted : styles.statusTextPending]}>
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
              ? '.py  .js  .ts  .cpp  — tap to upload'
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
const SubmitModal = ({ visible, task, onClose, onConfirm }) => {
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
        'application/javascript',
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
              At least one file is required. Your mentor will review both your code and output.
            </Text>
          </View>

          {/* Actions */}
          <View style={styles.sheetActions}>
            <TouchableOpacity style={styles.btnCancel} onPress={onClose} activeOpacity={0.8}>
              <Text style={styles.btnCancelText}>Cancel</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.btnConfirm, !canSubmit && styles.btnConfirmDisabled]}
              onPress={() => canSubmit && onConfirm({ codeFile, imageFile })}
              activeOpacity={canSubmit ? 0.88 : 1}
            >
              <Text style={styles.btnConfirmText}>Submit task</Text>
              <Ionicons name="arrow-forward" size={16} color="#fff" />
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
  const isSubmitted = task.status === 'SUBMITTED';

  return (
    <View style={[styles.taskCard, isSubmitted && styles.taskCardSubmitted]}>
      <View style={styles.taskCardTop}>
        <StatusBadge status={task.status} />
        <Text style={styles.taskDue}>
          {isPending ? `Due in ${task.due}` : `Submitted ${task.submittedAgo}`}
        </Text>
      </View>

      <Text style={styles.taskTitle}>{task.title}</Text>
      <Text style={styles.taskDesc}>{task.description}</Text>

      <View style={styles.tagsRow}>
        {task.tags.map((tag, idx) => (
          <View key={idx} style={styles.tagChip}>
            <Text style={styles.tagText}>{tag}</Text>
          </View>
        ))}
      </View>

      {isPending && (
        <TouchableOpacity style={styles.submitBtn} activeOpacity={0.85} onPress={() => onSubmit(task)}>
          <Text style={styles.submitBtnText}>Submit Task</Text>
        </TouchableOpacity>
      )}

      {isSubmitted && (
        <View style={styles.submittedRow}>
          <Ionicons name="checkmark-circle" size={16} color="#22C55E" />
          <Text style={styles.submittedLabel}> Submitted for review</Text>
        </View>
      )}
    </View>
  );
};

// ─── Main Screen ──────────────────────────────────────────────────────────────
export default function AssignmentScreen({ navigation }) {
  const [tasks, setTasks] = useState([
    {
      id: '1',
      status: 'PENDING',
      due: '2 days',
      title: 'Foundations of Neural Networks',
      description:
        'Implement a basic backpropagation algorithm using pure Python without external libraries like NumPy. Include documentation for weight initialization strategies.',
      tags: ['AI', 'Python', '45 mins'],
    },
    {
      id: '2',
      status: 'SUBMITTED',
      submittedAgo: '3h ago',
      title: 'Responsive Design Systems',
      description:
        "Refactor the navigation shell to handle fluid transitions between mobile and desktop viewport widths using Tailwind's container queries.",
      tags: ['CSS', 'Tailwind', '30 mins'],
    },
    {
      id: '3',
      status: 'SUBMITTED',
      submittedAgo: '2 days ago',
      title: 'REST API Design Principles',
      description:
        'Design a RESTful API schema for a learning management system with proper HTTP methods, status codes, and authentication.',
      tags: ['API', 'Backend', '60 mins'],
    },
  ]);

  const [modalVisible, setModalVisible] = useState(false);
  const [selectedTask, setSelectedTask] = useState(null);

  const handleSubmit = (task) => {
    setSelectedTask(task);
    setModalVisible(true);
  };

  const handleConfirm = ({ codeFile, imageFile }) => {
    setModalVisible(false);
    setTasks((prev) =>
      prev.map((t) =>
        t.id === selectedTask.id
          ? { ...t, status: 'SUBMITTED', submittedAgo: 'just now' }
          : t
      )
    );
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

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.screenTitle}>Active Tasks</Text>
        <Text style={styles.screenSub}>Stay on track with your curriculum and projects.</Text>

        {tasks.map((task) => (
          <TaskCard key={task.id} task={task} onSubmit={handleSubmit} />
        ))}
      </ScrollView>

      <BottomTabBar activeTab="Tasks" navigation={navigation} />

      <SubmitModal
        visible={modalVisible}
        task={selectedTask}
        onClose={() => setModalVisible(false)}
        onConfirm={handleConfirm}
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

  // Tab Bar
  tabBar: {
    flexDirection: 'row', backgroundColor: '#fff',
    borderTopWidth: 1, borderTopColor: '#F3F4F6',
    paddingBottom: 8, paddingTop: 8,
  },
  tabItem: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  tabLabel: { fontSize: 10, color: '#9CA3AF', marginTop: 3, fontWeight: '500' },
  tabLabelActive: { color: '#2563EB', fontWeight: '600' },
});