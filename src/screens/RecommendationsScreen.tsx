import React, { useState, useEffect } from 'react';
import {
  View,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { RecommendationSection } from '../components/common';
import { RecommendationService, RecommendationSection as RecommendationSectionType } from '../services/recommendationService';
import { Cake } from '../types';
import { useAuth } from '../contexts';

interface RecommendationsScreenProps {
  navigation: any;
}

export function RecommendationsScreen({ navigation }: RecommendationsScreenProps) {
  const { state: authState } = useAuth();
  const [recommendations, setRecommendations] = useState<RecommendationSectionType[]>([]);
  const [selectedOccasion, setSelectedOccasion] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadRecommendations();
  }, [selectedOccasion, authState.user]);

  const loadRecommendations = async () => {
    setLoading(true);
    try {
      let sections: RecommendationSectionType[] = [];

      if (selectedOccasion) {
        // Load specific occasion recommendations
        sections = RecommendationService.getOccasionBasedRecommendations(selectedOccasion);
      } else {
        // Load all home recommendations
        const userPreferences = authState.user?.dietaryPreferences || [];
        sections = RecommendationService.getHomeRecommendations(userPreferences);
      }

      setRecommendations(sections);
    } catch (error) {
      console.error('Error loading recommendations:', error);
      Alert.alert('Error', 'Failed to load recommendations');
    } finally {
      setLoading(false);
    }
  };

  const handleCakePress = (cake: Cake) => {
    // Navigate to product detail screen (placeholder for now)
    Alert.alert('Cake Selected', `You selected: ${cake.name}`);
  };

  const handleOccasionSelect = (occasion: string | null) => {
    setSelectedOccasion(occasion);
  };

  const renderOccasionFilters = () => {
    const occasions = [
      { id: null, label: 'All' },
      { id: 'birthday', label: 'Birthday' },
      { id: 'anniversary', label: 'Anniversary' },
      { id: 'kids', label: 'Kids' },
    ];

    return (
      <View style={styles.filterContainer}>
        <Text style={styles.filterTitle}>Filter by Occasion:</Text>
        <ScrollView 
          horizontal 
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterScrollContainer}
        >
          {occasions.map((occasion) => (
            <TouchableOpacity
              key={occasion.id || 'all'}
              style={[
                styles.filterButton,
                selectedOccasion === occasion.id && styles.filterButtonActive,
              ]}
              onPress={() => handleOccasionSelect(occasion.id)}
            >
              <Text
                style={[
                  styles.filterButtonText,
                  selectedOccasion === occasion.id && styles.filterButtonTextActive,
                ]}
              >
                {occasion.label}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>
    );
  };

  const renderRecommendationExplanation = (section: RecommendationSectionType) => {
    return (
      <View style={styles.explanationContainer}>
        <Text style={styles.explanationIcon}>💡</Text>
        <Text style={styles.explanationText}>{section.explanation}</Text>
      </View>
    );
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingText}>Loading recommendations...</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <View style={styles.header}>
        <Text style={styles.title}>Recommendations</Text>
        <Text style={styles.subtitle}>
          Discover cakes perfect for you
        </Text>
      </View>

      {renderOccasionFilters()}

      {recommendations.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>No recommendations available</Text>
          <Text style={styles.emptySubtext}>
            Try selecting a different occasion or check back later
          </Text>
        </View>
      ) : (
        recommendations.map((section) => (
          <View key={section.id} style={styles.sectionContainer}>
            {renderRecommendationExplanation(section)}
            <RecommendationSection
              title={section.title}
              subtitle={section.subtitle}
              cakes={section.cakes}
              onCakePress={handleCakePress}
              showReasonCodes={true}
              sectionType="horizontal"
            />
          </View>
        ))
      )}

      <View style={styles.footer}>
        <Text style={styles.footerText}>
          Recommendations are updated based on your preferences and popular choices
        </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  header: {
    padding: 20,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e9ecef',
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: '#333',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
  },
  filterContainer: {
    backgroundColor: '#fff',
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e9ecef',
  },
  filterTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 12,
    paddingHorizontal: 20,
  },
  filterScrollContainer: {
    paddingHorizontal: 20,
  },
  filterButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#f8f9fa',
    marginRight: 12,
    borderWidth: 1,
    borderColor: '#dee2e6',
  },
  filterButtonActive: {
    backgroundColor: '#007AFF',
    borderColor: '#007AFF',
  },
  filterButtonText: {
    fontSize: 14,
    color: '#666',
    fontWeight: '500',
  },
  filterButtonTextActive: {
    color: '#fff',
  },
  sectionContainer: {
    marginBottom: 8,
  },
  explanationContainer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: '#fff',
    marginHorizontal: 16,
    marginTop: 16,
    marginBottom: 8,
    padding: 12,
    borderRadius: 8,
    borderLeftWidth: 3,
    borderLeftColor: '#007AFF',
  },
  explanationIcon: {
    fontSize: 16,
    marginRight: 8,
    marginTop: 2,
  },
  explanationText: {
    flex: 1,
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f8f9fa',
  },
  loadingText: {
    fontSize: 16,
    color: '#666',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
    textAlign: 'center',
  },
  emptySubtext: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    lineHeight: 20,
  },
  footer: {
    padding: 20,
    alignItems: 'center',
  },
  footerText: {
    fontSize: 12,
    color: '#999',
    textAlign: 'center',
    lineHeight: 18,
  },
});