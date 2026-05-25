import React, { useState, useContext, useCallback, useEffect } from 'react';
import {
    View, Text, ScrollView, TouchableOpacity,
    ActivityIndicator, Modal, KeyboardAvoidingView, Platform,
} from 'react-native';
import Animated from 'react-native-reanimated';
import { Card, Button, TextInput, Divider } from 'react-native-paper';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useNavigation, useRoute, useFocusEffect } from '@react-navigation/native';

import Header          from '../../components/Header';
import SafeScreen      from '../../components/SafeScreen';
import useHideOnScroll from '../../hooks/useHideOnScroll';
import G               from '../../styles/Styles';
import S               from './Style';
import { authApis, endpoints } from '../../configs/Apis';
import { MyUserContext }        from '../../configs/Contexts';

// ─── Constants ────────────────────────────────────────────────────────────────

const DAY_MAP = { 0: 'Sun', 1: 'Mon', 2: 'Tue', 3: 'Wed', 4: 'Thu', 5: 'Fri', 6: 'Sat' };
const VN_DAY  = { Mon: 'Thứ Hai', Tue: 'Thứ Ba', Wed: 'Thứ Tư', Thu: 'Thứ Năm', Fri: 'Thứ Sáu', Sat: 'Thứ Bảy', Sun: 'Chủ Nhật' };

const MEAL_TYPES = [
    { key: 'breakfast', label: 'Bữa Sáng', icon: 'coffee' },
    { key: 'lunch',     label: 'Bữa Trưa', icon: 'food' },
    { key: 'dinner',    label: 'Bữa Tối',  icon: 'food-variant' },
    { key: 'snack',     label: 'Bữa Phụ',  icon: 'cookie' },
];

const generateDays = () => {
    const today = new Date();
    return Array.from({ length: 7 }, (_, i) => {
        const d = new Date();
        d.setDate(today.getDate() + (i - 3));
        return {
            day:      d.toLocaleDateString('en-US', { weekday: 'short' }).toUpperCase(),
            date:     d.getDate().toString(),
            dayCode:  DAY_MAP[d.getDay()],
            selected: i === 3,
        };
    });
};

// ─── Component ────────────────────────────────────────────────────────────────

