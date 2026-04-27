import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  StatusBar,
  Animated,
  Easing,
  Dimensions,
} from 'react-native';
import { useEffect, useRef } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';

const { width } = Dimensions.get('window');

const COLORS = {
  background: '#EEF0F8',
  primary: '#2351F5',
  primaryDark: '#1A3FD8',
  textDark: '#0D0F1A',
  textMuted: '#8A8FA8',
  white: '#FFFFFF',
  stepActive: '#2351F5',
  stepInactive: '#B8BBC8',
  stepThree: '#F5A623',
  cardBorder: '#E4E6F0',
};

const STEPS = [
  {
    num: 1,
    title: 'Choose Your Tech',
    sub: 'Pick from 50+ career paths',
    circleColor: COLORS.stepActive,
    numColor: COLORS.white,
    accent: COLORS.primary,
  },
  {
    num: 2,
    title: 'AI Curated Journey',
    sub: 'Optimized for job readiness',
    circleColor: COLORS.stepInactive,
    numColor: COLORS.white,
    accent: '#D0D3E0',
  },
  {
    num: 3,
    title: 'Land The Job',
    sub: 'Portfolio-ready projects included',
    circleColor: COLORS.stepThree,
    numColor: COLORS.white,
    accent: COLORS.stepThree,
  },
];

function StepCard({ step, index, animValue }) {
  const translateY = animValue.interpolate({
    inputRange: [0, 1],
    outputRange: [40, 0],
  });
  const opacity = animValue.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 1],
  });

  return (
    <Animated.View
      style={[
        styles.stepCard,
        { transform: [{ translateY }], opacity },
      ]}
    >
      <View style={[styles.stepAccent, { backgroundColor: step.accent }]} />
      <View style={[styles.stepCircle, { backgroundColor: step.circleColor }]}>
        <Text style={[styles.stepNum, { color: step.numColor }]}>
          {step.num}
        </Text>
      </View>
      <View style={styles.stepText}>
        <Text style={styles.stepTitle}>{step.title}</Text>
        <Text style={styles.stepSub}>{step.sub}</Text>
      </View>
    </Animated.View>
  );
}

