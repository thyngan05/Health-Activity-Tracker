import { StyleSheet } from 'react-native';

export default StyleSheet.create({
    scrollContent:       { padding: 20, backgroundColor: '#FAFAFA' },
    welcomeSection:      { marginBottom: 20 },
    helloText:           { fontSize: 26, fontWeight: 'bold' },
    subText:             { fontSize: 14, color: '#666', marginTop: 4 },

    hydrationBanner:     { backgroundColor: '#2CCB70', borderRadius: 16, padding: 15, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 },
    bannerLeft:          { flexDirection: 'row', alignItems: 'center', flex: 1 },
    bannerTextContainer: { marginLeft: 12, flex: 1 },
    bannerTitle:         { color: '#FFF', fontWeight: 'bold', fontSize: 15 },
    bannerDesc:          { color: '#FFF', fontSize: 12, marginTop: 2 },
    logWaterBtnInline:   { backgroundColor: '#00561B', paddingHorizontal: 12, paddingVertical: 8, borderRadius: 8 },
    logWaterBtnText:     { color: '#FFF', fontWeight: 'bold', fontSize: 12 },

    card:                { backgroundColor: '#FFF', borderRadius: 20, padding: 20, marginBottom: 15, elevation: 2, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.1, shadowRadius: 2 },
    rowBetween:          { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
    iconDescRow:         { flexDirection: 'row', alignItems: 'center' },
    iconBg:              { width: 40, height: 40, borderRadius: 10, alignItems: 'center', justifyContent: 'center', marginRight: 15 },

    stepsContainer:      { alignItems: 'center', marginVertical: 15 },
    stepsCircle:         { width: 110, height: 110, borderRadius: 55, borderWidth: 8, borderColor: '#F1F3F5', alignItems: 'center', justifyContent: 'center' },
    stepsValue:          { fontSize: 22, fontWeight: 'bold', color: '#1A1A1A' },
    cardTitleCentred:    { fontSize: 18, fontWeight: 'bold', textAlign: 'center' },
    cardDescCentred:     { fontSize: 13, color: '#666', textAlign: 'center', marginTop: 5, marginBottom: 15 },
    badgeRow:            { flexDirection: 'row', justifyContent: 'center' },
    badgeActive:         { paddingHorizontal: 10, paddingVertical: 5, borderRadius: 12 },
    badgeTextActive:     { fontSize: 12, fontWeight: 'bold' },

    statLabel:           { fontSize: 13, color: '#666' },
    statValue:           { fontSize: 16, fontWeight: 'bold', color: '#1A1A1A' },
    statUnit:            { fontSize: 13, fontWeight: 'normal', color: '#999' },
    percentBadge:        { fontWeight: 'bold', fontSize: 12, paddingHorizontal: 6, paddingVertical: 2, borderRadius: 6 },
});
