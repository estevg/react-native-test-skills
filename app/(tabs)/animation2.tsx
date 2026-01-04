import React from "react";
import { Image, StyleSheet, useWindowDimensions, View } from "react-native";
import {
  Gesture,
  GestureDetector,
  GestureHandlerRootView,
} from "react-native-gesture-handler";
import Animated, {
  Extrapolation,
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from "react-native-reanimated";

// ============================================================================
// CONSTANTS & CONFIG
// ============================================================================

const COLS = 6;
const ROWS = 10;
// Dimensions are computed at runtime

// Spring config for snapping
const SPRING_CONFIG = {
  mass: 0.6,
  damping: 16,
  stiffness: 130,
  overshootClamping: false,
};

// Generate Grid Data with Images
interface CardItem {
  id: string;
  imageUri: string;
  row: number;
  col: number;
}

// Curated list of high-quality vertical images from Unsplash/Pexels
const BASE_IMAGES = [
  "https://images.pexels.com/photos/799443/pexels-photo-799443.jpeg?auto=compress&cs=tinysrgb&w=800",
  "https://images.pexels.com/photos/1366919/pexels-photo-1366919.jpeg?auto=compress&cs=tinysrgb&w=800",
  "https://images.pexels.com/photos/2033343/pexels-photo-2033343.jpeg?auto=compress&cs=tinysrgb&w=800",
  "https://images.pexels.com/photos/1408221/pexels-photo-1408221.jpeg?auto=compress&cs=tinysrgb&w=800",
  "https://images.pexels.com/photos/2166711/pexels-photo-2166711.jpeg?auto=compress&cs=tinysrgb&w=800",
  "https://images.pexels.com/photos/3225517/pexels-photo-3225517.jpeg?auto=compress&cs=tinysrgb&w=800",
  "https://images.pexels.com/photos/3408744/pexels-photo-3408744.jpeg?auto=compress&cs=tinysrgb&w=800",
  "https://images.pexels.com/photos/572897/pexels-photo-572897.jpeg?auto=compress&cs=tinysrgb&w=800",
  "https://images.pexels.com/photos/3244513/pexels-photo-3244513.jpeg?auto=compress&cs=tinysrgb&w=800",
  "https://images.pexels.com/photos/3560168/pexels-photo-3560168.jpeg?auto=compress&cs=tinysrgb&w=800",
  "https://images.pexels.com/photos/167699/pexels-photo-167699.jpeg?auto=compress&cs=tinysrgb&w=800",
  "https://images.pexels.com/photos/1237119/pexels-photo-1237119.jpeg?auto=compress&cs=tinysrgb&w=800",
];

const ITEMS: CardItem[] = Array.from({ length: ROWS * COLS }).map((_, i) => {
  const row = Math.floor(i / COLS);
  const col = i % COLS;
  // Cycle through images
  const imageUri = BASE_IMAGES[i % BASE_IMAGES.length];

  return {
    id: `item-${i}`,
    imageUri,
    row,
    col,
  };
});

// ============================================================================
// COMPONENT
// ============================================================================

export default function DraggableGridScreen() {
  const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = useWindowDimensions();

  // Responsive Dimensions
  const CARD_WIDTH = SCREEN_WIDTH * 0.65;
  const CARD_HEIGHT = CARD_WIDTH * 1.4;
  const GAP = 24;

  const CELL_WIDTH = CARD_WIDTH + GAP;
  const CELL_HEIGHT = CARD_HEIGHT + GAP;

  // Center coordinates
  const CENTER_X = SCREEN_WIDTH / 2;
  const CENTER_Y = SCREEN_HEIGHT / 2;

  // Initial center position (centered at col=1, row=1 approx)
  const INITIAL_COL = 1;
  const INITIAL_ROW = 1;
  const INITIAL_X =
    SCREEN_WIDTH / 2 - CARD_WIDTH / 2 - INITIAL_COL * CELL_WIDTH;
  const INITIAL_Y =
    SCREEN_HEIGHT / 2 - CARD_HEIGHT / 2 - INITIAL_ROW * CELL_HEIGHT;

  // Shared Values
  const translateX = useSharedValue(INITIAL_X);
  const translateY = useSharedValue(INITIAL_Y);
  const contextX = useSharedValue(0);
  const contextY = useSharedValue(0);

  // Gesture Handler
  const panGesture = Gesture.Pan()
    .onStart(() => {
      contextX.value = translateX.value;
      contextY.value = translateY.value;
    })
    .onUpdate((event) => {
      translateX.value = contextX.value + event.translationX;
      translateY.value = contextY.value + event.translationY;
    })
    .onEnd((event) => {
      const targetX = translateX.value + event.velocityX * 0.15;
      const targetY = translateY.value + event.velocityY * 0.15;

      const rawCol = (SCREEN_WIDTH / 2 - CARD_WIDTH / 2 - targetX) / CELL_WIDTH;
      const clampedCol = Math.max(0, Math.min(Math.round(rawCol), COLS - 1));

      const rawRow =
        (SCREEN_HEIGHT / 2 - CARD_HEIGHT / 2 - targetY) / CELL_HEIGHT;
      const clampedRow = Math.max(0, Math.min(Math.round(rawRow), ROWS - 1));

      const snapX = SCREEN_WIDTH / 2 - CARD_WIDTH / 2 - clampedCol * CELL_WIDTH;
      const snapY =
        SCREEN_HEIGHT / 2 - CARD_HEIGHT / 2 - clampedRow * CELL_HEIGHT;

      translateX.value = withSpring(snapX, SPRING_CONFIG);
      translateY.value = withSpring(snapY, SPRING_CONFIG);
    });

  // Derived style for container translation
  const containerStyle = useAnimatedStyle(() => {
    return {
      transform: [
        { translateX: translateX.value },
        { translateY: translateY.value },
      ],
    };
  });

  return (
    <GestureHandlerRootView style={styles.container}>
      {/* Blurred Background Layer */}
      <WallpaperBackground
        items={ITEMS}
        translateX={translateX}
        translateY={translateY}
        centerX={CENTER_X}
        centerY={CENTER_Y}
        cellWidth={CELL_WIDTH}
        cellHeight={CELL_HEIGHT}
        cardWidth={CARD_WIDTH}
        cardHeight={CARD_HEIGHT}
      />

      <GestureDetector gesture={panGesture}>
        <Animated.View style={styles.contentContainer}>
          <Animated.View style={containerStyle}>
            {ITEMS.map((item) => (
              <GridCard
                key={item.id}
                item={item}
                translateX={translateX}
                translateY={translateY}
                centerX={CENTER_X}
                centerY={CENTER_Y}
                cardWidth={CARD_WIDTH}
                cardHeight={CARD_HEIGHT}
                cellWidth={CELL_WIDTH}
                cellHeight={CELL_HEIGHT}
              />
            ))}
          </Animated.View>
        </Animated.View>
      </GestureDetector>
    </GestureHandlerRootView>
  );
}

// ============================================================================
// SUB-COMPONENTS
// ============================================================================

interface WallpaperProps {
  items: CardItem[];
  translateX: Animated.SharedValue<number>;
  translateY: Animated.SharedValue<number>;
  centerX: number;
  centerY: number;
  cellWidth: number;
  cellHeight: number;
  cardWidth: number;
  cardHeight: number;
}

function WallpaperBackground({
  items,
  translateX,
  translateY,
  centerX,
  centerY,
  cellWidth,
  cellHeight,
  cardWidth,
  cardHeight,
}: WallpaperProps) {
  return (
    <View style={StyleSheet.absoluteFill}>
      {items.map((item) => (
        <AnimatedBackgroundItem
          key={`bg-${item.id}`}
          item={item}
          translateX={translateX}
          translateY={translateY}
          centerX={centerX}
          centerY={centerY}
          cellWidth={cellWidth}
          cellHeight={cellHeight}
          cardWidth={cardWidth}
          cardHeight={cardHeight}
        />
      ))}
      <View style={styles.darkOverlay} />
    </View>
  );
}

interface AnimatedBackgroundItemProps extends WallpaperProps {
  item: CardItem;
}

// Omit 'items' from props here as we are dealing with single item
function AnimatedBackgroundItem({
  item,
  translateX,
  translateY,
  centerX,
  centerY,
  cellWidth,
  cellHeight,
  cardWidth,
  cardHeight,
}: Omit<AnimatedBackgroundItemProps, "items">) {
  // Position logic same as card
  const itemX = item.col * cellWidth;
  const itemY = item.row * cellHeight;

  const animatedStyle = useAnimatedStyle(() => {
    const globalX = translateX.value + itemX + cardWidth / 2;
    const globalY = translateY.value + itemY + cardHeight / 2;

    const distX = Math.abs(globalX - centerX);
    const distY = Math.abs(globalY - centerY);
    const distance = Math.sqrt(distX * distX + distY * distY);

    // Opacity based on distance to center
    // Only the nearest item shows its background

    const threshold = cardWidth * 0.6;
    const opacity = interpolate(
      distance,
      [0, threshold],
      [1, 0],
      Extrapolation.CLAMP
    );

    return {
      opacity: withTiming(opacity, { duration: 100 }),
    };
  });

  return (
    <Animated.View style={[StyleSheet.absoluteFill, animatedStyle]}>
      <Image
        source={{ uri: item.imageUri }}
        style={styles.backgroundImage}
        blurRadius={30}
      />
    </Animated.View>
  );
}

interface GridCardProps {
  item: CardItem;
  translateX: Animated.SharedValue<number>;
  translateY: Animated.SharedValue<number>;
  centerX: number;
  centerY: number;
  cardWidth: number;
  cardHeight: number;
  cellWidth: number;
  cellHeight: number;
}

function GridCard({
  item,
  translateX,
  translateY,
  centerX,
  centerY,
  cardWidth,
  cardHeight,
  cellWidth,
  cellHeight,
}: GridCardProps) {
  const itemX = item.col * cellWidth;
  const itemY = item.row * cellHeight;

  const animatedStyle = useAnimatedStyle(() => {
    // Calculate global position of this card's center
    const globalX = translateX.value + itemX + cardWidth / 2;
    const globalY = translateY.value + itemY + cardHeight / 2;

    const distX = Math.abs(globalX - centerX);
    const distY = Math.abs(globalY - centerY);
    const distance = Math.sqrt(distX * distX + distY * distY);

    const threshold = cardWidth * 0.8;

    // Visual Emphasis
    const scale = interpolate(
      distance,
      [0, threshold, threshold * 2],
      [1.0, 0.85, 0.7],
      Extrapolation.CLAMP
    );

    const opacity = interpolate(
      distance,
      [0, threshold, threshold * 2],
      [1, 0.6, 0.3],
      Extrapolation.CLAMP
    );

    const zIndex = distance < 10 ? 100 : 1;

    return {
      transform: [{ scale }],
      opacity,
      zIndex,
    };
  });

  return (
    <Animated.View
      style={[
        styles.cardPosition,
        {
          left: itemX,
          top: itemY,
          width: cardWidth,
          height: cardHeight,
        },
        animatedStyle,
      ]}
    >
      <View style={[styles.card]}>
        <Image
          source={{ uri: item.imageUri }}
          style={styles.cardImage}
          resizeMode="cover"
        />
        {/* Optional: Overlay gradient or border if needed */}
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#000", // Matches animation.tsx style
  },
  contentContainer: {
    flex: 1,
    backgroundColor: "transparent",
  },
  cardPosition: {
    position: "absolute",
    justifyContent: "center",
    alignItems: "center",
  },
  card: {
    width: "100%",
    height: "100%",
    borderRadius: 24,
    overflow: "hidden",
    backgroundColor: "#1C1C1E",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.5,
    shadowRadius: 16,
    elevation: 8,
  },
  cardImage: {
    width: "100%",
    height: "100%",
  },
  backgroundImage: {
    width: "100%",
    height: "100%",
    opacity: 0.6, // Slight dim
  },
  darkOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.5)",
  },
});
