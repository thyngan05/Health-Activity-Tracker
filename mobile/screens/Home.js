import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, Image, TouchableOpacity, SafeAreaView, Platform } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useNavigation, useRoute } from '@react-navigation/native';

const Home = () => {
    const navigation = useNavigation();
    const route = useRoute();

    // Biến động để nhảy số nước
    const [waterConsumed, setWaterConsumed] = useState(0);

    // Nhận dữ liệu tổng mới từ trang WaterIntake gửi về
    useEffect(() => {
        if (route.params?.updatedWater !== undefined) {
            setWaterConsumed(route.params.updatedWater);
            // Xóa param sau khi nhận để tránh bị lặp
            navigation.setParams({ updatedWater: undefined });
        }
    }, [route.params?.updatedWater]);

    const userName = 'Alex';
    const steps = 0;
    const stepsGoal = 10000;
    const calories = 0;
    const waterGoal = 2.5;
    const heartRate = '--';

    return (
        <SafeAreaView style={styles.safeArea}>
            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>

                {/* Header */}
                <View style={styles.header}>
                    <View style={styles.logoContainer}>
                        <MaterialCommunityIcons name="heart-pulse" size={24} color="#006B3C" />
                        <Text style={styles.logoText}>HealthTrack</Text>
                    </View>
                    <Image source={{ uri: 'https://i.pravatar.cc/100?img=11' }} style={styles.avatar} />
                </View>

                <View style={styles.greetingSection}>
                    <Text style={styles.helloText}>Hello, {userName}!</Text>
                    <Text style={styles.subText}>Ready to crush your goals today?</Text>
                </View>

                {/* Banner Water - Gửi kèm số nước hiện tại */}
                <TouchableOpacity
                    style={styles.banner}
                    onPress={() => navigation.navigate('WaterIntake', { currentHomeWater: waterConsumed })}
                >
                    <View style={styles.bannerLeft}>
                        <MaterialCommunityIcons name="water" size={24} color="#104F34" />
                        <View style={{ marginLeft: 10 }}>
                            <Text style={styles.bannerTitle}>Hydration Check</Text>
                            <Text style={styles.bannerDesc}>Log your water intake now!</Text>
                        </View>
                    </View>
                    <View style={styles.bannerBtn}>
                        <Text style={styles.bannerBtnText}>Log Water</Text>
                    </View>
                </TouchableOpacity>

                <View style={styles.cardMain}>
                    <View style={styles.circleChart}>
                        <MaterialCommunityIcons name="walk" size={30} color="#999" />
                        <Text style={styles.circleText}>{steps}</Text>
                    </View>
                    <Text style={styles.statTitle}>Daily Steps</Text>
                    <Text style={styles.statSub}>{steps} / {stepsGoal} steps goal</Text>
                </View>

                <View style={styles.gridContainer}>
                    <View style={styles.gridItem}>
                        <View style={styles.iconHeader}>
                            <View style={[styles.iconCircle, { backgroundColor: '#FCE8E6' }]}>
                                <MaterialCommunityIcons name="fire" size={20} color="#D93025" />
                            </View>
                        </View>
                        <Text style={styles.gridLabel}>Calories Burned</Text>
                        <Text style={styles.gridValue}>{calories} <Text style={styles.gridUnit}>kcal</Text></Text>
                    </View>

                    {/* Ô Water Intake - Gửi kèm số nước hiện tại */}
                    <TouchableOpacity
                        style={styles.gridItem}
                        onPress={() => navigation.navigate('WaterIntake', { currentHomeWater: waterConsumed })}
                    >
                        <View style={styles.iconHeader}>
                            <View style={[styles.iconCircle, { backgroundColor: '#E8F0FE' }]}>
                                <MaterialCommunityIcons name="water" size={20} color="#1967D2" />
                            </View>
                        </View>
                        <Text style={styles.gridLabel}>Water Intake</Text>
                        <Text style={styles.gridValue}>{waterConsumed.toFixed(2)} <Text style={styles.gridUnit}>/ {waterGoal} L</Text></Text>
                    </TouchableOpacity>

                    <View style={[styles.gridItem, { width: '100%', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }]}>
                        <View>
                            <View style={[styles.iconCircle, { backgroundColor: '#E6F4EA', marginBottom: 10 }]}>
                                <MaterialCommunityIcons name="heart-pulse" size={20} color="#006B3C" />
                            </View>
                            <Text style={styles.gridLabel}>Avg Heart Rate</Text>
                            <Text style={styles.gridValue}>{heartRate} <Text style={styles.gridUnit}>bpm</Text></Text>
                        </View>
                    </View>
                </View>

                <Text style={styles.sectionTitle}>Up Next</Text>
                <View style={styles.upNextCard}>
                    <Image source={{ uri: 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?q=80&w=1470&auto=format&fit=crop' }} style={styles.upNextImg} />
                    <View style={styles.cardTag}><Text style={styles.cardTagText}>Cardio</Text></View>
                    <View style={styles.upNextContent}>
                        <Text style={styles.upNextTitle}>Morning HIIT Run</Text>
                        <Text style={styles.upNextDesc}>High intensity intervals to boost your metabolism.</Text>
                    </View>
                </View>

                <View style={{ height: 100 }} />
            </ScrollView>

            {/* Bottom Nav */}
            <View style={styles.bottomNav}>
                <TouchableOpacity style={styles.navItem}>
                    <MaterialCommunityIcons name="home" size={26} color="#006B3C" />
                    <Text style={[styles.navText, { color: '#006B3C' }]}>Home</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.navItem}>
                    <MaterialCommunityIcons name="dumbbell" size={26} color="#999" /><Text style={styles.navText}>Workouts</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.navItem}>
                    <MaterialCommunityIcons name="silverware-fork-knife" size={26} color="#999" /><Text style={styles.navText}>Meals</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.navItem}>
                    <MaterialCommunityIcons name="chart-line" size={26} color="#999" /><Text style={styles.navText}>Vitality</Text>
                </TouchableOpacity>
            </View>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    safeArea: { flex: 1, backgroundColor: '#F8F9FA' },
    scrollContent: { padding: 20, paddingTop: Platform.OS === 'android' ? 40 : 20 },
    header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
    logoContainer: { flexDirection: 'row', alignItems: 'center' },
    logoText: { fontSize: 18, fontWeight: 'bold', color: '#006B3C', marginLeft: 5 },
    avatar: { width: 40, height: 40, borderRadius: 20 },
    greetingSection: { marginBottom: 20 },
    helloText: { fontSize: 28, fontWeight: 'bold', color: '#1A1A1A' },
    subText: { fontSize: 14, color: '#666', marginTop: 5 },
    banner: { backgroundColor: '#22C55E', borderRadius: 16, padding: 16, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
    bannerLeft: { flexDirection: 'row', alignItems: 'center', flex: 1 },
    bannerTitle: { color: '#104F34', fontWeight: 'bold', fontSize: 14 },
    bannerDesc: { color: '#104F34', fontSize: 12, marginTop: 4 },
    bannerBtn: { backgroundColor: '#104F34', paddingVertical: 8, paddingHorizontal: 15, borderRadius: 8 },
    bannerBtnText: { color: '#FFF', fontWeight: 'bold', fontSize: 12 },
    cardMain: { backgroundColor: '#FFF', borderRadius: 24, padding: 24, alignItems: 'center', marginBottom: 15, elevation: 2 },
    circleChart: { width: 120, height: 120, borderRadius: 60, borderWidth: 8, borderColor: '#EEE', alignItems: 'center', justifyContent: 'center', marginBottom: 15 },
    circleText: { fontSize: 24, fontWeight: 'bold', color: '#999', marginTop: 5 },
    statTitle: { fontSize: 20, fontWeight: 'bold', color: '#1A1A1A' },
    statSub: { fontSize: 14, color: '#666', marginTop: 5, marginBottom: 15 },
    gridContainer: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', marginBottom: 20 },
    gridItem: { backgroundColor: '#FFF', width: '48%', borderRadius: 20, padding: 20, marginBottom: 15, elevation: 2 },
    iconHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15 },
    iconCircle: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
    gridLabel: { fontSize: 13, color: '#666', marginBottom: 5 },
    gridValue: { fontSize: 22, fontWeight: 'bold', color: '#1A1A1A' },
    gridUnit: { fontSize: 14, fontWeight: 'normal', color: '#666' },
    sectionTitle: { fontSize: 22, fontWeight: 'bold', color: '#1A1A1A', marginBottom: 15 },
    upNextCard: { backgroundColor: '#FFF', borderRadius: 20, overflow: 'hidden', elevation: 2 },
    upNextImg: { width: '100%', height: 150 },
    cardTag: { position: 'absolute', top: 15, left: 15, backgroundColor: '#1967D2', paddingHorizontal: 10, paddingVertical: 5, borderRadius: 8 },
    cardTagText: { color: '#FFF', fontSize: 12, fontWeight: 'bold' },
    upNextContent: { padding: 20 },
    upNextTitle: { fontSize: 18, fontWeight: 'bold', color: '#1A1A1A' },
    upNextDesc: { fontSize: 14, color: '#666', marginTop: 8 },
    bottomNav: { flexDirection: 'row', backgroundColor: '#FFF', paddingVertical: 15, borderTopWidth: 1, borderColor: '#EEE', justifyContent: 'space-around', paddingBottom: Platform.OS === 'ios' ? 30 : 15 },
    navItem: { alignItems: 'center' },
    navText: { fontSize: 10, marginTop: 4, color: '#999' }
});

export default Home;