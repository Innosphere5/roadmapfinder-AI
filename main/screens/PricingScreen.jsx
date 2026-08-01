import React, { useCallback } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    StatusBar,
    Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

// ─── Design Tokens ─────────────────────────────────────────────────────────────
const COLORS = {
    primary: '#2563EB',
    primaryLight: '#EFF6FF',
    primaryMid: '#BFDBFE',
    bg: '#FFFFFF',
    bgSoft: '#F8FAFF',
    white: '#FFFFFF',
    text: '#111827',
    textSub: '#6B7280',
    textMuted: '#9CA3AF',
    border: '#E5E7EB',
    disabled: '#D1D5DB',
    disabledIcon: '#D1D5DB',
    shadow: '#000',
};

// ─── Feature Row ───────────────────────────────────────────────────────────────
const FeatureRow = ({ label, enabled, desc }) => (
    <View style={styles.featureRow}>
        <View style={[styles.featureIcon, !enabled && styles.featureIconDisabled]}>
            <Ionicons
                name={enabled ? 'checkmark-circle' : 'remove-circle-outline'}
                size={18}
                color={enabled ? COLORS.primary : COLORS.disabledIcon}
            />
        </View>
        <View style={styles.featureTextWrap}>
            {desc ? (
                <>
                    <Text style={[styles.featureLabel, !enabled && styles.featureLabelDisabled]}>
                        {label}
                    </Text>
                    <Text style={styles.featureDesc}>{desc}</Text>
                </>
            ) : (
                <Text style={[styles.featureLabel, !enabled && styles.featureLabelDisabled]}>
                    {label}
                </Text>
            )}
        </View>
    </View>
);

// ─── Plan Card ─────────────────────────────────────────────────────────────────
const PlanCard = ({
    badge,
    badgeStyle,
    tier,
    price,
    period,
    features,
    ctaLabel,
    ctaStyle,
    ctaTextStyle,
    isRecommended,
    containerStyle,
    onPress,           // ✅ FIX: Accept onPress as a prop
    ctaDisabled,
}) => (
    <View style={[styles.planCard, isRecommended && styles.planCardRecommended, containerStyle]}>
        {isRecommended && (
            <View style={styles.recommendedBadgeWrap}>
                <View style={styles.recommendedBadge}>
                    <Text style={styles.recommendedBadgeText}>RECOMMENDED</Text>
                </View>
            </View>
        )}

        <View style={styles.planCardInner}>
            {/* Tier Badge */}
            <View style={[styles.tierBadge, badgeStyle]}>
                <Text style={styles.tierBadgeText}>{badge}</Text>
            </View>

            {/* Tier name */}
            <Text style={styles.tierName}>{tier}</Text>

            {/* Price */}
            <View style={styles.priceRow}>

                <Text style={styles.priceAmount}>{price}</Text>
                <Text style={styles.pricePeriod}>{period}</Text>
            </View>

            {/* Divider */}
            <View style={styles.divider} />

            {/* Features */}
            <View style={styles.featuresWrap}>
                {features.map((f, i) => (
                    <FeatureRow key={i} {...f} />
                ))}
            </View>

            {/* CTA */}
            <TouchableOpacity
                style={[styles.ctaBtn, ctaStyle, ctaDisabled && styles.ctaBtnDisabled]}
                activeOpacity={ctaDisabled ? 1 : 0.85}
                onPress={ctaDisabled ? undefined : onPress}  // ✅ FIX: Use onPress prop
                disabled={ctaDisabled}
                accessibilityRole="button"
                accessibilityLabel={ctaLabel}
                accessibilityState={{ disabled: ctaDisabled }}
            >
                <Text style={[styles.ctaBtnText, ctaTextStyle]}>{ctaLabel}</Text>
            </TouchableOpacity>
        </View>
    </View>
);