export default function SplashScreen({ navigation }) {
  const logoAnim = useRef(new Animated.Value(0)).current;
  const headingAnim = useRef(new Animated.Value(0)).current;
  const subAnim = useRef(new Animated.Value(0)).current;
  const stepAnims = useRef(STEPS.map(() => new Animated.Value(0))).current;
  const btnAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const ease = Easing.out(Easing.cubic);

    Animated.sequence([
      Animated.timing(logoAnim, { toValue: 1, duration: 500, easing: ease, useNativeDriver: true }),
      Animated.timing(headingAnim, { toValue: 1, duration: 480, easing: ease, useNativeDriver: true }),
      Animated.timing(subAnim, { toValue: 1, duration: 380, easing: ease, useNativeDriver: true }),
      Animated.stagger(
        100,
        stepAnims.map((a) =>
          Animated.timing(a, { toValue: 1, duration: 380, easing: ease, useNativeDriver: true })
        )
      ),
      Animated.timing(btnAnim, { toValue: 1, duration: 380, easing: ease, useNativeDriver: true }),
    ]).start();
  }, []);

  const logoStyle = {
    opacity: logoAnim,
    transform: [{ translateY: logoAnim.interpolate({ inputRange: [0, 1], outputRange: [-20, 0] }) }],
  };
  const headingStyle = {
    opacity: headingAnim,
    transform: [{ translateY: headingAnim.interpolate({ inputRange: [0, 1], outputRange: [20, 0] }) }],
  };
  const subStyle = {
    opacity: subAnim,
    transform: [{ translateY: subAnim.interpolate({ inputRange: [0, 1], outputRange: [16, 0] }) }],
  };
  const btnStyle = {
    opacity: btnAnim,
    transform: [{ translateY: btnAnim.interpolate({ inputRange: [0, 1], outputRange: [20, 0] }) }],
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.background} />

      <View style={styles.container}>
        {/* Logo */}
        <Animated.View style={[styles.logoWrapper, logoStyle]}>
          <View style={styles.logoBox}>
            <View style={styles.logoLine} />
            <View style={[styles.logoLine, styles.logoLineShort]} />
          </View>
          <Text style={styles.logoLabel}>RoadmapFinder</Text>
        </Animated.View>

        {/* Heading */}
        <Animated.Text style={[styles.heading, headingStyle]}>
          {'From Beginner to\nJob-Ready — Step\nby Step'}
        </Animated.Text>

        {/* Subheading */}
        <Animated.Text style={[styles.subheading, subStyle]}>
          AI-powered guided learning for developers
        </Animated.Text>

        {/* Steps */}
        <View style={styles.stepsWrapper}>
          {STEPS.map((step, i) => (
            <StepCard key={step.num} step={step} index={i} animValue={stepAnims[i]} />
          ))}
        </View>

        {/* CTA Button */}
        <Animated.View style={[styles.btnWrapper, btnStyle]}>
          <TouchableOpacity
            style={styles.btn}
            activeOpacity={0.88}
            onPress={() => navigation.navigate('SignUp')}
          >
            <Text style={styles.btnText}>Find My Roadmap</Text>
          </TouchableOpacity>
        </Animated.View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  container: {
    flex: 1,
    paddingHorizontal: 24,
    paddingTop: 28,
    paddingBottom: 20,
    justifyContent: 'space-between',
  },

  // Logo
  logoWrapper: {
    alignItems: 'center',
    marginBottom: 8,
  },
  logoBox: {
    width: 60,
    height: 60,
    borderRadius: 16,
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'flex-start',
    paddingLeft: 14,
    gap: 8,
    marginBottom: 10,
  },
  logoLine: {
    width: 26,
    height: 4,
    borderRadius: 2,
    backgroundColor: COLORS.white,
  },
  logoLineShort: {
    width: 18,
  },
  logoLabel: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.primary,
    letterSpacing: 0.2,
  },

  // Heading
  heading: {
    fontSize: 32,
    fontWeight: '800',
    color: COLORS.textDark,
    lineHeight: 40,
    textAlign: 'center',
    marginTop: 4,
    marginBottom: 12,
    letterSpacing: -0.5,
  },

  // Subheading
  subheading: {
    fontSize: 15,
    fontWeight: '400',
    color: COLORS.textMuted,
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 28,
    paddingHorizontal: 20,
  },

  // Steps
  stepsWrapper: {
    gap: 12,
    flex: 1,
    justifyContent: 'center',
    marginBottom: 28,
  },
  stepCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    borderRadius: 16,
    paddingVertical: 18,
    paddingHorizontal: 18,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOpacity: 0.04,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 8,
    elevation: 2,
  },
  stepAccent: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: 4,
    borderTopLeftRadius: 16,
    borderBottomLeftRadius: 16,
  },
  stepCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 8,
    marginRight: 14,
  },
  stepNum: {
    fontSize: 16,
    fontWeight: '700',
  },
  stepText: {
    flex: 1,
  },
  stepTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.textDark,
    marginBottom: 3,
    letterSpacing: 0.1,
  },
  stepSub: {
    fontSize: 13,
    fontWeight: '400',
    color: COLORS.textMuted,
    lineHeight: 18,
  },

  // Button
  btnWrapper: {
    marginTop: 4,
  },
  btn: {
    backgroundColor: COLORS.primary,
    borderRadius: 14,
    paddingVertical: 18,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: COLORS.primary,
    shadowOpacity: 0.35,
    shadowOffset: { width: 0, height: 6 },
    shadowRadius: 14,
    elevation: 6,
  },
  btnText: {
    fontSize: 17,
    fontWeight: '700',
    color: COLORS.white,
    letterSpacing: 0.2,
  },
});