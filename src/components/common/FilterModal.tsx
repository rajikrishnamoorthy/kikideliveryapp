import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  Modal,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Switch,
} from 'react-native';

export interface SearchFilters {
  dietaryTags: string[];
  priceRange: {
    min: number;
    max: number;
  };
  sortBy: 'relevance' | 'price' | 'rating' | 'name';
  sortOrder: 'asc' | 'desc';
}

interface FilterModalProps {
  visible: boolean;
  onClose: () => void;
  onApplyFilters: (filters: SearchFilters) => void;
  initialFilters: SearchFilters;
}

const DIETARY_OPTIONS = [
  { key: 'vegetarian', label: 'Vegetarian', icon: '🥬' },
  { key: 'vegan', label: 'Vegan', icon: '🌱' },
  { key: 'eggless', label: 'Eggless', icon: '🥚' },
  { key: 'gluten-free', label: 'Gluten Free', icon: '🌾' },
  { key: 'sugar-free', label: 'Sugar Free', icon: '🍯' },
  { key: 'dairy-free', label: 'Dairy Free', icon: '🥛' },
  { key: 'diabetic-friendly', label: 'Diabetic Friendly', icon: '💊' },
];

const PRICE_RANGES = [
  { min: 0, max: 500, label: 'Under ¥500' },
  { min: 500, max: 1000, label: '¥500 - ¥1000' },
  { min: 1000, max: 1500, label: '¥1000 - ¥1500' },
  { min: 1500, max: 2000, label: '¥1500 - ¥2000' },
  { min: 2000, max: 5000, label: 'Above ¥2000' },
];

const SORT_OPTIONS = [
  { key: 'relevance', label: 'Relevance' },
  { key: 'price', label: 'Price' },
  { key: 'rating', label: 'Rating' },
  { key: 'name', label: 'Name' },
];

