import React, { useState } from 'react';
import {
    View, Text, StyleSheet, ScrollView, TouchableOpacity,
    TextInput, StatusBar
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import Header from '../components/Header';

const Vitality = () => {
    const navigation = useNavigation();

    const [selectedMood, setSelectedMood] = useState('Good');
    const [energyLevel, setEnergyLevel] = useState(75);
    const [note, setNote] = useState('');

    const moods = [
        { id: 'Sad', label: 'Down', emoji: 'emoticon-sad', color: '#FFB74D', level: 25 },
        { id: 'Okay', label: 'Okay', emoji: 'emoticon-neutral', color: '#FFF176', level: 50 },
        { id: 'Good', label: 'Good', emoji: 'emoticon-happy', color: '#81C784', level: 75 },
        { id: 'Great', label: 'Great', emoji: 'emoticon-excited', color: '#4DB6AC', level: 100 },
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
            time: 'Yesterday, 8:00 PM',
            energy: '75%',
            note: 'Felt pretty productive today. Got a solid workout in and ate well.'
        },
        {
            id: 2,
            mood: 'emoticon-neutral',
            moodColor: '#FFF176',
            time: 'Oct 12, 9:15 AM',
            energy: '40%',
            note: "Didn't sleep well last night. Need more coffee."
        }
    ];

    return (
        <View style={{ flex: 1, backgroundColor: '#FFF' }}>
            <StatusBar barStyle="dark-content" backgroundColor="#FFF" />

            <Header />

            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
                <View style={styles.titleSection}>
                    <Text style={styles.mainTitle}>Health Journal</Text>
                    <Text style={styles.subTitle}>Log your daily mood and energy levels.</Text>
                </View>

                {/* --- MOOD SELECTOR --- */}
                <View style={styles.sectionCard}>
                    <Text style={styles.sectionLabel}>How are you feeling today?</Text>
                    <View style={styles.moodRow}>
                        {moods.map((m) => (
                            <TouchableOpacity
                                key={m.id}
                                style={styles.moodItem}
                                onPress={() => handleMoodPress(m.id, m.level)}
                            >
                                <View style={[
                                    styles.moodIconBg,
                                    { backgroundColor: m.color },
                                    selectedMood === m.id && styles.moodIconSelected
                                ]}>
                                    <MaterialCommunityIcons name={m.emoji} size={32} color="#FFF" />
                                </View>
                                <Text style={[
                                    styles.moodLabel,
                                    selectedMood === m.id && styles.moodLabelActive
                                ]}>{m.label}</Text>
                            </TouchableOpacity>
                        ))}
                    </View>
                </View>

                {/* --- ENERGY LEVEL --- */}
                <View style={styles.sectionCard}>
                    <View style={styles.rowBetween}>
                        <Text style={styles.sectionLabel}>Energy Level</Text>
                        <Text style={styles.energyPercent}>{energyLevel}%</Text>
                    </View>
                    <View style={styles.sliderContainer}>
                        <View style={styles.sliderTrack}>
                            <View style={[styles.sliderFill, { width: `${energyLevel}%` }]} />
                        </View>
                    </View>
                    <View style={styles.rowBetween}>
                        <Text style={styles.sliderLimitText}>Exhausted</Text>
                        <Text style={styles.sliderLimitText}>Energized</Text>
                    </View>
                </View>

                {/* --- NOTES --- */}
                <View style={styles.sectionCard}>
                    <Text style={styles.sectionLabel}>Notes</Text>
                    <TextInput
                        style={styles.noteInput}
                        placeholder="What's on your mind?"
                        multiline
                        numberOfLines={4}
                        value={note}
                        onChangeText={setNote}
                    />
                    <TouchableOpacity style={styles.saveBtn} onPress={() => alert('Entry Saved!')}>
                        <MaterialCommunityIcons name="content-save-edit" size={20} color="#FFF" />
                        <Text style={styles.saveBtnText}>Save Entry</Text>
                    </TouchableOpacity>
                </View>

                {/* --- RECENT ENTRIES --- */}
                <Text style={styles.recentTitle}>Recent Entries</Text>
                {recentEntries.map((entry) => (
                    <View key={entry.id} style={styles.entryCard}>
                        <View style={styles.entryHeader}>
                            <View style={[styles.entryMoodIcon, { backgroundColor: entry.moodColor }]}>
                                <MaterialCommunityIcons name={entry.mood} size={20} color="#FFF" />
                            </View>
                            <View style={{ flex: 1, marginLeft: 12 }}>
                                <Text style={styles.entryTime}>{entry.time}</Text>
                            </View>
                            <View style={styles.entryEnergyRow}>
                                <MaterialCommunityIcons name="lightning-bolt" size={14} color="#1976D2" />
                                <Text style={styles.entryEnergyText}>{entry.energy}</Text>
                            </View>
                        </View>
                        <Text style={styles.entryNote} numberOfLines={2}>{entry.note}</Text>
                    </View>
                ))}

                <TouchableOpacity style={styles.viewAllBtn} onPress={() => navigation.navigate('HealthHistory')}>
                    <Text style={styles.viewAllText}>View All Entries</Text>
                </TouchableOpacity>

                <View style={{ height: 40 }} />
            </ScrollView>

            {/* --- BOTTOM NAV (FOOTER) --- */}
            <View style={styles.bottomNav}>
                <TouchableOpacity style={styles.navItem} onPress={() => navigation.navigate('Home')}>
                    <MaterialCommunityIcons name="home-outline" size={24} color="#999" />
                    <Text style={styles.navText}>Home</Text>
                </TouchableOpacity>

                <TouchableOpacity style={styles.navItem} onPress={() => navigation.navigate('WorkoutDetail')}>
                    <MaterialCommunityIcons name="dumbbell" size={24} color="#999" />
                    <Text style={styles.navText}>Workouts</Text>
                </TouchableOpacity>

                <TouchableOpacity style={styles.navItem} onPress={() => navigation.navigate('Meals')}>
                    <MaterialCommunityIcons name="silverware-fork-knife" size={24} color="#999" />
                    <Text style={styles.navText}>Meals</Text>
                </TouchableOpacity>

                {/* Trang hiện tại nên để Active sáng lên cho đẹp nè bà */}
                <TouchableOpacity style={styles.navItem}>
                    <View style={styles.activeNavPill}>
                        <MaterialCommunityIcons name="chart-box" size={24} color="#006B3C" />
                        <Text style={styles.activeNavText}>Vitality</Text>
                    </View>
                </TouchableOpacity>
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    scrollContent: { paddingHorizontal: 20, paddingTop: 10 },
    titleSection: { marginBottom: 20 },
    mainTitle: { fontSize: 28, fontWeight: 'bold', color: '#1A1A1A' },
    subTitle: { fontSize: 14, color: '#666', marginTop: 5 },
    sectionCard: { marginBottom: 25 },
    sectionLabel: { fontSize: 16, fontWeight: 'bold', color: '#1A1A1A', marginBottom: 15 },
    moodRow: { flexDirection: 'row', justifyContent: 'space-between' },
    moodItem: { alignItems: 'center', flex: 1 },
    moodIconBg: { width: 55, height: 55, borderRadius: 27.5, alignItems: 'center', justifyContent: 'center', marginBottom: 8 },
    moodIconSelected: { borderWidth: 3, borderColor: '#006B3C' },
    moodLabel: { fontSize: 12, color: '#999' },
    moodLabelActive: { color: '#006B3C', fontWeight: 'bold' },
    rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
    energyPercent: { fontSize: 16, fontWeight: 'bold', color: '#2CCB70' },
    sliderContainer: { marginVertical: 10 },
    sliderTrack: { height: 10, backgroundColor: '#F1F3F5', borderRadius: 5, overflow: 'hidden' },
    sliderFill: { height: '100%', backgroundColor: '#2CCB70' },
    sliderLimitText: { fontSize: 12, color: '#999' },
    noteInput: {
        backgroundColor: '#F8F9FA', borderRadius: 12, padding: 15,
        height: 100, textAlignVertical: 'top', borderWidth: 1, borderColor: '#E9ECEF'
    },
    saveBtn: {
        backgroundColor: '#006B3C', flexDirection: 'row', alignItems: 'center',
        justifyContent: 'center', padding: 15, borderRadius: 12, marginTop: 15
    },
    saveBtnText: { color: '#FFF', fontWeight: 'bold', marginLeft: 10 },
    recentTitle: { fontSize: 20, fontWeight: 'bold', marginBottom: 15 },
    entryCard: {
        backgroundColor: '#FFF', borderRadius: 16, padding: 15,
        marginBottom: 15, borderWidth: 1, borderColor: '#F1F3F5'
    },
    entryHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 10 },
    entryMoodIcon: { width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
    entryTime: { fontSize: 14, fontWeight: 'bold', color: '#1A1A1A' },
    entryEnergyRow: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#E3F2FD', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8 },
    entryEnergyText: { fontSize: 12, color: '#1976D2', fontWeight: 'bold', marginLeft: 4 },
    entryNote: { fontSize: 13, color: '#666', lineHeight: 18 },
    viewAllBtn: {
        borderWidth: 1, borderColor: '#E9ECEF', padding: 15,
        borderRadius: 12, alignItems: 'center', marginTop: 10
    },
    viewAllText: { color: '#666', fontWeight: 'bold' },
    bottomNav: {
        flexDirection: 'row',
        backgroundColor: '#FFF',
        paddingVertical: 12,
        borderTopWidth: 1,
        borderColor: '#EEE',
        justifyContent: 'space-around',
        alignItems: 'center',
        paddingBottom: 35,
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
    },
    navItem: {
        alignItems: 'center',
        flex: 1,
    },
    navText: {
        fontSize: 10,
        color: '#999',
        marginTop: 4,
    },
    activeNavPill: {
        backgroundColor: '#E6F4EA',
        paddingHorizontal: 15,
        paddingVertical: 6,
        borderRadius: 20,
        flexDirection: 'row',
        alignItems: 'center'
    },
    activeNavText: {
        color: '#006B3C',
        fontWeight: 'bold',
        marginLeft: 5,
        fontSize: 12
    }
});

export default Vitality;