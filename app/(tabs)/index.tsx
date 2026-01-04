/**
 * ✨ Reanimated Motion Playground ✨
 *
 * A beautiful, interactive showcase of React Native Reanimated v3 animation
 * patterns. Drop this into any RN project with reanimated + gesture-handler
 * installed and explore 8 rich animation demos in one polished screen.
 *
 * Dependencies:
 *   react-native-reanimated  (v3+)
 *   react-native-gesture-handler
 *
 * Usage:
 *   import AnimationShowcase from './AnimationShowcase';
 *   // Wrap your app root with <GestureHandlerRootView style={{flex:1}}>
 *   <AnimationShowcase />
 */

import React, { useState } from "react";
import {
  Dimensions,
  Pressable,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import Animated, {
  Easing,
  Extrapolation,
  FadeInDown,
  FadeInUp,
  interpolate,
  interpolateColor,
  LinearTransition,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useDerivedValue,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
  ZoomIn,
} from "react-native-reanimated";

const { width: SCREEN_WIDTH } = Dimensions.get("window");
const CARD_WIDTH = SCREEN_WIDTH - 48;

// ─── Color Palette ────────────────────────────────────────────────────────────
const COLORS = {
  bg: "#0B0F1A",
  card: "#141927",
  cardBorder: "#1E2640",
  accent: "#6C5CE7",
  accentLight: "#A29BFE",
  accentGlow: "rgba(108, 92, 231, 0.25)",
  success: "#00CEC9",
  warning: "#FDCB6E",
  danger: "#FF6B6B",
  text: "#E8ECF4",
  textMuted: "#7C8DB5",
  white: "#FFFFFF",
};

// ═══════════════════════════════════════════════════════════════════════════════
// 1. SPRING BALL — tap to launch, spring physics with configurable damping
// ═══════════════════════════════════════════════════════════════════════════════
function SpringBallDemo() {
  const translateY = useSharedValue(0);
  const scale = useSharedValue(1);
  const [damping, setDamping] = useState(8);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }, { scale: scale.value }],
  }));

  const shadowStyle = useAnimatedStyle(() => ({
    opacity: interpolate(
      translateY.value,
      [0, -120],
      [0.6, 0.15],
      Extrapolation.CLAMP
    ),
    transform: [
      {
        scaleX: interpolate(
          translateY.value,
          [0, -120],
          [1, 1.8],
          Extrapolation.CLAMP
        ),
      },
    ],
  }));

  const launch = () => {
    scale.value = withSequence(
      withTiming(0.7, { duration: 100 }),
      withSpring(1, { damping, stiffness: 200 })
    );
    translateY.value = withSequence(
      withTiming(10, { duration: 100 }),
      withSpring(-120, { damping, stiffness: 180, mass: 1.2 }),
      withSpring(0, { damping: damping + 4, stiffness: 120 })
    );
  };

  return (
    <DemoCard
      title="Spring Ball"
      subtitle="Tap to launch • Adjust damping"
      entering={FadeInDown.delay(100).springify()}
    >
      <View style={styles.springContainer}>
        <Animated.View style={[styles.ballShadow, shadowStyle]} />
        <Pressable onPress={launch}>
          <Animated.View style={[styles.ball, animatedStyle]}>
            <Text style={styles.ballEmoji}>🚀</Text>
          </Animated.View>
        </Pressable>
      </View>
      <View style={styles.controlRow}>
        {[5, 8, 14].map((d) => (
          <Pressable
            key={d}
            onPress={() => setDamping(d)}
            style={[styles.chip, damping === d && styles.chipActive]}
          >
            <Text
              style={[styles.chipText, damping === d && styles.chipTextActive]}
            >
              {d === 5 ? "🫧 Bouncy" : d === 8 ? "⚡ Normal" : "🧱 Heavy"}
            </Text>
          </Pressable>
        ))}
      </View>
    </DemoCard>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// 2. GESTURE DRAG — draggable orb with magnetic snap-back
// ═══════════════════════════════════════════════════════════════════════════════
function GestureDragDemo() {
  const x = useSharedValue(0);
  const y = useSharedValue(0);
  const savedX = useSharedValue(0);
  const savedY = useSharedValue(0);
  const isDragging = useSharedValue(false);

  const pan = Gesture.Pan()
    .onStart(() => {
      savedX.value = x.value;
      savedY.value = y.value;
      isDragging.value = true;
    })
    .onUpdate((e) => {
      x.value = savedX.value + e.translationX;
      y.value = savedY.value + e.translationY;
    })
    .onEnd(() => {
      isDragging.value = false;
      x.value = withSpring(0, { damping: 12, stiffness: 120 });
      y.value = withSpring(0, { damping: 12, stiffness: 120 });
    });

  const orbStyle = useAnimatedStyle(() => {
    const dist = Math.sqrt(x.value ** 2 + y.value ** 2);
    return {
      transform: [
        { translateX: x.value },
        { translateY: y.value },
        { scale: isDragging.value ? 1.15 : 1 },
      ],
      shadowOpacity: interpolate(
        dist,
        [0, 150],
        [0.3, 0.8],
        Extrapolation.CLAMP
      ),
      shadowRadius: interpolate(dist, [0, 150], [8, 24], Extrapolation.CLAMP),
    };
  });

  const trailStyle = useAnimatedStyle(() => ({
    opacity: interpolate(
      Math.sqrt(x.value ** 2 + y.value ** 2),
      [0, 80],
      [0, 0.5],
      Extrapolation.CLAMP
    ),
    transform: [{ translateX: x.value * 0.3 }, { translateY: y.value * 0.3 }],
  }));

  return (
    <DemoCard
      title="Magnetic Drag"
      subtitle="Drag the orb • It snaps back"
      entering={FadeInDown.delay(200).springify()}
    >
      <View style={styles.dragArea}>
        <Animated.View style={[styles.orbTrail, trailStyle]} />
        <GestureDetector gesture={pan}>
          <Animated.View style={[styles.orb, orbStyle]}>
            <View style={styles.orbInner} />
          </Animated.View>
        </GestureDetector>
        <View style={styles.dragCrosshair}>
          <View style={styles.crossH} />
          <View style={styles.crossV} />
        </View>
      </View>
    </DemoCard>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// 3. STAGGERED LIST — items enter one-by-one with layout transitions
// ═══════════════════════════════════════════════════════════════════════════════
function StaggeredListDemo() {
  const [items, setItems] = useState(["Design", "Animate", "Ship"]);

  const addItem = () => {
    const words = [
      "Create",
      "Build",
      "Dream",
      "Code",
      "Launch",
      "Craft",
      "Play",
      "Explore",
    ];
    const word = words[Math.floor(Math.random() * words.length)];
    setItems((prev) => [...prev, word]);
  };

  const removeItem = (index: number) => {
    setItems((prev) => prev.filter((_, i) => i !== index));
  };

  return (
    <DemoCard
      title="Staggered Layout"
      subtitle="Add / remove items with transitions"
      entering={FadeInDown.delay(300).springify()}
    >
      <View style={styles.tagCloud}>
        {items.map((item, index) => (
          <Animated.View
            key={`${item}-${index}`}
            entering={ZoomIn.delay(index * 60)
              .springify()
              .damping(14)}
            layout={LinearTransition.springify().damping(16)}
          >
            <Pressable onPress={() => removeItem(index)} style={styles.tag}>
              <Text style={styles.tagText}>{item}</Text>
              <Text style={styles.tagX}>×</Text>
            </Pressable>
          </Animated.View>
        ))}
      </View>
      <Pressable onPress={addItem} style={styles.addBtn}>
        <Text style={styles.addBtnText}>+ Add Item</Text>
      </Pressable>
    </DemoCard>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// 4. FLIP CARD — 3D card flip with front/back
// ═══════════════════════════════════════════════════════════════════════════════
function FlipCardDemo() {
  const isFlipped = useSharedValue(false);

  const frontStyle = useAnimatedStyle(() => {
    const rotation = interpolate(Number(isFlipped.value), [0, 1], [0, 180]);
    return {
      transform: [{ perspective: 800 }, { rotateY: `${rotation}deg` }],
      backfaceVisibility: "hidden" as const,
    };
  });

  const backStyle = useAnimatedStyle(() => {
    const rotation = interpolate(Number(isFlipped.value), [0, 1], [180, 360]);
    return {
      transform: [{ perspective: 800 }, { rotateY: `${rotation}deg` }],
      backfaceVisibility: "hidden" as const,
    };
  });

  const handleFlip = () => {
    isFlipped.value = !isFlipped.value;
  };

  return (
    <DemoCard
      title="3D Flip Card"
      subtitle="Tap to reveal the other side"
      entering={FadeInDown.delay(400).springify()}
    >
      <Pressable onPress={handleFlip} style={styles.flipContainer}>
        <Animated.View style={[styles.flipFace, styles.flipFront, frontStyle]}>
          <Text style={styles.flipEmoji}>🎴</Text>
          <Text style={styles.flipLabel}>Front</Text>
          <Text style={styles.flipHint}>Tap to flip</Text>
        </Animated.View>
        <Animated.View style={[styles.flipFace, styles.flipBack, backStyle]}>
          <Text style={styles.flipEmoji}>✨</Text>
          <Text style={styles.flipLabel}>Back</Text>
          <Text style={styles.flipHint}>Magic revealed!</Text>
        </Animated.View>
      </Pressable>
    </DemoCard>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// 5. COLOR MORPH — animated gradient-like color transitions
// ═══════════════════════════════════════════════════════════════════════════════
function ColorMorphDemo() {
  const progress = useSharedValue(0);

  const palette = [
    COLORS.accent,
    COLORS.success,
    COLORS.warning,
    COLORS.danger,
  ];

  const morphStyle = useAnimatedStyle(() => {
    const bg = interpolateColor(progress.value, [0, 1, 2, 3], palette);
    return { backgroundColor: bg };
  });

  const cycle = () => {
    progress.value = withSequence(
      withTiming(1, { duration: 600, easing: Easing.inOut(Easing.cubic) }),
      withTiming(2, { duration: 600, easing: Easing.inOut(Easing.cubic) }),
      withTiming(3, { duration: 600, easing: Easing.inOut(Easing.cubic) }),
      withTiming(0, { duration: 600, easing: Easing.inOut(Easing.cubic) })
    );
  };

  return (
    <DemoCard
      title="Color Morph"
      subtitle="Tap to cycle through colors"
      entering={FadeInDown.delay(500).springify()}
    >
      <Pressable onPress={cycle}>
        <Animated.View style={[styles.morphBox, morphStyle]}>
          <Text style={styles.morphText}>Tap Me</Text>
        </Animated.View>
      </Pressable>
    </DemoCard>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// 6. PULSE RING — infinite looping pulse animation
// ═══════════════════════════════════════════════════════════════════════════════
function PulseRingDemo() {
  const ring1 = useSharedValue(0);
  const ring2 = useSharedValue(0);
  const ring3 = useSharedValue(0);
  const [active, setActive] = useState(false);

  const startPulse = () => {
    const anim = withRepeat(withTiming(1, { duration: 1500 }), -1, false);
    ring1.value = 0;
    ring2.value = 0;
    ring3.value = 0;
    ring1.value = anim;
    ring2.value = withDelay(400, anim);
    ring3.value = withDelay(800, anim);
    setActive(true);
  };

  const stopPulse = () => {
    ring1.value = withTiming(0);
    ring2.value = withTiming(0);
    ring3.value = withTiming(0);
    setActive(false);
  };

  const makeRingStyle = (sv: Animated.SharedValue<number>) =>
    useAnimatedStyle(() => ({
      opacity: interpolate(sv.value, [0, 1], [0.6, 0], Extrapolation.CLAMP),
      transform: [
        { scale: interpolate(sv.value, [0, 1], [1, 2.5], Extrapolation.CLAMP) },
      ],
    }));

  const r1Style = makeRingStyle(ring1);
  const r2Style = makeRingStyle(ring2);
  const r3Style = makeRingStyle(ring3);

  return (
    <DemoCard
      title="Pulse Rings"
      subtitle="Tap to start / stop the pulse"
      entering={FadeInDown.delay(600).springify()}
    >
      <Pressable
        onPress={active ? stopPulse : startPulse}
        style={styles.pulseArea}
      >
        <Animated.View style={[styles.ring, r1Style]} />
        <Animated.View style={[styles.ring, r2Style]} />
        <Animated.View style={[styles.ring, r3Style]} />
        <View style={[styles.pulseCenter, active && styles.pulseCenterActive]}>
          <Text style={styles.pulseIcon}>{active ? "🔴" : "⚪"}</Text>
        </View>
      </Pressable>
    </DemoCard>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// 7. SHAKE / WIGGLE — error-style shake animation
// ═══════════════════════════════════════════════════════════════════════════════
function ShakeDemo() {
  const translateX = useSharedValue(0);
  const rotation = useSharedValue(0);

  const shakeStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: translateX.value },
      { rotate: `${rotation.value}deg` },
    ],
  }));

  const triggerShake = () => {
    translateX.value = withSequence(
      withTiming(-12, { duration: 50 }),
      withRepeat(withTiming(12, { duration: 80 }), 5, true),
      withTiming(0, { duration: 50 })
    );
    rotation.value = withSequence(
      withTiming(-2, { duration: 50 }),
      withRepeat(withTiming(2, { duration: 80 }), 5, true),
      withTiming(0, { duration: 50 })
    );
  };

  return (
    <DemoCard
      title="Shake & Wiggle"
      subtitle="Tap for an error-style shake"
      entering={FadeInDown.delay(700).springify()}
    >
      <Pressable onPress={triggerShake}>
        <Animated.View style={[styles.shakeBox, shakeStyle]}>
          <Text style={styles.shakeEmoji}>🔐</Text>
          <Text style={styles.shakeText}>Wrong Password!</Text>
        </Animated.View>
      </Pressable>
    </DemoCard>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// 8. ACCORDION — smooth expand / collapse
// ═══════════════════════════════════════════════════════════════════════════════
function AccordionDemo() {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  const faqs = [
    {
      q: "What is Reanimated?",
      a: "A powerful animation library for React Native that runs animations on the native UI thread for 60fps performance.",
    },
    {
      q: "Why shared values?",
      a: "Shared values live on the UI thread, avoiding costly bridge communication and enabling smooth, jank-free animations.",
    },
    {
      q: "What about gestures?",
      a: "Reanimated pairs with react-native-gesture-handler for touch-driven animations like drag, pinch, and swipe.",
    },
  ];

  return (
    <DemoCard
      title="Accordion"
      subtitle="Tap to expand / collapse"
      entering={FadeInDown.delay(800).springify()}
    >
      {faqs.map((faq, i) => (
        <AccordionItem
          key={i}
          title={faq.q}
          isExpanded={openIndex === i}
          onToggle={() => setOpenIndex(openIndex === i ? null : i)}
        >
          <Text style={styles.accordionBody}>{faq.a}</Text>
        </AccordionItem>
      ))}
    </DemoCard>
  );
}

function AccordionItem({
  title,
  children,
  isExpanded,
  onToggle,
}: {
  title: string;
  children: React.ReactNode;
  isExpanded: boolean;
  onToggle: () => void;
}) {
  const height = useSharedValue(0);
  const progress = useDerivedValue(() =>
    withTiming(isExpanded ? 1 : 0, { duration: 300 })
  );

  const bodyStyle = useAnimatedStyle(() => ({
    height: height.value * progress.value,
    opacity: progress.value,
    overflow: "hidden" as const,
  }));

  const chevronStyle = useAnimatedStyle(() => ({
    transform: [
      { rotate: `${interpolate(progress.value, [0, 1], [0, 90])}deg` },
    ],
  }));

  return (
    <View style={styles.accordionItem}>
      <Pressable onPress={onToggle} style={styles.accordionHeader}>
        <Text style={styles.accordionTitle}>{title}</Text>
        <Animated.Text style={[styles.accordionChevron, chevronStyle]}>
          ›
        </Animated.Text>
      </Pressable>
      <Animated.View style={bodyStyle}>
        <View
          onLayout={(e) => {
            height.value = e.nativeEvent.layout.height;
          }}
          style={styles.accordionContent}
        >
          {children}
        </View>
      </Animated.View>
    </View>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// Shared: Demo Card wrapper
// ═══════════════════════════════════════════════════════════════════════════════
function DemoCard({
  title,
  subtitle,
  entering,
  children,
}: {
  title: string;
  subtitle: string;
  entering?: any;
  children: React.ReactNode;
}) {
  return (
    <Animated.View style={styles.card} entering={entering}>
      <Text style={styles.cardTitle}>{title}</Text>
      <Text style={styles.cardSubtitle}>{subtitle}</Text>
      <View style={styles.cardBody}>{children}</View>
    </Animated.View>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// MAIN SCREEN — Collapsing Header + all demos
// ═══════════════════════════════════════════════════════════════════════════════
export default function AnimationShowcase() {
  const scrollY = useSharedValue(0);
  const scrollHandler = useAnimatedScrollHandler({
    onScroll: (e) => {
      scrollY.value = e.contentOffset.y;
    },
  });

  const HEADER_MAX = 140;
  const HEADER_MIN = 64;

  const headerStyle = useAnimatedStyle(() => ({
    height: interpolate(
      scrollY.value,
      [0, HEADER_MAX - HEADER_MIN],
      [HEADER_MAX, HEADER_MIN],
      Extrapolation.CLAMP
    ),
  }));

  const titleStyle = useAnimatedStyle(() => ({
    fontSize: interpolate(
      scrollY.value,
      [0, HEADER_MAX - HEADER_MIN],
      [28, 18],
      Extrapolation.CLAMP
    ),
    opacity: interpolate(scrollY.value, [0, 40], [1, 0.9], Extrapolation.CLAMP),
  }));

  const subtitleStyle = useAnimatedStyle(() => ({
    opacity: interpolate(scrollY.value, [0, 50], [1, 0], Extrapolation.CLAMP),
    transform: [
      {
        translateY: interpolate(
          scrollY.value,
          [0, 50],
          [0, -10],
          Extrapolation.CLAMP
        ),
      },
    ],
  }));

  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" />

      {/* Collapsing Header */}
      <Animated.View style={[styles.header, headerStyle]}>
        <Animated.Text style={[styles.headerTitle, titleStyle]}>
          ✦ Motion Playground
        </Animated.Text>
        <Animated.Text style={[styles.headerSubtitle, subtitleStyle]}>
          Reanimated v3 · 8 interactive demos
        </Animated.Text>
      </Animated.View>

      {/* Scrollable Demo Cards */}
      <Animated.ScrollView
        onScroll={scrollHandler}
        scrollEventThrottle={16}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <SpringBallDemo />
        <GestureDragDemo />
        <StaggeredListDemo />
        <FlipCardDemo />
        <ColorMorphDemo />
        <PulseRingDemo />
        <ShakeDemo />
        <AccordionDemo />

        <Animated.View entering={FadeInUp.delay(900)} style={styles.footer}>
          <Text style={styles.footerText}>
            Built with react-native-reanimated 🎉
          </Text>
        </Animated.View>
      </Animated.ScrollView>
    </View>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// STYLES
// ═══════════════════════════════════════════════════════════════════════════════
const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: COLORS.bg,
  },

  // Header
  header: {
    backgroundColor: COLORS.bg,
    justifyContent: "flex-end",
    paddingHorizontal: 24,
    paddingBottom: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: COLORS.cardBorder,
    zIndex: 10,
  },
  headerTitle: {
    color: COLORS.white,
    fontWeight: "800",
    letterSpacing: -0.5,
  },
  headerSubtitle: {
    color: COLORS.textMuted,
    fontSize: 13,
    marginTop: 2,
  },

  scrollContent: {
    padding: 24,
    paddingBottom: 80,
    gap: 20,
  },

  // Card
  card: {
    backgroundColor: COLORS.card,
    borderRadius: 20,
    padding: 20,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
  },
  cardTitle: {
    color: COLORS.white,
    fontSize: 18,
    fontWeight: "700",
    letterSpacing: -0.3,
  },
  cardSubtitle: {
    color: COLORS.textMuted,
    fontSize: 12,
    marginTop: 2,
    marginBottom: 16,
  },
  cardBody: {
    alignItems: "center",
  },

  // 1. Spring Ball
  springContainer: {
    height: 160,
    alignItems: "center",
    justifyContent: "flex-end",
    width: "100%",
  },
  ball: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: COLORS.accent,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: COLORS.accent,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 12,
    elevation: 8,
  },
  ballEmoji: { fontSize: 24 },
  ballShadow: {
    position: "absolute",
    bottom: -6,
    width: 40,
    height: 10,
    borderRadius: 5,
    backgroundColor: "rgba(108, 92, 231, 0.3)",
  },
  controlRow: {
    flexDirection: "row",
    gap: 8,
    marginTop: 16,
  },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
  },
  chipActive: {
    borderColor: COLORS.accent,
    backgroundColor: COLORS.accentGlow,
  },
  chipText: { color: COLORS.textMuted, fontSize: 12 },
  chipTextActive: { color: COLORS.accentLight },

  // 2. Gesture Drag
  dragArea: {
    width: "100%",
    height: 180,
    alignItems: "center",
    justifyContent: "center",
  },
  orb: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: COLORS.success,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: COLORS.success,
    shadowOffset: { width: 0, height: 0 },
    elevation: 10,
    zIndex: 2,
  },
  orbInner: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: "rgba(255,255,255,0.3)",
  },
  orbTrail: {
    position: "absolute",
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: "rgba(0, 206, 201, 0.2)",
  },
  dragCrosshair: {
    position: "absolute",
    width: 120,
    height: 120,
    alignItems: "center",
    justifyContent: "center",
  },
  crossH: {
    position: "absolute",
    width: 120,
    height: StyleSheet.hairlineWidth,
    backgroundColor: "rgba(124,141,181,0.2)",
  },
  crossV: {
    position: "absolute",
    height: 120,
    width: StyleSheet.hairlineWidth,
    backgroundColor: "rgba(124,141,181,0.2)",
  },

  // 3. Staggered List
  tagCloud: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    width: "100%",
    marginBottom: 12,
  },
  tag: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: COLORS.accentGlow,
    borderWidth: 1,
    borderColor: "rgba(108,92,231,0.3)",
  },
  tagText: { color: COLORS.accentLight, fontSize: 13, fontWeight: "600" },
  tagX: { color: COLORS.textMuted, fontSize: 16, fontWeight: "300" },
  addBtn: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: COLORS.accent,
    borderStyle: "dashed",
  },
  addBtnText: { color: COLORS.accent, fontSize: 13, fontWeight: "600" },

  // 4. Flip Card
  flipContainer: {
    width: 200,
    height: 140,
  },
  flipFace: {
    position: "absolute",
    width: 200,
    height: 140,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
  },
  flipFront: {
    backgroundColor: COLORS.accent,
  },
  flipBack: {
    backgroundColor: COLORS.success,
  },
  flipEmoji: { fontSize: 32 },
  flipLabel: { color: COLORS.white, fontSize: 16, fontWeight: "700" },
  flipHint: { color: "rgba(255,255,255,0.6)", fontSize: 11 },

  // 5. Color Morph
  morphBox: {
    width: CARD_WIDTH - 40,
    height: 80,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  morphText: {
    color: COLORS.white,
    fontSize: 16,
    fontWeight: "700",
    textShadowColor: "rgba(0,0,0,0.3)",
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 4,
  },

  // 6. Pulse
  pulseArea: {
    width: 160,
    height: 160,
    alignItems: "center",
    justifyContent: "center",
  },
  ring: {
    position: "absolute",
    width: 60,
    height: 60,
    borderRadius: 30,
    borderWidth: 2,
    borderColor: COLORS.danger,
  },
  pulseCenter: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: COLORS.card,
    borderWidth: 2,
    borderColor: COLORS.cardBorder,
    alignItems: "center",
    justifyContent: "center",
  },
  pulseCenterActive: {
    borderColor: COLORS.danger,
  },
  pulseIcon: { fontSize: 18 },

  // 7. Shake
  shakeBox: {
    width: CARD_WIDTH - 40,
    paddingVertical: 16,
    paddingHorizontal: 20,
    borderRadius: 14,
    backgroundColor: "rgba(255, 107, 107, 0.12)",
    borderWidth: 1,
    borderColor: "rgba(255, 107, 107, 0.3)",
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  shakeEmoji: { fontSize: 22 },
  shakeText: { color: COLORS.danger, fontSize: 14, fontWeight: "600" },

  // 8. Accordion
  accordionItem: {
    width: "100%",
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: COLORS.cardBorder,
  },
  accordionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 14,
  },
  accordionTitle: {
    color: COLORS.text,
    fontSize: 14,
    fontWeight: "600",
    flex: 1,
  },
  accordionChevron: {
    color: COLORS.textMuted,
    fontSize: 20,
    fontWeight: "300",
  },
  accordionContent: { position: "absolute", width: "100%", paddingBottom: 14 },
  accordionBody: { color: COLORS.textMuted, fontSize: 13, lineHeight: 20 },

  // Footer
  footer: {
    alignItems: "center",
    paddingVertical: 20,
  },
  footerText: { color: COLORS.textMuted, fontSize: 12 },
});
