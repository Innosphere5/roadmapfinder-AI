import React from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    StatusBar,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';

// ─── Design Tokens ─────────────────────────────────────────────────────────────
const COLORS = {
    primary: '#2563EB',
    primaryLight: '#EFF6FF',
    primaryMid: '#BFDBFE',
    bg: '#F8FAFF',
    white: '#FFFFFF',
    text: '#111827',
    textSub: '#6B7280',
    textMuted: '#9CA3AF',
    border: '#F3F4F6',
    cardBorder: '#E5E7EB',
    orange: '#F97316',
    orangeLight: '#FFF7ED',
    dot: '#3B82F6',
    shadow: '#000',
};

// ─── Notification Item ─────────────────────────────────────────────────────────
const NotificationItem = ({
    iconBg,
    iconComponent,
    title,
    time,
    description,
    isUnread,
    isFirst,
}) => (
    <View style={[styles.notifCard, !isFirst && { marginTop: 10 }]}>
        <View style={[styles.notifIconWrap, { backgroundColor: iconBg }]}>
            {iconComponent}
        </View>

        <View style={styles.notifContent}>
            <View style={styles.notifHeader}>
                <Text style={styles.notifTitle} numberOfLines={1}>
                    {title}
                </Text>
                <Text style={styles.notifTime}>{time}</Text>
            </View>
            <Text style={styles.notifDesc}>{description}</Text>
        </View>

        {isUnread && <View style={styles.unreadDot} />}
    </View>
);

// ─── Empty State ───────────────────────────────────────────────────────────────
const EmptyState = () => (
    <View style={styles.emptyCard}>
        <View style={styles.emptyIcons}>
            <View style={[styles.emptyIcon, { backgroundColor: '#BFDBFE' }]} />
            <View style={[styles.emptyIcon, styles.emptyIconCircle, { backgroundColor: '#93C5FD' }]} />
            <View style={[styles.emptyIcon, styles.emptyIconSm, { backgroundColor: '#FCD34D', marginTop: 6 }]} />
        </View>
        <Text style={styles.emptyText}>Stay tuned for more updates on your{'\n'}learning journey.</Text>
    </View>
);

// ─── NotificationScreen ────────────────────────────────────────────────────────
import { useRoadmap } from '../../context/RoadmapContext';

export default function NotificationScreen({ navigation }) {
    const { notifications, markNotificationsRead } = useRoadmap();

    const getIconDetails = (type) => {
        if (type === 'MENTOR') {
            return {
                bg: COLORS.orangeLight,
                component: <MaterialCommunityIcons name="trophy-outline" size={18} color={COLORS.orange} />
            };
        }
        return {
            bg: COLORS.primaryLight,
            component: <Ionicons name="notifications-outline" size={18} color={COLORS.primary} />
        };
    };

    const formatDate = (dateStr) => {
        const d = new Date(dateStr);
        return d.toLocaleDateString() + ' ' + d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    };

    return (
        <SafeAreaView style={styles.safe} edges={['top']}>
            <StatusBar barStyle="dark-content" backgroundColor={COLORS.bg} />

            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity
                    style={styles.backBtn}
                    onPress={() => navigation?.goBack?.()}
                    activeOpacity={0.7}
                >
                    <Ionicons name="chevron-back" size={22} color={COLORS.text} />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Notifications</Text>
                <TouchableOpacity style={styles.checkAllBtn} activeOpacity={0.7} onPress={markNotificationsRead}>
                    <Ionicons name="checkmark-done" size={20} color={COLORS.primary} />
                </TouchableOpacity>
            </View>

            <ScrollView
                style={styles.scroll}
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={false}
            >
                {notifications && notifications.length > 0 ? (
                    notifications.map((n, idx) => {
                        const iconData = getIconDetails(n.type);
                        return (
                            <NotificationItem
                                key={n.id || idx}
                                isFirst={idx === 0}
                                iconBg={iconData.bg}
                                iconComponent={iconData.component}
                                title={n.title}
                                time={formatDate(n.created_at)}
                                description={n.message}
                                isUnread={!n.is_read}
                            />
                        );
                    })
                ) : (
                    <EmptyState />
                )}
            </ScrollView>
        </SafeAreaView>
    );
}

// ─── Styles ───────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
    safe: {
        flex: 1,
        backgroundColor: COLORS.bg,
    },

    // Header
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 16,
        paddingTop: 12,
        paddingBottom: 10,
        backgroundColor: COLORS.bg,
    },
    backBtn: {
        width: 36,
        height: 36,
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: 10,
        backgroundColor: COLORS.white,
        shadowColor: COLORS.shadow,
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.06,
        shadowRadius: 3,
        elevation: 2,
    },
    headerTitle: {
        fontSize: 17,
        fontWeight: '700',
        color: COLORS.text,
        letterSpacing: -0.2,
    },
    checkAllBtn: {
        width: 36,
        height: 36,
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: 10,
        backgroundColor: COLORS.white,
        shadowColor: COLORS.shadow,
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.06,
        shadowRadius: 3,
        elevation: 2,
    },

    // Scroll
    scroll: { flex: 1 },
    scrollContent: {
        paddingHorizontal: 20,
        paddingTop: 8,
        paddingBottom: 28,
    },

    // Section label
    sectionLabel: {
        fontSize: 13,
        fontWeight: '600',
        color: COLORS.textMuted,
        marginTop: 20,
        marginBottom: 10,
        letterSpacing: 0.3,
    },

    // Notification Card
    notifCard: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        backgroundColor: COLORS.white,
        borderRadius: 14,
        padding: 14,
        shadowColor: COLORS.shadow,
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.06,
        shadowRadius: 6,
        elevation: 2,
        position: 'relative',
    },
    notifIconWrap: {
        width: 40,
        height: 40,
        borderRadius: 20,
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 12,
        flexShrink: 0,
    },
    notifContent: {
        flex: 1,
    },
    notifHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: 4,
    },
    notifTitle: {
        fontSize: 14,
        fontWeight: '700',
        color: COLORS.text,
        flex: 1,
        marginRight: 8,
    },
    notifTime: {
        fontSize: 12,
        color: COLORS.primary,
        fontWeight: '500',
        flexShrink: 0,
    },
    notifDesc: {
        fontSize: 13,
        color: COLORS.textSub,
        lineHeight: 18.5,
    },
    unreadDot: {
        position: 'absolute',
        top: 14,
        right: 14,
        width: 8,
        height: 8,
        borderRadius: 4,
        backgroundColor: COLORS.dot,
    },

    // Empty State Card
    emptyCard: {
        backgroundColor: COLORS.white,
        borderRadius: 14,
        padding: 20,
        marginTop: 10,
        alignItems: 'center',
        shadowColor: COLORS.shadow,
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 6,
        elevation: 1,
        minHeight: 130,
        justifyContent: 'center',
    },
    emptyIcons: {
        flexDirection: 'row',
        alignItems: 'flex-end',
        marginBottom: 14,
        gap: 8,
    },
    emptyIcon: {
        width: 36,
        height: 36,
        borderRadius: 6,
    },
    emptyIconCircle: {
        borderRadius: 18,
        width: 36,
        height: 36,
    },
    emptyIconSm: {
        width: 32,
        height: 28,
        borderRadius: 6,
    },
    emptyText: {
        fontSize: 13,
        color: COLORS.textMuted,
        textAlign: 'center',
        lineHeight: 19,
    },
});