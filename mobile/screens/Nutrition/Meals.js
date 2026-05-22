import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useNavigation, useRoute } from '@react-navigation/native';
import Header from '../../components/Header';
import SafeScreen from '../../components/SafeScreen';
import G from '../../styles/Styles';
import S from './Style';

const Meals = () => {
    const navigation = useNavigation();
    const route = useRoute();

    const waterFromHome = route.params?.waterValue || "0";

    const staticData = {
        calories: { consumed: "0", goal: "2,200", remaining: "2,200" },
        macros: {
            carbs:   { value: "0g",             goal: "/ 250g" },
            protein: { value: "0g",             goal: "/ 140g" },
            fats:    { value: "0g",             goal: "/ 60g" },
            water:   { value: `${waterFromHome}L`, goal: "/ 2.5L" }
        }
    };

    const generateDays = () => {
        const daysArray = [];
        const today = new Date();
        for (let i = -2; i <= 4; i++) {
            const date = new Date();
            date.setDate(today.getDate() + i);
            daysArray.push({
                day: date.toLocaleDateString('en-US', { weekday: 'short' }).toUpperCase(),
                date: date.getDate().toString(),
                selected: i === 0,
            });
        }
        return daysArray;
    };

    const [days] = useState(generateDays());

    return (
        <SafeScreen>
            <Header />

            <View style={G.subHeader}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={G.backBtn}>
                    <MaterialCommunityIcons name="chevron-left" size={30} color="#1A1A1A" />
                    <Text style={S.subHeaderTitle}>Dinh Dưỡng</Text>
                </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={G.scrollContent}>
                {/* --- CALENDAR STRIP --- */}
                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={S.calendarStrip}>
                    {days.map((item, index) => (
                        <View key={index} style={[S.dayItem, item.selected && S.dayItemActive]}>
                            <Text style={[S.dayText, item.selected && S.dayTextActive]}>{item.day}</Text>
                            <Text style={[S.dateText, item.selected && S.dateTextActive]}>{item.date}</Text>
                        </View>
                    ))}
                </ScrollView>

                {/* --- CALORIES CARD --- */}
                <View style={S.caloriesCard}>
                    <Text style={S.cardLabel}>Calo</Text>
                    <View style={S.caloriesMain}>
                        <Text style={S.caloriesValue}>{staticData.calories.consumed}</Text>
                        <Text style={S.caloriesGoal}>/ {staticData.calories.goal} kcal</Text>
                    </View>
                    <View style={S.caloriesFooter}>
                        <View>
                            <Text style={S.footerLabel}>Đã nạp</Text>
                            <Text style={S.footerValue}>{staticData.calories.consumed}</Text>
                        </View>
                        <View style={{ alignItems: 'flex-end' }}>
                            <Text style={S.footerLabel}>Còn lại</Text>
                            <Text style={[S.footerValue, { color: '#FF4D6D' }]}>{staticData.calories.remaining}</Text>
                        </View>
                    </View>
                </View>

                {/* --- MACROS GRID --- */}
                <View style={S.macroGrid}>
                    <MacroBox label="Tinh bột" value={staticData.macros.carbs.value}   goal={staticData.macros.carbs.goal}   icon="nutrition"    color="#2CCB70" />
                    <MacroBox label="Đạm"      value={staticData.macros.protein.value} goal={staticData.macros.protein.goal} icon="arm-flex"     color="#FF823A" />
                    <MacroBox label="Béo"      value={staticData.macros.fats.value}    goal={staticData.macros.fats.goal}    icon="opacity"      color="#3B82F6" />
                    <MacroBox label="Nước"     value={staticData.macros.water.value}   goal={staticData.macros.water.goal}   icon="water"        color="#1976D2" />
                </View>

                {/* --- TODAY'S MEALS --- */}
                <Text style={S.sectionTitle}>Bữa Ăn Hôm Nay</Text>
                <EmptyMealCategory title="Bữa Sáng" icon="coffee" />
                <EmptyMealCategory title="Bữa Trưa" icon="food" />
                <EmptyMealCategory title="Bữa Tối"  icon="food-variant" />
            </ScrollView>
        </SafeScreen>
    );
};

const EmptyMealCategory = ({ title, icon }) => (
    <View style={S.mealCategory}>
        <View style={S.categoryHeader}>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <MaterialCommunityIcons name={icon} size={20} color="#666" />
                <Text style={S.categoryTitle}>{title}</Text>
            </View>
            <Text style={S.categoryKcal}>0 kcal</Text>
        </View>
        <Text style={S.emptyText}>Chưa có bữa ăn nào được ghi.</Text>
        <TouchableOpacity style={S.addButton}>
            <Text style={S.addButtonText}>Thêm +</Text>
        </TouchableOpacity>
    </View>
);

const MacroBox = ({ label, value, goal, icon, color }) => (
    <View style={S.macroBox}>
        <View style={[S.macroIcon, { backgroundColor: color + '15' }]}>
            <MaterialCommunityIcons name={icon} size={18} color={color} />
        </View>
        <View>
            <Text style={S.macroLabel}>{label}</Text>
            <Text style={S.macroValue}>{value} <Text style={S.macroGoal}>{goal}</Text></Text>
        </View>
    </View>
);

export default Meals;
