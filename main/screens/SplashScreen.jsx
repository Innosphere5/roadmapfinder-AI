import React, { useEffect, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  Image,
  TouchableOpacity,
  ScrollView,
  Dimensions,
  Animated,
  StatusBar,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons, MaterialCommunityIcons, FontAwesome5, Feather } from "@expo/vector-icons";

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get("window");
const isSmallDevice = SCREEN_HEIGHT < 700;

export default function SplashScreen({ navigation }) {
  // Animations
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideUpAnim = useRef(new Animated.Value(30)).current;
  const card1Anim = useRef(new Animated.Value(0)).current;
  const card2Anim = useRef(new Animated.Value(0)).current;
  const card3Anim = useRef(new Animated.Value(0)).current;
  const statsAnim = useRef(new Animated.Value(0)).current;
  const buttonAnim = useRef(new Animated.Value(0)).current;
  const pathAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.sequence([
      // Logo + headline fade in
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 600,
          useNativeDriver: true,
        }),
        Animated.timing(slideUpAnim, {
          toValue: 0,
          duration: 600,
          useNativeDriver: true,
        }),
      ]),
      // Path animation
      Animated.timing(pathAnim, {
        toValue: 1,
        duration: 400,
        useNativeDriver: true,
      }),
      // Cards stagger in
      Animated.stagger(150, [
        Animated.spring(card1Anim, {
          toValue: 1,
          tension: 50,
          friction: 7,
          useNativeDriver: true,
        }),
        Animated.spring(card2Anim, {
          toValue: 1,
          tension: 50,
          friction: 7,
          useNativeDriver: true,
        }),
        Animated.spring(card3Anim, {
          toValue: 1,
          tension: 50,
          friction: 7,
          useNativeDriver: true,
        }),
      ]),
      // Stats + button
      Animated.parallel([
        Animated.timing(statsAnim, {
          toValue: 1,
          duration: 500,
          useNativeDriver: true,
        }),
        Animated.timing(buttonAnim, {
          toValue: 1,
          duration: 500,
          useNativeDriver: true,
        }),
      ]),
    ]).start();
  }, []);

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#F8FAFC" />
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        bounces={false}
      >
        {/* Background decorative dots */}
        <View style={styles.bgDotsContainer}>
          <View style={[styles.bgDot, { top: 120, left: 30, opacity: 0.3 }]} />
          <View style={[styles.bgDot, { top: 200, right: 50, opacity: 0.2 }]} />
          <View style={[styles.bgDot, { top: 350, left: 60, opacity: 0.15 }]} />
          <View style={[styles.bgDot, { top: 500, right: 30, opacity: 0.25 }]} />
        </View>

        {/* LOGO */}
        <Animated.View
          style={[
            styles.logoContainer,
            {
              opacity: fadeAnim,
              transform: [{ translateY: slideUpAnim }],
            },
          ]}
        >
          <Image
            source={require("../../assets/logo.png")}
            style={styles.logo}
          />
        </Animated.View>

        {/* HEADLINE */}
        <Animated.View
          style={[
            styles.header,
            {
              opacity: fadeAnim,
              transform: [{ translateY: slideUpAnim }],
            },
          ]}
        >
          <Text style={styles.title}>
            From Beginner to{" "}Job-Ready{"\n"}
            <Text style={styles.highlight}>Step by Step.</Text>
          </Text>

          <Text style={styles.subtitle}>
            AI-powered roadmaps, curated resources{"\n"}and projects to
            accelerate your tech career.
          </Text>
        </Animated.View>

        {/* ROADMAP VISUAL - Staggered Cards with Curved Path */}
        <View style={styles.roadmapSection}>
          {/* Curved connecting path decoration */}
          <Animated.View style={[styles.curvedPathContainer, { opacity: pathAnim }]}>
            {/* Path segment 1 → 2 */}
            <View style={styles.pathLine1} />
            <View style={styles.pathDot1} />
            <View style={styles.pathLine2} />
            <View style={styles.pathDot2} />
            {/* Decorative arrow at top right */}
            <View style={styles.decorativeArrow}>
              <Ionicons name="play" size={28} color="#2563EB" />
            </View>
          </Animated.View>

          {/* Card 03 - Top Right */}
          <Animated.View
            style={[
              styles.stepCardWrapper,
              styles.card3Position,
              {
                opacity: card3Anim,
                transform: [
                  {
                    scale: card3Anim.interpolate({
                      inputRange: [0, 1],
                      outputRange: [0.5, 1],
                    }),
                  },
                ],
              },
            ]}
          >
            <View style={styles.stepCard}>
              <View style={[styles.stepIconBg, { backgroundColor: "#FFF3E0" }]}>
                <MaterialCommunityIcons
                  name="briefcase-check-outline"
                  size={20}
                  color="#F57C00"
                />
              </View>
              <Text style={[styles.stepNumber, { color: "#F57C00" }]}>03</Text>
              <Text style={styles.stepText}>Land The Job</Text>
            </View>
          </Animated.View>

          {/* Card 02 - Center */}
          <Animated.View
            style={[
              styles.stepCardWrapper,
              styles.card2Position,
              {
                opacity: card2Anim,
                transform: [
                  {
                    scale: card2Anim.interpolate({
                      inputRange: [0, 1],
                      outputRange: [0.5, 1],
                    }),
                  },
                ],
              },
            ]}
          >
            <View style={styles.stepCard}>
              <View style={[styles.stepIconBg, { backgroundColor: "#E8F5E9" }]}>
                <MaterialCommunityIcons
                  name="creation"
                  size={20}
                  color="#43A047"
                />
              </View>
              <Text style={[styles.stepNumber, { color: "#43A047" }]}>02</Text>
              <Text style={styles.stepText}>AI Curated{"\n"}Journey</Text>
            </View>
          </Animated.View>

          {/* Card 01 - Bottom Left */}
          <Animated.View
            style={[
              styles.stepCardWrapper,
              styles.card1Position,
              {
                opacity: card1Anim,
                transform: [
                  {
                    scale: card1Anim.interpolate({
                      inputRange: [0, 1],
                      outputRange: [0.5, 1],
                    }),
                  },
                ],
              },
            ]}
          >
            <View style={styles.stepCard}>
              <View style={[styles.stepIconBg, { backgroundColor: "#E3F2FD" }]}>
                <Ionicons
                  name="checkmark-circle-outline"
                  size={20}
                  color="#2563EB"
                />
              </View>
              <Text style={[styles.stepNumber, { color: "#2563EB" }]}>01</Text>
              <Text style={styles.stepText}>Choose{"\n"}Your Tech</Text>
            </View>
          </Animated.View>
        </View>

        {/* TRUST SECTION */}
        <Animated.View style={[styles.trustSection, { opacity: statsAnim }]}>
          {/* Stats Row */}
          <View style={styles.statsRow}>
            <StatItem
              icon={
                <Ionicons name="shield-checkmark" size={22} color="#2563EB" />
              }
              iconBg="#EBF2FF"
              value="Trusted by"
              label="10K+ Learners"
            />
            <StatItem
              icon={<Ionicons name="star" size={22} color="#F59E0B" />}
              iconBg="#FFF8E1"
              value="4.8/5"
              label="User Rating"
            />
            <StatItem
              icon={
                <Ionicons name="people" size={22} color="#2563EB" />
              }
              iconBg="#EBF2FF"
              value="50+"
              label="Career Paths"
            />
            <StatItem
              icon={
                <MaterialCommunityIcons
                  name="target"
                  size={22}
                  color="#EF4444"
                />
              }
              iconBg="#FEE2E2"
              value="95%"
              label="Job Readiness"
            />
          </View>

          {/* Loved by section */}
          <Text style={styles.lovedText}>Loved by developers from</Text>

          <View style={styles.logoRow}>
            <CompanyLogo
              icon={<FontAwesome5 name="microsoft" size={18} color="#0078D4" />}
              name="Microsoft"
            />
            <CompanyLogo
              icon={<FontAwesome5 name="amazon" size={18} color="#FF9900" />}
              name="Amazon"
            />
            <CompanyLogo
              icon={<FontAwesome5 name="stripe-s" size={18} color="#635BFF" />}
              name="Stripe"
            />
            <CompanyLogo
              icon={<FontAwesome5 name="slack" size={18} color="#E01E5A" />}
              name="Slack"
            />
            <CompanyLogo
              icon={<FontAwesome5 name="github" size={18} color="#24292E" />}
              name="GitHub"
            />
            <CompanyLogo
              icon={<MaterialCommunityIcons name="alpha-n-box" size={20} color="#000" />}
              name="Notion"
            />
          </View>
        </Animated.View>

        {/* CTA BUTTON */}
        <Animated.View
          style={[
            styles.buttonWrapper,
            {
              opacity: buttonAnim,
              transform: [
                {
                  translateY: buttonAnim.interpolate({
                    inputRange: [0, 1],
                    outputRange: [20, 0],
                  }),
                },
              ],
            },
          ]}
        >
          <TouchableOpacity
            activeOpacity={0.85}
            onPress={() => navigation?.navigate("SignIn")}
          >
            <LinearGradient
              colors={["#2563EB", "#1D4ED8"]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.button}
            >
              <Text style={styles.buttonText}>Find My Roadmap</Text>
              <View style={styles.buttonArrowBg}>
                <Ionicons name="arrow-forward" size={18} color="#2563EB" />
              </View>
            </LinearGradient>
          </TouchableOpacity>
        </Animated.View>

        {/* FOOTER */}
        <Animated.View style={[styles.footerRow, { opacity: buttonAnim }]}>
          <Feather name="lock" size={13} color="#94A3B8" />
          <Text style={styles.footerText}>No credit card required</Text>
        </Animated.View>
      </ScrollView>
    </View>
  );
}

