import React, { useState, useEffect, useContext } from 'react';
import {
    View, Text, ScrollView, Platform,
    KeyboardAvoidingView, TouchableOpacity, Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Card, Button, TextInput, ActivityIndicator, HelperText } from 'react-native-paper';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { MyUserContext } from '../../configs/Contexts';
import { authApis, endpoints } from '../../configs/Apis';
import G from '../../styles/Styles';
import S from './Style';

/* ── Helpers chuyển đổi ngày ── */
const toDisplayDate = (isoStr) => {
    // 'yyyy-mm-dd' → 'dd/mm/yyyy'
    if (!isoStr) return '';
    const [y, m, d] = isoStr.split('-');
    if (!y || !m || !d) return isoStr;
    return `${d}/${m}/${y}`;
};

const toISODate = (display) => {
    // 'dd/mm/yyyy' → 'yyyy-mm-dd'
    if (!display) return null;
    const parts = display.split('/');
    if (parts.length !== 3) return null;
    const [d, m, y] = parts;
    if (d.length !== 2 || m.length !== 2 || y.length !== 4) return null;
    return `${y}-${m}-${d}`;
};

/* ── Config ── */
const GOALS = [
    { key: 'lose',     icon: 'trending-down', color: '#E6F4EA', iconColor: '#006B3C', title: 'Giảm Cân',  desc: 'Đốt mỡ và săn chắc cơ thể' },
    { key: 'gain',     icon: 'dumbbell',       color: '#E8F0FE', iconColor: '#1967D2', title: 'Tăng Cơ',   desc: 'Tăng sức mạnh và khối lượng cơ' },
    { key: 'maintain', icon: 'scale-balance',  color: '#FCE8E6', iconColor: '#D93025', title: 'Duy Trì',   desc: 'Giữ vóc dáng hiện tại' },
];

const ACTIVITIES = [
    { key: 'sedentary',   icon: 'sofa',         label: 'Ít Vận Động' },
    { key: 'light',       icon: 'walk',          label: 'Nhẹ' },
    { key: 'moderate',    icon: 'run-fast',      label: 'Vừa Phải' },
    { key: 'active',      icon: 'run',           label: 'Hoạt Động' },
    { key: 'very_active', icon: 'bike',          label: 'Rất Năng Động' },
];

