import React, { useState } from 'react';
import { View, Text, ScrollView, Image, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import G from '../../styles/Styles';
import S from './Style';

const HealthHistory = () => {
    const navigation = useNavigation();
    const [selectedDate, setSelectedDate] = useState('Thứ Năm, 12 Tháng 10');

    return (
        <SafeAreaView style={G.safeArea}>
            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={S.scrollContent}>

                <View style={S.historyHeader}>
                    <TouchableOpacity onPress={() => navigation.goBack()}>
                        <MaterialCommunityIcons name="chevron-left" size={32} color="#1A1A1A" />
                    </TouchableOpacity>
                    <Text style={S.historyTitle}>Theo Dõi Hàng Ngày</Text>
                    <Image source={{ uri: 'https://i.pravatar.cc/100?img=11' }} style={S.historyAvatar} />
                </View>

                <View style={S.dateSelector}>
                    <TouchableOpacity>
                        <MaterialCommunityIcons name="chevron-left" size={24} color="#999" />
                    </TouchableOpacity>
                    <View style={S.titleSection}>
                        <Text style={S.overviewTitle}>Tổng Quan Hàng Ngày</Text>
                        <Text style={S.dateText}>{selectedDate}</Text>
                    </View>
                    <TouchableOpacity>
                        <MaterialCommunityIcons name="chevron-right" size={24} color="#999" />
                    </TouchableOpacity>
                </View>

                {/* 1. Hydration Card */}
                <View style={S.card}>
                    <Text style={S.cardHeaderTitle}>Lượng Nước</Text>
                    <View style={S.hydrationCenter}>
                        <View style={S.hydrationCircle}>
                            <MaterialCommunityIcons name="water" size={30} color="#0056D2" />
                            <Text style={S.hydrationValue}>1.8L</Text>
                            <Text style={S.hydrationSub}>/ 2,5L mục tiêu</Text>
                        </View>
                    </View>
                    <View style={S.statusLabel}>
                        <Text style={S.statusText}>Bạn đã đạt 72% mục tiêu</Text>
                    </View>
                </View>

                {/* 2. Steps Card */}
                <View style={S.card}>
                    <View style={S.cardHeaderRow}>
                        <Text style={S.cardHeaderTitle}>Bước Chân</Text>
                        <MaterialCommunityIcons name="walk" size={24} color="#006B3C" />
                    </View>
                    <Text style={S.bigValue}>8.432 <Text style={S.unit}>bước</Text></Text>
                    <View style={S.barChartContainer}>
                        {[20, 35, 15, 45, 60, 30, 10].map((h, i) => (
                            <View key={i} style={[S.bar, { height: h, backgroundColor: h > 50 ? '#2E8B57' : '#88E09D' }]} />
                        ))}
                    </View>
                </View>

                {/* 3. Heart Rate Card */}
                <View style={S.card}>
                    <View style={S.cardHeaderRow}>
                        <Text style={S.cardHeaderTitle}>Nhịp Tim</Text>
                        <MaterialCommunityIcons name="heart" size={22} color="#D93025" />
                    </View>
                    <Text style={S.bigValue}>72 <Text style={S.unit}>bpm</Text></Text>
                    <Text style={S.subText}>Nhịp trung bình khi nghỉ</Text>
                    <View style={S.divider} />
                    <View style={S.rowBetween}>
                        <Text style={S.subText}>Khoảng dao động</Text>
                        <Text style={S.rangeValue}>65 – 110</Text>
                    </View>
                </View>

                {/* 4. Sleep Quality Card */}
                <View style={S.card}>
                    <View style={S.cardHeaderRow}>
                        <Text style={S.cardHeaderTitle}>Chất Lượng Giấc Ngủ</Text>
                        <MaterialCommunityIcons name="moon-waning-crescent" size={22} color="#5C6BC0" />
                    </View>
                    <View style={S.sleepRow}>
                        <Text style={S.bigValue}>7h 20m</Text>
                        <View style={S.badgeGood}><Text style={S.badgeText}>Tốt</Text></View>
                    </View>
                    <View style={S.sleepBarContainer}>
                        <View style={[S.sleepSegment, { flex: 1, backgroundColor: '#E0E0E0' }]} />
                        <View style={[S.sleepSegment, { flex: 3, backgroundColor: '#9FA8DA' }]} />
                        <View style={[S.sleepSegment, { flex: 2, backgroundColor: '#5C6BC0' }]} />
                        <View style={[S.sleepSegment, { flex: 2, backgroundColor: '#7986CB' }]} />
                    </View>
                    <View style={S.legendContainer}>
                        {['Thức', 'Nông', 'Sâu', 'REM'].map((label, index) => (
                            <View key={index} style={S.legendItem}>
                                <View style={[S.dot, { backgroundColor: ['#E0E0E0', '#9FA8DA', '#5C6BC0', '#7986CB'][index] }]} />
                                <Text style={S.legendText}>{label}</Text>
                            </View>
                        ))}
                    </View>
                </View>

            </ScrollView>
        </SafeAreaView>
    );
};

export default HealthHistory;
