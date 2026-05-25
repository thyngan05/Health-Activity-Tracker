import { StyleSheet } from 'react-native';

export default StyleSheet.create({
    subHeaderTitle: { fontSize: 24, fontWeight: 'bold', color: '#1A1A1A', marginLeft: 5 },

    // Calendar strip
    calendarStrip:  { marginBottom: 16 },
    dayItem:        { alignItems: 'center', marginRight: 25, paddingVertical: 10, width: 45 },
    dayItemActive:  { borderBottomWidth: 3, borderBottomColor: '#FF4D6D' },
    dayText:        { fontSize: 12, color: '#999', fontWeight: 'bold' },
    dayTextActive:  { color: '#1A1A1A' },
    dateText:       { fontSize: 16, fontWeight: 'bold', color: '#999', marginTop: 5 },
    dateTextActive: { color: '#1A1A1A' },

    // Calories card
    cardLabel:      { fontSize: 16, fontWeight: '500' },
    caloriesMain:   { alignItems: 'center', marginVertical: 10 },
    caloriesValue:  { fontSize: 48, fontWeight: 'bold' },
    caloriesGoal:   { fontSize: 16 },
    caloriesFooter: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 15, borderTopWidth: 1, borderTopColor: 'rgba(255,255,255,0.3)', paddingTop: 15 },
    footerLabel:    { fontSize: 12 },
    footerValue:    { fontSize: 16, fontWeight: 'bold' },

    // Macros grid
    macroGrid:      { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', marginBottom: 16 },

    sectionTitle:   { fontSize: 20, fontWeight: 'bold', marginBottom: 12 },

    // Plan badge (hiện tên plan active trên header)
    planBadge:      { backgroundColor: '#E8F5E9', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12, maxWidth: 150 },
    planName:       { fontSize: 12, color: '#2E7D32', fontWeight: '600' },

    // Meal row bên trong MealTypeCard
    mealRow:        { flexDirection: 'row', alignItems: 'center', paddingVertical: 8, borderTopWidth: 1, borderTopColor: '#F0F0F0' },
    mealName:       { fontSize: 14, fontWeight: '600', color: '#1A1A1A', marginBottom: 2 },
    mealMacros:     { fontSize: 11, color: '#999' },
    mealCal:        { fontSize: 14, fontWeight: 'bold', color: '#006B3C', marginLeft: 8 },
});
