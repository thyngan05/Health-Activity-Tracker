import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, TextInput } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import Header from '../../components/Header';
import SafeScreen from '../../components/SafeScreen';
import S from './Style';

const Vitality = () => {
    const navigation = useNavigation();

    const [selectedMood, setSelectedMood] = useState('Good');
    const [energyLevel, setEnergyLevel] = useState(75);
    const [note, setNote] = useState('');

    const moods = [
        { id: 'Sad', label: 'Tệ', emoji: 'emoticon-sad', color: '#FFB74D', level: 25 },
        { id: 'Okay', label: 'Bình thường', emoji: 'emoticon-neutral', color: '#FFF176', level: 50 },
        { id: 'Good', label: 'Tốt', emoji: 'emoticon-happy', color: '#81C784', level: 75 },
        { id: 'Great', label: 'Tuyệt vời', emoji: 'emoticon-excited', color: '#4DB6AC', level: 100 },
    ];

    const handleMoodPress = (id, level) => {
        setSelectedMood(id);
        setEnergyLevel(level);
    };

    const recentEntries = [
        {
            id: 1,
            mood: 'emoticon-happy',
            moodColor: '#81C784',
            time: 'Hôm qua, 20:00',
            energy: '75%',
            note: 'Hôm nay khá năng suất. Tập luyện tốt và ăn uống điều độ.'
        },
        {
            id: 2,
            mood: 'emoticon-neutral',
            moodColor: '#FFF176',
            time: '12 Tháng 10, 09:15',
            energy: '40%',
            note: 'Đêm qua ngủ không ngon. Cần thêm cà phê.'
        }
    ];

    return (
        <SafeScreen>
            <Header />

            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={S.scrollContent}>
                <View style={S.titleSection}>
                    <Text style={S.mainTitle}>Nhật Ký Sức Khỏe</Text>
                    <Text style={S.subTitle}>Ghi lại tâm trạng và mức năng lượng hàng ngày.</Text>
                </View>

                {/* --- MOOD SELECTOR --- */}
                <View style={S.sectionCard}>
                    <Text style={S.sectionLabel}>Hôm nay bạn cảm thấy thế nào?</Text>
                    <View style={S.moodRow}>
                        {moods.map((m) => (
                            <TouchableOpacity
                                key={m.id}
                                style={S.moodItem}
                                onPress={() => handleMoodPress(m.id, m.level)}
                            >
                                <View style={[
                                    S.moodIconBg,
                                    { backgroundColor: m.color },
                                    selectedMood === m.id && S.moodIconSelected
                                ]}>
                                    <MaterialCommunityIcons name={m.emoji} size={32} color="#FFF" />
                                </View>
                                <Text style={[
                                    S.moodLabel,
                                    selectedMood === m.id && S.moodLabelActive
                                ]}>{m.label}</Text>
                            </TouchableOpacity>
                        ))}
                    </View>
                </View>

                {/* --- ENERGY LEVEL --- */}
                <View style={S.sectionCard}>
                    <View style={S.rowBetween}>
                        <Text style={S.sectionLabel}>Mức Năng Lượng</Text>
                        <Text style={S.energyPercent}>{energyLevel}%</Text>
                    </View>
                    <View style={S.sliderContainer}>
                        <View style={S.sliderTrack}>
                            <View style={[S.sliderFill, { width: `${energyLevel}%` }]} />
                        </View>
                    </View>
                    <View style={S.rowBetween}>
                        <Text style={S.sliderLimitText}>Kiệt sức</Text>
                        <Text style={S.sliderLimitText}>Tràn đầy năng lượng</Text>
                    </View>
                </View>

                {/* --- NOTES --- */}
                <View style={S.sectionCard}>
                    <Text style={S.sectionLabel}>Ghi Chú</Text>
                    <TextInput
                        style={S.noteInput}
                        placeholder="Bạn đang nghĩ gì?"
                        multiline
                        numberOfLines={4}
                        value={note}
                        onChangeText={setNote}
                    />
                    <TouchableOpacity style={S.saveBtn} onPress={() => alert('Đã lưu nhật ký!')}>
                        <MaterialCommunityIcons name="content-save-edit" size={20} color="#FFF" />
                        <Text style={S.saveBtnText}>Lưu Nhật Ký</Text>
                    </TouchableOpacity>
                </View>

                {/* --- RECENT ENTRIES --- */}
                <Text style={S.recentTitle}>Nhật Ký Gần Đây</Text>
                {recentEntries.map((entry) => (
                    <View key={entry.id} style={S.entryCard}>
                        <View style={S.entryHeader}>
                            <View style={[S.entryMoodIcon, { backgroundColor: entry.moodColor }]}>
                                <MaterialCommunityIcons name={entry.mood} size={20} color="#FFF" />
                            </View>
                            <View style={{ flex: 1, marginLeft: 12 }}>
                                <Text style={S.entryTime}>{entry.time}</Text>
                            </View>
                            <View style={S.entryEnergyRow}>
                                <MaterialCommunityIcons name="lightning-bolt" size={14} color="#1976D2" />
                                <Text style={S.entryEnergyText}>{entry.energy}</Text>
                            </View>
                        </View>
                        <Text style={S.entryNote} numberOfLines={2}>{entry.note}</Text>
                    </View>
                ))}

                <TouchableOpacity style={S.viewAllBtn} onPress={() => navigation.navigate('HomeTab', { screen: 'HealthHistory' })}>
                    <Text style={S.viewAllText}>Xem Tất Cả Nhật Ký</Text>
                </TouchableOpacity>

                <View style={{ height: 40 }} />
            </ScrollView>
        </SafeScreen>
    );
};

export default Vitality;
