import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Modal,
  Image,
  Alert,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { Ionicons } from '@expo/vector-icons';
import { styles } from '../styles/EditDeck.styles';

interface EditDeckModalProps {
  visible: boolean;
  initialName: string;
  initialImage?: string;
  onClose: () => void;
  onSave: (name: string, coverImage?: string) => void;
}

export const EditDeckModal: React.FC<EditDeckModalProps> = ({
  visible,
  initialName,
  initialImage,
  onClose,
  onSave,
}) => {
  const [name, setName] = useState(initialName);
  const [image, setImage] = useState<string | undefined>(initialImage);

  useEffect(() => {
    if (visible) {
      setName(initialName);
      setImage(initialImage);
    }
  }, [visible, initialName, initialImage]);

  const handlePickImage = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (!permission.granted) {
      Alert.alert(
        'Geen toegang',
        'Je hebt geen toestemming gegeven om foto’s uit je galerij te kiezen.'
      );
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.7,
    });

    if (!result.canceled && result.assets.length > 0) {
      setImage(result.assets[0].uri);
    }
  };

  const handleSave = () => {
    onSave(name, image);
    onClose();
  };

  return (
    <Modal visible={visible} transparent animationType="fade">
      <View style={styles.overlay}>
        <View style={styles.card}>
          <Text style={styles.title}>Deck bewerken</Text>

          <View style={styles.imageRow}>
            <Image
              source={{
                uri:
                  image ||
                  'https://images.ygoprodeck.com/images/cards_small/89631139.jpg',
              }}
              style={styles.preview}
            />
            <TouchableOpacity style={styles.pickBtn} onPress={handlePickImage}>
              <Ionicons name="image-outline" size={18} color="#007AFF" />
              <Text style={styles.pickBtnText}>Kies afbeelding</Text>
            </TouchableOpacity>
          </View>

          <Text style={styles.label}>Decknaam</Text>
          <TextInput
            style={styles.input}
            placeholder="Naam van je deck"
            value={name}
            onChangeText={setName}
          />

          <View style={styles.actions}>
            <TouchableOpacity style={styles.cancelBtn} onPress={onClose}>
              <Text style={styles.cancelText}>Annuleer</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.saveBtn} onPress={handleSave}>
              <Text style={styles.saveText}>Opslaan</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
};