import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Image, SafeAreaView } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { GlobalStyles } from '../styles/Styles';
import Header from '../components/Header';
import SafeScreen from '../components/SafeScreen';
import Footer from '../components/Footer';

const WorkoutDetail = () => {
    const navigation = useNavigation();

    const generateDays = () => {
        const daysArray = [];
        const today = new Date();

        // Tạo dải 5 ngày: 1 ngày trước, hôm nay, và 3 ngày tới
        for (let i = -1; i <= 3; i++) {
            const date = new Date();
            date.setDate(today.getDate() + i);

            daysArray.push({
                day: date.toLocaleDateString('en-US', { weekday: 'short' }).toUpperCase(),
                date: date.getDate().toString(),
                fullDate: date.toDateString(), // Dùng cái này để làm key hoặc so sánh
                selected: i === 0, // Mặc định chọn ngày hôm nay
                dot: Math.random() > 0.7 // Giả lập có buổi tập (chấm đỏ)
            });
        }
        return daysArray;
    };

    const [days, setDays] = useState(generateDays());

    const [exercises, setExercises] = useState([
        {
            id: '1',
            name: 'Barbell Bench Press',
            tags: ['Chest', 'Compound'],
            sets: '4',
            reps: '8-10',
            rest: '90s',
            image: require('../assets/images/bench-press.png'), // Đường dẫn tới file bà vừa lưu
        },
        {
            id: '2',
            name: 'Incline DB Press',
            tags: ['Upper Chest', 'Isolation'],
            sets: '3',
            reps: '10-12',
            rest: '60s',
            image: require('../assets/images/dumbbell-man.png'),
        },
        {
            id: '3',
            name: 'Tricep Pushdowns',
            tags: ['Triceps', 'Cable'],
            sets: '3',
            reps: '12-15',
            rest: '45s',
            image: require('../assets/images/blue-dumbbell.png'),
        }
    ]);

    const handleSelectDay = (index) => {
        const updatedDays = days.map((d, i) => ({
            ...d,
            selected: i === index
        }));
        setDays(updatedDays);
    };

    return (
        <SafeScreen>
           <Header />
           <View style={styles.subHeader}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
                    <MaterialCommunityIcons name="chevron-left" size={28} color="#00B894" />
                    <Text style={styles.headerTitle}>Upper Body Power</Text>
                </TouchableOpacity>
            </View>

            {/* --- CALENDAR STRIP (BÂY GIỜ ĐÃ TỰ ĐỘNG) --- */}
            <View style={styles.calendarContainer}>
                {days.map((item, index) => (
                    <TouchableOpacity
                        key={index}
                        style={[styles.dayCard, item.selected && styles.dayCardActive]}
                        onPress={() => handleSelectDay(index)}
                    >
                        <Text style={[styles.dayText, item.selected && styles.dayTextActive]}>{item.day}</Text>
                        <Text style={[styles.dateText, item.selected && styles.dateTextActive]}>{item.date}</Text>
                        {item.dot && !item.selected && <View style={styles.dot} />}
                    </TouchableOpacity>
                ))}
            </View>

            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
                {/* --- WORKOUT INFO --- */}
                <View style={styles.infoSection}>
                    <Text style={styles.categoryTitle}>Chest & Triceps</Text>
                    <View style={styles.metaRow}>
                        <View style={styles.metaItem}>
                            <MaterialCommunityIcons name="clock-outline" size={16} color="#666" />
                            <Text style={styles.metaText}>45 Min</Text>
                        </View>
                        <View style={styles.metaItem}>
                            <MaterialCommunityIcons name="fire" size={16} color="#666" />
                            <Text style={styles.metaText}>320 kcal</Text>
                        </View>
                    </View>
                </View>

                {/* --- EXERCISE LIST --- */}
                {exercises.map((ex) => (
                    <View key={ex.id} style={styles.exerciseCard}>
                        <View style={styles.exerciseHeader}>
                            <Image source={ex.image} style={styles.exerciseImage} />
                            <View style={styles.exerciseTitleArea}>
                                <View style={styles.rowBetween}>
                                    <Text style={styles.exerciseName}>{ex.name}</Text>
                                    <MaterialCommunityIcons name="dots-vertical" size={20} color="#999" />
                                </View>
                                <View style={styles.tagRow}>
                                    {ex.tags.map((tag, i) => (
                                        <View key={i} style={[styles.tag, i === 0 ? styles.tagBlue : styles.tagGray]}>
                                            <Text style={[styles.tagText, i === 0 ? styles.tagTextBlue : styles.tagTextGray]}>{tag}</Text>
                                        </View>
                                    ))}
                                </View>
                            </View>
                        </View>

                        <View style={styles.statsRow}>
                            <View style={styles.statBox}>
                                <Text style={styles.statLabel}>SETS</Text>
                                <Text style={styles.statValue}>{ex.sets}</Text>
                            </View>
                            <View style={styles.statBox}>
                                <Text style={styles.statLabel}>REPS</Text>
                                <Text style={styles.statValue}>{ex.reps}</Text>
                            </View>
                            <View style={styles.statBox}>
                                <Text style={styles.statLabel}>REST</Text>
                                <Text style={styles.statValue}>{ex.rest}</Text>
                            </View>
                        </View>
                    </View>
                ))}

                <View style={{ height: 100 }} />
            </ScrollView>

            <View style={styles.floatingAction}>
                <TouchableOpacity style={styles.startBtn}>
                    <MaterialCommunityIcons name="play" size={24} color="#FFF" />
                    <Text style={styles.startBtnText}>Start Workout</Text>
                </TouchableOpacity>
            </View>
            <Footer activeTab="Home" />
        </SafeScreen>
    );
};

