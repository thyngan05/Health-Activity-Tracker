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

    // ── Render ───────────────────────────────────────────────────────────────
    return (
        <SafeScreen>
            <Header headerStyle={headerStyle} />

            <View style={[G.subHeader, { marginTop: 70 }]}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={G.backBtn}>
                    <MaterialCommunityIcons name="chevron-left" size={30} color="#1A1A1A" />
                    <Text style={S.subHeaderTitle} numberOfLines={1}>{planName ?? 'Bữa ăn'}</Text>
                </TouchableOpacity>
                {plan && (
                    <View style={S.planBadge}>
                        <Text style={S.planName}>{plan.total_calories} kcal/ngày</Text>
                    </View>
                )}
            </View>

            <Animated.ScrollView
                showsVerticalScrollIndicator={false}
                contentContainerStyle={G.scrollContent}
                onScroll={onScroll}
                scrollEventThrottle={16}
            >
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
                            />
                        ))}
                    </>
                ) : null}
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
        </SafeScreen>
    );
};

// ─── MealTypeCard ─────────────────────────────────────────────────────────────

const MealTypeCard = ({ title, icon, meals, onAddMeal, onPatchMeal }) => {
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
                            <MealRow meal={meal} onPatch={onPatchMeal} />
                        </View>
                    ))
                )}
            </Card.Content>
        </Card>
    );
};

// ─── MealRow — tap để mở inline edit macro ───────────────────────────────────

const MealRow = ({ meal, onPatch }) => {
    const [expanded, setExpanded] = useState(false);
    const [saving,   setSaving]   = useState(false);
    const [form, setForm] = useState({
        calories: String(meal.total_calories  ?? 0),
        protein:  String(parseFloat(meal.total_protein_g ?? 0)),
        carbs:    String(parseFloat(meal.total_carb_g    ?? 0)),
        fat:      String(parseFloat(meal.total_fat_g     ?? 0)),
    });

    // Sync form when meal data updates (after reload), only when not in edit mode
    useEffect(() => {
        if (!expanded) {
            setForm({
                calories: String(meal.total_calories  ?? 0),
                protein:  String(parseFloat(meal.total_protein_g ?? 0)),
                carbs:    String(parseFloat(meal.total_carb_g    ?? 0)),
                fat:      String(parseFloat(meal.total_fat_g     ?? 0)),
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
            {/* Summary row — tap to expand */}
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

            {/* Inline macro edit form */}
            {expanded && (
                <View style={{ marginTop: 10 }}>
                    {/* Calories — full width */}
                    <TextInput
                        label="Calo (kcal)"
                        value={form.calories}
                        onChangeText={set('calories')}
                        keyboardType="numeric"
                        mode="outlined"
                        style={[G.textInput, { marginBottom: 8 }]}
                        outlineStyle={G.textInputOutline}
                        right={<TextInput.Affix text="kcal" />}
                    />
                    {/* Protein · Carbs · Fat — 3 cột */}
                    <View style={[G.row, { marginBottom: 10 }]}>
                        <TextInput
                            label="Protein (g)"
                            value={form.protein}
                            onChangeText={set('protein')}
                            keyboardType="decimal-pad"
                            mode="outlined"
                            style={[G.textInput, { flex: 1, marginRight: 6 }]}
                            outlineStyle={G.textInputOutline}
                        />
                        <TextInput
                            label="Carbs (g)"
                            value={form.carbs}
                            onChangeText={set('carbs')}
                            keyboardType="decimal-pad"
                            mode="outlined"
                            style={[G.textInput, { flex: 1, marginRight: 6 }]}
                            outlineStyle={G.textInputOutline}
                        />
                        <TextInput
                            label="Fat (g)"
                            value={form.fat}
                            onChangeText={set('fat')}
                            keyboardType="decimal-pad"
                            mode="outlined"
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
                            compact style={{ borderRadius: 8 }}
                        >
                            Huỷ
                        </Button>
                    </View>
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
