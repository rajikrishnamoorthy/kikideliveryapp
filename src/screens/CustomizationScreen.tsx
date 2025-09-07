import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Image,
  Alert,
} from 'react-native';
import { Cake } from '../types';
import { useCart } from '../contexts';
import { formatPriceDelta } from '../utils/currency';

interface CustomizationOption {
  id: string;
  type: 'color' | 'flavor' | 'topping';
  name: string;
  price: number;
  available: boolean;
}

interface CustomizationScreenProps {
  cake: Cake;
  onBack: () => void;
  onSaveCustomization: (customization: CustomizationData) => void;
}

interface CustomizationData {
  message: string;
  selectedColors: string[];
  selectedFlavors: string[];
  selectedToppings: string[];
  referenceImage: string | null;
  totalCustomizationPrice: number;
}

const COLOR_OPTIONS: CustomizationOption[] = [
  { id: 'pink', type: 'color', name: 'Pink', price: 0, available: true },
  { id: 'blue', type: 'color', name: 'Blue', price: 0, available: true },
  { id: 'red', type: 'color', name: 'Red', price: 0, available: true },
  { id: 'green', type: 'color', name: 'Green', price: 0, available: true },
  { id: 'yellow', type: 'color', name: 'Yellow', price: 0, available: true },
  { id: 'purple', type: 'color', name: 'Purple', price: 0, available: true },
];

const FLAVOR_OPTIONS: CustomizationOption[] = [
  { id: 'vanilla', type: 'flavor', name: 'Vanilla', price: 0, available: true },
  {
    id: 'chocolate',
    type: 'flavor',
    name: 'Chocolate',
    price: 0,
    available: true,
  },
  {
    id: 'strawberry',
    type: 'flavor',
    name: 'Strawberry',
    price: 50,
    available: true,
  },
  { id: 'mango', type: 'flavor', name: 'Mango', price: 75, available: true },
  {
    id: 'butterscotch',
    type: 'flavor',
    name: 'Butterscotch',
    price: 50,
    available: true,
  },
  { id: 'coffee', type: 'flavor', name: 'Coffee', price: 25, available: true },
];

const TOPPING_OPTIONS: CustomizationOption[] = [
  {
    id: 'sprinkles',
    type: 'topping',
    name: 'Colorful Sprinkles',
    price: 25,
    available: true,
  },
  {
    id: 'chocolate_chips',
    type: 'topping',
    name: 'Chocolate Chips',
    price: 50,
    available: true,
  },
  {
    id: 'fresh_fruits',
    type: 'topping',
    name: 'Fresh Fruits',
    price: 100,
    available: true,
  },
  {
    id: 'nuts',
    type: 'topping',
    name: 'Mixed Nuts',
    price: 75,
    available: true,
  },
  {
    id: 'edible_flowers',
    type: 'topping',
    name: 'Edible Flowers',
    price: 150,
    available: true,
  },
  {
    id: 'gold_leaf',
    type: 'topping',
    name: 'Gold Leaf',
    price: 200,
    available: true,
  },
];

