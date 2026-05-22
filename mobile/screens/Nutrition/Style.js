import { StyleSheet } from 'react-native';

export default StyleSheet.create({
    subHeaderTitle: { fontSize: 24, fontWeight: 'bold', color: '#1A1A1A', marginLeft: 5 },

    calendarStrip:  { flexDirection: 'row', marginBottom: 25 },
    dayItem:        { alignItems: 'center', marginRight: 25, paddingVertical: 10, width: 45 },
    dayItemActive:  { borderBottomWidth: 3, borderBottomColor: '#FF4D6D' },
    dayText:        { fontSize: 12, color: '#999', fontWeight: 'bold' },
    dayTextActive:  { color: '#1A1A1A' },
    dateText:       { fontSize: 16, fontWeight: 'bold', color: '#999', marginTop: 5 },
    dateTextActive: { color: '#1A1A1A' },

    caloriesCard:   { backgroundColor: '#FFF5F7', borderRadius: 24, padding: 20, marginBottom: 20 },
    cardLabel:      { fontSize: 16, color: '#666', fontWeight: '500' },
    caloriesMain:   { alignItems: 'center', marginVertical: 10 },
    caloriesValue:  { fontSize: 48, fontWeight: 'bold', color: '#1A1A1A' },
    caloriesGoal:   { fontSize: 16, color: '#666' },
    caloriesFooter: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 15, borderTopWidth: 1, borderTopColor: 'rgba(0,0,0,0.05)', paddingTop: 15 },
    footerLabel:    { fontSize: 12, color: '#666' },
    footerValue:    { fontSize: 16, fontWeight: 'bold' },

    macroGrid:      { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', marginBottom: 20 },
    macroBox:       { backgroundColor: '#F8F9FA', width: '48%', borderRadius: 16, padding: 12, flexDirection: 'row', alignItems: 'center', marginBottom: 15 },
    macroIcon:      { width: 32, height: 32, borderRadius: 8, alignItems: 'center', justifyContent: 'center', marginRight: 10 },
    macroLabel:     { fontSize: 12, color: '#666' },
    macroValue:     { fontSize: 14, fontWeight: 'bold' },
    macroGoal:      { fontSize: 10, fontWeight: 'normal', color: '#999' },

    sectionTitle:   { fontSize: 20, fontWeight: 'bold', marginBottom: 15 },
    mealCategory:   { backgroundColor: '#FFF', borderRadius: 20, padding: 15, marginBottom: 15, borderWidth: 1, borderColor: '#F1F3F5' },
    categoryHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 10 },
    categoryTitle:  { fontSize: 16, fontWeight: 'bold', marginLeft: 8 },
    categoryKcal:   { color: '#999', fontWeight: 'bold' },
    emptyText:      { color: '#CCC', fontSize: 13, textAlign: 'center', marginVertical: 5 },
    addButton:      { marginTop: 10, paddingVertical: 8, backgroundColor: '#FFF0F3', borderRadius: 12, alignItems: 'center' },
    addButtonText:  { color: '#FF4D6D', fontWeight: 'bold', fontSize: 14 },
});
