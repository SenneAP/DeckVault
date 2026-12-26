import { StyleSheet } from 'react-native';

export const styles = StyleSheet.create({
  container: { marginBottom: 12 },
  scroll: { gap: 8, paddingVertical: 2 },
  chip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  chipActive: { backgroundColor: '#007AFF', borderColor: '#007AFF' },
  text: { fontSize: 13, fontWeight: '600', color: '#374151' },
  textActive: { color: '#FFFFFF' },
});