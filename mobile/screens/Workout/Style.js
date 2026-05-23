import { StyleSheet } from 'react-native';

export default StyleSheet.create({
    headerTitle:      { fontSize: 18, fontWeight: 'bold', color: '#1A1A1A', marginLeft: 5 },

    calendarContainer:{ flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 20, marginVertical: 15 },
    dayCard:          { width: 60, height: 80, borderRadius: 15, backgroundColor: '#FFF', alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: '#EEE' },
    dayCardActive:    { backgroundColor: '#3B82F6', borderColor: '#3B82F6', elevation: 5 },
    dayText:          { fontSize: 12, color: '#666', fontWeight: 'bold' },
    dayTextActive:    { color: '#E3F2FD' },
    dateText:         { fontSize: 18, fontWeight: 'bold', color: '#1A1A1A', marginTop: 5 },
    dateTextActive:   { color: '#FFF' },
    dot:              { width: 4, height: 4, borderRadius: 2, backgroundColor: '#FF4D6D', marginTop: 5 },

    infoSection:      { marginBottom: 20 },
    categoryTitle:    { fontSize: 20, fontWeight: 'bold', color: '#1A1A1A' },
    metaRow:          { flexDirection: 'row', marginTop: 8 },
    metaItem:         { flexDirection: 'row', alignItems: 'center', marginRight: 20 },
    metaText:         { fontSize: 14, color: '#666', marginLeft: 5 },

    exerciseHeader:   { flexDirection: 'row', marginBottom: 12 },
    exerciseImage:    { width: 70, height: 70, borderRadius: 12, backgroundColor: '#F8F9FA' },
    exerciseTitleArea:{ flex: 1, marginLeft: 15 },
    exerciseName:     { fontSize: 16, fontWeight: 'bold', color: '#1A1A1A' },
    tagBlue:          { backgroundColor: '#E3F2FD' },
    tagGray:          { backgroundColor: '#F1F3F5' },
    tagTextBlue:      { color: '#1976D2', fontSize: 11 },
    tagTextGray:      { color: '#666', fontSize: 11 },
    statsRow:         { flexDirection: 'row', justifyContent: 'space-around', marginTop: 16, borderTopWidth: 1, borderTopColor: '#F1F3F5', paddingTop: 12 },
    statBox:          { alignItems: 'center' },
    statLabel:        { fontSize: 11, color: '#999', fontWeight: 'bold', marginBottom: 5 },
    statValue:        { fontSize: 15, fontWeight: 'bold', color: '#1A1A1A' },
});