export function FilterModal({
  visible,
  onClose,
  onApplyFilters,
  initialFilters,
}: FilterModalProps) {
  const [filters, setFilters] = useState<SearchFilters>(initialFilters);

  useEffect(() => {
    setFilters(initialFilters);
  }, [initialFilters, visible]);

  const toggleDietaryTag = (tag: string) => {
    setFilters(prev => ({
      ...prev,
      dietaryTags: prev.dietaryTags.includes(tag)
        ? prev.dietaryTags.filter(t => t !== tag)
        : [...prev.dietaryTags, tag],
    }));
  };

  const setPriceRange = (min: number, max: number) => {
    setFilters(prev => ({
      ...prev,
      priceRange: { min, max },
    }));
  };

  const setSortOption = (sortBy: SearchFilters['sortBy']) => {
    setFilters(prev => ({
      ...prev,
      sortBy,
      // Auto-set logical sort order
      sortOrder: sortBy === 'price' ? 'asc' : 'desc',
    }));
  };

  const toggleSortOrder = () => {
    setFilters(prev => ({
      ...prev,
      sortOrder: prev.sortOrder === 'asc' ? 'desc' : 'asc',
    }));
  };

  const resetFilters = () => {
    const defaultFilters: SearchFilters = {
      dietaryTags: [],
      priceRange: { min: 0, max: 5000 },
      sortBy: 'relevance',
      sortOrder: 'desc',
    };
    setFilters(defaultFilters);
  };

  const applyFilters = () => {
    onApplyFilters(filters);
    onClose();
  };

  const hasActiveFilters = () => {
    return (
      filters.dietaryTags.length > 0 ||
      filters.priceRange.min > 0 ||
      filters.priceRange.max < 5000 ||
      filters.sortBy !== 'relevance'
    );
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
    >
      <View style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={onClose}>
            <Text style={styles.cancelButton}>Cancel</Text>
          </TouchableOpacity>
          <Text style={styles.title}>Filters</Text>
          <TouchableOpacity onPress={applyFilters}>
            <Text style={styles.applyButton}>Apply</Text>
          </TouchableOpacity>
        </View>

        <ScrollView style={styles.content}>
          {/* Dietary Preferences Section */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Dietary Preferences</Text>
            {DIETARY_OPTIONS.map(option => (
              <TouchableOpacity
                key={option.key}
                style={styles.optionRow}
                onPress={() => toggleDietaryTag(option.key)}
              >
                <View style={styles.optionLeft}>
                  <Text style={styles.optionIcon}>{option.icon}</Text>
                  <Text style={styles.optionLabel}>{option.label}</Text>
                </View>
                <Switch
                  value={filters.dietaryTags.includes(option.key)}
                  onValueChange={() => toggleDietaryTag(option.key)}
                  trackColor={{ false: '#e0e0e0', true: '#007AFF' }}
                  thumbColor="#fff"
                />
              </TouchableOpacity>
            ))}
          </View>

          {/* Price Range Section */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Price Range</Text>
            {PRICE_RANGES.map(range => (
              <TouchableOpacity
                key={`${range.min}-${range.max}`}
                style={[
                  styles.priceOption,
                  filters.priceRange.min === range.min &&
                    filters.priceRange.max === range.max &&
                    styles.priceOptionSelected,
                ]}
                onPress={() => setPriceRange(range.min, range.max)}
              >
                <Text
                  style={[
                    styles.priceOptionText,
                    filters.priceRange.min === range.min &&
                      filters.priceRange.max === range.max &&
                      styles.priceOptionTextSelected,
                  ]}
                >
                  {range.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Sort Options Section */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Sort By</Text>
            {SORT_OPTIONS.map(option => (
              <TouchableOpacity
                key={option.key}
                style={[
                  styles.sortOption,
                  filters.sortBy === option.key && styles.sortOptionSelected,
                ]}
                onPress={() =>
                  setSortOption(option.key as SearchFilters['sortBy'])
                }
              >
                <Text
                  style={[
                    styles.sortOptionText,
                    filters.sortBy === option.key &&
                      styles.sortOptionTextSelected,
                  ]}
                >
                  {option.label}
                </Text>
                {filters.sortBy === option.key &&
                  option.key !== 'relevance' && (
                    <TouchableOpacity
                      style={styles.sortOrderButton}
                      onPress={toggleSortOrder}
                    >
                      <Text style={styles.sortOrderText}>
                        {filters.sortOrder === 'asc' ? '↑' : '↓'}
                      </Text>
                    </TouchableOpacity>
                  )}
              </TouchableOpacity>
            ))}
          </View>
        </ScrollView>

        <View style={styles.footer}>
          {hasActiveFilters() && (
            <TouchableOpacity style={styles.resetButton} onPress={resetFilters}>
              <Text style={styles.resetButtonText}>Reset All</Text>
            </TouchableOpacity>
          )}
          <TouchableOpacity
            style={styles.applyButtonLarge}
            onPress={applyFilters}
          >
            <Text style={styles.applyButtonLargeText}>
              Apply Filters
              {hasActiveFilters() && (
                <Text style={styles.filterCount}>
                  {' '}
                  (
                  {filters.dietaryTags.length +
                    (filters.sortBy !== 'relevance' ? 1 : 0)}
                  )
                </Text>
              )}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  cancelButton: {
    fontSize: 16,
    color: '#007AFF',
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
  },
  applyButton: {
    fontSize: 16,
    color: '#007AFF',
    fontWeight: '600',
  },
  content: {
    flex: 1,
  },
  section: {
    paddingHorizontal: 16,
    paddingVertical: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 16,
  },
  optionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
  },
  optionLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  optionIcon: {
    fontSize: 20,
    marginRight: 12,
  },
  optionLabel: {
    fontSize: 16,
    color: '#333',
  },
  priceOption: {
    paddingVertical: 12,
    paddingHorizontal: 16,
    marginVertical: 4,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  priceOptionSelected: {
    backgroundColor: '#007AFF',
    borderColor: '#007AFF',
  },
  priceOptionText: {
    fontSize: 16,
    color: '#333',
    textAlign: 'center',
  },
  priceOptionTextSelected: {
    color: '#fff',
  },
  sortOption: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    marginVertical: 4,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  sortOptionSelected: {
    backgroundColor: '#007AFF',
    borderColor: '#007AFF',
  },
  sortOptionText: {
    fontSize: 16,
    color: '#333',
  },
  sortOptionTextSelected: {
    color: '#fff',
  },
  sortOrderButton: {
    padding: 4,
  },
  sortOrderText: {
    fontSize: 18,
    color: '#fff',
  },
  footer: {
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
  },
  resetButton: {
    paddingVertical: 12,
    alignItems: 'center',
    marginBottom: 12,
  },
  resetButtonText: {
    fontSize: 16,
    color: '#007AFF',
  },
  applyButtonLarge: {
    backgroundColor: '#007AFF',
    paddingVertical: 16,
    borderRadius: 8,
    alignItems: 'center',
  },
  applyButtonLargeText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
  filterCount: {
    fontSize: 14,
    fontWeight: '400',
  },
});
