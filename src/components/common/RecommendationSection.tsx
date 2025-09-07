import React from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
} from 'react-native';
import { CakeCard } from './CakeCard';
import { Cake } from '../../types';

interface RecommendationSectionProps {
  title: string;
  subtitle?: string;
  cakes: Cake[];
  onCakePress: (cake: Cake) => void;
  showReasonCodes?: boolean;
  sectionType?: 'horizontal' | 'vertical';
}

export function RecommendationSection({
  title,
  subtitle,
  cakes,
  onCakePress,
  showReasonCodes = true,
  sectionType = 'horizontal',
}: RecommendationSectionProps) {
  if (cakes.length === 0) {
    return null;
  }

  const renderHorizontalSection = () => (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>{title}</Text>
        {subtitle && <Text style={styles.subtitle}>{subtitle}</Text>}
      </View>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.horizontalScrollContainer}
      >
        {cakes.map((cake) => (
          <View key={cake.id} style={styles.horizontalCard}>
            <CakeCard
              cake={cake}
              onPress={() => onCakePress(cake)}
              showReasonCodes={showReasonCodes}
            />
          </View>
        ))}
      </ScrollView>
    </View>
  );

  const renderVerticalSection = () => (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>{title}</Text>
        {subtitle && <Text style={styles.subtitle}>{subtitle}</Text>}
      </View>
      {cakes.map((cake) => (
        <CakeCard
          key={cake.id}
          cake={cake}
          onPress={() => onCakePress(cake)}
          showReasonCodes={showReasonCodes}
        />
      ))}
    </View>
  );

  return sectionType === 'horizontal'
    ? renderHorizontalSection()
    : renderVerticalSection();
}

const styles = StyleSheet.create({
  container: {
    marginVertical: 16,
  },
  header: {
    paddingHorizontal: 16,
    marginBottom: 12,
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
    color: '#333',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
  },
  horizontalScrollContainer: {
    paddingLeft: 16,
    paddingRight: 8,
  },
  horizontalCard: {
    width: 280,
    marginRight: 8,
  },
});