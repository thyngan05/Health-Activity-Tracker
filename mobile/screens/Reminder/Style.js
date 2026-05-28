import { StyleSheet } from 'react-native';

export default StyleSheet.create({
    scrollContent:  { paddingHorizontal: 20, paddingBottom: 20, paddingTop: 70 },
    pageTitle:      { fontSize: 26, fontWeight: 'bold', color: '#1E293B', marginTop: 16 },
    subTitle:       { color: '#64748B', marginTop: 4, marginBottom: 4 },
    sectionTitle:   { fontSize: 16, fontWeight: 'bold', color: '#1A1A1A', marginTop: 8, marginBottom: 12 },
    label:          { fontWeight: '600', color: '#444', marginBottom: 8 },
    chipRow:        { flexDirection: 'row', flexWrap: 'wrap', marginBottom: 12 },
    typeChip:       { marginRight: 8, marginBottom: 8, backgroundColor: '#F1F5F9' },
    iconContainer:  { padding: 10, borderRadius: 50, marginRight: 15 },
    reminderInfo:   { flex: 1 },
    reminderName:   { fontSize: 15, fontWeight: 'bold', color: '#1A1A1A' },
    reminderTime:   { fontSize: 18, fontWeight: '600', color: '#1E293B', marginTop: 2 },
    reminderDays:   { fontSize: 12, color: '#888', marginTop: 2 },
});
