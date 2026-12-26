import { StyleSheet } from 'react-native';

export const styles = StyleSheet.create({
  topRow: { flexDirection: 'row', marginBottom: 16, gap: 14 },
  cardImage: { width: 135, height: 196, borderRadius: 8, backgroundColor: '#E5E7EB' },
  headerInfo: { flex: 1, justifyContent: 'center' },
  title: { fontSize: 20, fontWeight: '800', color: '#111827', marginBottom: 4 },
  typeSubtitle: { fontSize: 13, color: '#6B7280', marginBottom: 12 },
  statsGrid: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 12 },
  statBox: { alignItems: 'center' },
  statValue: { fontSize: 15, fontWeight: '700', color: '#111827', marginTop: 2 },
  statLabel: { fontSize: 11, color: '#6B7280' },
  badgeRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  badge: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 16,
  },
  badgeText: { fontSize: 12, fontWeight: '600', color: '#374151' },
});