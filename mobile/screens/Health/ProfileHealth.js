import React, { useState } from 'react';
import {
    View, Text, TextInput, TouchableOpacity,
    ScrollView, Platform, KeyboardAvoidingView
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import G from '../../styles/Styles';
import S from './Style';

const ProfileHealth = () => {
    const navigation = useNavigation();

    const [gender,   setGender]   = useState('male');
    const [dob,      setDob]      = useState('');
    const [height,   setHeight]   = useState('');
    const [weight,   setWeight]   = useState('');
    const [goal,     setGoal]     = useState('weight_loss');
    const [activity, setActivity] = useState('light');

    const handleCalculate = () => { navigation.goBack(); };

    return (
        <SafeAreaView style={G.safeArea}>
            <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>

                <View style={S.header}>
                    <View style={S.logoContainer}>
                        <MaterialCommunityIcons name="heart-pulse" size={24} color="#006B3C" />
                        <Text style={S.logoText}>HealthTrack</Text>
                    </View>
                    <TouchableOpacity onPress={() => navigation.goBack()}>
                        <MaterialCommunityIcons name="close" size={28} color="#666" />
                    </TouchableOpacity>
                </View>

                <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={S.scrollContent}>

                    <Text style={S.mainTitle}>Thiết Lập Hồ Sơ Của Bạn</Text>
                    <Text style={S.subTitle}>Hãy cá nhân hóa HealthTrack theo cơ thể và mục tiêu của bạn.</Text>

                    {/* 1. Basics Card */}
                    <View style={S.formCard}>
                        <Text style={S.cardTitle}>Thông Tin Cơ Bản</Text>

                        <Text style={S.label}>Giới Tính Sinh Học</Text>
                        <View style={S.row}>
                            <TouchableOpacity
                                style={[S.genderBtn, gender === 'male' && S.selectedBorder]}
                                onPress={() => setGender('male')}
                            >
                                <MaterialCommunityIcons name="gender-male" size={24} color={gender === 'male' ? "#006B3C" : "#666"} />
                                <Text style={[S.genderText, gender === 'male' && S.selectedText]}>Nam</Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                style={[S.genderBtn, gender === 'female' && S.selectedBorder]}
                                onPress={() => setGender('female')}
                            >
                                <MaterialCommunityIcons name="gender-female" size={24} color={gender === 'female' ? "#006B3C" : "#666"} />
                                <Text style={[S.genderText, gender === 'female' && S.selectedText]}>Nữ</Text>
                            </TouchableOpacity>
                        </View>

                        <Text style={S.label}>Ngày Sinh</Text>
                        <TextInput style={S.input} placeholder="dd/mm/yyyy" value={dob} onChangeText={setDob} />

                        <Text style={S.label}>Chiều Cao</Text>
                        <View style={S.inputWithUnit}>
                            <TextInput style={S.inputFlex} placeholder="175" keyboardType="numeric" value={height} onChangeText={setHeight} />
                            <Text style={S.unitText}>cm</Text>
                        </View>

                        <Text style={S.label}>Cân Nặng</Text>
                        <View style={S.inputWithUnit}>
                            <TextInput style={S.inputFlex} placeholder="70" keyboardType="numeric" value={weight} onChangeText={setWeight} />
                            <Text style={S.unitText}>kg</Text>
                        </View>
                    </View>

                    {/* 2. Primary Goal Card */}
                    <View style={S.formCard}>
                        <Text style={S.cardTitle}>Mục Tiêu Chính</Text>

                        {[
                            { key: 'weight_loss', icon: 'trending-down', color: '#E6F4EA', iconColor: '#006B3C', title: 'Giảm Cân',  desc: 'Đốt mỡ và săn chắc cơ thể' },
                            { key: 'muscle_gain', icon: 'dumbbell',      color: '#E8F0FE', iconColor: '#1967D2', title: 'Tăng Cơ',   desc: 'Tăng sức mạnh và khối lượng cơ' },
                            { key: 'maintenance', icon: 'scale-balance', color: '#FCE8E6', iconColor: '#D93025', title: 'Duy Trì',   desc: 'Giữ vóc dáng hiện tại' },
                        ].map(({ key, icon, color, iconColor, title, desc }) => (
                            <TouchableOpacity
                                key={key}
                                style={[S.goalOption, goal === key && S.selectedGoal]}
                                onPress={() => setGoal(key)}
                            >
                                <View style={[S.goalIconBg, { backgroundColor: color }]}>
                                    <MaterialCommunityIcons name={icon} size={20} color={iconColor} />
                                </View>
                                <View style={S.goalTextContainer}>
                                    <Text style={S.goalTitle}>{title}</Text>
                                    <Text style={S.goalDesc}>{desc}</Text>
                                </View>
                                <MaterialCommunityIcons
                                    name={goal === key ? "radiobox-marked" : "radiobox-blank"}
                                    size={24}
                                    color={goal === key ? "#006B3C" : "#CCC"}
                                />
                            </TouchableOpacity>
                        ))}
                    </View>

                    {/* 3. Activity Level Card */}
                    <View style={S.formCard}>
                        <Text style={S.cardTitle}>Mức Độ Hoạt Động</Text>
                        <Text style={S.subDesc}>Bạn hoạt động thể chất thế nào trong một ngày bình thường?</Text>

                        <View style={S.activityContainer}>
                            <View style={S.activityLine} />
                            {[
                                { key: 'sedentary',  icon: 'sofa', label: 'Ít Vận Động' },
                                { key: 'light',      icon: 'walk', label: 'Nhẹ' },
                                { key: 'active',     icon: 'run',  label: 'Hoạt Động' },
                                { key: 'very_active', icon: 'bike', label: 'Rất Năng Động' },
                            ].map(({ key, icon, label }) => (
                                <TouchableOpacity key={key} style={S.activityItem} onPress={() => setActivity(key)}>
                                    <MaterialCommunityIcons name={icon} size={24} color={activity === key ? "#006B3C" : "#999"} />
                                    <Text style={[S.activityText, activity === key && S.selectedText]}>{label}</Text>
                                </TouchableOpacity>
                            ))}
                        </View>
                    </View>

                    <TouchableOpacity style={S.calculateBtn} onPress={handleCalculate}>
                        <Text style={S.calculateBtnText}>Tính Toán Kế Hoạch</Text>
                    </TouchableOpacity>

                    <View style={{ height: 40 }} />
                </ScrollView>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
};

export default ProfileHealth;