// ─── PricingScreen ─────────────────────────────────────────────────────────────
export default function PricingScreen({ navigation }) {

    // ✅ FIX: handleNavigation defined INSIDE the component so it has access to `navigation` prop
    const handleUpgrade = useCallback(() => {
        navigation?.navigate('Generate');
    }, [navigation]);

    const starterFeatures = [
        { label: 'Access to basic roadmaps', enabled: true },
        { label: 'Community support access', enabled: true },
        { label: 'Progress tracking for 1 path', enabled: true },
        { label: 'AI mentor guidance', enabled: false },
    ];

    const proFeatures = [
        {
            label: 'AI mentor access',
            desc: '24/7 personalized guidance and help',
            enabled: true,
        },
        {
            label: 'Full roadmap',
            desc: 'Unlimited access to all advanced paths',
            enabled: true,
        },
        {
            label: 'Assignments + feedback',
            desc: 'Real projects with expert code review',
            enabled: true,
        },
        {
            label: 'Verified Certificates',
            desc: 'Official credentials for your LinkedIn',
            enabled: true,
        },
    ];

    return (
        <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
            <StatusBar barStyle="dark-content" backgroundColor={COLORS.bg} />

            <ScrollView
                style={styles.scroll}
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={false}
            >
                {/* Hero Section */}
                <View style={styles.heroSection}>
                    <Text style={styles.heroTitle}>Choose your path to{'\n'}mastery</Text>
                    <Text style={styles.heroSub}>
                        Join 50,000+ learners who are accelerating their careers with AI-powered structured learning.
                    </Text>
                </View>

                {/* Starter Plan — current plan, CTA disabled */}

                {/* Pro Plan */}
                <PlanCard
                    badge="Starter"
                    badgeStyle={styles.proBadgeBg}
                    tier="Starter"
                    price="299"
                    period="/ per roadmap"
                    features={proFeatures}
                    ctaLabel="Continue"
                    ctaStyle={styles.ctaSolid}
                    ctaTextStyle={styles.ctaSolidText}
                    containerStyle={{ marginTop: 16 }}
                    onPress={handleUpgrade}     // ✅ FIX: Pass navigation handler as prop
                />

                {/* Pro Plan */}
                <PlanCard
                    badge="Professional"
                    badgeStyle={styles.proBadgeBg}
                    tier="Pro"
                    price="599"
                    period="/ unlimited roadmap"
                    features={proFeatures}
                    ctaLabel="Continue"
                    ctaStyle={styles.ctaSolid}
                    ctaTextStyle={styles.ctaSolidText}
                    isRecommended
                    containerStyle={{ marginTop: 16 }}
                    onPress={handleUpgrade}     // ✅ FIX: Pass navigation handler as prop
                />

                <View style={{ height: 32 }} />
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
    scroll: { flex: 1 },
    scrollContent: {
        paddingHorizontal: 20,
        paddingTop: 36,
        paddingBottom: 20,
    },

    // Hero
    heroSection: {
        alignItems: 'center',
        marginBottom: 28,
        paddingHorizontal: 4,
    },
    heroTitle: {
        fontSize: 26,
        fontWeight: '800',
        color: COLORS.text,
        textAlign: 'center',
        lineHeight: 34,
        letterSpacing: -0.5,
        marginBottom: 12,
    },
    heroSub: {
        fontSize: 14,
        color: COLORS.textSub,
        textAlign: 'center',
        lineHeight: 21,
    },

    // Plan Card
    planCard: {
        backgroundColor: COLORS.white,
        borderRadius: 18,
        borderWidth: 1.5,
        borderColor: COLORS.border,
        overflow: 'visible',
        ...Platform.select({
            ios: {
                shadowColor: COLORS.shadow,
                shadowOffset: { width: 0, height: 2 },
                shadowOpacity: 0.06,
                shadowRadius: 8,
            },
            android: {
                elevation: 2,
            },
        }),
    },
    planCardRecommended: {
        borderColor: COLORS.primary,
        borderWidth: 2,
        ...Platform.select({
            ios: {
                shadowColor: COLORS.primary,
                shadowOffset: { width: 0, height: 4 },
                shadowOpacity: 0.15,
                shadowRadius: 12,
            },
            android: {
                elevation: 6,
            },
        }),
    },
    planCardInner: {
        padding: 20,
    },

    // Recommended Badge
    recommendedBadgeWrap: {
        alignItems: 'center',
        marginTop: -14,
        zIndex: 10,
        position: 'relative',
    },
    recommendedBadge: {
        backgroundColor: COLORS.primary,
        borderRadius: 20,
        paddingHorizontal: 16,
        paddingVertical: 5,
        alignSelf: 'center',
    },
    recommendedBadgeText: {
        fontSize: 11,
        fontWeight: '700',
        color: COLORS.white,
        letterSpacing: 1,
    },

    // Tier badge
    tierBadge: {
        alignSelf: 'flex-start',
        borderRadius: 8,
        paddingHorizontal: 10,
        paddingVertical: 4,
        marginBottom: 10,
    },
    starterBadgeBg: {
        backgroundColor: '#F3F4F6',
    },
    proBadgeBg: {
        backgroundColor: COLORS.primaryLight,
    },
    tierBadgeText: {
        fontSize: 12,
        fontWeight: '500',
        color: COLORS.textSub,
    },

    // Tier name
    tierName: {
        fontSize: 28,
        fontWeight: '800',
        color: COLORS.text,
        marginBottom: 4,
        letterSpacing: -0.5,
    },

    // Price
    priceRow: {
        flexDirection: 'row',
        alignItems: 'flex-end',
        marginBottom: 16,
    },
    priceCurrency: {
        fontSize: 20,
        fontWeight: '700',
        color: COLORS.text,
        marginBottom: 4,
        marginRight: 1,
    },
    priceAmount: {
        fontSize: 36,
        fontWeight: '800',
        color: COLORS.text,
        lineHeight: 40,
        letterSpacing: -1,
    },
    pricePeriod: {
        fontSize: 14,
        color: COLORS.textMuted,
        marginBottom: 6,
        marginLeft: 4,
        fontWeight: '400',
    },

    // Divider
    divider: {
        height: 1,
        backgroundColor: COLORS.border,
        marginBottom: 16,
    },

    // Features
    featuresWrap: {
        marginBottom: 20,
        gap: 12,
    },
    featureRow: {
        flexDirection: 'row',
        alignItems: 'flex-start',
    },
    featureIcon: {
        marginRight: 10,
        marginTop: 1,
    },
    featureIconDisabled: {
        opacity: 0.5,
    },
    featureTextWrap: { flex: 1 },
    featureLabel: {
        fontSize: 14,
        fontWeight: '600',
        color: COLORS.text,
        lineHeight: 19,
    },
    featureLabelDisabled: {
        color: COLORS.textMuted,
        fontWeight: '400',
    },
    featureDesc: {
        fontSize: 12.5,
        color: COLORS.textSub,
        lineHeight: 17,
        marginTop: 1,
    },

    // CTA
    ctaBtn: {
        borderRadius: 12,
        paddingVertical: 14,
        alignItems: 'center',
        justifyContent: 'center',
    },
    ctaBtnDisabled: {
        opacity: 0.6,
    },
    ctaOutline: {
        borderWidth: 1.5,
        borderColor: COLORS.border,
        backgroundColor: COLORS.white,
    },
    ctaOutlineText: {
        fontSize: 15,
        fontWeight: '600',
        color: COLORS.textSub,
    },
    ctaSolid: {
        backgroundColor: COLORS.primary,
    },
    ctaSolidText: {
        fontSize: 15,
        fontWeight: '700',
        color: COLORS.white,
        letterSpacing: 0.2,
    },
    ctaBtnText: {
        fontSize: 15,
        fontWeight: '600',
    },
});