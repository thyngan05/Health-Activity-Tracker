import { StyleSheet } from 'react-native';

export default StyleSheet.create({
    scrollContent:    { padding: 20, backgroundColor: '#FAFAFA' },
    welcomeSection:   { marginBottom: 20 },
    helloText:        { fontSize: 26, fontWeight: 'bold' },
    subText:          { fontSize: 14, color: '#666', marginTop: 4 },
    rowBetween:       { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
    iconDescRow:      { flexDirection: 'row', alignItems: 'center' },
    iconBg:           { width: 40, height: 40, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
    stepsContainer:   { alignItems: 'center', marginVertical: 15 },
    stepsCircle:      { width: 110, height: 110, borderRadius: 55, borderWidth: 8, borderColor: '#F1F3F5', alignItems: 'center', justifyContent: 'center' },
    stepsValue:       { fontSize: 22, fontWeight: 'bold', color: '#1A1A1A' },
    cardTitleCentred: { fontSize: 18, fontWeight: 'bold', textAlign: 'center' },
    cardDescCentred:  { fontSize: 13, color: '#666', textAlign: 'center', marginTop: 5, marginBottom: 15 },
    badgeRow:         { flexDirection: 'row', justifyContent: 'center' },
    statLabel:        { fontSize: 13, color: '#666' },
    statValue:        { fontSize: 16, fontWeight: 'bold', color: '#1A1A1A' },
    statUnit:         { fontSize: 13, fontWeight: 'normal', color: '#999' },
});
