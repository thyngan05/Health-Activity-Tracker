import { StyleSheet } from 'react-native';

export default StyleSheet.create({
    container:      { flex: 1, backgroundColor: '#F8F9FB' },
    profileSection: { alignItems: 'center', marginTop: 30, marginBottom: 10 },
    avatarWrap:     { position: 'relative' },
    editBadge:      { position: 'absolute', bottom: 0, right: 0, backgroundColor: '#006B3C', padding: 6, borderRadius: 15, borderWidth: 2, borderColor: '#FFF' },
    userName:       { fontSize: 22, fontWeight: 'bold', marginTop: 15, color: '#1A1A1A' },
    userEmail:      { fontSize: 14, color: '#666', marginTop: 5 },
    sectionCard:    { marginHorizontal: 16, marginTop: 12, borderRadius: 15, overflow: 'hidden' },
    sectionTitle:   { fontSize: 11, fontWeight: 'bold', color: '#999' },
    iconBox:        { width: 40, height: 40, backgroundColor: '#F0F2F5', borderRadius: 20, justifyContent: 'center', alignItems: 'center', alignSelf: 'center', marginLeft: 8 },
    screen:         { flex: 1, backgroundColor: '#F8F9FA' },
    header:         { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 16, backgroundColor: '#FFF', borderBottomWidth: 1, borderBottomColor: '#F0F0F0' },
    title:          { fontSize: 18, fontWeight: '600', color: '#1A1A1A' },
    body:           { padding: 20, gap: 12 },
    btn:            { marginTop: 4, borderRadius: 12 },
});
