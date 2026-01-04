import React, { useCallback, useMemo } from "react";
import {
  Image,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from "react-native";
import Animated, {
  Extrapolation,
  interpolate,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";

// ============================================================================
// DATA
// ============================================================================

interface PhotographerData {
  id: string;
  name: string;
  description: string;
  imageUri: string;
}

const PHOTOGRAPHERS: PhotographerData[] = [
  {
    id: "1",
    name: "Matheus Bertelli",
    description: "Forced Perspective Photography of Cars Running on Road",
    imageUri:
      "https://images.pexels.com/photos/799443/pexels-photo-799443.jpeg?auto=compress&cs=tinysrgb&w=800",
  },
  {
    id: "2",
    name: "Eberhard Grossgasteiger",
    description: "Landscape Photography of Snowy Mountain",
    imageUri:
      "https://images.pexels.com/photos/1366919/pexels-photo-1366919.jpeg?auto=compress&cs=tinysrgb&w=800",
  },
  {
    id: "3",
    name: "Todd Trapani",
    description: "Lighthouse During Golden Hour Sunset",
    imageUri:
      "https://images.pexels.com/photos/2033343/pexels-photo-2033343.jpeg?auto=compress&cs=tinysrgb&w=800",
  },
  {
    id: "4",
    name: "Irina Iriser",
    description: "Yellow Flower Macro Photography",
    imageUri:
      "https://images.pexels.com/photos/1408221/pexels-photo-1408221.jpeg?auto=compress&cs=tinysrgb&w=800",
  },
  {
    id: "5",
    name: "Rifky Nur Setyadi",
    description: "Green Rice Field Under Cloudy Sky",
    imageUri:
      "https://images.pexels.com/photos/2166711/pexels-photo-2166711.jpeg?auto=compress&cs=tinysrgb&w=800",
  },
];

// ============================================================================
// CONSTANTS
// ============================================================================

const CARD_WIDTH_RATIO = 0.7; // Card takes 70% of screen width
const CARD_SPACING = 12;

// ============================================================================
// ANIMATION HOOKS
// ============================================================================

function useCardAnimations(
  index: number,
  scrollX: Animated.SharedValue<number>,
  itemWidth: number
) {
  const inputRange = useMemo(
    () => [(index - 1) * itemWidth, index * itemWidth, (index + 1) * itemWidth],
    [index, itemWidth]
  );

  const animatedContainerStyle = useAnimatedStyle(() => {
    // Scale: active card is bigger
    const scale = interpolate(
      scrollX.value,
      inputRange,
      [0.85, 1, 0.85],
      Extrapolation.CLAMP
    );

    // Opacity: neighbors are slightly dimmed
    const opacity = interpolate(
      scrollX.value,
      inputRange,
      [0.6, 1, 0.6],
      Extrapolation.CLAMP
    );

    // TranslateY: active card moves up slightly
    const translateY = interpolate(
      scrollX.value,
      inputRange,
      [20, 0, 20],
      Extrapolation.CLAMP
    );

    return {
      transform: [{ scale }, { translateY }],
      opacity,
    };
  });

  return { animatedContainerStyle };
}

// ============================================================================
// COMPONENTS
// ============================================================================

interface WallpaperBackgroundProps {
  data: PhotographerData[];
  scrollX: Animated.SharedValue<number>;
  itemWidth: number;
}

function WallpaperBackground({
  data,
  scrollX,
  itemWidth,
}: WallpaperBackgroundProps) {
  return (
    <View style={StyleSheet.absoluteFill}>
      {data.map((item, index) => (
        <AnimatedBackground
          key={item.id}
          item={item}
          index={index}
          scrollX={scrollX}
          itemWidth={itemWidth}
        />
      ))}
      {/* Dark overlay */}
      <View style={styles.darkOverlay} />
    </View>
  );
}

interface AnimatedBackgroundProps {
  item: PhotographerData;
  index: number;
  scrollX: Animated.SharedValue<number>;
  itemWidth: number;
}

function AnimatedBackground({
  item,
  index,
  scrollX,
  itemWidth,
}: AnimatedBackgroundProps) {
  const animatedStyle = useAnimatedStyle(() => {
    const inputRange = [
      (index - 1) * itemWidth,
      index * itemWidth,
      (index + 1) * itemWidth,
    ];

    const opacity = interpolate(
      scrollX.value,
      inputRange,
      [0, 1, 0],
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

interface GalleryCardProps {
  item: PhotographerData;
  index: number;
  scrollX: Animated.SharedValue<number>;
  cardWidth: number;
  cardHeight: number;
  itemWidth: number;
}

function GalleryCard({
  item,
  index,
  scrollX,
  cardWidth,
  cardHeight,
  itemWidth,
}: GalleryCardProps) {
  const { animatedContainerStyle } = useCardAnimations(
    index,
    scrollX,
    itemWidth
  );

  return (
    <View style={{ width: cardWidth, alignItems: "center" }}>
      <Animated.View
        style={[
          styles.card,
          { width: cardWidth, height: cardHeight },
          animatedContainerStyle,
        ]}
      >
        <Image
          source={{ uri: item.imageUri }}
          style={styles.cardImage}
          resizeMode="cover"
        />
      </Animated.View>
    </View>
  );
}

interface HeaderTextProps {
  data: PhotographerData[];
  scrollX: Animated.SharedValue<number>;
  itemWidth: number;
}

function HeaderText({ data, scrollX, itemWidth }: HeaderTextProps) {
  return (
    <View style={styles.headerContainer}>
      {data.map((item, index) => (
        <AnimatedTextItem
          key={item.id}
          item={item}
          index={index}
          scrollX={scrollX}
          itemWidth={itemWidth}
        />
      ))}
    </View>
  );
}

interface AnimatedTextItemProps {
  item: PhotographerData;
  index: number;
  scrollX: Animated.SharedValue<number>;
  itemWidth: number;
}

function AnimatedTextItem({
  item,
  index,
  scrollX,
  itemWidth,
}: AnimatedTextItemProps) {
  const animatedStyle = useAnimatedStyle(() => {
    const currentPosition = scrollX.value / itemWidth;
    const distance = Math.abs(currentPosition - index);

    const opacity = interpolate(
      distance,
      [0, 0.5, 1],
      [1, 0, 0],
      Extrapolation.CLAMP
    );

    const translateY = interpolate(
      distance,
      [0, 0.5],
      [0, -8],
      Extrapolation.CLAMP
    );

    return {
      opacity: withTiming(opacity, { duration: 200 }),
      transform: [{ translateY: withTiming(translateY, { duration: 200 }) }],
      position: "absolute" as const,
      width: "100%",
    };
  });

  return (
    <Animated.View style={[styles.textWrapper, animatedStyle]}>
      <Text style={styles.photographerName}>{item.name}</Text>
      <Text style={styles.photographerDescription}>{item.description}</Text>
    </Animated.View>
  );
}

// ============================================================================
// MAIN SCREEN
// ============================================================================

export default function AnimationScreen() {
  const { width: screenWidth, height: screenHeight } = useWindowDimensions();

  // Responsive dimensions
  const cardWidth = screenWidth * CARD_WIDTH_RATIO;
  const cardHeight = screenHeight * 0.5;
  const itemWidth = cardWidth + CARD_SPACING;
  const horizontalPadding = (screenWidth - cardWidth) / 2;

  const scrollX = useSharedValue(0);

  const scrollHandler = useAnimatedScrollHandler({
    onScroll: (event) => {
      scrollX.value = event.contentOffset.x;
    },
  });

  const renderItem = useCallback(
    ({ item, index }: { item: PhotographerData; index: number }) => (
      <GalleryCard
        item={item}
        index={index}
        scrollX={scrollX}
        cardWidth={cardWidth}
        cardHeight={cardHeight}
        itemWidth={itemWidth}
      />
    ),
    [scrollX, cardWidth, cardHeight, itemWidth]
  );

  const keyExtractor = useCallback((item: PhotographerData) => item.id, []);

  const getItemLayout = useCallback(
    (_: unknown, index: number) => ({
      length: itemWidth,
      offset: itemWidth * index,
      index,
    }),
    [itemWidth]
  );

  return (
    <View style={styles.container}>
      {/* Blurred wallpaper background */}
      <WallpaperBackground
        data={PHOTOGRAPHERS}
        scrollX={scrollX}
        itemWidth={itemWidth}
      />

      {/* Header with animated text - positioned at top */}
      <HeaderText
        data={PHOTOGRAPHERS}
        scrollX={scrollX}
        itemWidth={itemWidth}
      />

      {/* Spacer to push carousel lower */}
      <View style={styles.spacer} />

      {/* Gallery carousel */}
      <View style={styles.carouselContainer}>
        <Animated.FlatList
          data={PHOTOGRAPHERS}
          renderItem={renderItem}
          keyExtractor={keyExtractor}
          horizontal
          showsHorizontalScrollIndicator={false}
          snapToInterval={itemWidth}
          decelerationRate="fast"
          contentContainerStyle={{
            paddingHorizontal: horizontalPadding,
          }}
          onScroll={scrollHandler}
          scrollEventThrottle={16}
          getItemLayout={getItemLayout}
          ItemSeparatorComponent={() => (
            <View style={{ width: CARD_SPACING }} />
          )}
        />
      </View>

      {/* Bottom spacer */}
      <View style={styles.bottomSpacer} />
    </View>
  );
}

// ============================================================================
// STYLES
// ============================================================================

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#000",
  },
  backgroundImage: {
    width: "100%",
    height: "100%",
    transform: [{ scale: 1.2 }],
  },
  darkOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0, 0, 0, 0.4)",
  },
  headerContainer: {
    height: 100,
    justifyContent: "flex-end",
    alignItems: "center",
    paddingHorizontal: 40,
    paddingBottom: 16,
    marginTop: 80,
  },
  textWrapper: {
    alignItems: "center",
  },
  photographerName: {
    fontSize: 20,
    fontWeight: "500",
    color: "rgba(255, 255, 255, 0.9)",
    textAlign: "center",
    letterSpacing: 0.3,
    marginBottom: 6,
  },
  photographerDescription: {
    fontSize: 14,
    color: "rgba(255, 255, 255, 0.5)",
    textAlign: "center",
    lineHeight: 20,
    fontWeight: "400",
    fontStyle: "italic",
  },
  spacer: {
    flex: 1,
  },
  carouselContainer: {
    overflow: "visible",
  },
  bottomSpacer: {
    height: 60,
  },
  card: {
    borderRadius: 16,
    overflow: "hidden",
    backgroundColor: "#1C1C1E",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.5,
    shadowRadius: 24,
    elevation: 12,
  },
  cardImage: {
    width: "100%",
    height: "100%",
  },
});
