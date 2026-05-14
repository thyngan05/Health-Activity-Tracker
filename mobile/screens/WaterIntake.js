import React, { useState } from 'react';
import {
    View, Text, StyleSheet, TouchableOpacity, SafeAreaView,
    TextInput, KeyboardAvoidingView, Platform, TouchableWithoutFeedback, Keyboard
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useNavigation, useRoute } from '@react-navigation/native';
import { GlobalStyles } from '../styles/Styles';

// Sửa lại chỗ (amount) thành () vì component không nhận props này trực tiếp ở đây
const WaterIntake = () => {
    const navigation = useNavigation();
    const route = useRoute();

    // Nhận số nước hiện tại từ Home gửi qua
    const initialWater = route.params?.currentHomeWater || 0;

    const [currentWater, setCurrentWater] = useState(initialWater);
    const [customAmount, setCustomAmount] = useState('');
    const goal = 2.5;

    const presets = [
        { id: '1', amount: 0.1, label: '100ml', icon: 'cup-outline' },
        { id: '2', amount: 0.25, label: '250ml', icon: 'cup' },
        { id: '3', amount: 0.5, label: '500ml', icon: 'bottle-wine-outline' },
    ];

    const addWater = (amount) => {
        // Giữ nguyên 2 chữ số thập phân để không bị mất 0.25 thành 0.3
        setCurrentWater(prev => parseFloat((prev + amount).toFixed(2)));
    };

    const handleCustomAdd = () => {
        const amount = parseFloat(customAmount);
        if (!isNaN(amount) && amount > 0) {
            // Chuyển ml sang L và cộng dồn
            addWater(amount / 1000);
            setCustomAmount('');
            Keyboard.dismiss();
        }
    };

    const handleFinalAdd = () => {
        // Gửi con số TỔNG mới nhất về Home
        navigation.navigate({
        name: 'Home',
        params: { updatedWater: currentWater },
        merge: true,
        });
    };

    return (
        <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
            <SafeAreaView style={GlobalStyles.safeArea}>
                <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>

                    <View style={styles.header}>
                        <TouchableOpacity onPress={() => navigation.goBack()}>
                            <MaterialCommunityIcons name="chevron-left" size={32} color="#1A1A1A" />
                        </TouchableOpacity>
                        <Text style={styles.headerTitle}>Water Intake</Text>
                        <View style={{ width: 32 }} />
                    </View>

                    <View style={styles.content}>
                        <View style={styles.progressContainer}>
                            <View style={styles.waterCircle}>
                                <MaterialCommunityIcons name="water" size={60} color="#1967D2" />
                                {/* Hiển thị 2 chữ số thập phân để hiện đúng 0.25L */}
                                <Text style={styles.waterValue}>{currentWater.toFixed(2)}</Text>
                                <Text style={styles.waterUnit}>Liters</Text>
                            </View>
                            <Text style={styles.goalText}>Daily Goal: {goal}L</Text>
                        </View>

                        <View style={styles.section}>
                            <Text style={styles.sectionTitle}>Quick Add</Text>
                            <View style={styles.presetRow}>
                                {presets.map(item => (
                                    <TouchableOpacity key={item.id} style={styles.presetCard} onPress={() => addWater(item.amount)}>
                                        <MaterialCommunityIcons name={item.icon} size={28} color="#1967D2" />
                                        <Text style={styles.presetLabel}>{item.label}</Text>
                                    </TouchableOpacity>
                                ))}
                            </View>
                        </View>

                        <View style={styles.section}>
                            <Text style={styles.sectionTitle}>Custom Amount (ml)</Text>
                            <View style={styles.inputRow}>
                                <TextInput
                                    style={styles.input}
                                    placeholder="e.g. 180"
                                    keyboardType="numeric"
                                    value={customAmount}
                                    onChangeText={setCustomAmount}
                                />
                                <TouchableOpacity style={styles.inlineAddBtn} onPress={handleCustomAdd}>
                                    <Text style={styles.inlineAddBtnText}>Add ml</Text>
                                </TouchableOpacity>
                            </View>
                        </View>
                    </View>

                    <View style={styles.footer}>
                        <TouchableOpacity style={styles.mainAddBtn} onPress={handleFinalAdd}>
                            <Text style={styles.mainAddBtnText}>Save & Update Home</Text>
                        </TouchableOpacity>
                    </View>

                </KeyboardAvoidingView>
            </SafeAreaView>
        </TouchableWithoutFeedback>
    );
};

const styles = StyleSheet.create({
    header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 20 },
    headerTitle: { fontSize: 20, fontWeight: 'bold', color: '#1A1A1A' },
    content: { flex: 1, paddingHorizontal: 20 },
    progressContainer: { alignItems: 'center', marginVertical: 30 },
    waterCircle: { width: 180, height: 180, borderRadius: 90, backgroundColor: '#E8F0FE', alignItems: 'center', justifyContent: 'center', elevation: 3 },
    waterValue: { fontSize: 42, fontWeight: 'bold', color: '#1967D2' },
    waterUnit: { fontSize: 14, color: '#1967D2', fontWeight: 'bold' },
    goalText: { fontSize: 14, color: '#666', marginTop: 15 },
    section: { marginBottom: 25 },
    sectionTitle: { fontSize: 16, fontWeight: 'bold', color: '#444', marginBottom: 15 },
    presetRow: { flexDirection: 'row', justifyContent: 'space-between' },
    presetCard: { backgroundColor: '#FFF', width: '30%', padding: 15, borderRadius: 15, alignItems: 'center', elevation: 1 },
    presetLabel: { marginTop: 5, fontSize: 12, fontWeight: 'bold', color: '#666' },
    inputRow: { flexDirection: 'row', alignItems: 'center' },
    input: { flex: 1, height: 50, backgroundColor: '#FFF', borderRadius: 12, paddingHorizontal: 15, borderWidth: 1, borderColor: '#DDD', fontSize: 16 },
    inlineAddBtn: { backgroundColor: '#E8F0FE', paddingHorizontal: 20, height: 50, justifyContent: 'center', borderRadius: 12, marginLeft: 10 },
    inlineAddBtnText: { color: '#1967D2', fontWeight: 'bold' },
    footer: { padding: 20, backgroundColor: '#F8F9FA' },
    mainAddBtn: { backgroundColor: '#006B3C', height: 55, borderRadius: 16, alignItems: 'center', justifyContent: 'center', elevation: 2 },
    mainAddBtnText: { color: '#FFF', fontSize: 18, fontWeight: 'bold' }
});

export default WaterIntake;