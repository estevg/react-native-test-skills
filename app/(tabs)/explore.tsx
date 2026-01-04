import React, { useCallback } from "react";
import {
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
  ViewToken,
} from "react-native";
import Animated, {
  Extrapolation,
  interpolate,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useSharedValue,
} from "react-native-reanimated";

interface ParallaxItemData {
  id: string;
  title: string;
  subtitle: string;
  imageUri: string;
  backgroundColor: string;
}

const DATA: ParallaxItemData[] = [
  {
    id: "1",
    title: "GROCERY",
    subtitle: "Fresh & Organic",
    imageUri: "https://picsum.photos/seed/grocery/800/1200",
    backgroundColor: "#2D1B4E",
  },
  {
    id: "2",
    title: "FASHION",
    subtitle: "Latest Trends",
    imageUri: "https://picsum.photos/seed/fashion/800/1200",
    backgroundColor: "#1B3D4E",
  },
  {
    id: "3",
    title: "TECH",
    subtitle: "Innovation Hub",
    imageUri: "https://picsum.photos/seed/tech/800/1200",
    backgroundColor: "#4E1B2D",
  },
  {
    id: "4",
    title: "SPORTS",
    subtitle: "Active Lifestyle",
    imageUri: "https://picsum.photos/seed/sports/800/1200",
    backgroundColor: "#1B4E3D",
  },
  {
    id: "5",
    title: "TRAVEL",
    subtitle: "Explore the World",
    imageUri: "https://picsum.photos/seed/travel/800/1200",
    backgroundColor: "#4E3D1B",
  },
  {
    id: "6",
    title: "MUSIC",
    subtitle: "Feel the Rhythm",
    imageUri: "https://picsum.photos/seed/music/800/1200",
    backgroundColor: "#3D1B4E",
  },
];

const CARD_SPACING = 16;
const VISIBLE_CARD_RATIO = 0.15; // How much of adjacent cards to show

interface ParallaxCardProps {
  item: ParallaxItemData;
  index: number;
  scrollX: Animated.SharedValue<number>;
  cardWidth: number;
  cardHeight: number;
}

function ParallaxCard({
  item,
  index,
  scrollX,
  cardWidth,
  cardHeight,
}: ParallaxCardProps) {
  // Each card occupies cardWidth + CARD_SPACING in scroll space
  const inputRange = [
    (index - 1) * (cardWidth + CARD_SPACING),
    index * (cardWidth + CARD_SPACING),
    (index + 1) * (cardWidth + CARD_SPACING),
  ];

  // Animated style for the card container (scale effect)
  const containerAnimatedStyle = useAnimatedStyle(() => {
    const scale = interpolate(
      scrollX.value,
      inputRange,
      [0.9, 1, 0.9],
      Extrapolation.CLAMP
    );

    const opacity = interpolate(
      scrollX.value,
      inputRange,
      [0.6, 1, 0.6],
      Extrapolation.CLAMP
    );

    return {
      transform: [{ scale }],
      opacity,
    };
  });

  // Animated style for the image (parallax effect - moves slower than scroll)
  const imageAnimatedStyle = useAnimatedStyle(() => {
    // Parallax: image moves opposite direction at reduced speed
    // Using 0.15 to keep image within bounds (image is 160% wide, so 30% extra on each side)
    const translateX = interpolate(
      scrollX.value,
      inputRange,
      [cardWidth * 0.15, 0, -cardWidth * 0.15],
      Extrapolation.CLAMP
    );

    return {
      transform: [{ translateX }],
    };
  });

  // Animated style for the text (moves faster than scroll for depth)
  const textAnimatedStyle = useAnimatedStyle(() => {
    const translateX = interpolate(
      scrollX.value,
      inputRange,
      [cardWidth * 0.5, 0, -cardWidth * 0.5],
      Extrapolation.CLAMP
    );

    const opacity = interpolate(
      scrollX.value,
      inputRange,
      [0, 1, 0],
      Extrapolation.CLAMP
    );

    return {
      transform: [{ translateX }],
      opacity,
    };
  });

  return (
    <Animated.View
      style={[
        styles.cardContainer,
        { width: cardWidth, height: cardHeight },
        containerAnimatedStyle,
      ]}
    >
      <View
        style={[styles.cardInner, { backgroundColor: item.backgroundColor }]}
      >
        {/* Camera icon */}
        <View style={styles.cameraIcon}>
          <Text style={styles.cameraIconText}>📷</Text>
        </View>

        {/* Parallax image container */}
        <View style={styles.imageWrapper}>
          <Animated.Image
            source={{ uri: item.imageUri }}
            style={[
              styles.cardImage,
              { width: cardWidth * 1.6, height: cardHeight },
              imageAnimatedStyle,
            ]}
            resizeMode="cover"
          />
        </View>

        {/* Text overlay with parallax */}
        <Animated.View style={[styles.textContainer, textAnimatedStyle]}>
          <Text style={styles.cardTitle}>{item.title}</Text>
          <Text style={styles.cardSubtitle}>{item.subtitle}</Text>
        </Animated.View>
      </View>
    </Animated.View>
  );
}

