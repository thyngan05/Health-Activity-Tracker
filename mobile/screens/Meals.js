import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Image, SafeAreaView } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useNavigation, useRoute } from '@react-navigation/native';
import { GlobalStyles } from '../styles/Styles';

const Meals = () => {
    const navigation = useNavigation();
    const route = useRoute();

    // Lấy dữ liệu nước từ Home truyền qua (mặc định là 0 nếu chưa có)
    const waterFromHome = route.params?.waterValue || "0";

    // --- KHO DỮ LIỆU TĨNH ---
    // Sau này bà muốn sửa mục tiêu Calo hay Carbs thì sửa ở đây nhé
    const staticData = {
        calories: {
            consumed: "0",
            goal: "2,200",
            remaining: "2,200"
        },
        macros: {
            carbs: { value: "0g", goal: "/ 250g" },
            protein: { value: "0g", goal: "/ 140g" },
            fats: { value: "0g", goal: "/ 60g" },
            water: { value: `${waterFromHome}L`, goal: "/ 2.5L" } // Lấy từ Home nhe bà
        }
    };

    // Logic ngày tháng tự động (Lấy ngày hiện tại làm mốc)
    const generateDays = () => {
        const daysArray = [];
        const today = new Date();
        // Hiển thị 2 ngày trước, hôm nay và 4 ngày tới
        for (let i = -2; i <= 4; i++) {
            const date = new Date();
            date.setDate(today.getDate() + i);
            daysArray.push({
                day: date.toLocaleDateString('en-US', { weekday: 'short' }).toUpperCase(),
                date: date.getDate().toString(),
                selected: i === 0, // Đánh dấu ngày hôm nay
            });
        }
        return daysArray;
    };

    const [days] = useState(generateDays());

    return (
        <SafeAreaView style={[GlobalStyles.safeArea, { backgroundColor: '#FFF' }]}>
            {/* --- HEADER --- */}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()}>
                    <MaterialCommunityIcons name="chevron-left" size={30} color="#1A1A1A" />
                </TouchableOpacity>
                <View style={styles.headerTitleRow}>
                    <MaterialCommunityIcons name="heart-pulse" size={24} color="#006B3C" />
                    <Text style={styles.headerTitle}>HealthTrack</Text>
                </View>
                <Image source={{ uri: 'https://i.pravatar.cc/100?img=11' }} style={styles.avatar} />
            </View>

            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
                <Text style={styles.mainTitle}>Nutrition</Text>

                {/* --- CALENDAR STRIP --- */}
                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.calendarStrip}>
                    {days.map((item, index) => (
                        <View key={index} style={[styles.dayItem, item.selected && styles.dayItemActive]}>
                            <Text style={[styles.dayText, item.selected && styles.dayTextActive]}>{item.day}</Text>
                            <Text style={[styles.dateText, item.selected && styles.dateTextActive]}>{item.date}</Text>
                        </View>
                    ))}
                </ScrollView>

                {/* --- CALORIES CARD --- */}
                <View style={styles.caloriesCard}>
                    <Text style={styles.cardLabel}>Calories</Text>
                    <View style={styles.caloriesMain}>
                        <Text style={styles.caloriesValue}>{staticData.calories.consumed}</Text>
                        <Text style={styles.caloriesGoal}>/ {staticData.calories.goal} kcal</Text>
                    </View>
                    <View style={styles.caloriesFooter}>
                        <View>
                            <Text style={styles.footerLabel}>Consumed</Text>
                            <Text style={styles.footerValue}>{staticData.calories.consumed}</Text>
                        </View>
                        <View style={{ alignItems: 'flex-end' }}>
                            <Text style={styles.footerLabel}>Remaining</Text>
                            <Text style={[styles.footerValue, { color: '#FF4D6D' }]}>{staticData.calories.remaining}</Text>
                        </View>
                    </View>
                </View>

                {/* --- MACROS GRID --- */}
                <View style={styles.macroGrid}>
                    <MacroBox label="Carbs" value={staticData.macros.carbs.value} goal={staticData.macros.carbs.goal} icon="nutrition" color="#2CCB70" />
                    <MacroBox label="Protein" value={staticData.macros.protein.value} goal={staticData.macros.protein.goal} icon="arm-flex" color="#FF823A" />
                    <MacroBox label="Fats" value={staticData.macros.fats.value} goal={staticData.macros.fats.goal} icon="opacity" color="#3B82F6" />
                    <MacroBox label="Water" value={staticData.macros.water.value} goal={staticData.macros.water.goal} icon="water" color="#1976D2" />
                </View>

                {/* --- TODAY'S MEALS --- */}
                <Text style={styles.sectionTitle}>Today's Meals</Text>

                {/* Ô Breakfast trống */}
                <EmptyMealCategory title="Breakfast" icon="coffee" />

                {/* Ô Lunch trống */}
                <EmptyMealCategory title="Lunch" icon="food" />

                {/* Ô Dinner trống */}
                <EmptyMealCategory title="Dinner" icon="food-variant" />

                <View style={{ height: 100 }} />
            </ScrollView>
        </SafeAreaView>
    );
};

