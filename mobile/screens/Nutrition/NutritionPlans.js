import React, { useState, useEffect, useContext, useCallback } from 'react';
import {
    View, Text, FlatList, TouchableOpacity,
    Modal, ScrollView, ActivityIndicator, Alert, RefreshControl,
} from 'react-native';
import { Card, FAB, TextInput, Button, Divider } from 'react-native-paper';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useNavigation, useRoute, useFocusEffect } from '@react-navigation/native';

import SafeScreen     from '../../components/SafeScreen';
import Header         from '../../components/Header';
import useHideOnScroll from '../../hooks/useHideOnScroll';
import G               from '../../styles/Styles';
import { authApis, endpoints } from '../../configs/Apis';
import { MyUserContext }        from '../../configs/Contexts';

// ─── Constants ────────────────────────────────────────────────────────────────

const GOAL_OPTIONS = [
    { value: 'lose',     label: 'Giảm cân',  icon: 'trending-down', color: '#E53935' },
    { value: 'gain',     label: 'Tăng cân',  icon: 'trending-up',   color: '#2CCB70' },
    { value: 'maintain', label: 'Duy trì',   icon: 'minus',         color: '#1976D2' },
];

const INIT_FORM = {
    plan_name:      '',
    goal:           'maintain',
    total_calories: '2000',
    start_date:     '',
    end_date:       '',
};

// ─── Component ────────────────────────────────────────────────────────────────