export default function ParallaxScreen() {
  const { width: screenWidth, height: screenHeight } = useWindowDimensions();

  // Responsive card dimensions
  const horizontalPadding = screenWidth * VISIBLE_CARD_RATIO;
  const cardWidth = screenWidth - horizontalPadding * 2;
  const cardHeight = screenHeight * 0.6;

  const scrollX = useSharedValue(0);
  const activeIndex = useSharedValue(0);

  const scrollHandler = useAnimatedScrollHandler({
    onScroll: (event) => {
      scrollX.value = event.contentOffset.x;
    },
  });

  const onViewableItemsChanged = useCallback(
    ({ viewableItems }: { viewableItems: ViewToken[] }) => {
      if (viewableItems.length > 0 && viewableItems[0].index !== null) {
        activeIndex.value = viewableItems[0].index;
      }
    },
    [activeIndex]
  );

  const viewabilityConfig = {
    itemVisiblePercentThreshold: 50,
  };

  const renderItem = useCallback(
    ({ item, index }: { item: ParallaxItemData; index: number }) => (
      <ParallaxCard
        item={item}
        index={index}
        scrollX={scrollX}
        cardWidth={cardWidth}
        cardHeight={cardHeight}
      />
    ),
    [scrollX, cardWidth, cardHeight]
  );

  const keyExtractor = useCallback((item: ParallaxItemData) => item.id, []);

  const getItemLayout = useCallback(
    (_: unknown, index: number) => ({
      length: cardWidth + CARD_SPACING,
      offset: (cardWidth + CARD_SPACING) * index,
      index,
    }),
    [cardWidth]
  );

  return (
    <View style={styles.container}>
      <View style={styles.carouselWrapper}>
        <Animated.FlatList
          data={DATA}
          renderItem={renderItem}
          keyExtractor={keyExtractor}
          horizontal
          showsHorizontalScrollIndicator={false}
          snapToInterval={cardWidth + CARD_SPACING}
          decelerationRate="fast"
          contentContainerStyle={{
            paddingHorizontal: horizontalPadding,
            alignItems: "center",
          }}
          style={{ flexGrow: 0 }}
          onScroll={scrollHandler}
          scrollEventThrottle={16}
          onViewableItemsChanged={onViewableItemsChanged}
          viewabilityConfig={viewabilityConfig}
          getItemLayout={getItemLayout}
          ItemSeparatorComponent={() => (
            <View style={{ width: CARD_SPACING }} />
          )}
        />

        {/* Pagination dots */}
        <View style={styles.pagination}>
          {DATA.map((_, index) => (
            <PaginationDot
              key={index}
              index={index}
              scrollX={scrollX}
              cardWidth={cardWidth + CARD_SPACING}
            />
          ))}
        </View>
      </View>
    </View>
  );
}

interface PaginationDotProps {
  index: number;
  scrollX: Animated.SharedValue<number>;
  cardWidth: number;
}

function PaginationDot({ index, scrollX, cardWidth }: PaginationDotProps) {
  const animatedStyle = useAnimatedStyle(() => {
    const inputRange = [
      (index - 1) * cardWidth,
      index * cardWidth,
      (index + 1) * cardWidth,
    ];

    const scale = interpolate(
      scrollX.value,
      inputRange,
      [1, 1.5, 1],
      Extrapolation.CLAMP
    );

    const opacity = interpolate(
      scrollX.value,
      inputRange,
      [0.4, 1, 0.4],
      Extrapolation.CLAMP
    );

    return {
      transform: [{ scale }],
      opacity,
    };
  });

  return <Animated.View style={[styles.dot, animatedStyle]} />;
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#1A1A2E",
  },
  carouselWrapper: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  cardContainer: {
    borderRadius: 24,
    overflow: "hidden",
  },
  cardInner: {
    flex: 1,
    borderRadius: 24,
    overflow: "hidden",
  },
  cameraIcon: {
    position: "absolute",
    top: 16,
    right: 16,
    zIndex: 10,
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: "rgba(255, 255, 255, 0.2)",
    justifyContent: "center",
    alignItems: "center",
  },
  cameraIconText: {
    fontSize: 18,
  },
  imageWrapper: {
    ...StyleSheet.absoluteFillObject,
    overflow: "hidden",
  },
  cardImage: {
    position: "absolute",
    left: "-30%",
  },
  textContainer: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    padding: 24,
    paddingBottom: 40,
  },
  cardTitle: {
    fontSize: 48,
    fontWeight: "900",
    color: "white",
    letterSpacing: 4,
    textShadowColor: "rgba(0, 0, 0, 0.75)",
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
  },
  cardSubtitle: {
    fontSize: 16,
    color: "rgba(255, 255, 255, 0.8)",
    marginTop: 8,
    letterSpacing: 1,
  },
  pagination: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: 24,
    gap: 8,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "white",
  },
});