const Meals = () => {
    const navigation = useNavigation();
    const route      = useRoute();
    const { headerStyle, onScroll } = useHideOnScroll();
    const [{ token }] = useContext(MyUserContext);
    const { planId, planName } = route.params ?? {};

    // ── State ────────────────────────────────────────────────────────────────
    const [days, setDays]               = useState(generateDays);
    const [selectedDay, setSelectedDay] = useState(DAY_MAP[new Date().getDay()]);
    const [plan, setPlan]               = useState(null);
    const [loading, setLoading]         = useState(false);
    const [error, setError]             = useState(null);

    // Add meal modal
    const [mealModal,  setMealModal]  = useState(false);
    const [mealType,   setMealType]   = useState('breakfast');
    const [mealName,   setMealName]   = useState('');
    const [savingMeal, setSavingMeal] = useState(false);

    // AI suggestion
    const [aiModal,    setAiModal]    = useState(false);
    const [aiLoading,  setAiLoading]  = useState(false);
    const [aiResult,   setAiResult]   = useState(null);
    const [aiError,    setAiError]    = useState(null);
    const [aiApplying, setAiApplying] = useState(false);

    // AI — bước hỏi bệnh nền (khi medical_conditions chưa được set)
    const [conditionStep,   setConditionStep]   = useState(false);
    const [conditionChoice, setConditionChoice] = useState(null); // 'yes' | 'no'
    const [conditionInput,  setConditionInput]  = useState('');
    const [conditionSaving, setConditionSaving] = useState(false);

    // ── Fetch plan ───────────────────────────────────────────────────────────
    const loadPlan = useCallback(async () => {
        if (!token || !planId) return;
        try {
            setLoading(true);
            setError(null);
            const res = await authApis(token).get(endpoints['nutrition_plan_detail'](planId));
            setPlan(res.data);
        } catch (ex) {
            console.error('loadPlan:', ex);
            setError('Không thể tải kế hoạch dinh dưỡng.');
        } finally {
            setLoading(false);
        }
    }, [token, planId]);

    useFocusEffect(useCallback(() => { loadPlan(); }, [loadPlan]));

    // ── Derived ──────────────────────────────────────────────────────────────
    const mealsForDay  = plan?.meals?.filter(m => m.day_of_week === selectedDay) ?? [];
    const totalCal     = mealsForDay.reduce((s, m) => s + (m.total_calories  ?? 0), 0);
    const totalProtein = mealsForDay.reduce((s, m) => s + parseFloat(m.total_protein_g ?? 0), 0);
    const totalCarb    = mealsForDay.reduce((s, m) => s + parseFloat(m.total_carb_g    ?? 0), 0);
    const totalFat     = mealsForDay.reduce((s, m) => s + parseFloat(m.total_fat_g     ?? 0), 0);
    const goalCal      = plan?.total_calories ?? 2000;
    const remaining    = Math.max(0, goalCal - totalCal);

    const grouped = mealsForDay.reduce((acc, m) => {
        if (!acc[m.meal_type]) acc[m.meal_type] = [];
        acc[m.meal_type].push(m);
        return acc;
    }, {});

    // ── Handlers ─────────────────────────────────────────────────────────────
    const selectDay = (item) => {
        setDays(prev => prev.map(d => ({ ...d, selected: d.dayCode === item.dayCode })));
        setSelectedDay(item.dayCode);
    };

    const openAddMeal = (type) => {
        setMealType(type);
        setMealName('');
        setMealModal(true);
    };

    const saveMeal = async () => {
        if (!mealName.trim()) return;
        try {
            setSavingMeal(true);
            await authApis(token).post(endpoints['meals'](planId), {
                meal_name:   mealName.trim(),
                meal_type:   mealType,
                day_of_week: selectedDay,
            });
            setMealModal(false);
            loadPlan();
        } catch (ex) {
            console.error('saveMeal:', ex?.response?.data || ex);
        } finally {
            setSavingMeal(false);
        }
    };

    // Patch meal macros directly (called from MealRow)
    const patchMeal = useCallback(async (mealId, data) => {
        await authApis(token).patch(endpoints['meal_detail'](mealId), data);
        loadPlan();
    }, [token, loadPlan]);

    // Delete meal
    const deleteMeal = useCallback((mealId, mealName) => {
        Alert.alert(
            'Xóa bữa ăn',
            `Xóa "${mealName}" khỏi kế hoạch?`,
            [
                { text: 'Hủy', style: 'cancel' },
                {
                    text: 'Xóa', style: 'destructive',
                    onPress: async () => {
                        try {
                            await authApis(token).delete(endpoints['meal_detail'](mealId));
                            loadPlan();
                        } catch (ex) {
                            Alert.alert('Lỗi', 'Không thể xóa bữa ăn.');
                            console.error('deleteMeal:', ex?.response?.data || ex);
                        }
                    },
                },
            ],
        );
    }, [token, loadPlan]);

    // ── AI handlers ──────────────────────────────────────────────────────────

    // Gọi Gemini thực sự — dùng sau khi đã xác nhận bệnh nền
    const callAiSuggest = useCallback(async () => {
        setConditionStep(false);
        setAiLoading(true);
        setAiResult(null);
        setAiError(null);
        try {
            const res = await authApis(token).post(
                endpoints['nutrition_suggest'](planId),
                { day_of_week: selectedDay },
            );
            setAiResult(res.data);
        } catch (ex) {
            const msg = ex?.response?.data?.error;
            setAiError(msg || 'Không thể lấy gợi ý từ AI. Vui lòng thử lại.');
            console.error('AI suggest:', ex?.response?.data || ex);
        } finally {
            setAiLoading(false);
        }
    }, [token, planId, selectedDay]);

    // Mở modal — kiểm tra bệnh nền trước
    const openAiModal = useCallback(async () => {
        setAiModal(true);
        setAiResult(null);
        setAiError(null);
        setConditionStep(false);
        setConditionChoice(null);
        setConditionInput('');
        setAiLoading(true); // spinner trong lúc fetch profile

        try {
            const profileRes = await authApis(token).get(endpoints['health_profile']);
            const conditions = profileRes.data?.medical_conditions;
            if (!conditions || !conditions.trim()) {
                // Chưa có bệnh nền → hỏi user
                setAiLoading(false);
                setConditionStep(true);
            } else {
                // Đã có bệnh nền → gọi AI luôn
                callAiSuggest();
            }
        } catch {
            // Không lấy được profile → vẫn gọi AI bình thường
            callAiSuggest();
        }
    }, [token, callAiSuggest]);

    // Xác nhận bệnh nền → PATCH profile (nếu có) rồi gọi AI
    const handleConditionConfirm = useCallback(async () => {
        if (conditionChoice === 'yes' && conditionInput.trim()) {
            try {
                setConditionSaving(true);
                await authApis(token).patch(endpoints['health_profile'], {
                    medical_conditions: conditionInput.trim(),
                });
            } catch { /* bỏ qua lỗi PATCH, AI vẫn chạy */ } finally {
                setConditionSaving(false);
            }
        }
        callAiSuggest();
    }, [conditionChoice, conditionInput, token, callAiSuggest]);

    const applyAISuggestion = useCallback(async () => {
        if (!aiResult?.meals?.length) return;
        setAiApplying(true);
        setAiError(null);
        try {
            for (const m of aiResult.meals) {
                await authApis(token).post(endpoints['meals'](planId), {
                    meal_name:       m.meal_name,
                    meal_type:       m.meal_type,
                    day_of_week:     selectedDay,
                    total_calories:  m.total_calories,
                    total_protein_g: m.total_protein_g,
                    total_carb_g:    m.total_carb_g,
                    total_fat_g:     m.total_fat_g,
                });
            }
            setAiModal(false);
            setAiResult(null);
            loadPlan();
        } catch (ex) {
            setAiError('Lỗi khi áp dụng gợi ý. Vui lòng thử lại.');
            console.error('applyAI:', ex?.response?.data || ex);
        } finally {
            setAiApplying(false);
        }
    }, [token, planId, selectedDay, aiResult, loadPlan]);

    // ── Render ───────────────────────────────────────────────────────────────
    return (
        <SafeScreen>
            <Header headerStyle={headerStyle} />

            <Animated.ScrollView
                showsVerticalScrollIndicator={false}
                contentContainerStyle={{ paddingTop: 70, paddingBottom: 20 }}
                onScroll={onScroll}
                scrollEventThrottle={16}
            >
                {/* ── Plan Title / Back button — scrolls with content ── */}
                <View style={[G.subHeader, { marginBottom: 8, flexWrap: 'wrap', paddingHorizontal: 8 }]}>
                    <TouchableOpacity  onPress={() => navigation.goBack()} style={G.backBtn}>
                        <MaterialCommunityIcons name="chevron-left" size={20} color="#1A1A1A" />
                        <Text style={[S.subHeaderTitle, {fontSize:21}]} numberOfLines={1}>{planName ?? 'Bữa ăn'}</Text>
                    </TouchableOpacity>
                    {plan && (
                        <View style={S.planBadge}>
                            <Text style={S.planName}>{plan.total_calories} kcal/ngày</Text>
                        </View>
                    )}
                </View>

                {/* ── Padded content area ── */}
                <View style={{ paddingHorizontal: 20}}>

                {/* ── Calendar Strip ── */}
                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={S.calendarStrip}>
                    {days.map((item, i) => (
                        <TouchableOpacity
                            key={i}
                            onPress={() => selectDay(item)}
                            style={[S.dayItem, item.selected && S.dayItemActive]}
                        >
                            <Text style={[S.dayText,  item.selected && S.dayTextActive]}>{item.day}</Text>
                            <Text style={[S.dateText, item.selected && S.dateTextActive]}>{item.date}</Text>
                        </TouchableOpacity>
                    ))}
                </ScrollView>

                {loading ? (
                    <ActivityIndicator size="large" color="#006B3C" style={{ marginTop: 40 }} />
                ) : error ? (
                    <View style={{ alignItems: 'center', marginTop: 40 }}>
                        <MaterialCommunityIcons name="alert-circle-outline" size={40} color="#C62828" />
                        <Text style={{ color: '#C62828', marginVertical: 12 }}>{error}</Text>
                        <Button mode="contained" onPress={loadPlan} buttonColor="#006B3C">Thử lại</Button>
                    </View>
                ) : plan ? (
                    <>
                        {/* ── Calories Card ── */}
                        <Card style={{ marginBottom: 16, backgroundColor: '#006B3C' }}>
                            <Card.Content>
                                <Text style={[S.cardLabel, { color: '#FFF' }]}>Calo hôm nay</Text>
                                <View style={S.caloriesMain}>
                                    <Text style={[S.caloriesValue, { color: '#FFF' }]}>{totalCal}</Text>
                                    <Text style={[S.caloriesGoal, { color: 'rgba(255,255,255,0.8)' }]}>/ {goalCal} kcal</Text>
                                </View>
                                <View style={S.caloriesFooter}>
                                    <View>
                                        <Text style={[S.footerLabel, { color: 'rgba(255,255,255,0.7)' }]}>Đã nạp</Text>
                                        <Text style={[S.footerValue, { color: '#FFF' }]}>{totalCal} kcal</Text>
                                    </View>
                                    <View style={{ alignItems: 'flex-end' }}>
                                        <Text style={[S.footerLabel, { color: 'rgba(255,255,255,0.7)' }]}>Còn lại</Text>
                                        <Text style={[S.footerValue, { color: '#FFF' }]}>{remaining} kcal</Text>
                                    </View>
                                </View>
                            </Card.Content>
                        </Card>

                        {/* ── Macros Grid ── */}
                        <View style={S.macroGrid}>
                            <MacroBox label="Tinh bột" value={`${totalCarb.toFixed(1)}g`}    goal={`/ ${Math.round(goalCal * 0.5 / 4)}g`}  icon="nutrition" color="#2CCB70" />
                            <MacroBox label="Đạm"      value={`${totalProtein.toFixed(1)}g`}  goal={`/ ${Math.round(goalCal * 0.25 / 4)}g`} icon="arm-flex"  color="#FF823A" />
                            <MacroBox label="Béo"      value={`${totalFat.toFixed(1)}g`}      goal={`/ ${Math.round(goalCal * 0.25 / 9)}g`} icon="opacity"   color="#3B82F6" />
                            <MacroBox label="Ngày"     value={days.find(d => d.selected)?.day ?? '—'} goal={days.find(d => d.selected)?.date ?? ''} icon="calendar" color="#9C27B0" />
                        </View>

                        {/* ── AI Suggest Button ── */}
                        <TouchableOpacity
                            onPress={openAiModal}
                            style={{
                                flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
                                backgroundColor: '#F0FFF4', borderWidth: 1.5, borderColor: '#006B3C',
                                borderRadius: 12, paddingVertical: 11, marginBottom: 16,
                            }}
                        >
                            <MaterialCommunityIcons name="robot-outline" size={20} color="#006B3C" />
                            <Text style={{ marginLeft: 8, color: '#006B3C', fontWeight: 'bold', fontSize: 14 }}>
                                Gợi ý thực đơn 
                            </Text>
                        </TouchableOpacity>

                        {/* ── Meal Sections ── */}
                        <Text style={S.sectionTitle}>
                            Bữa ăn — {days.find(d => d.selected)?.day}
                        </Text>

                        {MEAL_TYPES.map(({ key, label, icon }) => (
                            <MealTypeCard
                                key={key}
                                title={label}
                                icon={icon}
                                meals={grouped[key] ?? []}
                                onAddMeal={() => openAddMeal(key)}
                                onPatchMeal={patchMeal}
                                onDeleteMeal={deleteMeal}
                            />
                        ))}
                    </>
                ) : null}
                </View>
            </Animated.ScrollView>

            {/* ══ Add Meal Modal ══ */}
            <Modal visible={mealModal} transparent animationType="slide" onRequestClose={() => setMealModal(false)}>
                <KeyboardAvoidingView
                    behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                    style={{ flex: 1 }}
                >
                    <View style={{ flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.45)' }}>
                        <View style={{ backgroundColor: '#FFF', borderTopLeftRadius: 20, borderTopRightRadius: 20, padding: 20 }}>
                            <View style={[G.rowBetween, { marginBottom: 16 }]}>
                                <View style={G.rowCenter}>
                                    <MaterialCommunityIcons
                                        name={MEAL_TYPES.find(t => t.key === mealType)?.icon ?? 'food'}
                                        size={22} color="#006B3C"
                                    />
                                    <Text style={{ fontSize: 18, fontWeight: 'bold', marginLeft: 8 }}>
                                        Thêm {MEAL_TYPES.find(t => t.key === mealType)?.label}
                                    </Text>
                                </View>
                                <TouchableOpacity onPress={() => setMealModal(false)}>
                                    <MaterialCommunityIcons name="close" size={22} color="#666" />
                                </TouchableOpacity>
                            </View>

                            <Text style={{ fontSize: 13, color: '#888', marginBottom: 12 }}>
                                Ngày: {days.find(d => d.selected)?.day} {days.find(d => d.selected)?.date}
                            </Text>

                            <TextInput
                                label="Tên bữa ăn *"
                                value={mealName}
                                onChangeText={setMealName}
                                mode="outlined"
                                style={[G.textInput, { marginBottom: 16 }]}
                                outlineStyle={G.textInputOutline}
                                placeholder="VD: Cơm gà, Phở bò, Ức gà…"
                                autoFocus
                            />
                            <Button
                                mode="contained" onPress={saveMeal}
                                loading={savingMeal} disabled={savingMeal || !mealName.trim()}
                                buttonColor="#006B3C" style={{ borderRadius: 12 }}
                            >
                                Thêm bữa ăn
                            </Button>
                        </View>
                    </View>
                </KeyboardAvoidingView>
            </Modal>
            {/* ══ AI Suggestion Modal ══ */}
            <Modal visible={aiModal} transparent animationType="slide" onRequestClose={() => setAiModal(false)}>
                <View style={{ flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.45)' }}>
                    <View style={{
                        backgroundColor: '#FFF', borderTopLeftRadius: 24, borderTopRightRadius: 24,
                        padding: 20, maxHeight: '85%',
                    }}>
                        {/* Header */}
                        <View style={[G.rowBetween, { marginBottom: 4 }]}>
                            <View style={G.rowCenter}>
                                <MaterialCommunityIcons name="robot-outline" size={24} color="#006B3C" />
                                <Text style={{ fontSize: 18, fontWeight: 'bold', marginLeft: 8 }}>Gợi ý AI</Text>
                            </View>
                            <TouchableOpacity onPress={() => setAiModal(false)} disabled={aiApplying}>
                                <MaterialCommunityIcons name="close" size={22} color="#666" />
                            </TouchableOpacity>
                        </View>
                        <Text style={{ fontSize: 13, color: '#888', marginBottom: 14 }}>
                            Ngày: {VN_DAY[selectedDay] ?? selectedDay}
                        </Text>

                        {/* Body */}
                        {conditionStep ? (
                            /* ── Bước hỏi bệnh nền ── */
                            <View style={{ paddingVertical: 8 }}>
                                <Text style={{ fontSize: 15, fontWeight: 'bold', color: '#1A1A1A', marginBottom: 8 }}>
                                    Bạn có bệnh nền không?
                                </Text>
                                <Text style={{ fontSize: 13, color: '#666', marginBottom: 16 }}>
                                    Thông tin này giúp AI gợi ý thực đơn phù hợp với sức khoẻ của bạn.
                                </Text>

                                {/* Lựa chọn Có / Không */}
                                <View style={[G.row, { marginBottom: 12 }]}>
                                    <TouchableOpacity
                                        onPress={() => setConditionChoice('no')}
                                        style={{
                                            flex: 1, paddingVertical: 12, borderRadius: 10, marginRight: 8,
                                            backgroundColor: conditionChoice === 'no' ? '#006B3C' : '#F0F0F0',
                                            alignItems: 'center',
                                        }}
                                    >
                                        <Text style={{ fontWeight: 'bold', color: conditionChoice === 'no' ? '#FFF' : '#555' }}>
                                            Không có
                                        </Text>
                                    </TouchableOpacity>
                                    <TouchableOpacity
                                        onPress={() => setConditionChoice('yes')}
                                        style={{
                                            flex: 1, paddingVertical: 12, borderRadius: 10,
                                            backgroundColor: conditionChoice === 'yes' ? '#006B3C' : '#F0F0F0',
                                            alignItems: 'center',
                                        }}
                                    >
                                        <Text style={{ fontWeight: 'bold', color: conditionChoice === 'yes' ? '#FFF' : '#555' }}>
                                            Có
                                        </Text>
                                    </TouchableOpacity>
                                </View>

                                {/* Input bệnh nền — chỉ hiện khi chọn "Có" */}
                                {conditionChoice === 'yes' && (
                                    <TextInput
                                        label="Bệnh nền của bạn"
                                        value={conditionInput}
                                        onChangeText={setConditionInput}
                                        mode="outlined"
                                        style={[G.textInput, { marginBottom: 12 }]}
                                        outlineStyle={G.textInputOutline}
                                        placeholder="VD: Tiểu đường, Cao huyết áp"
                                        multiline
                                        autoFocus
                                    />
                                )}

                                <Button
                                    mode="contained"
                                    onPress={handleConditionConfirm}
                                    disabled={
                                        conditionChoice === null ||
                                        (conditionChoice === 'yes' && !conditionInput.trim()) ||
                                        conditionSaving
                                    }
                                    loading={conditionSaving}
                                    buttonColor="#006B3C"
                                    style={{ borderRadius: 12 }}
                                    icon="robot-outline"
                                >
                                    Gợi ý thực đơn
                                </Button>
                            </View>
                        ) : aiLoading ? (
                            <View style={{ alignItems: 'center', paddingVertical: 32 }}>
                                <ActivityIndicator size="large" color="#006B3C" />
                                <Text style={{ marginTop: 12, color: '#555' }}>Đang tạo thực đơn…</Text>
                            </View>
                        ) : aiError ? (
                            <View style={{ alignItems: 'center', paddingVertical: 24 }}>
                                <MaterialCommunityIcons name="alert-circle-outline" size={40} color="#C62828" />
                                <Text style={{ color: '#C62828', marginVertical: 10, textAlign: 'center' }}>{aiError}</Text>
                                <Button mode="contained" onPress={openAiModal} buttonColor="#006B3C">Thử lại</Button>
                            </View>
                        ) : aiResult ? (
                            <ScrollView showsVerticalScrollIndicator={false} style={{ flexGrow: 0 }}>
                                {/* AI note */}
                                {!!aiResult.ai_note && (
                                    <View style={{
                                        backgroundColor: '#FFF8E1', borderRadius: 10, padding: 10,
                                        marginBottom: 12, flexDirection: 'row', alignItems: 'flex-start',
                                    }}>
                                        <MaterialCommunityIcons name="information-outline" size={16} color="#F59E0B" style={{ marginTop: 1, marginRight: 6 }} />
                                        <Text style={{ fontSize: 12, color: '#78350F', flex: 1 }}>{aiResult.ai_note}</Text>
                                    </View>
                                )}

                                {/* Meal cards */}
                                {aiResult.meals?.map((m, i) => (
                                    <AiMealCard key={i} meal={m} />
                                ))}

                                {/* Total */}
                                <View style={{
                                    flexDirection: 'row', justifyContent: 'space-between',
                                    backgroundColor: '#F0FFF4', borderRadius: 10, padding: 12, marginTop: 4, marginBottom: 12,
                                }}>
                                    <Text style={{ fontWeight: 'bold', color: '#1A1A1A' }}>Tổng calo</Text>
                                    <Text style={{ fontWeight: 'bold', color: '#006B3C', fontSize: 15 }}>
                                        {aiResult.total_calories} kcal
                                    </Text>
                                </View>

                                {/* Apply button */}
                                <Button
                                    mode="contained"
                                    onPress={applyAISuggestion}
                                    loading={aiApplying}
                                    disabled={aiApplying}
                                    buttonColor="#006B3C"
                                    style={{ borderRadius: 12 }}
                                    icon="check-circle-outline"
                                >
                                    Áp dụng cho {VN_DAY[selectedDay] ?? selectedDay}
                                </Button>
                                <View style={{ height: 8 }} />
                            </ScrollView>
                        ) : null}
                    </View>
                </View>
            </Modal>
        </SafeScreen>
    );
};

// ─── MealTypeCard ─────────────────────────────────────────────────────────────

const MealTypeCard = ({ title, icon, meals, onAddMeal, onPatchMeal, onDeleteMeal }) => {
    const totalCal = meals.reduce((s, m) => s + (m.total_calories ?? 0), 0);
    return (
        <Card style={{ marginBottom: 12 }}>
            <Card.Content>
                {/* Section header */}
                <View style={[G.rowBetween, { marginBottom: 8 }]}>
                    <View style={G.rowCenter}>
                        <MaterialCommunityIcons name={icon} size={20} color="#666" />
                        <Text style={{ marginLeft: 8, fontWeight: 'bold', fontSize: 15 }}>{title}</Text>
                    </View>
                    <View style={G.rowCenter}>
                        <Text style={{
                            color: totalCal > 0 ? '#006B3C' : '#999',
                            fontSize: 13, fontWeight: totalCal > 0 ? 'bold' : 'normal',
                            marginRight: 10,
                        }}>
                            {totalCal} kcal
                        </Text>
                        <TouchableOpacity onPress={onAddMeal} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
                            <MaterialCommunityIcons name="plus-circle-outline" size={22} color="#006B3C" />
                        </TouchableOpacity>
                    </View>
                </View>

                {meals.length === 0 ? (
                    <Text style={{ color: '#AAA', fontSize: 13 }}>Chưa có bữa ăn nào.</Text>
                ) : (
                    meals.map((meal, idx) => (
                        <View key={meal.id}>
                            {idx > 0 && <Divider style={{ marginVertical: 4 }} />}
                            <MealRow meal={meal} onPatch={onPatchMeal} onDelete={onDeleteMeal} />
                        </View>
                    ))
                )}
            </Card.Content>
        </Card>
    );
};

// ─── MealRow — tap để mở inline edit macro ───────────────────────────────────

// Convert 0 → '' so 0 is shown only as placeholder, not pre-filled value
const toField = (v) => { const n = parseFloat(v ?? 0); return n === 0 ? '' : String(n); };

const MealRow = ({ meal, onPatch, onDelete }) => {
    const [expanded, setExpanded] = useState(false);
    const [saving,   setSaving]   = useState(false);

    const [form, setForm] = useState({
        calories: (meal.total_calories ?? 0) === 0 ? '' : String(meal.total_calories),
        protein:  toField(meal.total_protein_g),
        carbs:    toField(meal.total_carb_g),
        fat:      toField(meal.total_fat_g),
    });

    // Sync form khi data reload (chỉ khi không đang edit)
    useEffect(() => {
        if (!expanded) {
            setForm({
                calories: (meal.total_calories ?? 0) === 0 ? '' : String(meal.total_calories),
                protein:  toField(meal.total_protein_g),
                carbs:    toField(meal.total_carb_g),
                fat:      toField(meal.total_fat_g),
            });
        }
    }, [meal.total_calories, meal.total_protein_g, meal.total_carb_g, meal.total_fat_g]);

    const set = (key) => (v) => setForm(f => ({ ...f, [key]: v }));

    const handleSave = async () => {
        try {
            setSaving(true);
            await onPatch(meal.id, {
                total_calories:  parseInt(form.calories, 10) || 0,
                total_protein_g: parseFloat(form.protein) || 0,
                total_carb_g:    parseFloat(form.carbs)   || 0,
                total_fat_g:     parseFloat(form.fat)     || 0,
            });
            setExpanded(false);
        } catch (ex) {
            console.error('patchMeal:', ex?.response?.data || ex);
        } finally {
            setSaving(false);
        }
    };

    return (
        <View style={{ paddingVertical: 4 }}>
            {/* Summary row — tap to expand, swipe-hint trash on right */}
            <TouchableOpacity onPress={() => setExpanded(e => !e)} activeOpacity={0.7}>
                <View style={G.rowBetween}>
                    <Text style={[S.mealName, { flex: 1 }]}>{meal.meal_name}</Text>
                    <View style={G.rowCenter}>
                        <Text style={[S.mealCal, { marginRight: 4 }]}>{meal.total_calories} kcal</Text>
                        <MaterialCommunityIcons
                            name={expanded ? 'chevron-up' : 'chevron-down'}
                            size={18} color="#999"
                        />
                    </View>
                </View>
                <Text style={[S.mealMacros, { marginTop: 2 }]}>
                    P: {parseFloat(meal.total_protein_g ?? 0).toFixed(1)}g
                    {'  ·  '}
                    C: {parseFloat(meal.total_carb_g ?? 0).toFixed(1)}g
                    {'  ·  '}
                    F: {parseFloat(meal.total_fat_g ?? 0).toFixed(1)}g
                </Text>
            </TouchableOpacity>

            {/* Inline macro edit */}
            {expanded && (
                <View style={{ marginTop: 10 }}>
                    <TextInput
                        label="Calo (kcal)"
                        value={form.calories}
                        onChangeText={set('calories')}
                        keyboardType="numeric"
                        mode="outlined"
                        placeholder="0"
                        style={[G.textInput, { marginBottom: 8 }]}
                        outlineStyle={G.textInputOutline}
                        right={<TextInput.Affix text="kcal" />}
                    />
                    <View style={[G.row, { marginBottom: 10 }]}>
                        <TextInput
                            label="Protein (g)"
                            value={form.protein}
                            onChangeText={set('protein')}
                            keyboardType="decimal-pad"
                            mode="outlined"
                            placeholder="0"
                            style={[G.textInput, { flex: 1, marginRight: 6 }]}
                            outlineStyle={G.textInputOutline}
                        />
                        <TextInput
                            label="Carbs (g)"
                            value={form.carbs}
                            onChangeText={set('carbs')}
                            keyboardType="decimal-pad"
                            mode="outlined"
                            placeholder="0"
                            style={[G.textInput, { flex: 1, marginRight: 6 }]}
                            outlineStyle={G.textInputOutline}
                        />
                        <TextInput
                            label="Fat (g)"
                            value={form.fat}
                            onChangeText={set('fat')}
                            keyboardType="decimal-pad"
                            mode="outlined"
                            placeholder="0"
                            style={[G.textInput, { flex: 1 }]}
                            outlineStyle={G.textInputOutline}
                        />
                    </View>
                    <View style={G.row}>
                        <Button
                            mode="contained" onPress={handleSave}
                            loading={saving} disabled={saving}
                            buttonColor="#006B3C"
                            compact style={{ borderRadius: 8, flex: 1, marginRight: 8 }}
                        >
                            Lưu
                        </Button>
                        <Button
                            mode="outlined" onPress={() => setExpanded(false)}
                            disabled={saving}
                            compact style={{ borderRadius: 8, marginRight: 8 }}
                        >
                            Huỷ
                        </Button>
                        <Button
                            mode="outlined" onPress={() => onDelete(meal.id, meal.meal_name)}
                            disabled={saving}
                            textColor="#C62828"
                            compact style={{ borderRadius: 8, borderColor: '#C62828' }}
                            icon="trash-can-outline"
                        >
                            Xóa
                        </Button>
                    </View>
                </View>
            )}
        </View>
    );
};

// ─── AiMealCard ──────────────────────────────────────────────────────────────

const AI_MEAL_ICONS = { breakfast: 'coffee', lunch: 'food', dinner: 'food-variant', snack: 'cookie' };
const AI_MEAL_LABEL = { breakfast: 'Bữa Sáng', lunch: 'Bữa Trưa', dinner: 'Bữa Tối', snack: 'Bữa Phụ' };

const AiMealCard = ({ meal }) => {
    const [expanded, setExpanded] = useState(false);
    return (
        <View style={{
            backgroundColor: '#F8FFF9', borderRadius: 10, padding: 12,
            marginBottom: 8, borderLeftWidth: 3, borderLeftColor: '#006B3C',
        }}>
            <TouchableOpacity onPress={() => setExpanded(e => !e)} activeOpacity={0.75}>
                <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', flex: 1 }}>
                        <MaterialCommunityIcons
                            name={AI_MEAL_ICONS[meal.meal_type] ?? 'food'}
                            size={18} color="#006B3C"
                        />
                        <View style={{ marginLeft: 8, flex: 1 }}>
                            <Text style={{ fontSize: 11, color: '#006B3C', fontWeight: '600' }}>
                                {AI_MEAL_LABEL[meal.meal_type] ?? meal.meal_type}
                            </Text>
                            <Text style={{ fontSize: 14, fontWeight: 'bold', color: '#1A1A1A' }} numberOfLines={1}>
                                {meal.meal_name}
                            </Text>
                        </View>
                    </View>
                    <View style={{ alignItems: 'flex-end', marginLeft: 8 }}>
                        <Text style={{ fontWeight: 'bold', color: '#006B3C' }}>{meal.total_calories} kcal</Text>
                        <MaterialCommunityIcons
                            name={expanded ? 'chevron-up' : 'chevron-down'}
                            size={16} color="#AAA"
                        />
                    </View>
                </View>
                <Text style={{ fontSize: 12, color: '#666', marginTop: 4 }}>
                    P: {parseFloat(meal.total_protein_g ?? 0).toFixed(1)}g{'  ·  '}
                    C: {parseFloat(meal.total_carb_g    ?? 0).toFixed(1)}g{'  ·  '}
                    F: {parseFloat(meal.total_fat_g     ?? 0).toFixed(1)}g
                </Text>
            </TouchableOpacity>

            {expanded && meal.food_items?.length > 0 && (
                <View style={{ marginTop: 8, borderTopWidth: 1, borderTopColor: '#D1FAE5', paddingTop: 8 }}>
                    {meal.food_items.map((fi, i) => (
                        <View key={i} style={{ flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 3 }}>
                            <Text style={{ fontSize: 12, color: '#444', flex: 1 }}>
                                {fi.food_name}{fi.quantity_g ? ` (${fi.quantity_g}g)` : ''}
                            </Text>
                            <Text style={{ fontSize: 12, color: '#666' }}>{fi.calories} kcal</Text>
                        </View>
                    ))}
                </View>
            )}
        </View>
    );
};

// ─── MacroBox ─────────────────────────────────────────────────────────────────

const MacroBox = ({ label, value, goal, icon, color }) => (
    <Card style={{ width: '48%', marginBottom: 12 }}>
        <Card.Content style={{ flexDirection: 'row', alignItems: 'center' }}>
            <View style={{
                width: 36, height: 36, borderRadius: 8,
                backgroundColor: color + '20',
                alignItems: 'center', justifyContent: 'center', marginRight: 10,
            }}>
                <MaterialCommunityIcons name={icon} size={18} color={color} />
            </View>
            <View style={{ flex: 1 }}>
                <Text style={{ fontSize: 12, color: '#888' }}>{label}</Text>
                <Text style={{ fontWeight: 'bold', fontSize: 14 }} numberOfLines={1}>
                    {value}{' '}
                    <Text style={{ fontSize: 11, color: '#AAA' }}>{goal}</Text>
                </Text>
            </View>
        </Card.Content>
    </Card>
);

export default Meals;