const NutritionPlans = () => {
    const navigation = useNavigation();
    const route      = useRoute();
    const { headerStyle, onScroll } = useHideOnScroll();
    const [{ token, user }] = useContext(MyUserContext);
    const isExpert = user?.role === 'expert';

    // Expert navigate từ Dashboard với client đã chọn sẵn
    const preselectedClient = route.params?.preselectedClient ?? null;

    // ── Plans list ──────────────────────────────────────────────────────────
    const [plans,     setPlans]     = useState([]);
    const [loading,   setLoading]   = useState(false);
    const [refreshing, setRefreshing] = useState(false);
    const [page,      setPage]      = useState(1);
    const [hasMore,   setHasMore]   = useState(true);

    const loadPlans = useCallback(async (pageNum = 1) => {
        if (!token) return;
        try {
            setLoading(true);
            const res     = await authApis(token).get(`${endpoints['nutrition_plans']}?page=${pageNum}`);
            const results = res.data.results ?? res.data;
            setPlans(prev => pageNum === 1 ? results : [...prev, ...results]);
            setHasMore(!!res.data.next);
        } catch (ex) {
            console.error('loadPlans:', ex?.response?.data || ex);
        } finally {
            setLoading(false);
        }
    }, [token]);

    useFocusEffect(useCallback(() => {
        setPage(1);
        loadPlans(1);
    }, [loadPlans]));

    useEffect(() => { if (page > 1) loadPlans(page); }, [page, loadPlans]);

    const loadMore = () => { if (hasMore && !loading) setPage(p => p + 1); };

    const onRefresh = useCallback(async () => {
        setRefreshing(true);
        setPage(1);
        await loadPlans(1);
        setRefreshing(false);
    }, [loadPlans]);

    const deletePlan = useCallback((planId, planName) => {
        Alert.alert(
            'Xóa kế hoạch',
            `Xóa "${planName}"? Hành động này không thể hoàn tác.`,
            [
                { text: 'Hủy', style: 'cancel' },
                {
                    text: 'Xóa', style: 'destructive',
                    onPress: async () => {
                        try {
                            await authApis(token).delete(endpoints['nutrition_plan_detail'](planId));
                            setPlans(prev => prev.filter(p => p.id !== planId));
                        } catch (ex) {
                            Alert.alert('Lỗi', 'Không thể xóa kế hoạch.');
                            console.error('deletePlan:', ex?.response?.data || ex);
                        }
                    },
                },
            ],
        );
    }, [token]);

    // ── Create plan modal ────────────────────────────────────────────────────
    const [modalVisible, setModalVisible] = useState(false);
    const [creating,     setCreating]     = useState(false);
    const [form,         setForm]         = useState(INIT_FORM);

    // Expert: connected clients
    const [clients,           setClients]           = useState([]);
    const [targetConn,        setTargetConn]        = useState(null); // full connection obj
    const [clientPickerVisible, setClientPickerVisible] = useState(false);

    useEffect(() => {
        if (!isExpert || !token) return;
        (async () => {
            try {
                const res  = await authApis(token).get(endpoints['connections']);
                const list = (res.data.results ?? res.data).filter(c => c.status === 'active');
                setClients(list);
            } catch (ex) { console.error('loadClients:', ex); }
        })();
    }, [isExpert, token]);

    // Auto pre-select client khi navigate từ ExpertDashboard
    useEffect(() => {
        if (preselectedClient) {
            setTargetConn(preselectedClient);
            setModalVisible(true);
        }
    }, [preselectedClient]);

    const resetForm = () => { setForm(INIT_FORM); setTargetConn(null); };

    const createPlan = async () => {
        if (!form.plan_name.trim()) return;
        try {
            setCreating(true);
            const payload = {
                plan_name:      form.plan_name.trim(),
                goal:           form.goal,
                total_calories: parseInt(form.total_calories, 10) || 2000,
                status:         'draft',
            };
            if (form.start_date) payload.start_date = form.start_date;
            if (form.end_date)   payload.end_date   = form.end_date;
            // expert creating for a client
            if (isExpert && targetConn) payload.user_id = targetConn.user.id;

            await authApis(token).post(endpoints['nutrition_plans'], payload);
            setModalVisible(false);
            resetForm();
            setPage(1);
            loadPlans(1);
        } catch (ex) {
            console.error('createPlan:', ex?.response?.data || ex);
        } finally {
            setCreating(false);
        }
    };

    // ── Render helpers ───────────────────────────────────────────────────────

    const renderPlanCard = ({ item }) => {
        const goalMeta = GOAL_OPTIONS.find(g => g.value === item.goal) ?? GOAL_OPTIONS[2];
        return (
            <TouchableOpacity
                onPress={() => navigation.navigate('Meals', { planId: item.id, planName: item.plan_name })}
                activeOpacity={0.85}
            >
                <Card style={{ marginBottom: 12 }}>
                    <Card.Content>
                        {/* Plan name + delete */}
                        <View style={[G.rowBetween, { marginBottom: 6 }]}>
                            <Text style={{ fontSize: 16, fontWeight: 'bold', flex: 1 }} numberOfLines={1}>
                                {item.plan_name}
                            </Text>
                            <TouchableOpacity
                                onPress={() => deletePlan(item.id, item.plan_name)}
                                hitSlop={{ top: 8, bottom: 8, left: 12, right: 8 }}
                            >
                                <MaterialCommunityIcons name="trash-can-outline" size={20} color="#C62828" />
                            </TouchableOpacity>
                        </View>

                        {/* Goal + calories */}
                        <View style={G.rowCenter}>
                            <MaterialCommunityIcons name={goalMeta.icon} size={14} color="#666" />
                            <Text style={{ color: '#666', fontSize: 13, marginLeft: 4 }}>
                                {goalMeta.label} · {item.total_calories} kcal/ngày
                            </Text>
                        </View>

                        {/* Date range */}
                        {(item.start_date || item.end_date) && (
                            <Text style={{ color: '#AAA', fontSize: 12, marginTop: 4 }}>
                                {item.start_date || '?'} → {item.end_date || '?'}
                            </Text>
                        )}
                    </Card.Content>
                </Card>
            </TouchableOpacity>
        );
    };

    // ── Main render ──────────────────────────────────────────────────────────

    return (
        <SafeScreen>
            <Header headerStyle={headerStyle} />

            <View style={[G.subHeader, { marginTop: 70 }]}>
                <Text style={{ fontSize: 24, fontWeight: 'bold', color: '#1A1A1A' }}>Dinh Dưỡng</Text>
                {preselectedClient && (
                    <View style={{
                        flexDirection: 'row', alignItems: 'center',
                        backgroundColor: '#E8F5E9', borderRadius: 8,
                        paddingHorizontal: 10, paddingVertical: 4, marginTop: 4,
                    }}>
                        <MaterialCommunityIcons name="account-check" size={14} color="#2E7D32" />
                        <Text style={{ color: '#2E7D32', fontSize: 12, marginLeft: 4 }}>
                            Đang xem: {preselectedClient.user?.full_name || 'client'}
                        </Text>
                    </View>
                )}
            </View>

            <FlatList
                data={plans}
                keyExtractor={item => item.id.toString()}
                renderItem={renderPlanCard}
                contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 100, paddingTop: 8 }}
                onEndReached={loadMore}
                onEndReachedThreshold={0.5}
                onScroll={onScroll}
                scrollEventThrottle={16}
                refreshControl={
                    <RefreshControl
                        refreshing={refreshing}
                        onRefresh={onRefresh}
                        colors={['#006B3C']}
                        tintColor="#006B3C"
                    />
                }
                ListFooterComponent={
                    loading ? <ActivityIndicator color="#006B3C" style={{ marginVertical: 16 }} /> : null
                }
                ListEmptyComponent={
                    !loading ? (
                        <View style={[G.center, { marginTop: 80 }]}>
                            <MaterialCommunityIcons name="food-off" size={56} color="#CCC" />
                            <Text style={{ color: '#999', marginTop: 12, fontSize: 15 }}>
                                Chưa có kế hoạch dinh dưỡng.
                            </Text>
                        </View>
                    ) : null
                }
            />

            {/* FAB */}
            <FAB
                icon="plus"
                color="#FFF"
                style={{ position: 'absolute', bottom: 24, right: 20, backgroundColor: '#006B3C' }}
                onPress={() => setModalVisible(true)}
            />

            {/* ── Create Plan Modal ── */}
            <Modal
                visible={modalVisible}
                transparent
                animationType="slide"
                onRequestClose={() => { setModalVisible(false); resetForm(); }}
            >
                <View style={{ flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.45)' }}>
                    <View style={{
                        backgroundColor: '#FFF',
                        borderTopLeftRadius: 20, borderTopRightRadius: 20,
                        padding: 20, maxHeight: '88%',
                    }}>
                        {/* Header */}
                        <View style={[G.rowBetween, { marginBottom: 16 }]}>
                            <Text style={{ fontSize: 20, fontWeight: 'bold' }}>Tạo kế hoạch mới</Text>
                            <TouchableOpacity onPress={() => { setModalVisible(false); resetForm(); }}>
                                <MaterialCommunityIcons name="close" size={24} color="#666" />
                            </TouchableOpacity>
                        </View>

                        <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
                            {/* Plan name */}
                            <TextInput
                                label="Tên kế hoạch *"
                                value={form.plan_name}
                                onChangeText={v => setForm(f => ({ ...f, plan_name: v }))}
                                mode="outlined"
                                style={[G.textInput, { marginBottom: 14 }]}
                                outlineStyle={G.textInputOutline}
                            />

                            {/* Goal selector */}
                            <Text style={{ fontSize: 14, fontWeight: '600', marginBottom: 8 }}>Mục tiêu</Text>
                            <View style={[G.row, { marginBottom: 14 }]}>
                                {GOAL_OPTIONS.map((opt, idx) => (
                                    <TouchableOpacity
                                        key={opt.value}
                                        onPress={() => setForm(f => ({ ...f, goal: opt.value }))}
                                        style={{
                                            flex: 1,
                                            marginRight: idx < GOAL_OPTIONS.length - 1 ? 8 : 0,
                                            paddingVertical: 10, borderRadius: 10,
                                            alignItems: 'center',
                                            backgroundColor: form.goal === opt.value ? opt.color + '15' : '#F5F5F5',
                                            borderWidth: 1.5,
                                            borderColor: form.goal === opt.value ? opt.color : '#E0E0E0',
                                        }}
                                    >
                                        <MaterialCommunityIcons
                                            name={opt.icon} size={18}
                                            color={form.goal === opt.value ? opt.color : '#999'}
                                        />
                                        <Text style={{
                                            fontSize: 11, marginTop: 3, fontWeight: '600',
                                            color: form.goal === opt.value ? opt.color : '#999',
                                        }}>
                                            {opt.label}
                                        </Text>
                                    </TouchableOpacity>
                                ))}
                            </View>

                            {/* Calories */}
                            <TextInput
                                label="Calo mục tiêu / ngày"
                                value={form.total_calories}
                                onChangeText={v => setForm(f => ({ ...f, total_calories: v }))}
                                keyboardType="numeric"
                                mode="outlined"
                                style={[G.textInput, { marginBottom: 14 }]}
                                outlineStyle={G.textInputOutline}
                                right={<TextInput.Affix text="kcal" />}
                            />

                            {/* Date range */}
                            <View style={[G.row, { marginBottom: 14 }]}>
                                <TextInput
                                    label="Ngày bắt đầu"
                                    value={form.start_date}
                                    onChangeText={v => setForm(f => ({ ...f, start_date: v }))}
                                    mode="outlined"
                                    style={[G.textInput, { flex: 1, marginRight: 8 }]}
                                    outlineStyle={G.textInputOutline}
                                    placeholder="YYYY-MM-DD"
                                />
                                <TextInput
                                    label="Ngày kết thúc"
                                    value={form.end_date}
                                    onChangeText={v => setForm(f => ({ ...f, end_date: v }))}
                                    mode="outlined"
                                    style={[G.textInput, { flex: 1 }]}
                                    outlineStyle={G.textInputOutline}
                                    placeholder="YYYY-MM-DD"
                                />
                            </View>

                            {/* Expert: target user picker */}
                            {isExpert && (
                                <>
                                    <Divider style={{ marginBottom: 14 }} />
                                    <Text style={{ fontSize: 14, fontWeight: '600', marginBottom: 8 }}>
                                        Tạo kế hoạch cho
                                    </Text>
                                    <TouchableOpacity
                                        onPress={() => setClientPickerVisible(true)}
                                        style={{
                                            flexDirection: 'row', alignItems: 'center',
                                            justifyContent: 'space-between',
                                            borderWidth: 1, borderColor: '#DDD',
                                            borderRadius: 12, padding: 12, marginBottom: 16,
                                        }}
                                    >
                                        <View style={G.rowCenter}>
                                            <MaterialCommunityIcons name="account" size={20} color="#006B3C" />
                                            <Text style={{ marginLeft: 8, fontSize: 14 }}>
                                                {targetConn ? targetConn.user.full_name : 'Bản thân'}
                                            </Text>
                                        </View>
                                        <MaterialCommunityIcons name="chevron-right" size={20} color="#999" />
                                    </TouchableOpacity>
                                </>
                            )}

                            <Button
                                mode="contained"
                                onPress={createPlan}
                                loading={creating}
                                disabled={creating || !form.plan_name.trim()}
                                buttonColor="#006B3C"
                                style={{ borderRadius: 12 }}
                            >
                                Tạo kế hoạch
                            </Button>
                        </ScrollView>
                    </View>
                </View>
            </Modal>

            {/* ── Client Picker (Expert only) ── */}
            {isExpert && (
                <Modal
                    visible={clientPickerVisible}
                    transparent
                    animationType="slide"
                    onRequestClose={() => setClientPickerVisible(false)}
                >
                    <View style={{ flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.4)' }}>
                        <View style={{
                            backgroundColor: '#FFF',
                            borderTopLeftRadius: 20, borderTopRightRadius: 20,
                            padding: 20, maxHeight: '55%',
                        }}>
                            <View style={[G.rowBetween, { marginBottom: 16 }]}>
                                <Text style={{ fontSize: 18, fontWeight: 'bold' }}>Chọn người dùng</Text>
                                <TouchableOpacity onPress={() => setClientPickerVisible(false)}>
                                    <MaterialCommunityIcons name="close" size={22} color="#666" />
                                </TouchableOpacity>
                            </View>
                            <ScrollView>
                                {/* Myself */}
                                <ClientOption
                                    label="Bản thân"
                                    sub={user?.email || ''}
                                    icon="account"
                                    selected={!targetConn}
                                    onPress={() => { setTargetConn(null); setClientPickerVisible(false); }}
                                />
                                {clients.map(conn => (
                                    <ClientOption
                                        key={conn.id}
                                        label={conn.user.full_name || conn.user.email}
                                        sub={conn.user.email}
                                        icon="account-outline"
                                        selected={targetConn?.id === conn.id}
                                        onPress={() => { setTargetConn(conn); setClientPickerVisible(false); }}
                                    />
                                ))}
                                {clients.length === 0 && (
                                    <Text style={{ color: '#AAA', textAlign: 'center', padding: 20 }}>
                                        Chưa có client nào kết nối.
                                    </Text>
                                )}
                            </ScrollView>
                        </View>
                    </View>
                </Modal>
            )}
        </SafeScreen>
    );
};

const ClientOption = ({ label, sub, icon, selected, onPress }) => (
    <TouchableOpacity
        onPress={onPress}
        style={{
            flexDirection: 'row', alignItems: 'center',
            padding: 14, borderRadius: 10, marginBottom: 8,
            backgroundColor: selected ? '#E8F5E9' : '#F5F5F5',
        }}
    >
        <MaterialCommunityIcons name={icon} size={22} color={selected ? '#006B3C' : '#666'} />
        <View style={{ marginLeft: 10, flex: 1 }}>
            <Text style={{ fontSize: 15, fontWeight: '500' }}>{label}</Text>
            {!!sub && <Text style={{ fontSize: 12, color: '#999' }}>{sub}</Text>}
        </View>
        {selected && <MaterialCommunityIcons name="check-circle" size={20} color="#006B3C" />}
    </TouchableOpacity>
);

export default NutritionPlans;
