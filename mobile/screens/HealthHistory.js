import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Image, TouchableOpacity, SafeAreaView, Platform } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { GlobalStyles } from '../styles/Styles';

const HealthHistory = () => {
    const navigation = useNavigation();

    // State để giả lập đổi ngày (Bà có thể phát triển thêm logic ngày tháng thật sau này)
    const [selectedDate, setSelectedDate] = useState('Thursday, Oct 12');

    return (
        <SafeAreaView style={GlobalStyles.safeArea}>
            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>

                {/* Header với nút Back */}
                <View style={styles.header}>
                    <TouchableOpacity onPress={() => navigation.goBack()}>
                        <MaterialCommunityIcons name="chevron-left" size={32} color="#1A1A1A" />
                    </TouchableOpacity>
                    <Text style={styles.headerTitle}>Daily Tracking</Text>
                    <Image source={{ uri: 'https://i.pravatar.cc/100?img=11' }} style={styles.avatar} />
                </View>

                {/* Phần chọn ngày để xem lịch sử */}
                <View style={styles.dateSelector}>
                    <TouchableOpacity>
                        <MaterialCommunityIcons name="chevron-left" size={24} color="#999" />
                    </TouchableOpacity>
                    <View style={styles.titleSection}>
                        <Text style={styles.mainTitle}>Daily Overview</Text>
                        <Text style={styles.dateText}>{selectedDate}</Text>
                    </View>
                    <TouchableOpacity>
                        <MaterialCommunityIcons name="chevron-right" size={24} color="#999" />
                    </TouchableOpacity>
                </View>

                {/* 1. Hydration Card (Lịch sử uống nước) */}
                <View style={styles.card}>
                    <Text style={styles.cardHeaderTitle}>Hydration</Text>
                    <View style={styles.hydrationCenter}>
                        <View style={styles.hydrationCircle}>
                            <MaterialCommunityIcons name="water" size={30} color="#0056D2" />
                            <Text style={styles.hydrationValue}>1.8L</Text>
                            <Text style={styles.hydrationSub}>of 2.5L goal</Text>
                        </View>
                    </View>
                    <View style={styles.statusLabel}>
                        <Text style={styles.statusText}>You reached 72% of your goal</Text>
                    </View>
                </View>

                {/* 2. Steps Card (Biểu đồ bước chân) */}
                <View style={styles.card}>
                    <View style={styles.cardHeaderRow}>
                        <Text style={styles.cardHeaderTitle}>Steps</Text>
                        <MaterialCommunityIcons name="walk" size={24} color="#006B3C" />
                    </View>
                    <Text style={styles.bigValue}>8,432 <Text style={styles.unit}>steps</Text></Text>

                    <View style={styles.barChartContainer}>
                        {[20, 35, 15, 45, 60, 30, 10].map((h, i) => (
                            <View key={i} style={[styles.bar, { height: h, backgroundColor: h > 50 ? '#2E8B57' : '#88E09D' }]} />
                        ))}
                    </View>
                </View>

                {/* 3. Heart Rate Card */}
                <View style={styles.card}>
                    <View style={styles.cardHeaderRow}>
                        <Text style={styles.cardHeaderTitle}>Heart Rate</Text>
                        <MaterialCommunityIcons name="heart" size={22} color="#D93025" />
                    </View>
                    <Text style={styles.bigValue}>72 <Text style={styles.unit}>bpm</Text></Text>
                    <Text style={styles.subText}>Resting avg today</Text>
                    <View style={styles.divider} />
                    <View style={styles.rowBetween}>
                        <Text style={styles.subText}>Range</Text>
                        <Text style={styles.rangeValue}>65 – 110</Text>
                    </View>
                </View>

                {/* 4. Sleep Quality Card */}
                <View style={styles.card}>
                    <View style={styles.cardHeaderRow}>
                        <Text style={styles.cardHeaderTitle}>Sleep Quality</Text>
                        <MaterialCommunityIcons name="moon-waning-crescent" size={22} color="#5C6BC0" />
                    </View>
                    <View style={styles.sleepRow}>
                        <Text style={styles.bigValue}>7h 20m</Text>
                        <View style={styles.badgeGood}><Text style={styles.badgeText}>Good</Text></View>
                    </View>
                    <View style={styles.sleepBarContainer}>
                        <View style={[styles.sleepSegment, { flex: 1, backgroundColor: '#E0E0E0' }]} />
                        <View style={[styles.sleepSegment, { flex: 3, backgroundColor: '#9FA8DA' }]} />
                        <View style={[styles.sleepSegment, { flex: 2, backgroundColor: '#5C6BC0' }]} />
                        <View style={[styles.sleepSegment, { flex: 2, backgroundColor: '#7986CB' }]} />
                    </View>
                    <View style={styles.legendContainer}>
                        {['Awake', 'Light', 'Deep', 'REM'].map((label, index) => (
                            <View key={index} style={styles.legendItem}>
                                <View style={[styles.dot, { backgroundColor: ['#E0E0E0', '#9FA8DA', '#5C6BC0', '#7986CB'][index] }]} />
                                <Text style={styles.legendText}>{label}</Text>
                            </View>
                        ))}
                    </View>
                </View>

                <View style={{ height: 100 }} />
            </ScrollView>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    scrollContent: { padding: 20 },
    header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
    headerTitle: { fontSize: 18, fontWeight: 'bold' },
    avatar: { width: 35, height: 35, borderRadius: 18 },
    dateSelector: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginVertical: 20 },
    titleSection: { alignItems: 'center' },
    mainTitle: { fontSize: 24, fontWeight: 'bold', color: '#1A1A1A' },
    dateText: { fontSize: 14, color: '#666', marginTop: 2 },
    card: { backgroundColor: '#FFF', borderRadius: 20, padding: 20, marginBottom: 15, elevation: 2 },
    cardHeaderTitle: { fontSize: 16, fontWeight: 'bold' },
    cardHeaderRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
    hydrationCenter: { alignItems: 'center', marginVertical: 20 },
    hydrationCircle: { width: 140, height: 140, borderRadius: 70, borderWidth: 10, borderColor: '#0056D2', alignItems: 'center', justifyContent: 'center' },
    hydrationValue: { fontSize: 26, fontWeight: 'bold' },
    hydrationSub: { fontSize: 12, color: '#666' },
    statusLabel: { alignItems: 'center', marginTop: 10 },
    statusText: { fontSize: 13, color: '#666', fontStyle: 'italic' },
    bigValue: { fontSize: 28, fontWeight: 'bold' },
    unit: { fontSize: 14, fontWeight: 'normal', color: '#666' },
    barChartContainer: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', height: 60, marginTop: 15 },
    bar: { width: '10%', borderRadius: 4 },
    subText: { fontSize: 13, color: '#666' },
    divider: { height: 1, backgroundColor: '#F1F3F5', marginVertical: 15 },
    rowBetween: { flexDirection: 'row', justifyContent: 'space-between' },
    rangeValue: { fontWeight: 'bold' },
    sleepRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 15 },
    badgeGood: { backgroundColor: '#C8E6C9', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12, marginLeft: 10 },
    badgeText: { color: '#2E7D32', fontSize: 12, fontWeight: 'bold' },
    sleepBarContainer: { flexDirection: 'row', height: 10, borderRadius: 5, overflow: 'hidden', marginBottom: 15 },
    sleepSegment: { height: '100%' },
    legendContainer: { flexDirection: 'row', justifyContent: 'space-between' },
    legendItem: { flexDirection: 'row', alignItems: 'center' },
    dot: { width: 8, height: 8, borderRadius: 4, marginRight: 5 },
    legendText: { fontSize: 10, color: '#666' }
});

export default HealthHistory;