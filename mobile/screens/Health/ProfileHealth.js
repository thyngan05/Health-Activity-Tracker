import React, { useState } from 'react';
import { View, Text, ScrollView, Platform, KeyboardAvoidingView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Card, Button, TextInput } from 'react-native-paper';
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

    const goals = [
        { key: 'weight_loss', icon: 'trending-down', color: '#E6F4EA', iconColor: '#006B3C', title: 'Giảm Cân',  desc: 'Đốt mỡ và săn chắc cơ thể' },
        { key: 'muscle_gain', icon: 'dumbbell',      color: '#E8F0FE', iconColor: '#1967D2', title: 'Tăng Cơ',   desc: 'Tăng sức mạnh và khối lượng cơ' },
        { key: 'maintenance', icon: 'scale-balance', color: '#FCE8E6', iconColor: '#D93025', title: 'Duy Trì',   desc: 'Giữ vóc dáng hiện tại' },
    ];

    const activities = [
        { key: 'sedentary',   icon: 'sofa', label: 'Ít Vận Động' },
        { key: 'light',       icon: 'walk', label: 'Nhẹ' },
        { key: 'active',      icon: 'run',  label: 'Hoạt Động' },
        { key: 'very_active', icon: 'bike', label: 'Rất Năng Động' },
    ];

    return (
        <SafeAreaView style={G.safeArea}>
            <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
                <View style={S.header}>
                    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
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

                    {/* Basics */}
                    <Card style={{ marginBottom: 20 }}>
                        <Card.Content>
                            <Text style={S.cardTitle}>Thông Tin Cơ Bản</Text>

                            <Text style={S.label}>Giới Tính Sinh Học</Text>
                            <View style={{ flexDirection: 'row', gap: 12, marginBottom: 8 }}>
                                <Button
                                    mode={gender === 'male' ? 'contained' : 'outlined'}
                                    icon="gender-male"
                                    onPress={() => setGender('male')}
                                    style={{ flex: 1 }}
                                >
                                    Nam
                                </Button>
                                <Button
                                    mode={gender === 'female' ? 'contained' : 'outlined'}
                                    icon="gender-female"
                                    onPress={() => setGender('female')}
                                    style={{ flex: 1 }}
                                >
                                    Nữ
                                </Button>
                            </View>

                            <TextInput label="Ngày Sinh" value={dob} onChangeText={setDob} placeholder="dd/mm/yyyy" mode="outlined" style={S.formInput} />
                            <TextInput label="Chiều Cao (cm)" value={height} onChangeText={setHeight} keyboardType="numeric" mode="outlined" style={S.formInput} />
                            <TextInput label="Cân Nặng (kg)" value={weight} onChangeText={setWeight} keyboardType="numeric" mode="outlined" style={S.formInput} />
                        </Card.Content>
                    </Card>

                    {/* Goals */}
                    <Card style={{ marginBottom: 20 }}>
                        <Card.Content>
                            <Text style={S.cardTitle}>Mục Tiêu Chính</Text>
                            {goals.map(({ key, icon, color, iconColor, title, desc }) => (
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
                                        name={goal === key ? 'radiobox-marked' : 'radiobox-blank'}
                                        size={24}
                                        color={goal === key ? '#006B3C' : '#CCC'}
                                    />
                                </TouchableOpacity>
                            ))}
                        </Card.Content>
                    </Card>

                    {/* Activity Level */}
                    <Card style={{ marginBottom: 20 }}>
                        <Card.Content>
                            <Text style={S.cardTitle}>Mức Độ Hoạt Động</Text>
                            <Text style={S.subDesc}>Bạn hoạt động thể chất thế nào trong một ngày bình thường?</Text>
                            <View style={S.activityContainer}>
                                <View style={S.activityLine} />
                                {activities.map(({ key, icon, label }) => (
                                    <TouchableOpacity key={key} style={S.activityItem} onPress={() => setActivity(key)}>
                                        <MaterialCommunityIcons name={icon} size={24} color={activity === key ? '#006B3C' : '#999'} />
                                        <Text style={[S.activityText, activity === key && { color: '#006B3C' }]}>{label}</Text>
                                    </TouchableOpacity>
                                ))}
                            </View>
                        </Card.Content>
                    </Card>

                    <Button
                        mode="contained"
                        onPress={() => navigation.goBack()}
                        contentStyle={{ height: 52 }}
                        style={{ borderRadius: 12, marginBottom: 40 }}
                    >
                        Tính Toán Kế Hoạch
                    </Button>
                </ScrollView>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
};

export default ProfileHealth;
