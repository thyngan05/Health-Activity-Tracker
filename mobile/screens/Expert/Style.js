import { StyleSheet, Platform } from 'react-native';

export default StyleSheet.create({
    container:        { padding: 20 },

    // Experts list
    mainTitle:        { fontSize: 28, fontWeight: 'bold', color: '#1A1A1A' },
    subText:          { fontSize: 15, color: '#666', marginTop: 8, lineHeight: 22 },
    name:             { fontSize: 17, fontWeight: 'bold', color: '#1A1A1A' },
    role:             { color: '#006B3C', fontSize: 13, fontWeight: '600', marginTop: 2 },
    ratingRow:        { flexDirection: 'row', alignItems: 'center', marginTop: 4 },
    ratingText:       { marginLeft: 4, color: '#888', fontSize: 12 },
    bio:              { color: '#555', fontSize: 14, marginTop: 12, lineHeight: 20 },

    // Expert Profile
    profileCard:      { alignItems: 'center', marginBottom: 25 },
    expertName:       { fontSize: 24, fontWeight: 'bold', color: '#1A1A1A', marginTop: 12 },
    expertTitle:      { fontSize: 16, color: '#666', marginTop: 5 },
    profileRatingRow: { flexDirection: 'row', alignItems: 'center', marginTop: 10 },
    profileRatingText:{ marginLeft: 5, color: '#666', fontWeight: '500' },
    statsRow:         { flexDirection: 'row', justifyContent: 'space-around', alignItems: 'center' },
    statItem:         { flex: 1, alignItems: 'center' },
    statValue:        { fontSize: 20, fontWeight: 'bold', color: '#1A1A1A' },
    statLabel:        { fontSize: 12, color: '#999', marginTop: 5 },
    section:          { marginBottom: 25 },
    sectionTitle:     { fontSize: 18, fontWeight: 'bold', color: '#1A1A1A', marginBottom: 12 },
    aboutText:        { fontSize: 15, color: '#666', lineHeight: 22 },
    protocolIcon:     { width: 45, height: 45, borderRadius: 12, alignItems: 'center', justifyContent: 'center', marginRight: 15 },
    protocolName:     { fontSize: 16, fontWeight: 'bold', color: '#1A1A1A' },
    protocolDesc:     { fontSize: 13, color: '#999', marginTop: 2 },
    protocolPrice:    { fontSize: 16, fontWeight: 'bold', color: '#006B3C' },
    footerAction:     { position: 'absolute', bottom: 20, left: 20, right: 20 },

    // Chat
    chatContent:      { padding: 16, paddingBottom: 8 },
    emptyContainer:   { alignItems: 'center', marginTop: 100 },
    emptyText:        { color: '#AAA', marginTop: 4, fontSize: 14 },
    msgRow:           { flexDirection: 'row', alignItems: 'flex-end', marginBottom: 6 },
    msgRowMe:         { justifyContent: 'flex-end' },
    msgRowExpert:     { justifyContent: 'flex-start' },
    msgAvatar:        { width: 30, height: 30, borderRadius: 15, marginRight: 8 },
    msgAvatarHidden:  { width: 30, height: 30, marginRight: 8, opacity: 0 },
    messageBubble:    { padding: 10, borderRadius: 18, paddingHorizontal: 14 },
    expertBubble:     { backgroundColor: '#FFF', borderBottomLeftRadius: 4, elevation: 1 },
    myBubble:         { backgroundColor: '#006B3C', borderBottomRightRadius: 4 },
    messageText:      { fontSize: 15, color: '#333', lineHeight: 21 },
    myText:           { color: '#FFF' },
    timeText:         { fontSize: 10, color: '#AAA', marginTop: 3 },
    inputArea:        { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 10, paddingVertical: 8, backgroundColor: '#FFF', borderTopWidth: 1, borderTopColor: '#EEE', paddingBottom: Platform.OS === 'ios' ? 28 : 10 },
    inputContainer:   { flex: 1, backgroundColor: '#F1F3F5', borderRadius: 22, paddingHorizontal: 15, marginRight: 4, minHeight: 44, justifyContent: 'center' },
    input:            { fontSize: 15, color: '#333', maxHeight: 100 },
    attachBtn:        { width: 40, height: 44, justifyContent: 'center', alignItems: 'center', marginRight: 4 },
    sendBtn:          { width: 44, height: 44, borderRadius: 22, justifyContent: 'center', alignItems: 'center' },
});
