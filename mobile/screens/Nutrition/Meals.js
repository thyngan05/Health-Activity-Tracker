import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity } from 'react-native';
import Animated from 'react-native-reanimated';
import { Card, Button, Chip } from 'react-native-paper';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useNavigation, useRoute } from '@react-navigation/native';
import Header from '../../components/Header';
import SafeScreen from '../../components/SafeScreen';
import useHideOnScroll from '../../hooks/useHideOnScroll';
import G from '../../styles/Styles';
import S from './Style';

const Meals = () => {
    const navigation = useNavigation();
    const { headerStyle, onScroll } = useHideOnScroll();
    const route = useRoute();
    const waterFromHome = route.params?.waterValue || '0';

    const staticData = {
        calories: { consumed: '0', goal: '2,200', remaining: '2,200' },
        macros: {
            carbs:   { value: '0g',              goal: '/ 250g' },
            protein: { value: '0g',              goal: '/ 140g' },
            fats:    { value: '0g',              goal: '/ 60g' },
            water:   { value: `${waterFromHome}L`, goal: '/ 2.5L' },
        },
    };

    const generateDays = () => {
        const today = new Date();
        return Array.from({ length: 7 }, (_, i) => {
            const d = new Date(); d.setDate(today.getDate() + (i - 2));
            return { day: d.toLocaleDateString('en-US', { weekday: 'short' }).toUpperCase(), date: d.getDate().toString(), selected: i === 2 };
        });
    };
    const [days] = useState(generateDays());

    return (
        <SafeScreen>
            <Header headerStyle={headerStyle} />
            <View style={[G.subHeader, { marginTop: 70 }]}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={G.backBtn}>
                    <MaterialCommunityIcons name="chevron-left" size={30} color="#1A1A1A" />
                    <Text style={S.subHeaderTitle}>Dinh Dưỡng</Text>
                </TouchableOpacity>
            </View>

            <Animated.ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={G.scrollContent} onScroll={onScroll} scrollEventThrottle={16}>
                {/* Calendar Strip */}
                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 16 }}>
                    {days.map((item, i) => (
                        <View key={i} style={[S.dayItem, item.selected && S.dayItemActive]}>
                            <Text style={[S.dayText, item.selected && S.dayTextActive]}>{item.day}</Text>
                            <Text style={[S.dateText, item.selected && S.dateTextActive]}>{item.date}</Text>
                        </View>
                    ))}
                </ScrollView>

                {/* Calories Card */}
                <Card style={{ marginBottom: 16, backgroundColor: '#006B3C' }}>
                    <Card.Content>
                        <Text style={[S.cardLabel, { color: '#FFF' }]}>Calo</Text>
                        <View style={S.caloriesMain}>
                            <Text style={[S.caloriesValue, { color: '#FFF' }]}>{staticData.calories.consumed}</Text>
                            <Text style={[S.caloriesGoal, { color: 'rgba(255,255,255,0.8)' }]}>/ {staticData.calories.goal} kcal</Text>
                        </View>
                        <View style={S.caloriesFooter}>
                            <View>
                                <Text style={[S.footerLabel, { color: 'rgba(255,255,255,0.7)' }]}>Đã nạp</Text>
                                <Text style={[S.footerValue, { color: '#FFF' }]}>{staticData.calories.consumed}</Text>
                            </View>
                            <View style={{ alignItems: 'flex-end' }}>
                                <Text style={[S.footerLabel, { color: 'rgba(255,255,255,0.7)' }]}>Còn lại</Text>
                                <Text style={[S.footerValue, { color: '#FFF' }]}>{staticData.calories.remaining}</Text>
                            </View>
                        </View>
                    </Card.Content>
                </Card>

                {/* Macros Grid */}
                <View style={S.macroGrid}>
                    <MacroBox label="Tinh bột" value={staticData.macros.carbs.value}   goal={staticData.macros.carbs.goal}   icon="nutrition" color="#2CCB70" />
                    <MacroBox label="Đạm"      value={staticData.macros.protein.value} goal={staticData.macros.protein.goal} icon="arm-flex"  color="#FF823A" />
                    <MacroBox label="Béo"      value={staticData.macros.fats.value}    goal={staticData.macros.fats.goal}    icon="opacity"   color="#3B82F6" />
                    <MacroBox label="Nước"     value={staticData.macros.water.value}   goal={staticData.macros.water.goal}   icon="water"     color="#1976D2" />
                </View>

                {/* Today's Meals */}
                <Text style={S.sectionTitle}>Bữa Ăn Hôm Nay</Text>
                <EmptyMealCategory title="Bữa Sáng" icon="coffee" />
                <EmptyMealCategory title="Bữa Trưa" icon="food" />
                <EmptyMealCategory title="Bữa Tối"  icon="food-variant" />
            </Animated.ScrollView>
        </SafeScreen>
    );
};

const EmptyMealCategory = ({ title, icon }) => (
    <Card style={{ marginBottom: 12 }}>
        <Card.Content>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                    <MaterialCommunityIcons name={icon} size={20} color="#666" />
                    <Text style={{ marginLeft: 8, fontWeight: 'bold', fontSize: 15 }}>{title}</Text>
                </View>
                <Text style={{ color: '#999', fontSize: 13 }}>0 kcal</Text>
            </View>
            <Text style={{ color: '#AAA', fontSize: 13, marginBottom: 10 }}>Chưa có bữa ăn nào được ghi.</Text>
            <Button mode="outlined" compact icon="plus">Thêm</Button>
        </Card.Content>
    </Card>
);

const MacroBox = ({ label, value, goal, icon, color }) => (
    <Card style={{ width: '48%', marginBottom: 12 }}>
        <Card.Content style={{ flexDirection: 'row', alignItems: 'center' }}>
            <View style={{ width: 36, height: 36, borderRadius: 8, backgroundColor: color + '20', alignItems: 'center', justifyContent: 'center', marginRight: 10 }}>
                <MaterialCommunityIcons name={icon} size={18} color={color} />
            </View>
            <View>
                <Text style={{ fontSize: 12, color: '#888' }}>{label}</Text>
                <Text style={{ fontWeight: 'bold', fontSize: 14 }}>{value} <Text style={{ fontSize: 11, color: '#AAA' }}>{goal}</Text></Text>
            </View>
        </Card.Content>
    </Card>
);

export default Meals;