// --- COMPONENT Ô TRỐNG CÓ NÚT ADD ---
const EmptyMealCategory = ({ title, icon }) => (
    <View style={styles.mealCategory}>
        <View style={styles.categoryHeader}>
            <View style={styles.row}>
                <MaterialCommunityIcons name={icon} size={20} color="#666" />
                <Text style={styles.categoryTitle}>{title}</Text>
            </View>
            <Text style={styles.categoryKcal}>0 kcal</Text>
        </View>
        <Text style={styles.emptyText}>No meals logged yet.</Text>
        <TouchableOpacity style={styles.addButton}>
            <Text style={styles.addButtonText}>Add +</Text>
        </TouchableOpacity>
    </View>
);

// --- COMPONENT Ô CHỈ SỐ DINH DƯỠNG ---
const MacroBox = ({ label, value, goal, icon, color }) => (
    <View style={styles.macroBox}>
        <View style={[styles.macroIcon, { backgroundColor: color + '15' }]}>
            <MaterialCommunityIcons name={icon} size={18} color={color} />
        </View>
        <View>
            <Text style={styles.macroLabel}>{label}</Text>
            <Text style={styles.macroValue}>{value} <Text style={styles.macroGoal}>{goal}</Text></Text>
        </View>
    </View>
);

// --- STYLES ---
const styles = StyleSheet.create({
    header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 20 },
    headerTitleRow: { flexDirection: 'row', alignItems: 'center' },
    headerTitle: { fontSize: 18, fontWeight: 'bold', color: '#006B3C', marginLeft: 5 },
    avatar: { width: 35, height: 35, borderRadius: 18 },
    scrollContent: { paddingHorizontal: 20 },
    mainTitle: { fontSize: 28, fontWeight: 'bold', color: '#1A1A1A', marginBottom: 15 },
    calendarStrip: { flexDirection: 'row', marginBottom: 25 },
    dayItem: { alignItems: 'center', marginRight: 25, paddingVertical: 10, width: 45 },
    dayItemActive: { borderBottomWidth: 3, borderBottomColor: '#FF4D6D' },
    dayText: { fontSize: 12, color: '#999', fontWeight: 'bold' },
    dayTextActive: { color: '#1A1A1A' },
    dateText: { fontSize: 16, fontWeight: 'bold', color: '#999', marginTop: 5 },
    dateTextActive: { color: '#1A1A1A' },
    caloriesCard: { backgroundColor: '#FFF5F7', borderRadius: 24, padding: 20, marginBottom: 20 },
    cardLabel: { fontSize: 16, color: '#666', fontWeight: '500' },
    caloriesMain: { alignItems: 'center', marginVertical: 10 },
    caloriesValue: { fontSize: 48, fontWeight: 'bold', color: '#1A1A1A' },
    caloriesGoal: { fontSize: 16, color: '#666' },
    caloriesFooter: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 15, borderTopWidth: 1, borderTopColor: 'rgba(0,0,0,0.05)', paddingTop: 15 },
    footerLabel: { fontSize: 12, color: '#666' },
    footerValue: { fontSize: 16, fontWeight: 'bold' },
    macroGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', marginBottom: 20 },
    macroBox: { backgroundColor: '#F8F9FA', width: '48%', borderRadius: 16, padding: 12, flexDirection: 'row', alignItems: 'center', marginBottom: 15 },
    macroIcon: { width: 32, height: 32, borderRadius: 8, alignItems: 'center', justifyContent: 'center', marginRight: 10 },
    macroLabel: { fontSize: 12, color: '#666' },
    macroValue: { fontSize: 14, fontWeight: 'bold' },
    macroGoal: { fontSize: 10, fontWeight: 'normal', color: '#999' },
    sectionTitle: { fontSize: 20, fontWeight: 'bold', marginBottom: 15 },
    mealCategory: { backgroundColor: '#FFF', borderRadius: 20, padding: 15, marginBottom: 15, borderWidth: 1, borderColor: '#F1F3F5' },
    categoryHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 10 },
    categoryTitle: { fontSize: 16, fontWeight: 'bold', marginLeft: 8 },
    categoryKcal: { color: '#999', fontWeight: 'bold' },
    emptyText: { color: '#CCC', fontSize: 13, textAlign: 'center', marginVertical: 5 },
    addButton: { marginTop: 10, paddingVertical: 8, backgroundColor: '#FFF0F3', borderRadius: 12, alignItems: 'center' },
    addButtonText: { color: '#FF4D6D', fontWeight: 'bold', fontSize: 14 },
    row: { flexDirection: 'row', alignItems: 'center' },
});

export default Meals;