const styles = StyleSheet.create({
    // Thanh tiêu đề phụ chứa nút Back
    subHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 20,
        paddingVertical: 10,
        backgroundColor: '#FFF'
    },
    backBtn: { flexDirection: 'row', alignItems: 'center' },
    headerTitle: { fontSize: 18, fontWeight: 'bold', color: '#1A1A1A', marginLeft: 5 },

    // Calendar
    calendarContainer: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 20, marginVertical: 15 },
    dayCard: { width: 60, height: 80, borderRadius: 15, backgroundColor: '#FFF', alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: '#EEE' },
    dayCardActive: { backgroundColor: '#3B82F6', borderColor: '#3B82F6', elevation: 5 },
    dayText: { fontSize: 12, color: '#666', fontWeight: 'bold' },
    dayTextActive: { color: '#E3F2FD' },
    dateText: { fontSize: 18, fontWeight: 'bold', color: '#1A1A1A', marginTop: 5 },
    dateTextActive: { color: '#FFF' },
    dot: { width: 4, height: 4, borderRadius: 2, backgroundColor: '#FF4D6D', marginTop: 5 },

    // Content
    scrollContent: { paddingHorizontal: 20 },
    infoSection: { marginBottom: 20 },
    categoryTitle: { fontSize: 20, fontWeight: 'bold', color: '#1A1A1A' },
    metaRow: { flexDirection: 'row', marginTop: 8 },
    metaItem: { flexDirection: 'row', alignItems: 'center', marginRight: 20 },
    metaText: { fontSize: 14, color: '#666', marginLeft: 5 },

    // Exercise Card
    exerciseCard: { backgroundColor: '#FFF', borderRadius: 20, padding: 15, marginBottom: 15, elevation: 2, shadowColor: '#000', shadowOpacity: 0.1, shadowRadius: 4 },
    exerciseHeader: { flexDirection: 'row' },
    exerciseImage: { width: 70, height: 70, borderRadius: 12, backgroundColor: '#F8F9FA' },
    exerciseTitleArea: { flex: 1, marginLeft: 15 },
    rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
    exerciseName: { fontSize: 16, fontWeight: 'bold', color: '#1A1A1A' },
    tagRow: { flexDirection: 'row', marginTop: 8 },
    tag: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8, marginRight: 8 },
    tagBlue: { backgroundColor: '#E3F2FD' },
    tagGray: { backgroundColor: '#F1F3F5' },
    tagText: { fontSize: 12, fontWeight: 'bold' },
    tagTextBlue: { color: '#1976D2' },
    tagTextGray: { color: '#666' },
    statsRow: { flexDirection: 'row', justifyContent: 'space-around', marginTop: 20, borderTopWidth: 1, borderTopColor: '#F1F3F5', paddingTop: 15 },
    statBox: { alignItems: 'center' },
    statLabel: { fontSize: 11, color: '#999', fontWeight: 'bold', marginBottom: 5 },
    statValue: { fontSize: 15, fontWeight: 'bold', color: '#1A1A1A' },

    // Nút Start bay lơ lửng trên Footer
    floatingAction: {
        position: 'absolute',
        bottom: 90,
        left: 20,
        right: 20
    },
    startBtn: {
        backgroundColor: '#0056D2',
        height: 55,
        borderRadius: 25,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        elevation: 5
    },
    startBtnText: { color: '#FFF', fontSize: 18, fontWeight: 'bold', marginLeft: 10 }
});

export default WorkoutDetail;