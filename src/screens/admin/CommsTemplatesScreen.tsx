import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  Modal,
  TextInput,
} from 'react-native';
import { useAdmin } from '../../contexts/AdminContext';
import { adminService } from '../../services/adminService';
import { CommunicationTemplate } from '../../types';

export function CommsTemplatesScreen({ navigation }: any) {
  const { hasPermission } = useAdmin();
  const [templates, setTemplates] = useState<CommunicationTemplate[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedTemplate, setSelectedTemplate] = useState<CommunicationTemplate | null>(null);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showTestModal, setShowTestModal] = useState(false);
  const [editContent, setEditContent] = useState('');
  const [testVariables, setTestVariables] = useState<Record<string, string>>({});
  const [testPreview, setTestPreview] = useState('');

  useEffect(() => {
    loadTemplates();
  }, []);

  const loadTemplates = async () => {
    try {
      setLoading(true);
      const templateData = await adminService.getTemplates();
      setTemplates(templateData);
    } catch (error) {
      Alert.alert('Error', 'Failed to load templates');
    } finally {
      setLoading(false);
    }
  };

  const handleEditTemplate = (template: CommunicationTemplate) => {
    if (!hasPermission('write')) {
      Alert.alert('Permission Denied', 'You need write permission for this action');
      return;
    }

    setSelectedTemplate(template);
    setEditContent(template.content);
    setShowEditModal(true);
  };

  const handleSaveTemplate = async () => {
    if (!selectedTemplate || !editContent.trim()) {
      Alert.alert('Error', 'Please enter template content');
      return;
    }

    try {
      await adminService.saveTemplate({
        id: selectedTemplate.id,
        content: editContent.trim(),
      });
      Alert.alert('Success', 'Template saved successfully');
      setShowEditModal(false);
      setSelectedTemplate(null);
      setEditContent('');
      loadTemplates(); // Refresh the list
    } catch (error) {
      Alert.alert('Error', 'Failed to save template');
    }
  };

  const handleTestTemplate = (template: CommunicationTemplate) => {
    setSelectedTemplate(template);
    setTestVariables({});
    setTestPreview('');
    setShowTestModal(true);
  };

  const handleTestPreview = async () => {
    if (!selectedTemplate) return;

    try {
      const result = await adminService.testTemplate(selectedTemplate.id, testVariables);
      setTestPreview(result.preview);
    } catch (error) {
      Alert.alert('Error', 'Failed to generate preview');
    }
  };

  const handleSendSample = () => {
    Alert.alert('Send Sample', 'Sample message sent successfully');
  };

  const getTemplateTypeColor = (type: string) => {
    switch (type) {
      case 'delay':
        return '#FF9500';
      case 'substitution':
        return '#FF3B30';
      case 'eta':
        return '#007AFF';
      default:
        return '#666';
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#007AFF" />
        <Text style={styles.loadingText}>Loading Communications...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Communications</Text>
      </View>

      {/* Template Types */}
      <View style={styles.templateTypes}>
        <Text style={styles.templateTypesLabel}>Templates</Text>
        <View style={styles.typeButtons}>
          <TouchableOpacity style={styles.typeButton}>
            <Text style={styles.typeButtonText}>Delay</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.typeButton}>
            <Text style={styles.typeButtonText}>Substitution</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.typeButton}>
            <Text style={styles.typeButtonText}>ETA</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Templates List */}
      <ScrollView style={styles.templatesList}>
        {templates.map((template) => (
          <View key={template.id} style={styles.templateCard}>
            <View style={styles.templateHeader}>
              <Text style={styles.templateTitle}>{template.title}</Text>
              <View style={[
                styles.templateType,
                { backgroundColor: getTemplateTypeColor(template.type) }
              ]}>
                <Text style={styles.templateTypeText}>{template.type}</Text>
              </View>
            </View>

            <Text style={styles.templateContent}>{template.content}</Text>

            {template.variables.length > 0 && (
              <View style={styles.variablesContainer}>
                <Text style={styles.variablesLabel}>Variables:</Text>
                <View style={styles.variablesList}>
                  {template.variables.map((variable, index) => (
                    <View key={index} style={styles.variableTag}>
                      <Text style={styles.variableText}>{variable}</Text>
                    </View>
                  ))}
                </View>
              </View>
            )}

            <View style={styles.templateActions}>
              <TouchableOpacity
                style={styles.actionButton}
                onPress={() => handleTestTemplate(template)}
              >
                <Text style={styles.actionButtonText}>Test Preview</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.actionButton}
                onPress={handleSendSample}
              >
                <Text style={styles.actionButtonText}>Send Sample</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.actionButton}
                onPress={() => handleEditTemplate(template)}
              >
                <Text style={styles.actionButtonText}>Save</Text>
              </TouchableOpacity>
            </View>
          </View>
        ))}
      </ScrollView>

      {/* Edit Template Modal */}
      <Modal
        visible={showEditModal}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setShowEditModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>
              Edit {selectedTemplate?.title}
            </Text>
            
            <Text style={styles.modalLabel}>Template Content:</Text>
            <TextInput
              style={styles.modalInput}
              value={editContent}
              onChangeText={setEditContent}
              placeholder="Enter template content with variables like {order_id}"
              multiline
              numberOfLines={6}
            />
            
            <View style={styles.modalActions}>
              <TouchableOpacity
                style={styles.modalButton}
                onPress={handleSaveTemplate}
              >
                <Text style={styles.modalButtonText}>Save</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.modalCancelButton}
                onPress={() => {
                  setShowEditModal(false);
                  setSelectedTemplate(null);
                  setEditContent('');
                }}
              >
                <Text style={styles.modalCancelButtonText}>Cancel</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Test Template Modal */}
      <Modal
        visible={showTestModal}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setShowTestModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>
              Test {selectedTemplate?.title}
            </Text>
            
            {selectedTemplate?.variables.map((variable) => (
              <View key={variable} style={styles.variableInputContainer}>
                <Text style={styles.modalLabel}>{variable}:</Text>
                <TextInput
                  style={styles.variableInput}
                  value={testVariables[variable] || ''}
                  onChangeText={(text) => setTestVariables(prev => ({
                    ...prev,
                    [variable]: text
                  }))}
                  placeholder={`Enter value for ${variable}`}
                />
              </View>
            ))}
            
            <TouchableOpacity
              style={styles.previewButton}
              onPress={handleTestPreview}
            >
              <Text style={styles.previewButtonText}>Generate Preview</Text>
            </TouchableOpacity>
            
            {testPreview && (
              <View style={styles.previewContainer}>
                <Text style={styles.previewLabel}>Preview:</Text>
                <Text style={styles.previewText}>{testPreview}</Text>
              </View>
            )}
            
            <TouchableOpacity
              style={styles.modalCancelButton}
              onPress={() => {
                setShowTestModal(false);
                setSelectedTemplate(null);
                setTestVariables({});
                setTestPreview('');
              }}
            >
              <Text style={styles.modalCancelButtonText}>Close</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: '#666',
  },
  header: {
    backgroundColor: '#fff',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
  },
  templateTypes: {
    backgroundColor: '#fff',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  templateTypesLabel: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 15,
  },
  typeButtons: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  typeButton: {
    backgroundColor: '#f0f0f0',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
  },
  typeButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
  },
  templatesList: {
    flex: 1,
  },
  templateCard: {
    backgroundColor: '#fff',
    margin: 15,
    padding: 20,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  templateHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },
  templateTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    flex: 1,
  },
  templateType: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  templateTypeText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
  },
  templateContent: {
    fontSize: 16,
    color: '#333',
    marginBottom: 15,
    fontStyle: 'italic',
  },
  variablesContainer: {
    marginBottom: 15,
  },
  variablesLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  variablesList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  variableTag: {
    backgroundColor: '#e3f2fd',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
    marginRight: 8,
    marginBottom: 4,
  },
  variableText: {
    fontSize: 12,
    color: '#1976d2',
    fontWeight: '500',
  },
  templateActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  actionButton: {
    backgroundColor: '#007AFF',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 6,
    flex: 1,
    marginHorizontal: 3,
    alignItems: 'center',
  },
  actionButtonText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 20,
    width: '90%',
    maxWidth: 400,
    maxHeight: '80%',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 20,
  },
  modalLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  modalInput: {
    borderWidth: 1,
    borderColor: '#e0e0e0',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    marginBottom: 20,
    minHeight: 120,
    textAlignVertical: 'top',
  },
  variableInputContainer: {
    marginBottom: 15,
  },
  variableInput: {
    borderWidth: 1,
    borderColor: '#e0e0e0',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
  },
  previewButton: {
    backgroundColor: '#007AFF',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 15,
  },
  previewButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  previewContainer: {
    backgroundColor: '#f8f9fa',
    padding: 15,
    borderRadius: 8,
    marginBottom: 15,
  },
  previewLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  previewText: {
    fontSize: 14,
    color: '#666',
    fontStyle: 'italic',
  },
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  modalButton: {
    backgroundColor: '#007AFF',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 8,
    flex: 1,
    marginRight: 10,
    alignItems: 'center',
  },
  modalButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  modalCancelButton: {
    backgroundColor: '#FF3B30',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 8,
    flex: 1,
    marginLeft: 10,
    alignItems: 'center',
  },
  modalCancelButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
}); 