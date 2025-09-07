import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
} from 'react-native';
import {
  SearchBar,
  FilterModal,
  SearchFilters,
  CakeCard,
} from '../components/common';
import { useSearch } from '../contexts';
import { Cake } from '../types';
import { ProductDetailScreen } from './ProductDetailScreen';
import { CustomizationScreen } from './CustomizationScreen';

export function SearchScreen() {
  const { state, search, setFilters } = useSearch();
  const [showFilters, setShowFilters] = useState(false);
  const [selectedCakeId, setSelectedCakeId] = useState<string | null>(null);
  const [customizingCake, setCustomizingCake] = useState<Cake | null>(null);

  const handleSearch = (query: string) => {
    search(query);
  };

  const handleFilterPress = () => {
    setShowFilters(true);
  };

  const handleApplyFilters = (filters: SearchFilters) => {
    setFilters(filters);
    // Re-run search with new filters if we have a query
    if (state.query) {
      search(state.query, filters);
    }
  };

  const handleCakePress = (cake: Cake) => {
    setSelectedCakeId(cake.id);
  };

  const handleBackFromDetail = () => {
    setSelectedCakeId(null);
  };

  const handleCustomize = (cake: Cake) => {
    setSelectedCakeId(null); // Close product detail
    setCustomizingCake(cake); // Open customization
  };

  const handleBackFromCustomization = () => {
    setCustomizingCake(null);
  };

  const handleSaveCustomization = (customizationData: any) => {
    // For now, just go back - in a real app, this would navigate to product detail
    // with the customization data to complete the purchase
    Alert.alert(
      'Customization Saved',
      'Your customization has been saved! You can now add this customized cake to your cart.',
      [{ text: 'OK', onPress: () => setCustomizingCake(null) }]
    );
  };

  const renderCake = ({ item }: { item: Cake }) => (
    <CakeCard
      cake={item}
      onPress={() => handleCakePress(item)}
      showReasonCodes={state.query.length > 0}
    />
  );

  const renderEmptyState = () => {
    if (!state.hasSearched) {
      return (
        <View style={styles.emptyState}>
          <Text style={styles.emptyStateIcon}>🔍</Text>
          <Text style={styles.emptyStateTitle}>Search for Cakes</Text>
          <Text style={styles.emptyStateText}>
            Find your perfect cake by searching for flavors, occasions, or
            dietary preferences
          </Text>
        </View>
      );
    }

    if (state.query && state.results.length === 0 && !state.isLoading) {
      return (
        <View style={styles.emptyState}>
          <Text style={styles.emptyStateIcon}>😔</Text>
          <Text style={styles.emptyStateTitle}>No Results Found</Text>
          <Text style={styles.emptyStateText}>
            We couldn't find any cakes matching "{state.query}". Try adjusting
            your search or filters.
          </Text>
          <TouchableOpacity style={styles.wishlistButton}>
            <Text style={styles.wishlistButtonText}>Add to Wishlist</Text>
          </TouchableOpacity>
        </View>
      );
    }

    return null;
  };

  const renderHeader = () => {
    if (state.results.length > 0) {
      return (
        <View style={styles.resultsHeader}>
          <Text style={styles.resultsCount}>
            {state.results.length} cake{state.results.length !== 1 ? 's' : ''}{' '}
            found
            {state.query && ` for "${state.query}"`}
          </Text>
          {state.filters.dietaryTags.length > 0 && (
            <View style={styles.activeFilters}>
              <Text style={styles.activeFiltersText}>Filters: </Text>
              {state.filters.dietaryTags.map((tag, index) => (
                <View key={index} style={styles.activeFilterBadge}>
                  <Text style={styles.activeFilterText}>{tag}</Text>
                </View>
              ))}
            </View>
          )}
        </View>
      );
    }
    return null;
  };

  // Show CustomizationScreen if customizing a cake
  if (customizingCake) {
    return (
      <CustomizationScreen
        cake={customizingCake}
        onBack={handleBackFromCustomization}
        onSaveCustomization={handleSaveCustomization}
      />
    );
  }

  // Show ProductDetailScreen if a cake is selected
  if (selectedCakeId) {
    return (
      <ProductDetailScreen
        cakeId={selectedCakeId}
        onBack={handleBackFromDetail}
        onCustomize={handleCustomize}
      />
    );
  }

  return (
    <View style={styles.container}>
      <SearchBar
        onSearch={handleSearch}
        onFilterPress={handleFilterPress}
        placeholder="Search for cakes, flavors, occasions..."
      />

      {state.isLoading && (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#007AFF" />
          <Text style={styles.loadingText}>Searching for cakes...</Text>
        </View>
      )}

      {state.error && (
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>❌ {state.error}</Text>
          <TouchableOpacity
            style={styles.retryButton}
            onPress={() => state.query && search(state.query)}
          >
            <Text style={styles.retryButtonText}>Try Again</Text>
          </TouchableOpacity>
        </View>
      )}

      <FlatList
        data={state.results}
        renderItem={renderCake}
        keyExtractor={item => item.id}
        ListHeaderComponent={renderHeader}
        ListEmptyComponent={renderEmptyState}
        contentContainerStyle={styles.listContainer}
        showsVerticalScrollIndicator={false}
      />

      <FilterModal
        visible={showFilters}
        onClose={() => setShowFilters(false)}
        onApplyFilters={handleApplyFilters}
        initialFilters={state.filters}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  listContainer: {
    flexGrow: 1,
    paddingBottom: 20,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 40,
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#666',
  },
  errorContainer: {
    padding: 20,
    alignItems: 'center',
  },
  errorText: {
    fontSize: 16,
    color: '#FF3B30',
    textAlign: 'center',
    marginBottom: 16,
  },
  retryButton: {
    backgroundColor: '#007AFF',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
  },
  retryButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  resultsHeader: {
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  resultsCount: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  activeFilters: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
  },
  activeFiltersText: {
    fontSize: 14,
    color: '#666',
  },
  activeFilterBadge: {
    backgroundColor: '#007AFF',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    marginRight: 8,
    marginTop: 4,
  },
  activeFilterText: {
    fontSize: 12,
    color: '#fff',
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
    paddingVertical: 60,
  },
  emptyStateIcon: {
    fontSize: 48,
    marginBottom: 16,
  },
  emptyStateTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
    textAlign: 'center',
  },
  emptyStateText: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 20,
  },
  wishlistButton: {
    backgroundColor: '#007AFF',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 8,
  },
  wishlistButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});
