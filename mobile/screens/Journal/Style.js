import { StyleSheet } from 'react-native';

export default StyleSheet.create({
    scrollContent:  { padding: 20 },
    titleSection:   { marginBottom: 20 },
    mainTitle:      { fontSize: 28, fontWeight: 'bold', color: '#1A1A1A' },
    subTitle:       { fontSize: 14, color: '#666', marginTop: 5 },

    sectionLabel:   { fontSize: 16, fontWeight: 'bold', color: '#1A1A1A', marginBottom: 15 },
    moodRow:        { flexDirection: 'row', justifyContent: 'space-between' },
    moodItem:       { alignItems: 'center', flex: 1 },
    moodIconBg:     { width: 55, height: 55, borderRadius: 27.5, alignItems: 'center', justifyContent: 'center', marginBottom: 8 },
    moodIconSelected: { borderWidth: 3, borderColor: '#006B3C' },
    moodLabel:      { fontSize: 12, color: '#999' },
    moodLabelActive:{ color: '#006B3C', fontWeight: 'bold' },

    rowBetween:     { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
    energyPercent:  { fontSize: 16, fontWeight: 'bold', color: '#2CCB70' },
    sliderContainer:{ marginVertical: 10 },
    sliderTrack:    { height: 10, backgroundColor: '#F1F3F5', borderRadius: 5, overflow: 'hidden' },
    sliderFill:     { height: '100%', backgroundColor: '#2CCB70' },
    sliderLimitText:{ fontSize: 12, color: '#999' },

    recentTitle:    { fontSize: 20, fontWeight: 'bold', marginBottom: 12 },
    entryHeader:    { flexDirection: 'row', alignItems: 'center', marginBottom: 10 },
    entryMoodIcon:  { width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
    entryTime:      { fontSize: 14, fontWeight: 'bold', color: '#1A1A1A' },
    entryEnergyRow: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#E3F2FD', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8 },
    entryEnergyText:{ fontSize: 12, color: '#1976D2', fontWeight: 'bold', marginLeft: 4 },
    entryNote:      { fontSize: 13, color: '#666', lineHeight: 18 },
});
