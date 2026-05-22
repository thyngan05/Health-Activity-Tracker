import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import Header from '../../components/Header';
import SafeScreen from '../../components/SafeScreen';
import G from '../../styles/Styles';
import S from './Style';

const WorkoutDetail = () => {
    const navigation = useNavigation();

    const generateDays = () => {
        const daysArray = [];
        const today = new Date();
        for (let i = -1; i <= 3; i++) {
            const date = new Date();
            date.setDate(today.getDate() + i);
            daysArray.push({
                day: date.toLocaleDateString('en-US', { weekday: 'short' }).toUpperCase(),
                date: date.getDate().toString(),
                fullDate: date.toDateString(),
                selected: i === 0,
                dot: Math.random() > 0.7
            });
        }
        return daysArray;
    };

    const [days, setDays] = useState(generateDays());

    const [exercises] = useState([
        {
            id: '1',
            name: 'Đẩy Tạ Nằm',
            tags: ['Ngực', 'Đa khớp'],
            sets: '4', reps: '8-10', rest: '90s',
            image: require('../../assets/images/bench-press.png'),
        },
        {
            id: '2',
            name: 'Đẩy Tạ Nghiêng',
            tags: ['Ngực Trên', 'Đơn khớp'],
            sets: '3', reps: '10-12', rest: '60s',
            image: require('../../assets/images/dumbbell-man.png'),
        },
        {
            id: '3',
            name: 'Kéo Xuống Tay Sau',
            tags: ['Tay Sau', 'Cáp'],
            sets: '3', reps: '12-15', rest: '45s',
            image: require('../../assets/images/blue-dumbbell.png'),
        }
    ]);

    const handleSelectDay = (index) => {
        setDays(days.map((d, i) => ({ ...d, selected: i === index })));
    };

    return (
        <SafeScreen>
            <Header />
            <View style={G.subHeader}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={G.backBtn}>
                    <MaterialCommunityIcons name="chevron-left" size={28} color="#00B894" />
                    <Text style={S.headerTitle}>Sức Mạnh Thân Trên</Text>
                </TouchableOpacity>
            </View>

            <View style={S.calendarContainer}>
                {days.map((item, index) => (
                    <TouchableOpacity
                        key={index}
                        style={[S.dayCard, item.selected && S.dayCardActive]}
                        onPress={() => handleSelectDay(index)}
                    >
                        <Text style={[S.dayText, item.selected && S.dayTextActive]}>{item.day}</Text>
                        <Text style={[S.dateText, item.selected && S.dateTextActive]}>{item.date}</Text>
                        {item.dot && !item.selected && <View style={S.dot} />}
                    </TouchableOpacity>
                ))}
            </View>

            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={G.scrollContent}>
                <View style={S.infoSection}>
                    <Text style={S.categoryTitle}>Ngực & Tay Sau</Text>
                    <View style={S.metaRow}>
                        <View style={S.metaItem}>
                            <MaterialCommunityIcons name="clock-outline" size={16} color="#666" />
                            <Text style={S.metaText}>45 Phút</Text>
                        </View>
                        <View style={S.metaItem}>
                            <MaterialCommunityIcons name="fire" size={16} color="#666" />
                            <Text style={S.metaText}>320 kcal</Text>
                        </View>
                    </View>
                </View>

                {exercises.map((ex) => (
                    <View key={ex.id} style={S.exerciseCard}>
                        <View style={S.exerciseHeader}>
                            <Image source={ex.image} style={S.exerciseImage} />
                            <View style={S.exerciseTitleArea}>
                                <View style={S.rowBetween}>
                                    <Text style={S.exerciseName}>{ex.name}</Text>
                                    <MaterialCommunityIcons name="dots-vertical" size={20} color="#999" />
                                </View>
                                <View style={S.tagRow}>
                                    {ex.tags.map((tag, i) => (
                                        <View key={i} style={[S.tag, i === 0 ? S.tagBlue : S.tagGray]}>
                                            <Text style={[S.tagText, i === 0 ? S.tagTextBlue : S.tagTextGray]}>{tag}</Text>
                                        </View>
                                    ))}
                                </View>
                            </View>
                        </View>

                        <View style={S.statsRow}>
                            <View style={S.statBox}>
                                <Text style={S.statLabel}>HIỆP</Text>
                                <Text style={S.statValue}>{ex.sets}</Text>
                            </View>
                            <View style={S.statBox}>
                                <Text style={S.statLabel}>LẦN</Text>
                                <Text style={S.statValue}>{ex.reps}</Text>
                            </View>
                            <View style={S.statBox}>
                                <Text style={S.statLabel}>NGHỈ</Text>
                                <Text style={S.statValue}>{ex.rest}</Text>
                            </View>
                        </View>
                    </View>
                ))}
            </ScrollView>

            <View style={S.floatingAction}>
                <TouchableOpacity style={S.startBtn}>
                    <MaterialCommunityIcons name="play" size={24} color="#FFF" />
                    <Text style={S.startBtnText}>Bắt Đầu Tập</Text>
                </TouchableOpacity>
            </View>
        </SafeScreen>
    );
};

export default WorkoutDetail;
