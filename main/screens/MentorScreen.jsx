import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  StatusBar,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  FlatList,
  Animated,
  Keyboard,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons, MaterialCommunityIcons, Feather } from '@expo/vector-icons';

// ─── Context ──────────────────────────────────────────────────────────────────
import { useRoadmap } from '../../context/RoadmapContext';
import { useAuth } from '../../context/AuthContext';

// ─── Mentor Service ───────────────────────────────────────────────────────────
import { sendMentorMessage, extractUserContext } from '../../lib/MentorService';

// ─── Bottom Tab Bar ───────────────────────────────────────────────────────────
import BottomTabBar from '../components/BottomTabBar';

// ─── Typing Indicator Component ───────────────────────────────────────────────
const TypingIndicator = () => {
  const dot1 = useRef(new Animated.Value(0)).current;
  const dot2 = useRef(new Animated.Value(0)).current;
  const dot3 = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const animateDot = (dot, delay) =>
      Animated.loop(
        Animated.sequence([
          Animated.delay(delay),
          Animated.timing(dot, { toValue: 1, duration: 300, useNativeDriver: true }),
          Animated.timing(dot, { toValue: 0, duration: 300, useNativeDriver: true }),
          Animated.delay(600 - delay),
        ])
      );

    const a1 = animateDot(dot1, 0);
    const a2 = animateDot(dot2, 200);
    const a3 = animateDot(dot3, 400);

    a1.start();
    a2.start();
    a3.start();

    return () => {
      a1.stop();
      a2.stop();
      a3.stop();
    };
  }, [dot1, dot2, dot3]);

  const dotStyle = (anim) => ({
    width: 7,
    height: 7,
    borderRadius: 3.5,
    backgroundColor: '#93C5FD',
    marginHorizontal: 2.5,
    transform: [
      {
        translateY: anim.interpolate({
          inputRange: [0, 1],
          outputRange: [0, -6],
        }),
      },
    ],
  });

  return (
    <View style={styles.typingRow}>
      <View style={styles.aiBubbleIcon}>
        <Ionicons name="school" size={16} color="#2563EB" />
      </View>
      <View style={styles.typingBubble}>
        <Animated.View style={dotStyle(dot1)} />
        <Animated.View style={dotStyle(dot2)} />
        <Animated.View style={dotStyle(dot3)} />
      </View>
    </View>
  );
};