// --- Sub-components ---

const StatItem = ({ icon, iconBg, value, label }) => (
  <View style={styles.statItem}>
    <View style={[styles.statIconBg, { backgroundColor: iconBg }]}>{icon}</View>
    <Text style={styles.statValue}>{value}</Text>
    <Text style={styles.statLabel}>{label}</Text>
  </View>
);

const CompanyLogo = ({ icon, name }) => (
  <View style={styles.companyItem}>
    {icon}
    <Text style={styles.companyName}>{name}</Text>
  </View>
);

// --- Styles ---

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F8FAFC",
  },

  scrollContent: {
    paddingHorizontal: 20,
    paddingBottom: 20,
    paddingTop: isSmallDevice ? 20 : 30,
  },

  // Background decorations
  bgDotsContainer: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  bgDot: {
    position: "absolute",
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: "#CBD5E1",
  },

  // Logo
  logoContainer: {
    alignItems: "center",
    marginTop: isSmallDevice ? 0 : 5,
    marginBottom: 5,
  },

  logo: {
    width: isSmallDevice ? 65 : 75,
    height: isSmallDevice ? 65 : 75,
    resizeMode: "contain",
  },

  // Header
  header: {
    marginTop: 0,
    alignItems: "center",
  },

  title: {
    fontSize: isSmallDevice ? 22 : 26,
    fontWeight: "800",
    textAlign: "center",
    color: "#0F172A",
    lineHeight: isSmallDevice ? 28 : 34,
    letterSpacing: -0.5,
  },

  highlight: {
    color: "#2563EB",
    fontSize: isSmallDevice ? 22 : 26,
    fontWeight: "800",
  },

  subtitle: {
    marginTop: 6,
    fontSize: isSmallDevice ? 11 : 12,
    textAlign: "center",
    color: "#64748B",
    lineHeight: isSmallDevice ? 16 : 18,
    paddingHorizontal: 10,
  },

  // Roadmap visual section
  roadmapSection: {
    height: isSmallDevice ? 170 : 210,
    marginTop: isSmallDevice ? 8 : 12,
    position: "relative",
  },

  // Curved path decorations
  curvedPathContainer: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },

  pathLine1: {
    position: "absolute",
    top: isSmallDevice ? 130 : 160,
    left: 80,
    width: 70,
    height: 2,
    backgroundColor: "#E2E8F0",
    transform: [{ rotate: "-40deg" }],
  },

  pathDot1: {
    position: "absolute",
    top: isSmallDevice ? 115 : 135,
    left: 130,
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: "#CBD5E1",
  },

  pathLine2: {
    position: "absolute",
    top: isSmallDevice ? 80 : 100,
    left: 170,
    width: 70,
    height: 2,
    backgroundColor: "#E2E8F0",
    transform: [{ rotate: "-40deg" }],
  },

  pathDot2: {
    position: "absolute",
    top: isSmallDevice ? 55 : 75,
    left: 230,
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: "#CBD5E1",
  },

  decorativeArrow: {
    position: "absolute",
    top: isSmallDevice ? 15 : 25,
    right: 15,
    opacity: 0.5,
    transform: [{ rotate: "-30deg" }],
  },

  // Step cards
  stepCardWrapper: {
    position: "absolute",
  },

  card1Position: {
    bottom: 5,
    left: 10,
  },

  card2Position: {
    bottom: isSmallDevice ? 50 : 65,
    left: SCREEN_WIDTH / 2 - 60,
  },

  card3Position: {
    top: isSmallDevice ? 5 : 10,
    right: 15,
  },

  stepCard: {
    width: 90,
    backgroundColor: "#FFFFFF",
    paddingVertical: 8,
    paddingHorizontal: 6,
    borderRadius: 14,
    alignItems: "center",
    shadowColor: "#1E293B",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 4,
    borderWidth: 1,
    borderColor: "#F1F5F9",
  },

  stepIconBg: {
    width: 32,
    height: 32,
    borderRadius: 10,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 4,
  },

  stepNumber: {
    fontSize: 11,
    fontWeight: "800",
    marginBottom: 2,
  },

  stepText: {
    fontSize: 10,
    textAlign: "center",
    color: "#334155",
    fontWeight: "600",
    lineHeight: 12,
  },

  // Trust section
  trustSection: {
    marginTop: isSmallDevice ? 4 : 8,
  },

  statsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: isSmallDevice ? 8 : 12,
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    paddingVertical: 10,
    paddingHorizontal: 8,
    shadowColor: "#1E293B",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 12,
    elevation: 3,
    borderWidth: 1,
    borderColor: "#F1F5F9",
  },

  statItem: {
    alignItems: "center",
    flex: 1,
  },

  statIconBg: {
    width: 28,
    height: 28,
    borderRadius: 8,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 4,
  },

  statValue: {
    fontSize: 11,
    fontWeight: "800",
    color: "#0F172A",
    textAlign: "center",
  },

  statLabel: {
    fontSize: 9,
    color: "#64748B",
    textAlign: "center",
    marginTop: 2,
    fontWeight: "500",
  },

  // Loved by section
  lovedText: {
    fontSize: 10,
    textAlign: "center",
    color: "#94A3B8",
    marginBottom: 6,
    fontWeight: "500",
  },

  logoRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 6,
    marginBottom: 6,
  },

  companyItem: {
    alignItems: "center",
    width: (SCREEN_WIDTH - 60) / 6,
  },

  companyName: {
    fontSize: 8,
    color: "#64748B",
    marginTop: 3,
    fontWeight: "500",
  },

  // CTA Button
  buttonWrapper: {
    marginTop: isSmallDevice ? 8 : 12,
  },

  button: {
    borderRadius: 14,
    paddingVertical: isSmallDevice ? 12 : 14,
    paddingHorizontal: 20,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },

  buttonText: {
    color: "#FFFFFF",
    fontSize: 17,
    fontWeight: "700",
    marginRight: 12,
    letterSpacing: 0.3,
  },

  buttonArrowBg: {
    width: 30,
    height: 30,
    borderRadius: 10,
    backgroundColor: "#FFFFFF",
    justifyContent: "center",
    alignItems: "center",
  },

  // Footer
  footerRow: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginTop: isSmallDevice ? 6 : 8,
    gap: 4,
    paddingBottom: 4,
  },

  footerText: {
    fontSize: 12,
    color: "#94A3B8",
    fontWeight: "500",
  },
});