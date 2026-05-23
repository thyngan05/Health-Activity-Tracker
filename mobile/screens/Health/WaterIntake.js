import React, { useState, useContext } from 'react';
import {
    View, Text, TouchableOpacity,
    TextInput, KeyboardAvoidingView, Platform,
    TouchableWithoutFeedback, Keyboard, ActivityIndicator
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useNavigation, useRoute } from '@react-navigation/native';
import { authApis, endpoints } from '../../configs/Apis';
import { MyUserContext } from '../../configs/Contexts';
import G from '../../styles/Styles';
import S from './Style';
const WaterIntake = () => {
    const navigation = useNavigation();
    const route = useRoute();
    const [{ token }] = useContext(MyUserContext);
    const initialWater = route.params?.currentHomeWater || 0;
    const [currentWater, setCurrentWater] = useState(initialWater);
    const [customAmount, setCustomAmount] = useState('');
    const [saving, setSaving] = useState(false);
    const goal = 2.5;

    const presets = [
        { id: '1', amount: 0.1,  label: '100ml', icon: 'cup-outline' },
        { id: '2', amount: 0.25, label: '250ml', icon: 'cup' },
        { id: '3', amount: 0.5,  label: '500ml', icon: 'bottle-wine-outline' },
    ];

    const addWater = (amount) => {
        setCurrentWater(prev => parseFloat((prev + amount).toFixed(2)));
    };

    const handleCustomAdd = () => {
        const amount = parseFloat(customAmount);
        if (!isNaN(amount) && amount > 0) {
            addWater(amount / 1000);
            setCustomAmount('');
            Keyboard.dismiss();
        }
    };

    const handleFinalAdd = async () => {
        setSaving(true);
        try {
            const today = new Date().toISOString().split('T')[0];
            const api   = authApis(token);

            // Kiểm tra đã có record hôm nay chưa
            const checkRes = await api.get(`${endpoints['daily_trackings']}?date=${today}`);
            const existing = checkRes.data.results?.[0] ?? checkRes.data?.[0];

            const water_ml = Math.round(currentWater * 1000);

            if (existing) {
                // Đã có → PATCH cập nhật
                await api.patch(endpoints['daily_tracking_detail'](existing.id), { water_ml });
            } else {
                // Chưa có → POST tạo mới
                await api.post(endpoints['daily_trackings'], { date: today, water_ml });
            }

            navigation.navigate('Home', { updatedWater: currentWater });
        } catch (ex) {
            console.error(ex);
            alert('Lưu thất bại, thử lại!');
        } finally {
            setSaving(false);
        }
    };

    return (
        <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
            <SafeAreaView style={G.safeArea}>
                <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>

                    <View style={S.waterHeader}>
                        <TouchableOpacity onPress={() => navigation.goBack()}>
                            <MaterialCommunityIcons name="chevron-left" size={32} color="#1A1A1A" />
                        </TouchableOpacity>
                        <Text style={S.headerTitle}>Lượng Nước Uống</Text>
                        <View style={{ width: 32 }} />
                    </View>

                    <View style={S.content}>
                        <View style={S.progressContainer}>
                            <View style={S.waterCircle}>
                                <MaterialCommunityIcons name="water" size={60} color="#1967D2" />
                                <Text style={S.waterValue}>{currentWater.toFixed(2)}</Text>
                                <Text style={S.waterUnit}>Lít</Text>
                            </View>
                            <Text style={S.goalText}>Mục tiêu ngày: {goal}L</Text>
                        </View>

                        <View style={S.section}>
                            <Text style={S.sectionTitle}>Thêm Nhanh</Text>
                            <View style={S.presetRow}>
                                {presets.map(item => (
                                    <TouchableOpacity key={item.id} style={S.presetCard} onPress={() => addWater(item.amount)}>
                                        <MaterialCommunityIcons name={item.icon} size={28} color="#1967D2" />
                                        <Text style={S.presetLabel}>{item.label}</Text>
                                    </TouchableOpacity>
                                ))}
                            </View>
                        </View>

                        <View style={S.section}>
                            <Text style={S.sectionTitle}>Lượng Tùy Chỉnh (ml)</Text>
                            <View style={S.inputRow}>
                                <TextInput
                                    style={S.waterInput}
                                    placeholder="vd. 180"
                                    keyboardType="numeric"
                                    value={customAmount}
                                    onChangeText={setCustomAmount}
                                />
                                <TouchableOpacity style={S.inlineAddBtn} onPress={handleCustomAdd}>
                                    <Text style={S.inlineAddBtnText}>Thêm ml</Text>
                                </TouchableOpacity>
                            </View>
                        </View>
                    </View>

                    <View style={S.waterFooter}>
                        <TouchableOpacity style={S.mainAddBtn} onPress={handleFinalAdd} disabled={saving}>
                            {saving
                                ? <ActivityIndicator color="#FFF" />
                                : <Text style={S.mainAddBtnText}>Lưu & Cập Nhật</Text>
                            }
                        </TouchableOpacity>
                    </View>

                </KeyboardAvoidingView>
            </SafeAreaView>
        </TouchableWithoutFeedback>
    );
};

export default WaterIntake;
