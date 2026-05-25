import React, { useState } from 'react';
import { View, Text, TouchableOpacity, Image } from 'react-native';
import Animated from 'react-native-reanimated';
import { Card, Chip, FAB } from 'react-native-paper';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import Header from '../../components/Header';
import SafeScreen from '../../components/SafeScreen';
import useHideOnScroll from '../../hooks/useHideOnScroll';
import G from '../../styles/Styles';
import S from './Style';

const WorkoutDetail = () => {
    const navigation = useNavigation();
    const { headerStyle, onScroll } = useHideOnScroll();

    const generateDays = () => {
        const today = new Date();
        return Array.from({ length: 5 }, (_, i) => {
            const d = new Date(); d.setDate(today.getDate() + (i - 1));
            return {
                day: d.toLocaleDateString('en-US', { weekday: 'short' }).toUpperCase(),
                date: d.getDate().toString(),
                selected: i === 1,
                dot: Math.random() > 0.7,
            };
        });
    };

    const [days, setDays] = useState(generateDays());
    const [exercises] = useState([
        { id: '1', name: 'Đẩy Tạ Nằm',    tags: ['Ngực', 'Đa khớp'],       sets: '4', reps: '8-10',  rest: '90s', image: require('../../assets/images/bench-press.png') },
        { id: '2', name: 'Đẩy Tạ Nghiêng', tags: ['Ngực Trên', 'Đơn khớp'], sets: '3', reps: '10-12', rest: '60s', image: require('../../assets/images/dumbbell-man.png') },
        { id: '3', name: 'Kéo Xuống Tay Sau', tags: ['Tay Sau', 'Cáp'],     sets: '3', reps: '12-15', rest: '45s', image: require('../../assets/images/blue-dumbbell.png') },
    ]);

    return (
        <SafeScreen>
            <Header headerStyle={headerStyle} />
            <Animated.ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={[G.scrollContent, { paddingTop: 70 }]} onScroll={onScroll} scrollEventThrottle={16}>
                {/* ── Title / Back button — scrolls with content ── */}
                <View style={[G.subHeader, { marginHorizontal: -20, marginBottom: 4 }]}>
                    <TouchableOpacity onPress={() => navigation.goBack()} style={G.backBtn}>
                        <MaterialCommunityIcons name="chevron-left" size={28} color="#00B894" />
                        <Text style={S.headerTitle}>Sức Mạnh Thân Trên</Text>
                    </TouchableOpacity>
                </View>

                {/* ── Calendar — scrolls with content ── */}
                <View style={[S.calendarContainer, { marginHorizontal: -20 }]}>
                    {days.map((item, index) => (
                        <TouchableOpacity
                            key={index}
                            style={[S.dayCard, item.selected && S.dayCardActive]}
                            onPress={() => setDays(days.map((d, i) => ({ ...d, selected: i === index })))}
                        >
                            <Text style={[S.dayText, item.selected && S.dayTextActive]}>{item.day}</Text>
                            <Text style={[S.dateText, item.selected && S.dateTextActive]}>{item.date}</Text>
                            {item.dot && !item.selected && <View style={S.dot} />}
                        </TouchableOpacity>
                    ))}
                </View>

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
                    <Card key={ex.id} style={{ marginBottom: 12 }}>
                        <Card.Content>
                            <View style={S.exerciseHeader}>
                                <Image source={ex.image} style={S.exerciseImage} />
                                <View style={S.exerciseTitleArea}>
                                    <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                                        <Text style={S.exerciseName}>{ex.name}</Text>
                                        <MaterialCommunityIcons name="dots-vertical" size={20} color="#999" />
                                    </View>
                                    <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginTop: 6, gap: 6 }}>
                                        {ex.tags.map((tag, i) => (
                                            <Chip key={i} compact style={i === 0 ? S.tagBlue : S.tagGray} textStyle={i === 0 ? S.tagTextBlue : S.tagTextGray}>
                                                {tag}
                                            </Chip>
                                        ))}
                                    </View>
                                </View>
                            </View>

                            <View style={S.statsRow}>
                                {[{ label: 'HIỆP', val: ex.sets }, { label: 'LẦN', val: ex.reps }, { label: 'NGHỈ', val: ex.rest }].map(s => (
                                    <View key={s.label} style={S.statBox}>
                                        <Text style={S.statLabel}>{s.label}</Text>
                                        <Text style={S.statValue}>{s.val}</Text>
                                    </View>
                                ))}
                            </View>
                        </Card.Content>
                    </Card>
                ))}
                <View style={{ height: 80 }} />
            </Animated.ScrollView>

            <FAB
                icon="play"
                label="Bắt Đầu Tập"
                style={{ position: 'absolute', bottom: 20, right: 20, backgroundColor: '#006B3C' }}
                color="#FFF"
                onPress={() => {}}
            />
        </SafeScreen>
    );
};

export default WorkoutDetail;
