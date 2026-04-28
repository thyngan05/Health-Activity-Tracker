import React, { useState } from 'react';
import {
    View, Text, StyleSheet, TextInput, TouchableOpacity,
    SafeAreaView, ScrollView, Platform, KeyboardAvoidingView
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { GlobalStyles } from '../styles/Styles';

const ProfileHealth = () => {
    const navigation = useNavigation();

    // State quản lý dữ liệu người dùng nhập
    const [gender, setGender] = useState('male');
    const [dob, setDob] = useState('');
    const [height, setHeight] = useState('');
    const [weight, setWeight] = useState('');
    const [goal, setGoal] = useState('weight_loss');
    const [activity, setActivity] = useState('light');

    const handleCalculate = () => {
        // Xử lý lưu dữ liệu ở đây
        navigation.goBack();
    };

    return (
        <SafeAreaView style={GlobalStyles.safeArea}>
            <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>

                {/* Header */}
                <View style={styles.header}>
                    <View style={styles.logoContainer}>
                        <MaterialCommunityIcons name="heart-pulse" size={24} color="#006B3C" />
                        <Text style={styles.logoText}>HealthTrack</Text>
                    </View>
                    <TouchableOpacity onPress={() => navigation.goBack()}>
                        <MaterialCommunityIcons name="close" size={28} color="#666" />
                    </TouchableOpacity>
                </View>

                <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>

                    {/* Title */}
                    <Text style={styles.mainTitle}>Set Up Your Profile</Text>
                    <Text style={styles.subTitle}>Let's tailor HealthTrack to your unique body and goals.</Text>

                    {/* 1. Basics Card */}
                    <View style={styles.card}>
                        <Text style={styles.cardTitle}>Basics</Text>

                        <Text style={styles.label}>Biological Sex</Text>
                        <View style={styles.row}>
                            <TouchableOpacity
                                style={[styles.genderBtn, gender === 'male' && styles.selectedBorder]}
                                onPress={() => setGender('male')}
                            >
                                <MaterialCommunityIcons name="gender-male" size={24} color={gender === 'male' ? "#006B3C" : "#666"} />
                                <Text style={[styles.genderText, gender === 'male' && styles.selectedText]}>Male</Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                style={[styles.genderBtn, gender === 'female' && styles.selectedBorder]}
                                onPress={() => setGender('female')}
                            >
                                <MaterialCommunityIcons name="gender-female" size={24} color={gender === 'female' ? "#006B3C" : "#666"} />
                                <Text style={[styles.genderText, gender === 'female' && styles.selectedText]}>Female</Text>
                            </TouchableOpacity>
                        </View>

                        <Text style={styles.label}>Date of Birth</Text>
                        <TextInput
                            style={styles.input}
                            placeholder="mm/dd/yyyy"
                            value={dob}
                            onChangeText={setDob}
                        />

                        <Text style={styles.label}>Height</Text>
                        <View style={styles.inputWithUnit}>
                            <TextInput
                                style={styles.inputFlex}
                                placeholder="175"
                                keyboardType="numeric"
                                value={height}
                                onChangeText={setHeight}
                            />
                            <Text style={styles.unitText}>cm</Text>
                        </View>

                        <Text style={styles.label}>Weight</Text>
                        <View style={styles.inputWithUnit}>
                            <TextInput
                                style={styles.inputFlex}
                                placeholder="70"
                                keyboardType="numeric"
                                value={weight}
                                onChangeText={setWeight}
                            />
                            <Text style={styles.unitText}>kg</Text>
                        </View>
                    </View>

                    {/* 2. Primary Goal Card */}
                    <View style={styles.card}>
                        <Text style={styles.cardTitle}>Primary Goal</Text>

                        {/* Weight Loss */}
                        <TouchableOpacity
                            style={[styles.goalOption, goal === 'weight_loss' && styles.selectedGoal]}
                            onPress={() => setGoal('weight_loss')}
                        >
                            <View style={[styles.goalIconBg, { backgroundColor: '#E6F4EA' }]}>
                                <MaterialCommunityIcons name="trending-down" size={20} color="#006B3C" />
                            </View>
                            <View style={styles.goalTextContainer}>
                                <Text style={styles.goalTitle}>Weight Loss</Text>
                                <Text style={styles.goalDesc}>Burn fat and lean out</Text>
                            </View>
                            <MaterialCommunityIcons
                                name={goal === 'weight_loss' ? "radiobox-marked" : "radiobox-blank"}
                                size={24}
                                color={goal === 'weight_loss' ? "#006B3C" : "#CCC"}
                            />
                        </TouchableOpacity>

                        {/* Muscle Gain */}
                        <TouchableOpacity
                            style={[styles.goalOption, goal === 'muscle_gain' && styles.selectedGoal]}
                            onPress={() => setGoal('muscle_gain')}
                        >
                            <View style={[styles.goalIconBg, { backgroundColor: '#E8F0FE' }]}>
                                <MaterialCommunityIcons name="dumbbell" size={20} color="#1967D2" />
                            </View>
                            <View style={styles.goalTextContainer}>
                                <Text style={styles.goalTitle}>Muscle Gain</Text>
                                <Text style={styles.goalDesc}>Build strength and size</Text>
                            </View>
                            <MaterialCommunityIcons
                                name={goal === 'muscle_gain' ? "radiobox-marked" : "radiobox-blank"}
                                size={24}
                                color={goal === 'muscle_gain' ? "#006B3C" : "#CCC"}
                            />
                        </TouchableOpacity>

                        {/* Maintenance */}
                        <TouchableOpacity
                            style={[styles.goalOption, goal === 'maintenance' && styles.selectedGoal]}
                            onPress={() => setGoal('maintenance')}
                        >
                            <View style={[styles.goalIconBg, { backgroundColor: '#FCE8E6' }]}>
                                <MaterialCommunityIcons name="scale-balance" size={20} color="#D93025" />
                            </View>
                            <View style={styles.goalTextContainer}>
                                <Text style={styles.goalTitle}>Maintenance</Text>
                                <Text style={styles.goalDesc}>Keep current physique</Text>
                            </View>
                            <MaterialCommunityIcons
                                name={goal === 'maintenance' ? "radiobox-marked" : "radiobox-blank"}
                                size={24}
                                color={goal === 'maintenance' ? "#006B3C" : "#CCC"}
                            />
                        </TouchableOpacity>
                    </View>

                    {/* 3. Activity Level Card */}
                    <View style={styles.card}>
                        <Text style={styles.cardTitle}>Activity Level</Text>
                        <Text style={styles.subDesc}>How active are you on an average day?</Text>

                        <View style={styles.activityContainer}>
                            {/* Đường kẻ ngang giả lập timeline */}
                            <View style={styles.activityLine} />

                            <TouchableOpacity style={styles.activityItem} onPress={() => setActivity('sedentary')}>
                                <MaterialCommunityIcons name="sofa" size={24} color={activity === 'sedentary' ? "#006B3C" : "#999"} />
                                <Text style={[styles.activityText, activity === 'sedentary' && styles.selectedText]}>Sedentary</Text>
                            </TouchableOpacity>

                            <TouchableOpacity style={styles.activityItem} onPress={() => setActivity('light')}>
                                <MaterialCommunityIcons name="walk" size={24} color={activity === 'light' ? "#006B3C" : "#999"} />
                                <Text style={[styles.activityText, activity === 'light' && styles.selectedText]}>Light</Text>
                            </TouchableOpacity>

                            <TouchableOpacity style={styles.activityItem} onPress={() => setActivity('active')}>
                                <MaterialCommunityIcons name="run" size={24} color={activity === 'active' ? "#006B3C" : "#999"} />
                                <Text style={[styles.activityText, activity === 'active' && styles.selectedText]}>Active</Text>
                            </TouchableOpacity>

                            <TouchableOpacity style={styles.activityItem} onPress={() => setActivity('very_active')}>
                                <MaterialCommunityIcons name="bike" size={24} color={activity === 'very_active' ? "#006B3C" : "#999"} />
                                <Text style={[styles.activityText, activity === 'very_active' && styles.selectedText]}>Very Active</Text>
                            </TouchableOpacity>
                        </View>
                    </View>

                    {/* Footer Button */}
                    <TouchableOpacity style={styles.calculateBtn} onPress={handleCalculate}>
                        <Text style={styles.calculateBtnText}>Calculate Plan</Text>
                    </TouchableOpacity>

                    <View style={{ height: 40 }} />
                </ScrollView>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 20, backgroundColor: '#FFF', borderBottomWidth: 1, borderBottomColor: '#F1F3F5' },
    logoContainer: { flexDirection: 'row', alignItems: 'center' },
    logoText: { fontSize: 18, fontWeight: 'bold', color: '#006B3C', marginLeft: 5 },
    scrollContent: { padding: 20 },
    mainTitle: { fontSize: 26, fontWeight: 'bold', color: '#1A1A1A' },
    subTitle: { fontSize: 14, color: '#666', marginTop: 8, marginBottom: 20 }, // Chỉnh lại margin cho hợp lý
    card: { backgroundColor: '#FFF', borderRadius: 16, padding: 20, marginBottom: 20, borderWidth: 1, borderColor: '#F1F3F5' },
    cardTitle: { fontSize: 18, fontWeight: 'bold', color: '#1A1A1A', marginBottom: 15 },
    label: { fontSize: 12, fontWeight: 'bold', color: '#444', marginBottom: 8, marginTop: 10 },
    row: { flexDirection: 'row', justifyContent: 'space-between' },
    genderBtn: { flex: 0.48, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 15, borderWidth: 1, borderColor: '#E9ECEF', borderRadius: 12 },
    genderText: { marginLeft: 8, fontSize: 14, fontWeight: 'bold', color: '#666' },
    selectedBorder: { borderColor: '#006B3C', backgroundColor: '#F2FBF5' },
    selectedText: { color: '#006B3C' },
    input: { borderWidth: 1, borderColor: '#E9ECEF', borderRadius: 12, padding: 15, fontSize: 16, color: '#1A1A1A' },
    inputWithUnit: { flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: '#E9ECEF', borderRadius: 12, paddingHorizontal: 15 },
    inputFlex: { flex: 1, paddingVertical: 15, fontSize: 16, color: '#1A1A1A' },
    unitText: { fontSize: 14, color: '#666', fontWeight: 'bold' },
    goalOption: { flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: '#E9ECEF', borderRadius: 12, padding: 15, marginBottom: 12 },
    selectedGoal: { borderColor: '#006B3C', backgroundColor: '#F2FBF5' },
    goalIconBg: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center', marginRight: 15 },
    goalTextContainer: { flex: 1 },
    goalTitle: { fontSize: 15, fontWeight: 'bold', color: '#1A1A1A' },
    goalDesc: { fontSize: 12, color: '#666', marginTop: 2 },
    subDesc: { fontSize: 14, color: '#666', marginBottom: 25, marginTop: -10 },
    activityContainer: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', position: 'relative', marginTop: 10 },
    activityLine: { position: 'absolute', top: 12, left: 20, right: 20, height: 4, backgroundColor: '#E9ECEF', zIndex: -1, borderRadius: 2 },
    activityItem: { alignItems: 'center', backgroundColor: '#FFF', paddingHorizontal: 5 },
    activityText: { fontSize: 11, color: '#999', marginTop: 8, fontWeight: 'bold' },
    calculateBtn: { backgroundColor: '#006B3C', borderRadius: 12, height: 55, alignItems: 'center', justifyContent: 'center', marginTop: 10 },
    calculateBtnText: { color: '#FFF', fontSize: 16, fontWeight: 'bold' }
});

export default ProfileHealth;