export function CustomizationScreen({
  cake,
  onBack,
  onSaveCustomization,
}: CustomizationScreenProps) {
  const [customMessage, setCustomMessage] = useState('');
  const [selectedColors, setSelectedColors] = useState<string[]>([]);
  const [selectedFlavors, setSelectedFlavors] = useState<string[]>([]);
  const [selectedToppings, setSelectedToppings] = useState<string[]>([]);
  const [referenceImage, setReferenceImage] = useState<string | null>(null);

  const toggleSelection = (
    id: string,
    currentSelection: string[],
    setSelection: React.Dispatch<React.SetStateAction<string[]>>,
    maxSelections: number = 3
  ) => {
    if (currentSelection.includes(id)) {
      setSelection(currentSelection.filter(item => item !== id));
    } else if (currentSelection.length < maxSelections) {
      setSelection([...currentSelection, id]);
    } else {
      Alert.alert(
        'Selection Limit',
        `You can select up to ${maxSelections} options only.`
      );
    }
  };

  const calculateCustomizationPrice = () => {
    let total = 0;

    // Add flavor prices
    selectedFlavors.forEach(flavorId => {
      const flavor = FLAVOR_OPTIONS.find(f => f.id === flavorId);
      if (flavor) total += flavor.price;
    });

    // Add topping prices
    selectedToppings.forEach(toppingId => {
      const topping = TOPPING_OPTIONS.find(t => t.id === toppingId);
      if (topping) total += topping.price;
    });

    // Colors are free

    return total;
  };

  const handleImageUpload = () => {
    // Simulate image upload - in real app would use image picker
    Alert.alert('Upload Reference Image', 'Choose an option:', [
      { text: 'Camera', onPress: () => simulateImageUpload('camera') },
      { text: 'Gallery', onPress: () => simulateImageUpload('gallery') },
      { text: 'Cancel', style: 'cancel' },
    ]);
  };

  const simulateImageUpload = (source: 'camera' | 'gallery') => {
    // Simulate image upload with placeholder
    const placeholderImages = [
      'https://via.placeholder.com/300x300/FFB6C1/000000?text=Reference+Image+1',
      'https://via.placeholder.com/300x300/98FB98/000000?text=Reference+Image+2',
      'https://via.placeholder.com/300x300/87CEEB/000000?text=Reference+Image+3',
    ];

    const randomImage =
      placeholderImages[Math.floor(Math.random() * placeholderImages.length)];
    setReferenceImage(randomImage);

    Alert.alert('Image Uploaded', `Reference image uploaded from ${source}!`);
  };

  const removeReferenceImage = () => {
    setReferenceImage(null);
  };

  const handleSaveCustomization = () => {
    const customizationData: CustomizationData = {
      message: customMessage.trim(),
      selectedColors,
      selectedFlavors,
      selectedToppings,
      referenceImage,
      totalCustomizationPrice: calculateCustomizationPrice(),
    };

    if (
      customizationData.message ||
      customizationData.selectedColors.length > 0 ||
      customizationData.selectedFlavors.length > 0 ||
      customizationData.selectedToppings.length > 0 ||
      customizationData.referenceImage
    ) {
      onSaveCustomization(customizationData);
    } else {
      Alert.alert(
        'No Customization',
        'Please add at least one customization option.'
      );
    }
  };

  const formatPrice = (price: number) => formatPriceDelta(price);

  const getColorStyle = (colorId: string) => {
    const colorMap: { [key: string]: string } = {
      pink: '#FFB6C1',
      blue: '#87CEEB',
      red: '#FF6B6B',
      green: '#98FB98',
      yellow: '#FFFF99',
      purple: '#DDA0DD',
    };
    return { backgroundColor: colorMap[colorId] || '#ccc' };
  };

  const renderOptionSection = (
    title: string,
    options: CustomizationOption[],
    selectedItems: string[],
    onToggle: (id: string) => void,
    maxSelections: number,
    renderCustomItem?: (
      option: CustomizationOption,
      isSelected: boolean
    ) => React.ReactNode
  ) => (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>
        {title} ({selectedItems.length}/{maxSelections})
      </Text>
      <View style={styles.optionsGrid}>
        {options.map(option => {
          const isSelected = selectedItems.includes(option.id);

          if (renderCustomItem) {
            return (
              <TouchableOpacity
                key={option.id}
                onPress={() => onToggle(option.id)}
                disabled={!option.available}
              >
                {renderCustomItem(option, isSelected)}
              </TouchableOpacity>
            );
          }

          return (
            <TouchableOpacity
              key={option.id}
              style={[
                styles.optionItem,
                isSelected && styles.selectedOption,
                !option.available && styles.disabledOption,
              ]}
              onPress={() => onToggle(option.id)}
              disabled={!option.available}
            >
              <Text
                style={[
                  styles.optionText,
                  isSelected && styles.selectedOptionText,
                  !option.available && styles.disabledOptionText,
                ]}
              >
                {option.name}
              </Text>
              <Text
                style={[
                  styles.optionPrice,
                  isSelected && styles.selectedOptionPrice,
                ]}
              >
                {formatPrice(option.price)}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={onBack}>
          <Text style={styles.backBtnText}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Customize {cake.name}</Text>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Cake Preview */}
        <View style={styles.previewSection}>
          <Image source={{ uri: cake.images[0] }} style={styles.previewImage} />
          <Text style={styles.previewText}>Customizing: {cake.name}</Text>
        </View>

        {/* Custom Message */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Custom Message</Text>
          <TextInput
            style={styles.messageInput}
            placeholder="Enter your custom message (e.g., Happy Birthday John!)"
            value={customMessage}
            onChangeText={setCustomMessage}
            maxLength={100}
            multiline
          />
          <Text style={styles.characterCount}>
            {customMessage.length}/100 characters
          </Text>
        </View>

        {/* Reference Image Upload */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Reference Image (Optional)</Text>
          <Text style={styles.sectionDescription}>
            Upload a reference image to help us understand your vision
          </Text>

          {referenceImage ? (
            <View style={styles.uploadedImageContainer}>
              <Image
                source={{ uri: referenceImage }}
                style={styles.uploadedImage}
              />
              <TouchableOpacity
                style={styles.removeImageButton}
                onPress={removeReferenceImage}
              >
                <Text style={styles.removeImageText}>✕</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <TouchableOpacity
              style={styles.uploadButton}
              onPress={handleImageUpload}
            >
              <Text style={styles.uploadIcon}>📷</Text>
              <Text style={styles.uploadText}>Upload Reference Image</Text>
              <Text style={styles.uploadSubtext}>Camera or Gallery</Text>
            </TouchableOpacity>
          )}
        </View>

        {/* Color Selection */}
        {renderOptionSection(
          'Frosting Colors',
          COLOR_OPTIONS,
          selectedColors,
          id => toggleSelection(id, selectedColors, setSelectedColors, 2),
          2,
          (option, isSelected) => (
            <View
              style={[
                styles.colorOption,
                isSelected && styles.selectedColorOption,
              ]}
            >
              <View style={[styles.colorCircle, getColorStyle(option.id)]} />
              <Text
                style={[
                  styles.colorText,
                  isSelected && styles.selectedColorText,
                ]}
              >
                {option.name}
              </Text>
            </View>
          )
        )}

        {/* Flavor Selection */}
        {renderOptionSection(
          'Additional Flavors',
          FLAVOR_OPTIONS,
          selectedFlavors,
          id => toggleSelection(id, selectedFlavors, setSelectedFlavors, 2),
          2
        )}

        {/* Toppings Selection */}
        {renderOptionSection(
          'Toppings & Decorations',
          TOPPING_OPTIONS,
          selectedToppings,
          id => toggleSelection(id, selectedToppings, setSelectedToppings, 3),
          3
        )}

        {/* Customization Summary */}
        <View style={styles.summarySection}>
          <Text style={styles.summaryTitle}>Customization Summary</Text>

          {customMessage && (
            <View style={styles.summaryItem}>
              <Text style={styles.summaryLabel}>Message:</Text>
              <Text style={styles.summaryValue}>"{customMessage}"</Text>
            </View>
          )}

          {selectedColors.length > 0 && (
            <View style={styles.summaryItem}>
              <Text style={styles.summaryLabel}>Colors:</Text>
              <Text style={styles.summaryValue}>
                {selectedColors
                  .map(id => COLOR_OPTIONS.find(c => c.id === id)?.name)
                  .join(', ')}
              </Text>
            </View>
          )}

          {selectedFlavors.length > 0 && (
            <View style={styles.summaryItem}>
              <Text style={styles.summaryLabel}>Flavors:</Text>
              <Text style={styles.summaryValue}>
                {selectedFlavors
                  .map(id => FLAVOR_OPTIONS.find(f => f.id === id)?.name)
                  .join(', ')}
              </Text>
            </View>
          )}

          {selectedToppings.length > 0 && (
            <View style={styles.summaryItem}>
              <Text style={styles.summaryLabel}>Toppings:</Text>
              <Text style={styles.summaryValue}>
                {selectedToppings
                  .map(id => TOPPING_OPTIONS.find(t => t.id === id)?.name)
                  .join(', ')}
              </Text>
            </View>
          )}

          <View style={styles.priceRow}>
            <Text style={styles.priceLabel}>Customization Cost:</Text>
            <Text style={styles.priceValue}>
              ₹{calculateCustomizationPrice()}
            </Text>
          </View>
        </View>
      </ScrollView>

      {/* Bottom Actions */}
      <View style={styles.bottomActions}>
        <TouchableOpacity
          style={styles.saveButton}
          onPress={handleSaveCustomization}
        >
          <Text style={styles.saveButtonText}>
            Save Customization • {formatPriceDelta(calculateCustomizationPrice())}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
    backgroundColor: '#f8f9fa',
  },
  backBtn: {
    marginRight: 16,
  },
  backBtnText: {
    fontSize: 16,
    color: '#007AFF',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    flex: 1,
  },
  content: {
    flex: 1,
  },
  previewSection: {
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#f8f9fa',
  },
  previewImage: {
    width: 120,
    height: 120,
    borderRadius: 60,
    marginBottom: 12,
  },
  previewText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  section: {
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  sectionDescription: {
    fontSize: 14,
    color: '#666',
    marginBottom: 16,
  },
  messageInput: {
    borderWidth: 1,
    borderColor: '#e0e0e0',
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    minHeight: 80,
    textAlignVertical: 'top',
  },
  characterCount: {
    fontSize: 12,
    color: '#999',
    textAlign: 'right',
    marginTop: 8,
  },
  uploadButton: {
    borderWidth: 2,
    borderColor: '#007AFF',
    borderStyle: 'dashed',
    borderRadius: 12,
    padding: 32,
    alignItems: 'center',
    backgroundColor: '#f8f9ff',
  },
  uploadIcon: {
    fontSize: 32,
    marginBottom: 8,
  },
  uploadText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#007AFF',
    marginBottom: 4,
  },
  uploadSubtext: {
    fontSize: 14,
    color: '#666',
  },
  uploadedImageContainer: {
    position: 'relative',
    alignSelf: 'center',
  },
  uploadedImage: {
    width: 200,
    height: 200,
    borderRadius: 12,
  },
  removeImageButton: {
    position: 'absolute',
    top: -8,
    right: -8,
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#FF3B30',
    justifyContent: 'center',
    alignItems: 'center',
  },
  removeImageText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
  },
  optionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 8,
  },
  optionItem: {
    borderWidth: 1,
    borderColor: '#e0e0e0',
    borderRadius: 12,
    padding: 12,
    margin: 4,
    minWidth: 100,
    alignItems: 'center',
  },
  selectedOption: {
    borderColor: '#007AFF',
    backgroundColor: '#f0f8ff',
  },
  disabledOption: {
    opacity: 0.5,
  },
  optionText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    textAlign: 'center',
    marginBottom: 4,
  },
  selectedOptionText: {
    color: '#007AFF',
  },
  disabledOptionText: {
    color: '#999',
  },
  optionPrice: {
    fontSize: 12,
    color: '#666',
  },
  selectedOptionPrice: {
    color: '#007AFF',
  },
  colorOption: {
    alignItems: 'center',
    padding: 12,
    margin: 4,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: 'transparent',
    minWidth: 80,
  },
  selectedColorOption: {
    borderColor: '#007AFF',
    backgroundColor: '#f0f8ff',
  },
  colorCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#ddd',
  },
  colorText: {
    fontSize: 12,
    color: '#333',
    textAlign: 'center',
  },
  selectedColorText: {
    color: '#007AFF',
    fontWeight: '600',
  },
  summarySection: {
    padding: 16,
    backgroundColor: '#f8f9fa',
  },
  summaryTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 16,
  },
  summaryItem: {
    marginBottom: 12,
  },
  summaryLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  summaryValue: {
    fontSize: 14,
    color: '#666',
  },
  priceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
    marginTop: 8,
  },
  priceLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  priceValue: {
    fontSize: 18,
    fontWeight: '700',
    color: '#007AFF',
  },
  bottomActions: {
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
    backgroundColor: '#fff',
  },
  saveButton: {
    backgroundColor: '#007AFF',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  saveButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
});
