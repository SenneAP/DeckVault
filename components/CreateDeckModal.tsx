import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Modal
} from 'react-native';
import { styles } from '@/styles/CreateDeck.styles';

interface CreateDeckModalProps {
  visible: boolean;
  onClose: () => void;
  onCreate: (name: string) => void;
}

export const CreateDeckModal: React.FC<CreateDeckModalProps> = ({
  visible,
  onClose,
  onCreate,
}) => {
  const [name, setName] = useState('');

  const handleSave = () => {
    onCreate(name);
    setName('');
  };

  return (
    <Modal visible={visible} transparent animationType="fade">
      <View style={styles.overlay}>
        <View style={styles.card}>
          <Text style={styles.title}>Nieuw deck maken</Text>
          <TextInput
            style={styles.input}
            placeholder="Bijv. Red-Eyes Deck"
            value={name}
            onChangeText={setName}
            autoFocus
          />
          <View style={styles.actions}>
            <TouchableOpacity style={styles.cancelBtn} onPress={onClose}>
              <Text style={styles.cancelText}>Annuleer</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.saveBtn} onPress={handleSave}>
              <Text style={styles.saveText}>Aanmaken</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
};