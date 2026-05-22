import { StyleSheet } from 'react-native';

export default StyleSheet.create({
    container:       { flex: 1, backgroundColor: '#F8F9FB' },
    profileSection:  { alignItems: 'center', marginTop: 30 },
    avatarContainer: { position: 'relative' },
    mainAvatar:      { width: 100, height: 100, borderRadius: 50 },
    editBadge:       { position: 'absolute', bottom: 0, right: 0, backgroundColor: '#006B3C', padding: 6, borderRadius: 15, borderWidth: 2, borderColor: '#FFF' },
    userName:        { fontSize: 22, fontWeight: 'bold', marginTop: 15, color: '#1A1A1A' },
    userEmail:       { fontSize: 14, color: '#666', marginTop: 5 },

    statsRow:        { flexDirection: 'row', justifyContent: 'center', gap: 15, marginTop: 25 },
    statCard:        { backgroundColor: '#FFF', paddingVertical: 15, paddingHorizontal: 25, borderRadius: 15, alignItems: 'center', elevation: 2, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 4 },
    statLabel:       { fontSize: 10, color: '#999', fontWeight: 'bold' },
    statValue:       { fontSize: 24, fontWeight: 'bold', color: '#1E88E5' },
    statUnit:        { fontSize: 14, fontWeight: 'normal' },

    sectionCard:     { backgroundColor: '#FFF', marginHorizontal: 20, marginTop: 20, borderRadius: 15, padding: 15 },
    sectionTitle:    { fontSize: 12, fontWeight: 'bold', color: '#999', marginBottom: 10, marginLeft: 10 },
    item:            { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: '#F0F0F0' },
    itemLeft:        { flexDirection: 'row', alignItems: 'center' },
    iconBox:         { width: 40, height: 40, backgroundColor: '#F0F2F5', borderRadius: 20, justifyContent: 'center', alignItems: 'center' },
    itemLabel:       { marginLeft: 15, fontSize: 16, fontWeight: '500' },
    itemRight:       { flexDirection: 'row', alignItems: 'center' },
    rightText:       { color: '#999', marginRight: 5 },
});