// ─── Markdown Renderer for AI Responses ───────────────────────────────────────
// Parses markdown text into beautifully styled React Native components.
const FormattedResponse = React.memo(({ text }) => {
  const lines = text.split('\n');
  const elements = [];
  let i = 0;
  let key = 0;

  while (i < lines.length) {
    const line = lines[i];

    // ── Code Block (```) ────────────────────────────────────────────────────
    if (line.trim().startsWith('```')) {
      const lang = line.trim().replace(/^```/, '').trim();
      const codeLines = [];
      i++;
      while (i < lines.length && !lines[i].trim().startsWith('```')) {
        codeLines.push(lines[i]);
        i++;
      }
      i++; // skip closing ```
      elements.push(
        <View key={key++} style={mdStyles.codeBlock}>
          {lang ? (
            <View style={mdStyles.codeLangBadge}>
              <Text style={mdStyles.codeLangText}>{lang.toUpperCase()}</Text>
            </View>
          ) : null}
          <Text style={mdStyles.codeText} selectable>
            {codeLines.join('\n')}
          </Text>
        </View>
      );
      continue;
    }

    // ── Empty line → spacer ─────────────────────────────────────────────────
    if (line.trim() === '') {
      elements.push(<View key={key++} style={{ height: 6 }} />);
      i++;
      continue;
    }

    // ── Heading ## ──────────────────────────────────────────────────────────
    if (line.match(/^#{1,3}\s/)) {
      const level = line.match(/^(#{1,3})/)[1].length;
      const headingText = line.replace(/^#{1,3}\s*/, '');
      const isYourTurn = headingText.toLowerCase().includes('your turn');

      if (isYourTurn) {
        // Collect lines until next heading or end
        const turnLines = [];
        i++;
        while (i < lines.length && !lines[i].match(/^#{1,3}\s/) && lines[i].trim() !== '') {
          turnLines.push(lines[i]);
          i++;
        }
        elements.push(
          <View key={key++} style={mdStyles.yourTurnCard}>
            <View style={mdStyles.yourTurnHeader}>
              <Ionicons name="rocket-outline" size={16} color="#F59E0B" />
              <Text style={mdStyles.yourTurnTitle}>{headingText}</Text>
            </View>
            {turnLines.map((tl, ti) => (
              <Text key={ti} style={mdStyles.yourTurnText}>
                {renderInlineMarkdown(tl.replace(/^[-*]\s*/, '• '))}
              </Text>
            ))}
          </View>
        );
        continue;
      }

      elements.push(
        <Text
          key={key++}
          style={[
            mdStyles.heading,
            level === 1 && mdStyles.h1,
            level === 2 && mdStyles.h2,
            level === 3 && mdStyles.h3,
          ]}
        >
          {headingText}
        </Text>
      );
      i++;
      continue;
    }

    // ── Blockquote > ────────────────────────────────────────────────────────
    if (line.trim().startsWith('>')) {
      const quoteLines = [];
      while (i < lines.length && lines[i].trim().startsWith('>')) {
        quoteLines.push(lines[i].replace(/^>\s*/, ''));
        i++;
      }
      elements.push(
        <View key={key++} style={mdStyles.blockquote}>
          <Ionicons name="bulb-outline" size={14} color="#F59E0B" style={{ marginRight: 6, marginTop: 2 }} />
          <Text style={mdStyles.blockquoteText}>
            {renderInlineMarkdown(quoteLines.join(' '))}
          </Text>
        </View>
      );
      continue;
    }

    // ── Bullet list (- or *) ────────────────────────────────────────────────
    if (line.match(/^\s*[-*]\s/)) {
      const indent = line.match(/^(\s*)/)[1].length;
      const content = line.replace(/^\s*[-*]\s*/, '');
      elements.push(
        <View key={key++} style={[mdStyles.bulletRow, { marginLeft: Math.min(indent, 2) * 12 }]}>
          <View style={mdStyles.bulletDot} />
          <Text style={mdStyles.bulletText}>{renderInlineMarkdown(content)}</Text>
        </View>
      );
      i++;
      continue;
    }

    // ── Numbered list (1. 2. etc) ───────────────────────────────────────────
    if (line.match(/^\s*\d+[.)]\s/)) {
      const num = line.match(/^\s*(\d+)/)[1];
      const content = line.replace(/^\s*\d+[.)]\s*/, '');
      elements.push(
        <View key={key++} style={mdStyles.bulletRow}>
          <View style={mdStyles.numCircle}>
            <Text style={mdStyles.numText}>{num}</Text>
          </View>
          <Text style={mdStyles.bulletText}>{renderInlineMarkdown(content)}</Text>
        </View>
      );
      i++;
      continue;
    }

    // ── Regular paragraph ───────────────────────────────────────────────────
    elements.push(
      <Text key={key++} style={mdStyles.paragraph}>
        {renderInlineMarkdown(line)}
      </Text>
    );
    i++;
  }

  return <View style={mdStyles.container}>{elements}</View>;
});

// ─── Inline Markdown Parser (bold, code, italic) ──────────────────────────────
function renderInlineMarkdown(text) {
  if (!text) return null;

  // Split on **bold**, `code`, and *italic* patterns
  const parts = [];
  const regex = /(\*\*(.+?)\*\*|`([^`]+)`|\*(.+?)\*)/g;
  let lastIndex = 0;
  let match;

  while ((match = regex.exec(text)) !== null) {
    // Push text before the match
    if (match.index > lastIndex) {
      parts.push(
        <Text key={`t-${lastIndex}`}>{text.slice(lastIndex, match.index)}</Text>
      );
    }

    if (match[2]) {
      // **bold**
      parts.push(
        <Text key={`b-${match.index}`} style={mdStyles.bold}>
          {match[2]}
        </Text>
      );
    } else if (match[3]) {
      // `inline code`
      parts.push(
        <Text key={`c-${match.index}`} style={mdStyles.inlineCode}>
          {match[3]}
        </Text>
      );
    } else if (match[4]) {
      // *italic*
      parts.push(
        <Text key={`i-${match.index}`} style={mdStyles.italic}>
          {match[4]}
        </Text>
      );
    }

    lastIndex = match.index + match[0].length;
  }

  // Push remaining text
  if (lastIndex < text.length) {
    parts.push(<Text key={`t-${lastIndex}`}>{text.slice(lastIndex)}</Text>);
  }

  return parts.length > 0 ? parts : text;
}

// ─── Markdown Styles ──────────────────────────────────────────────────────────
const mdStyles = StyleSheet.create({
  container: { gap: 2 },

  // Headings
  heading: { fontWeight: '700', color: '#111827', marginTop: 8, marginBottom: 4 },
  h1: { fontSize: 17, letterSpacing: -0.3 },
  h2: { fontSize: 15, color: '#1E40AF', letterSpacing: -0.2 },
  h3: { fontSize: 14, color: '#374151' },

  // Paragraph
  paragraph: { fontSize: 13.5, lineHeight: 21, color: '#374151', marginBottom: 2 },

  // Inline
  bold: { fontWeight: '700', color: '#111827' },
  italic: { fontStyle: 'italic', color: '#4B5563' },
  inlineCode: {
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
    fontSize: 12.5,
    backgroundColor: '#EFF6FF',
    color: '#1E40AF',
    paddingHorizontal: 5,
    paddingVertical: 1,
    borderRadius: 4,
    overflow: 'hidden',
  },

  // Code block
  codeBlock: {
    backgroundColor: '#1E293B',
    borderRadius: 12,
    padding: 14,
    marginVertical: 8,
    overflow: 'hidden',
  },
  codeLangBadge: {
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(96, 165, 250, 0.2)',
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 2,
    marginBottom: 8,
  },
  codeLangText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#93C5FD',
    letterSpacing: 0.5,
  },
  codeText: {
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
    fontSize: 12.5,
    lineHeight: 20,
    color: '#E2E8F0',
  },

  // Bullets
  bulletRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 4,
    paddingRight: 4,
  },
  bulletDot: {
    width: 5,
    height: 5,
    borderRadius: 2.5,
    backgroundColor: '#2563EB',
    marginTop: 8,
    marginRight: 10,
    flexShrink: 0,
  },
  bulletText: { flex: 1, fontSize: 13.5, lineHeight: 21, color: '#374151' },

  // Numbered list
  numCircle: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#EFF6FF',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
    marginTop: 1,
    flexShrink: 0,
  },
  numText: { fontSize: 11, fontWeight: '700', color: '#2563EB' },

  // Blockquote
  blockquote: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: '#FFFBEB',
    borderRadius: 10,
    borderLeftWidth: 3,
    borderLeftColor: '#F59E0B',
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginVertical: 6,
  },
  blockquoteText: { flex: 1, fontSize: 13, lineHeight: 20, color: '#92400E' },

  // Your Turn card
  yourTurnCard: {
    backgroundColor: '#FFFBEB',
    borderRadius: 12,
    padding: 14,
    marginTop: 10,
    borderWidth: 1,
    borderColor: '#FDE68A',
  },
  yourTurnHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  yourTurnTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#92400E',
    marginLeft: 6,
  },
  yourTurnText: { fontSize: 13, lineHeight: 20, color: '#78350F' },
});

// ─── Message Bubble Component ─────────────────────────────────────────────────
const MessageBubble = ({ message }) => {
  const isUser = message.role === 'user';

  return (
    <View style={[styles.messageRow, isUser && styles.messageRowUser]}>
      {!isUser && (
        <View style={styles.aiBubbleIcon}>
          <Ionicons name="school" size={16} color="#2563EB" />
        </View>
      )}
      <View style={[styles.messageBubble, isUser ? styles.userBubble : styles.aiBubble]}>
        {isUser ? (
          <Text style={styles.userMessageText}>{message.content}</Text>
        ) : (
          <FormattedResponse text={message.content} />
        )}
        <Text style={[styles.messageTime, isUser && styles.userMessageTime]}>
          {message.timestamp}
        </Text>
      </View>
    </View>
  );
};

// ─── Quick Help Card ──────────────────────────────────────────────────────────
const QuickHelpCard = ({ icon, title, description, onPress }) => (
  <TouchableOpacity style={styles.quickCard} activeOpacity={0.8} onPress={onPress}>
    <View style={styles.quickIconWrap}>{icon}</View>
    <View style={styles.quickText}>
      <Text style={styles.quickTitle}>{title}</Text>
      <Text style={styles.quickDesc}>{description}</Text>
    </View>
    <Ionicons name="arrow-forward-circle" size={20} color="#93C5FD" />
  </TouchableOpacity>
);

// ─── Welcome View (shown when no messages) ──────────────────────────────────
const WelcomeView = ({ progressStats, onQuickAction }) => {
  const skill = progressStats?.skill || 'your roadmap';
  const currentTopic = progressStats?.nextTopic?.title;
  const currentPhase = progressStats?.currentPhase?.name;
  const overallPercent = progressStats?.overallPercent || 0;

  const quickHelp = [
    {
      icon: <Ionicons name="bulb-outline" size={20} color="#2563EB" />,
      title: 'Explain a Concept',
      description: 'Break down complex topics into simple terms',
      prompt: currentTopic
        ? `Explain "${currentTopic}" in simple terms with an example`
        : 'Explain the most important concept I should know right now',
    },
    {
      icon: <Feather name="code" size={18} color="#2563EB" />,
      title: 'Review my Code',
      description: 'Get feedback on efficiency and best practices',
      prompt: 'I have some code I need help reviewing. Can you help me improve it?',
    },
    {
      icon: <MaterialCommunityIcons name="clipboard-list-outline" size={20} color="#2563EB" />,
      title: 'Quiz Me',
      description: 'Test your knowledge on current topics',
      prompt: currentTopic
        ? `Give me a quick quiz on "${currentTopic}" to test my understanding`
        : 'Give me a quick quiz to test what I\'ve learned so far',
    },
    {
      icon: <Ionicons name="map-outline" size={20} color="#2563EB" />,
      title: 'What\'s Next?',
      description: 'Get roadmap guidance and next steps',
      prompt: 'What should I focus on next in my learning journey? Give me actionable steps.',
    },
  ];

  // Build a dynamic insight message based on actual progress
  let insightMessage = '';
  if (currentTopic && currentPhase) {
    insightMessage = `You're currently in ${currentPhase}, working on "${currentTopic}". You've completed ${overallPercent}% of your ${skill} roadmap. Ask me anything about your current topic or what comes next!`;
  } else if (skill) {
    insightMessage = `I'm here to help you with your ${skill} learning journey. Ask me about concepts, debug code, or get roadmap advice!`;
  } else {
    insightMessage = `Hi! I'm your AI learning mentor. I can help you understand concepts, debug code, review your work, and guide you through your roadmap. What would you like to learn today?`;
  }

  return (
    <View style={styles.welcomeContainer}>
      {/* Mentor Profile Card */}
      <View style={styles.mentorCard}>
        <View style={styles.mentorIconWrap}>
          <View style={styles.mentorIconCircle}>
            <Ionicons name="school" size={28} color="#2563EB" />
          </View>
          <View style={styles.onlineDot} />
        </View>
        <View style={styles.mentorInfo}>
          <Text style={styles.mentorName}>AI Learning Mentor</Text>
          <Text style={styles.mentorStatus}>
            <Text style={styles.onlineText}>Always online</Text>
            {skill ? ` • Analyzing your ${skill} Roadmap` : ' • Ready to help'}
          </Text>
        </View>
      </View>

      {/* Insight Bubble */}
      <View style={styles.insightBubble}>
        <View style={styles.insightIconWrap}>
          <Ionicons name="sparkles" size={18} color="#2563EB" />
        </View>
        <Text style={styles.insightText}>{insightMessage}</Text>
      </View>

      {/* Quick Help */}
      <Text style={styles.sectionLabel}>Quick help</Text>
      {quickHelp.map((item, idx) => (
        <QuickHelpCard
          key={idx}
          icon={item.icon}
          title={item.title}
          description={item.description}
          onPress={() => onQuickAction(item.prompt)}
        />
      ))}
    </View>
  );
};

// ─── Main MentorScreen ────────────────────────────────────────────────────────
export default function MentorScreen({ navigation }) {
  const { progressStats, roadmapData, generatedRoadmap, userStats } = useRoadmap();
  const { user } = useAuth();

  // ── Chat state ──────────────────────────────────────────────────────────────
  const [messages, setMessages] = useState([]);
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  const flatListRef = useRef(null);
  const inputRef = useRef(null);

  // ── Derive user context for the system prompt ───────────────────────────────
  const getUserContext = useCallback(() => {
    return extractUserContext(progressStats, roadmapData, generatedRoadmap, userStats);
  }, [progressStats, roadmapData, generatedRoadmap, userStats]);

  // ── Format timestamp ─────────────────────────────────────────────────────────
  const getTimestamp = () => {
    const now = new Date();
    return now.toLocaleTimeString('en-IN', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    });
  };

  // ── Send message ──────────────────────────────────────────────────────────────
  const handleSend = useCallback(
    async (overrideText) => {
      const text = (overrideText || inputText).trim();
      if (!text || isLoading) return;

      Keyboard.dismiss();
      setError(null);

      // Add user message
      const userMsg = {
        id: Date.now().toString(),
        role: 'user',
        content: text,
        timestamp: getTimestamp(),
      };

      setMessages((prev) => [...prev, userMsg]);
      setInputText('');
      setIsLoading(true);

      try {
        // Build conversation history (without timestamps/ids, just role+content)
        const history = messages.map((m) => ({
          role: m.role,
          content: m.content,
        }));

        const userContext = getUserContext();
        const response = await sendMentorMessage(history, text, userContext, user?.id);

        // Add AI response
        const aiMsg = {
          id: (Date.now() + 1).toString(),
          role: 'model',
          content: response,
          timestamp: getTimestamp(),
        };

        setMessages((prev) => [...prev, aiMsg]);
      } catch (err) {
        console.error('[MentorScreen] Error:', err);
        setError(err.message);

        // Add error message as an AI response
        const errorMsg = {
          id: (Date.now() + 1).toString(),
          role: 'model',
          content: `⚠️ Sorry, I couldn't process that right now. ${err.message || 'Please try again in a moment.'}`,
          timestamp: getTimestamp(),
          isError: true,
        };
        setMessages((prev) => [...prev, errorMsg]);
      } finally {
        setIsLoading(false);
      }
    },
    [inputText, isLoading, messages, getUserContext]
  );

  // ── Quick action handler ────────────────────────────────────────────────────
  const handleQuickAction = useCallback(
    (prompt) => {
      handleSend(prompt);
    },
    [handleSend]
  );

  // ── Auto-scroll to bottom ───────────────────────────────────────────────────
  useEffect(() => {
    if (messages.length > 0) {
      setTimeout(() => {
        flatListRef.current?.scrollToEnd({ animated: true });
      }, 150);
    }
  }, [messages.length, isLoading]);

  // ── Render message item ─────────────────────────────────────────────────────
  const renderMessage = useCallback(
    ({ item }) => <MessageBubble message={item} />,
    []
  );

  const keyExtractor = useCallback((item) => item.id, []);

  // ── Determine what to show ──────────────────────────────────────────────────
  const hasMessages = messages.length > 0;

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <StatusBar barStyle="dark-content" backgroundColor="#F8FAFF" />

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={0}
      >
        {/* Chat header — shown only when in chat mode */}
        {hasMessages && (
          <View style={styles.chatHeader}>
            <TouchableOpacity
              style={styles.chatHeaderBack}
              onPress={() => setMessages([])}
              activeOpacity={0.7}
            >
              <Ionicons name="chevron-back" size={22} color="#6B7280" />
            </TouchableOpacity>
            <View style={styles.chatHeaderInfo}>
              <View style={styles.chatHeaderDot} />
              <Text style={styles.chatHeaderTitle}>AI Mentor</Text>
            </View>
            <TouchableOpacity
              style={styles.chatHeaderAction}
              onPress={() => setMessages([])}
              activeOpacity={0.7}
            >
              <Ionicons name="refresh-outline" size={20} color="#6B7280" />
            </TouchableOpacity>
          </View>
        )}

        {/* Main content area */}
        {!hasMessages ? (
          <FlatList
            data={[{ key: 'welcome' }]}
            renderItem={() => (
              <WelcomeView
                progressStats={progressStats}
                onQuickAction={handleQuickAction}
              />
            )}
            keyExtractor={(item) => item.key}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.scrollContent}
            keyboardShouldPersistTaps="handled"
          />
        ) : (
          <FlatList
            ref={flatListRef}
            data={messages}
            renderItem={renderMessage}
            keyExtractor={keyExtractor}
            contentContainerStyle={styles.chatContent}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            ListFooterComponent={isLoading ? <TypingIndicator /> : null}
            onContentSizeChange={() =>
              flatListRef.current?.scrollToEnd({ animated: true })
            }
          />
        )}

        {/* Input Bar */}
        <View style={styles.inputBar}>
          <TextInput
            ref={inputRef}
            style={styles.input}
            placeholder={
              isLoading
                ? 'Mentor is thinking...'
                : 'Ask your mentor anything...'
            }
            placeholderTextColor="#9CA3AF"
            value={inputText}
            onChangeText={setInputText}
            multiline={false}
            returnKeyType="send"
            onSubmitEditing={() => handleSend()}
            editable={!isLoading}
          />
          <TouchableOpacity
            style={[
              styles.sendBtn,
              inputText.trim() && !isLoading
                ? styles.sendBtnActive
                : styles.sendBtnInactive,
            ]}
            activeOpacity={0.85}
            onPress={() => handleSend()}
            disabled={!inputText.trim() || isLoading}
          >
            <Ionicons
              name={isLoading ? 'hourglass-outline' : 'arrow-up'}
              size={18}
              color="#fff"
            />
          </TouchableOpacity>
        </View>

        <BottomTabBar activeTab="Mentor" navigation={navigation} />
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#F8FAFF' },

  // ─── Chat Header ──────────────────────────────────────────────────────────
  chatHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  chatHeaderBack: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F3F4F6',
  },
  chatHeaderInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  chatHeaderDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#22C55E',
    marginRight: 8,
  },
  chatHeaderTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#111827',
  },
  chatHeaderAction: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F3F4F6',
  },

  // ─── Scroll / Chat ─────────────────────────────────────────────────────────
  scrollContent: { paddingHorizontal: 20, paddingTop: 16, paddingBottom: 16 },
  chatContent: { paddingHorizontal: 16, paddingTop: 12, paddingBottom: 8 },

  // ─── Welcome Container ─────────────────────────────────────────────────────
  welcomeContainer: { flex: 1 },

  // ─── Mentor Card ────────────────────────────────────────────────────────────
  mentorCard: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  mentorIconWrap: {
    position: 'relative',
    marginRight: 12,
  },
  mentorIconCircle: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: '#EFF6FF',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#BFDBFE',
  },
  onlineDot: {
    position: 'absolute',
    bottom: 2,
    right: 2,
    width: 11,
    height: 11,
    borderRadius: 6,
    backgroundColor: '#22C55E',
    borderWidth: 2,
    borderColor: '#F8FAFF',
  },
  mentorInfo: { flex: 1 },
  mentorName: { fontSize: 16, fontWeight: '700', color: '#111827', marginBottom: 2 },
  mentorStatus: { fontSize: 12, color: '#6B7280' },
  onlineText: { color: '#22C55E', fontWeight: '600' },

  // ─── Insight Bubble ─────────────────────────────────────────────────────────
  insightBubble: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: '#fff',
    borderRadius: 14,
    padding: 14,
    marginBottom: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 2,
    borderLeftWidth: 3,
    borderLeftColor: '#2563EB',
  },
  insightIconWrap: { marginRight: 10, marginTop: 1 },
  insightText: { flex: 1, fontSize: 13.5, color: '#374151', lineHeight: 20 },

  // ─── Section ────────────────────────────────────────────────────────────────
  sectionLabel: {
    fontSize: 15,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 12,
  },

  // ─── Quick Card ─────────────────────────────────────────────────────────────
  quickCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 14,
    padding: 16,
    marginBottom: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 2,
  },
  quickIconWrap: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: '#EFF6FF',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  quickText: { flex: 1 },
  quickTitle: { fontSize: 14, fontWeight: '600', color: '#111827', marginBottom: 2 },
  quickDesc: { fontSize: 12, color: '#6B7280' },

  // ─── Message Bubbles ────────────────────────────────────────────────────────
  messageRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    marginBottom: 12,
    maxWidth: '85%',
  },
  messageRowUser: {
    alignSelf: 'flex-end',
    flexDirection: 'row-reverse',
  },
  aiBubbleIcon: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#EFF6FF',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 8,
    marginBottom: 2,
  },
  messageBubble: {
    borderRadius: 18,
    paddingHorizontal: 16,
    paddingVertical: 10,
    maxWidth: '100%',
  },
  userBubble: {
    backgroundColor: '#2563EB',
    borderBottomRightRadius: 4,
  },
  aiBubble: {
    backgroundColor: '#fff',
    borderBottomLeftRadius: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 1,
    borderWidth: 1,
    borderColor: '#F3F4F6',
  },
  messageText: {
    fontSize: 14,
    lineHeight: 21,
    color: '#1F2937',
  },
  userMessageText: {
    color: '#FFFFFF',
  },
  messageTime: {
    fontSize: 10,
    color: '#9CA3AF',
    marginTop: 4,
    alignSelf: 'flex-end',
  },
  userMessageTime: {
    color: 'rgba(255,255,255,0.7)',
  },

  // ─── Typing Indicator ──────────────────────────────────────────────────────
  typingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    paddingLeft: 4,
  },
  typingBubble: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 18,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: '#F3F4F6',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 1,
  },

  // ─── Input Bar ──────────────────────────────────────────────────────────────
  inputBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    marginHorizontal: 16,
    marginBottom: 10,
    borderRadius: 28,
    paddingHorizontal: 16,
    paddingVertical: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 4,
    borderWidth: 1,
    borderColor: '#F3F4F6',
  },
  input: {
    flex: 1,
    fontSize: 14,
    color: '#111827',
    paddingVertical: 4,
    marginRight: 8,
  },
  sendBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sendBtnActive: { backgroundColor: '#2563EB' },
  sendBtnInactive: { backgroundColor: '#D1D5DB' },
});