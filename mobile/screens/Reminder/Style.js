import { StyleSheet } from 'react-native';

export default StyleSheet.create({
    container:       { flex: 1, backgroundColor: '#F8FAFC' },
    content:         { padding: 20 },
    headerTitle:     { fontSize: 28, fontWeight: 'bold', color: '#1E293B', marginTop: 40 },
    subTitle:        { color: '#64748B', marginVertical: 5 },
    addButton:       { backgroundColor: '#22C55E', flexDirection: 'row', padding: 12, borderRadius: 10, width: 160, alignItems: 'center', marginTop: 10 },
    addButtonText:   { color: 'white', fontWeight: 'bold', marginLeft: 5 },
    sectionTitle:    { fontSize: 20, fontWeight: 'bold', marginTop: 25, marginBottom: 15 },
    reminderCard:    { backgroundColor: 'white', padding: 15, borderRadius: 15, flexDirection: 'row', alignItems: 'center', marginBottom: 12, elevation: 2 },
    iconContainer:   { padding: 10, borderRadius: 50, marginRight: 15 },
    reminderInfo:    { flex: 1 },
    reminderName:    { fontSize: 16, fontWeight: 'bold' },
    reminderTime:    { fontSize: 18, color: '#1E293B', marginTop: 2 },
    createContainer: { marginTop: 20, paddingBottom: 120 },
    label:           { fontWeight: 'bold', marginTop: 15, marginBottom: 5 },
    categoryRow:     { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 15 },
    catItem:         { backgroundColor: 'white', padding: 10, borderRadius: 10, borderWidth: 1, borderColor: '#E2E8F0', width: '23%', alignItems: 'center' },
    catText:         { fontSize: 11 },
    input:           { backgroundColor: 'white', padding: 12, borderRadius: 10, borderWidth: 1, borderColor: '#E2E8F0' },
    saveButton:      { backgroundColor: '#065F46', padding: 15, borderRadius: 12, alignItems: 'center', marginTop: 25 },
    saveButtonText:  { color: 'white', fontWeight: 'bold', fontSize: 16 },
});
