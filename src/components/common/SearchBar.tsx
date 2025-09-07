import React, { useState, useEffect } from 'react';
import {
  View,
  TextInput,
  TouchableOpacity,
  Text,
  StyleSheet,
  FlatList,
  Modal,
  Platform,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface SearchBarProps {
  onSearch: (query: string) => void;
  onFilterPress: () => void;
  placeholder?: string;
  showFilters?: boolean;
}

interface SearchSuggestion {
  id: string;
  text: string;
  type: 'history' | 'suggestion';
}

const SEARCH_HISTORY_KEY = 'kiki_search_history';
const MAX_HISTORY_ITEMS = 10;

export function SearchBar({
  onSearch,
  onFilterPress,
  placeholder = 'Search for cakes...',
  showFilters = true,
}: SearchBarProps) {
  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState<SearchSuggestion[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [searchHistory, setSearchHistory] = useState<string[]>([]);

  // Load search history on component mount
  useEffect(() => {
    loadSearchHistory();
  }, []);

  // Update suggestions when query changes
  useEffect(() => {
    if (query.length > 0) {
      updateSuggestions(query);
      setShowSuggestions(true);
    } else {
      setShowSuggestions(false);
    }
  }, [query, searchHistory]);

  const loadSearchHistory = async () => {
    try {
      if (Platform.OS === 'web') {
        // Use localStorage for web
        const history = localStorage.getItem(SEARCH_HISTORY_KEY);
        if (history) {
          setSearchHistory(JSON.parse(history));
        }
      } else {
        // Use AsyncStorage for mobile
        const history = await AsyncStorage.getItem(SEARCH_HISTORY_KEY);
        if (history) {
          setSearchHistory(JSON.parse(history));
        }
      }
    } catch (error) {
      console.error('Error loading search history:', error);
    }
  };

  const saveSearchHistory = async (newHistory: string[]) => {
    try {
      if (Platform.OS === 'web') {
        // Use localStorage for web
        localStorage.setItem(SEARCH_HISTORY_KEY, JSON.stringify(newHistory));
        setSearchHistory(newHistory);
      } else {
        // Use AsyncStorage for mobile
        await AsyncStorage.setItem(
          SEARCH_HISTORY_KEY,
          JSON.stringify(newHistory)
        );
        setSearchHistory(newHistory);
      }
    } catch (error) {
      console.error('Error saving search history:', error);
    }
  };

  const addToSearchHistory = (searchQuery: string) => {
    if (!searchQuery.trim()) return;

    const trimmedQuery = searchQuery.trim();
    const newHistory = [
      trimmedQuery,
      ...searchHistory.filter(item => item !== trimmedQuery),
    ].slice(0, MAX_HISTORY_ITEMS);

    saveSearchHistory(newHistory);
  };

  const updateSuggestions = (searchQuery: string) => {
    const lowerQuery = searchQuery.toLowerCase();

    // Filter search history
    const historySuggestions: SearchSuggestion[] = searchHistory
      .filter(item => item.toLowerCase().includes(lowerQuery))
      .slice(0, 5)
      .map((item, index) => ({
        id: `history-${index}`,
        text: item,
        type: 'history' as const,
      }));

    // Add some basic cake suggestions
    const cakeSuggestions = [
      'chocolate cake',
      'vanilla sponge',
      'red velvet',
      'black forest',
      'strawberry cake',
      'eggless cake',
      'vegan chocolate',
      'gluten-free',
      'sugar-free',
      'birthday cake',
    ];

    const filteredSuggestions: SearchSuggestion[] = cakeSuggestions
      .filter(
        item =>
          item.toLowerCase().includes(lowerQuery) &&
          !historySuggestions.some(
            h => h.text.toLowerCase() === item.toLowerCase()
          )
      )
      .slice(0, 5)
      .map((item, index) => ({
        id: `suggestion-${index}`,
        text: item,
        type: 'suggestion' as const,
      }));

    setSuggestions([...historySuggestions, ...filteredSuggestions]);
  };

  const handleSearch = (searchQuery?: string) => {
    const finalQuery = searchQuery || query;
    if (finalQuery.trim()) {
      addToSearchHistory(finalQuery);
      onSearch(finalQuery);
      setShowSuggestions(false);
    }
  };

  const handleSuggestionPress = (suggestion: SearchSuggestion) => {
    setQuery(suggestion.text);
    handleSearch(suggestion.text);
  };

  const clearSearchHistory = async () => {
    try {
      if (Platform.OS === 'web') {
        // Use localStorage for web
        localStorage.removeItem(SEARCH_HISTORY_KEY);
      } else {
        // Use AsyncStorage for mobile
        await AsyncStorage.removeItem(SEARCH_HISTORY_KEY);
      }
      setSearchHistory([]);
      setSuggestions([]);
    } catch (error) {
      console.error('Error clearing search history:', error);
    }
  };

  const renderSuggestion = ({ item }: { item: SearchSuggestion }) => (
    <TouchableOpacity
      style={styles.suggestionItem}
      onPress={() => handleSuggestionPress(item)}
    >
      <Text style={styles.suggestionIcon}>
        {item.type === 'history' ? '🕐' : '🔍'}
      </Text>
      <Text style={styles.suggestionText}>{item.text}</Text>
      <Text style={styles.suggestionType}>
        {item.type === 'history' ? 'Recent' : 'Suggestion'}
      </Text>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <View style={styles.searchContainer}>
        <View style={styles.inputContainer}>
          <Text style={styles.searchIcon}>🔍</Text>
          <TextInput
            style={styles.input}
            value={query}
            onChangeText={setQuery}
            placeholder={placeholder}
            placeholderTextColor="#999"
            onSubmitEditing={() => handleSearch()}
            returnKeyType="search"
          />
          {query.length > 0 && (
            <TouchableOpacity
              style={styles.clearButton}
              onPress={() => {
                setQuery('');
                setShowSuggestions(false);
              }}
            >
              <Text style={styles.clearIcon}>✕</Text>
            </TouchableOpacity>
          )}
        </View>

        {showFilters && (
          <TouchableOpacity style={styles.filterButton} onPress={onFilterPress}>
            <Text style={styles.filterIcon}>⚙️</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Suggestions Modal */}
      <Modal
        visible={showSuggestions}
        transparent
        animationType="fade"
        onRequestClose={() => setShowSuggestions(false)}
      >
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setShowSuggestions(false)}
        >
          <View style={styles.suggestionsContainer}>
            <FlatList
              data={suggestions}
              renderItem={renderSuggestion}
              keyExtractor={item => item.id}
              style={styles.suggestionsList}
              keyboardShouldPersistTaps="handled"
            />

            {searchHistory.length > 0 && (
              <TouchableOpacity
                style={styles.clearHistoryButton}
                onPress={clearSearchHistory}
              >
                <Text style={styles.clearHistoryText}>
                  Clear Search History
                </Text>
              </TouchableOpacity>
            )}
          </View>
        </TouchableOpacity>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    zIndex: 1000,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: '#fff',
  },
  inputContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
    borderRadius: 25,
    paddingHorizontal: 16,
    paddingVertical: 12,
    marginRight: 8,
  },
  searchIcon: {
    fontSize: 16,
    marginRight: 8,
    color: '#666',
  },
  input: {
    flex: 1,
    fontSize: 16,
    color: '#333',
  },
  clearButton: {
    padding: 4,
  },
  clearIcon: {
    fontSize: 14,
    color: '#999',
  },
  filterButton: {
    padding: 12,
    backgroundColor: '#f5f5f5',
    borderRadius: 20,
  },
  filterIcon: {
    fontSize: 16,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.1)',
  },
  suggestionsContainer: {
    backgroundColor: '#fff',
    marginHorizontal: 16,
    marginTop: 100,
    borderRadius: 8,
    maxHeight: 300,
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
  },
  suggestionsList: {
    maxHeight: 250,
  },
  suggestionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  suggestionIcon: {
    fontSize: 14,
    marginRight: 12,
  },
  suggestionText: {
    flex: 1,
    fontSize: 16,
    color: '#333',
  },
  suggestionType: {
    fontSize: 12,
    color: '#999',
  },
  clearHistoryButton: {
    padding: 16,
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
  },
  clearHistoryText: {
    fontSize: 14,
    color: '#007AFF',
  },
});