/* ─────────────────────────────────────────────── */
const ProfileHealth = () => {
    const navigation = useNavigation();
    const [{ token }] = useContext(MyUserContext);

    /* Form state */
    const [gender,       setGender]       = useState('male');
    const [dob,          setDob]          = useState('');
    const [height,       setHeight]       = useState('');
    const [weight,       setWeight]       = useState('');
    const [targetWeight, setTargetWeight] = useState('');
    const [goal,         setGoal]         = useState('maintain');
    const [activity,     setActivity]     = useState('light');

    /* UI state */
    const [loading,  setLoading]  = useState(true);
    const [saving,   setSaving]   = useState(false);
    const [dobError, setDobError] = useState('');
    const [bmi,      setBmi]      = useState(null);

    /* ── Load profile khi mở màn hình ── */
    useEffect(() => {
        const load = async () => {
            try {
                const res = await authApis(token).get(endpoints['health_profile']);
                const p   = res.data;
                if (p.gender)         setGender(p.gender);
                if (p.date_of_birth)  setDob(toDisplayDate(p.date_of_birth));
                if (p.height_cm)      setHeight(String(p.height_cm));
                if (p.weight_kg)      setWeight(String(p.weight_kg));
                if (p.target_weight_kg) setTargetWeight(String(p.target_weight_kg));
                if (p.goal)           setGoal(p.goal);
                if (p.activity_level) setActivity(p.activity_level);
                if (p.bmi)            setBmi(p.bmi);
            } catch (e) {
                console.error('load profile', e);
            } finally {
                setLoading(false);
            }
        };
        load();
    }, []);

    /* ── Validate DOB ── */
    const validateDob = (val) => {
        setDob(val);
        if (!val) { setDobError(''); return; }
        const iso = toISODate(val);
        if (!iso) {
            setDobError('Nhập đúng định dạng dd/mm/yyyy');
        } else {
            setDobError('');
        }
    };

    /* ── Save ── */
    const save = async () => {
        if (dobError) { Alert.alert('Lỗi', 'Ngày sinh không hợp lệ'); return; }
        const isoDate = toISODate(dob);
        if (dob && !isoDate) { Alert.alert('Lỗi', 'Ngày sinh không đúng định dạng dd/mm/yyyy'); return; }

        const payload = {
            gender,
            goal,
            activity_level: activity,
            ...(isoDate && { date_of_birth: isoDate }),
            ...(height    && { height_cm:         parseFloat(height) }),
            ...(weight    && { weight_kg:          parseFloat(weight) }),
            ...(targetWeight && { target_weight_kg: parseFloat(targetWeight) }),
        };

        try {
            setSaving(true);
            const res = await authApis(token).patch(endpoints['health_profile'], payload);
            if (res.data.bmi) setBmi(res.data.bmi);
            Alert.alert('Thành công', 'Hồ sơ sức khoẻ đã được cập nhật!', [
                { text: 'OK', onPress: () => navigation.goBack() },
            ]);
        } catch (e) {
            console.error('save profile', e?.response?.data || e);
            Alert.alert('Lỗi', 'Không thể lưu hồ sơ. Vui lòng thử lại.');
        } finally {
            setSaving(false);
        }
    };

    /* ── Loading skeleton ── */
    if (loading) {
        return (
            <SafeAreaView style={[G.safeArea, { justifyContent: 'center', alignItems: 'center' }]}>
                <ActivityIndicator size="large" color="#006B3C" />
                <Text style={{ marginTop: 12, color: '#666' }}>Đang tải hồ sơ...</Text>
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView style={G.safeArea}>
            <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>

                {/* Header */}
                <View style={S.header}>
                    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                        <MaterialCommunityIcons name="heart-pulse" size={24} color="#006B3C" />
                        <Text style={S.logoText}>HealthTrack</Text>
                    </View>
                    <TouchableOpacity onPress={() => navigation.goBack()}>
                        <MaterialCommunityIcons name="close" size={28} color="#666" />
                    </TouchableOpacity>
                </View>

                <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={S.scrollContent} keyboardShouldPersistTaps="handled">
                    <Text style={S.mainTitle}>Thiết Lập Hồ Sơ Của Bạn</Text>
                    <Text style={S.subTitle}>Hãy cá nhân hóa HealthTrack theo cơ thể và mục tiêu của bạn.</Text>

                    {/* BMI badge */}
                    {bmi && (
                        <View style={{
                            backgroundColor: '#E6F4EA', borderRadius: 12,
                            paddingVertical: 10, paddingHorizontal: 16,
                            marginBottom: 16, flexDirection: 'row', alignItems: 'center', gap: 8,
                        }}>
                            <MaterialCommunityIcons name="calculator" size={20} color="#006B3C" />
                            <Text style={{ color: '#006B3C', fontWeight: '600', fontSize: 15 }}>
                                BMI hiện tại: {Number(bmi).toFixed(1)}
                            </Text>
                        </View>
                    )}

                    {/* ── Thông tin cơ bản ── */}
                    <Card style={{ marginBottom: 20 }}>
                        <Card.Content>
                            <Text style={S.cardTitle}>Thông Tin Cơ Bản</Text>

                            <Text style={S.label}>Giới Tính Sinh Học</Text>
                            <View style={{ flexDirection: 'row', gap: 12, marginBottom: 12 }}>
                                {[
                                    { key: 'male',   icon: 'gender-male',   label: 'Nam' },
                                    { key: 'female', icon: 'gender-female', label: 'Nữ' },
                                ].map(({ key, icon, label }) => (
                                    <Button
                                        key={key}
                                        mode={gender === key ? 'contained' : 'outlined'}
                                        icon={icon}
                                        onPress={() => setGender(key)}
                                        style={{ flex: 1 }}
                                    >
                                        {label}
                                    </Button>
                                ))}
                            </View>

                            <TextInput
                                label="Ngày Sinh"
                                value={dob}
                                onChangeText={validateDob}
                                placeholder="dd/mm/yyyy"
                                mode="outlined"
                                style={G.textInput}
                                error={!!dobError}
                                style={G.textInput}
                                outlineStyle={G.textInputOutline}
                            />
                            {!!dobError && <HelperText type="error">{dobError}</HelperText>}

                            <TextInput
                                label="Chiều Cao (cm)"
                                value={height}
                                onChangeText={setHeight}
                                keyboardType="numeric"
                                mode="outlined"
                                style={S.formInput}
                                outlineStyle={G.textInputOutline}
                            />
                            <TextInput
                                label="Cân Nặng Hiện Tại (kg)"
                                value={weight}
                                onChangeText={setWeight}
                                keyboardType="numeric"
                                mode="outlined"
                                style={S.formInput}
                                outlineStyle={G.textInputOutline}
                            />
                            <TextInput
                                label="Cân Nặng Mục Tiêu (kg)"
                                value={targetWeight}
                                onChangeText={setTargetWeight}
                                keyboardType="numeric"
                                mode="outlined"
                                style={S.formInput}
                                outlineStyle={G.textInputOutline}
                            />
                        </Card.Content>
                    </Card>

                    {/* ── Mục tiêu ── */}
                    <Card style={{ marginBottom: 20 }}>
                        <Card.Content>
                            <Text style={S.cardTitle}>Mục Tiêu Chính</Text>
                            {GOALS.map(({ key, icon, color, iconColor, title, desc }) => (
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

                    {/* ── Mức độ hoạt động ── */}
                    <Card style={{ marginBottom: 20 }}>
                        <Card.Content>
                            <Text style={S.cardTitle}>Mức Độ Hoạt Động</Text>
                            <Text style={S.subDesc}>Bạn hoạt động thể chất thế nào trong một ngày bình thường?</Text>
                            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 10 }}>
                                {ACTIVITIES.map(({ key, icon, label }) => {
                                    const selected = activity === key;
                                    return (
                                        <TouchableOpacity
                                            key={key}
                                            onPress={() => setActivity(key)}
                                            style={{
                                                flexDirection: 'row', alignItems: 'center', gap: 6,
                                                paddingVertical: 8, paddingHorizontal: 12,
                                                borderRadius: 20, borderWidth: 1.5,
                                                borderColor: selected ? '#006B3C' : '#E0E0E0',
                                                backgroundColor: selected ? '#E6F4EA' : '#FAFAFA',
                                            }}
                                        >
                                            <MaterialCommunityIcons
                                                name={icon} size={18}
                                                color={selected ? '#006B3C' : '#999'}
                                            />
                                            <Text style={{
                                                fontSize: 13, fontWeight: selected ? '700' : '400',
                                                color: selected ? '#006B3C' : '#555',
                                            }}>
                                                {label}
                                            </Text>
                                        </TouchableOpacity>
                                    );
                                })}
                            </View>
                        </Card.Content>
                    </Card>

                    <Button
                        mode="contained"
                        onPress={save}
                        loading={saving}
                        disabled={saving || !!dobError}
                        contentStyle={{ height: 52 }}
                        style={{ borderRadius: 12, marginBottom: 40 }}
                        icon="content-save"
                    >
                        {saving ? 'Đang lưu...' : 'Lưu Hồ Sơ'}
                    </Button>
                </ScrollView>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
};

export default ProfileHealth;
