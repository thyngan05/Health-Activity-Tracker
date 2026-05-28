import React, { useState, useEffect, useCallback, useContext } from 'react';
import {
    View, FlatList, Alert, TouchableOpacity,
    Modal, KeyboardAvoidingView, Platform, RefreshControl, ScrollView,
} from 'react-native';
import {
    Text, Button, TextInput, ActivityIndicator, FAB, Menu, IconButton,
} from 'react-native-paper';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useNavigation, useRoute, useFocusEffect } from '@react-navigation/native';
import { LinearGradient } from 'expo-linear-gradient';
import { authApis, endpoints } from '../../configs/Apis';
import { MyUserContext } from '../../configs/Contexts';
import SafeScreen from '../../components/SafeScreen';
import Header from '../../components/Header';
import useHideOnScroll from '../../hooks/useHideOnScroll';
import G from '../../styles/Styles';
import { WorkoutListStyles as S } from './Style';

// ─── Constants ────────────────────────────────────────────────
const GOAL_OPTIONS = [
    { value: 'lose',     label: 'Giảm cân', icon: 'trending-down' },
    { value: 'gain',     label: 'Tăng cơ',  icon: 'trending-up'   },
    { value: 'maintain', label: 'Duy trì',  icon: 'minus'         },
];
const GOAL_LABELS = { lose: 'Giảm cân', gain: 'Tăng cơ', maintain: 'Duy trì' };
const GOAL_ICONS  = { lose: 'trending-down', gain: 'trending-up', maintain: 'approximately-equal' };

const STATUS_CFG = {
    draft:  { label: 'Bản nháp',        color: '#9E9E9E', bg: '#F5F5F5',  accent: ['#BDBDBD','#9E9E9E'] },
    active: { label: 'Đang thực hiện',  color: '#2E7D32', bg: '#E8F5E9',  accent: ['#4CAF50','#2E7D32'] },
    done:   { label: 'Hoàn thành',      color: '#1565C0', bg: '#E3F2FD',  accent: ['#42A5F5','#1565C0'] },
};

const INIT_FORM = { plan_name: '', goal: 'lose', frequency_per_week: '3' };

// ─── PlanCard ─────────────────────────────────────────────────
const PlanCard = ({ item, onPress, onDelete }) => {
    const [menuVisible, setMenuVisible] = useState(false);
    const cfg = STATUS_CFG[item.status] || STATUS_CFG.draft;
    const exerciseCount = item.exercise_count ?? 0;

    return (
        <TouchableOpacity onPress={onPress} activeOpacity={0.85}>
            <View style={S.card}>
                <LinearGradient
                    colors={cfg.accent}
                    style={S.cardAccent}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 0, y: 1 }}
                />
                <View style={S.cardBody}>
                    <View style={[G.rowBetween, { marginBottom: 6 }]}>
                        <Text style={S.cardTitle} numberOfLines={1}>{item.plan_name}</Text>
                        <Menu
                            visible={menuVisible}
                            onDismiss={() => setMenuVisible(false)}
                            anchor={
                                <IconButton
                                    icon="dots-vertical"
                                    size={18}
                                    onPress={() => setMenuVisible(true)}
                                    style={{ margin: -4 }}
                                />
                            }
                        >
                            <Menu.Item
                                leadingIcon="delete-outline"
                                onPress={() => { setMenuVisible(false); onDelete(); }}
                                title="Xóa kế hoạch"
                                titleStyle={{ color: '#D93025' }}
                            />
                        </Menu>
                    </View>

                    <View style={[G.row, { gap: 10, flexWrap: 'wrap', marginBottom: 10 }]}>
                        <View style={S.metaChip}>
                            <MaterialCommunityIcons name={GOAL_ICONS[item.goal] || 'flag'} size={13} color="#555" />
                            <Text style={S.metaText}>{GOAL_LABELS[item.goal] || item.goal}</Text>
                        </View>
                        <View style={S.metaChip}>
                            <MaterialCommunityIcons name="calendar-sync" size={13} color="#555" />
                            <Text style={S.metaText}>{item.frequency_per_week}x / tuần</Text>
                        </View>
                        <View style={S.metaChip}>
                            <MaterialCommunityIcons name="dumbbell" size={13} color="#555" />
                            <Text style={S.metaText}>{exerciseCount} bài</Text>
                        </View>
                    </View>

                    <View style={G.rowBetween}>
                        <View style={[S.statusBadge, { backgroundColor: cfg.bg }]}>
                            <View style={[S.statusDot, { backgroundColor: cfg.color }]} />
                            <Text style={[S.statusText, { color: cfg.color }]}>{cfg.label}</Text>
                        </View>
                        <MaterialCommunityIcons name="chevron-right" size={20} color="#BBB" />
                    </View>
                </View>
            </View>
        </TouchableOpacity>
    );
};

// ─── SummaryHeader ────────────────────────────────────────────
const SummaryHeader = ({ plans }) => {
    if (!plans.length) return null;
    return (
        <LinearGradient colors={['#006B3C', '#2E7D32']} style={S.summaryCard} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}>
            <View style={S.summaryItem}>
                <Text style={S.summaryNum}>{plans.length}</Text>
                <Text style={S.summaryLabel}>Tổng kế hoạch</Text>
            </View>
            <View style={S.summaryDivider} />
            <View style={S.summaryItem}>
                <Text style={S.summaryNum}>{plans.filter(p => p.status === 'active').length}</Text>
                <Text style={S.summaryLabel}>Đang thực hiện</Text>
            </View>
            <View style={S.summaryDivider} />
            <View style={S.summaryItem}>
                <Text style={S.summaryNum}>{plans.filter(p => p.status === 'done').length}</Text>
                <Text style={S.summaryLabel}>Hoàn thành</Text>
            </View>
        </LinearGradient>
    );
};

// ─── WorkoutList ──────────────────────────────────────────────
const WorkoutList = () => {
    const navigation = useNavigation();
    const route      = useRoute();
    const { headerStyle, onScroll } = useHideOnScroll();
    const [{ token }] = useContext(MyUserContext);

    const preselectedClient = route.params?.preselectedClient ?? null;
    const clientUser        = preselectedClient?.user ?? null;

    const [plans,      setPlans]      = useState([]);
    const [loading,    setLoading]    = useState(false);
    const [refreshing, setRefreshing] = useState(false);
    const [page,       setPage]       = useState(1);
    const [hasMore,    setHasMore]    = useState(true);

    const [modalVisible, setModalVisible] = useState(false);
    const [creating,     setCreating]     = useState(false);
    const [form,         setForm]         = useState(INIT_FORM);

    // ── Load ──────────────────────────────────────────────────
    const loadPlans = useCallback(async (pageNum = 1) => {
        if (!token) return;
        try {
            setLoading(true);
            let url = `${endpoints['workout_plans']}?page=${pageNum}`;
            if (preselectedClient) url += `&connection_id=${preselectedClient.id}`;
            const res     = await authApis(token).get(url);
            const results = res.data.results ?? res.data;
            setPlans(prev => pageNum === 1 ? results : [...prev, ...results]);
            setHasMore(!!res.data.next);
        } catch (ex) {
            console.error('loadPlans:', ex?.response?.data || ex);
        } finally {
            setLoading(false);
        }
    }, [token, preselectedClient]);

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

    // ── Xóa plan ──────────────────────────────────────────────
    const deletePlan = useCallback((id, name) => {
        Alert.alert(
            'Xóa kế hoạch',
            `Xóa "${name}"? Hành động này không thể hoàn tác.`,
            [
                { text: 'Hủy', style: 'cancel' },
                {
                    text: 'Xóa', style: 'destructive',
                    onPress: async () => {
                        try {
                            await authApis(token).delete(endpoints['workout_plan_detail'](id));
                            setPlans(prev => prev.filter(p => p.id !== id));
                        } catch (ex) {
                            Alert.alert('Lỗi', 'Không xóa được kế hoạch!');
                            console.error('deletePlan:', ex?.response?.data || ex);
                        }
                    },
                },
            ]
        );
    }, [token]);

    // ── Tạo plan ──────────────────────────────────────────────
    const resetForm = () => setForm(INIT_FORM);

    const createPlan = async () => {
        if (!form.plan_name.trim()) return;
        const freq = parseInt(form.frequency_per_week, 10);
        if (!freq || freq < 1 || freq > 7) { Alert.alert('Lỗi', 'Số buổi/tuần từ 1–7!'); return; }
        try {
            setCreating(true);
            const body = {
                plan_name:          form.plan_name.trim(),
                goal:               form.goal,
                frequency_per_week: freq,
            };
            if (clientUser) body.user_id = clientUser.id;
            await authApis(token).post(endpoints['workout_plans'], body);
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

    // ─── Render ───────────────────────────────────────────────
    return (
        <SafeScreen>
            <Header headerStyle={headerStyle} />

            <View style={[G.subHeader, { marginTop: 70 }]}>
                <Text style={{ fontSize: 24, fontWeight: 'bold', color: '#1A1A1A' }}>Tập Luyện</Text>
            </View>

            {clientUser && (
                <View style={{ backgroundColor: '#E8F5E9', paddingHorizontal: 16, paddingVertical: 8, flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                    <MaterialCommunityIcons name="account-tie" size={16} color="#006B3C" />
                    <Text style={{ color: '#006B3C', fontWeight: '600', fontSize: 13 }}>
                        Đang quản lý lịch tập cho: {clientUser.full_name || clientUser.username}
                    </Text>
                </View>
            )}

            <FlatList
                data={plans}
                keyExtractor={item => item.id.toString()}
                renderItem={({ item }) => (
                    <PlanCard
                        item={item}
                        onPress={() => navigation.navigate('WorkoutDetail', { planId: item.id })}
                        onDelete={() => deletePlan(item.id, item.plan_name)}
                    />
                )}
                ListHeaderComponent={<SummaryHeader plans={plans} />}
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
                contentContainerStyle={{ paddingHorizontal: 12, paddingBottom: 100, paddingTop: 8 }}
                ListFooterComponent={
                    loading ? <ActivityIndicator color="#006B3C" style={{ marginVertical: 16 }} /> : null
                }
                ListEmptyComponent={
                    !loading ? (
                        <View style={S.emptyBox}>
                            <MaterialCommunityIcons name="dumbbell" size={56} color="#DDD" />
                            <Text style={S.emptyTitle}>Chưa có kế hoạch nào</Text>
                            <Text style={S.emptySubtitle}>Nhấn + để tạo kế hoạch tập luyện đầu tiên!</Text>
                        </View>
                    ) : null
                }
            />

            <FAB
                icon="plus"
                color="#FFF"
                style={{ position: 'absolute', bottom: 24, right: 20, backgroundColor: '#006B3C' }}
                onPress={() => setModalVisible(true)}
            />

            {/* ── Modal tạo kế hoạch ── */}
            <Modal
                visible={modalVisible}
                transparent
                animationType="slide"
                onRequestClose={() => { setModalVisible(false); resetForm(); }}
            >
                <KeyboardAvoidingView
                    behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                    style={{ flex: 1 }}
                >
                    <View style={{ flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.45)' }}>
                        <View style={S.sheet}>
                            {/* Header */}
                            <View style={[G.rowBetween, { marginBottom: 16 }]}>
                                <Text style={{ fontSize: 20, fontWeight: 'bold' }}>
                                    {clientUser ? `Tạo cho ${clientUser.full_name || clientUser.username}` : 'Tạo kế hoạch mới'}
                                </Text>
                                <TouchableOpacity onPress={() => { setModalVisible(false); resetForm(); }}>
                                    <MaterialCommunityIcons name="close" size={24} color="#666" />
                                </TouchableOpacity>
                            </View>

                            <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
                                <TextInput
                                    label="Tên kế hoạch *"
                                    value={form.plan_name}
                                    onChangeText={v => setForm(f => ({ ...f, plan_name: v }))}
                                    mode="outlined"
                                    autoCapitalize="none"
                                    autoCorrect={false}
                                    style={[G.textInput, { marginBottom: 14 }]}
                                    outlineStyle={G.textInputOutline}
                                />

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
                                                backgroundColor: form.goal === opt.value ? '#E8F5E9' : '#F5F5F5',
                                                borderWidth: 1.5,
                                                borderColor: form.goal === opt.value ? '#006B3C' : '#E0E0E0',
                                            }}
                                        >
                                            <MaterialCommunityIcons
                                                name={opt.icon} size={18}
                                                color={form.goal === opt.value ? '#006B3C' : '#999'}
                                            />
                                            <Text style={{
                                                fontSize: 11, marginTop: 3, fontWeight: '600',
                                                color: form.goal === opt.value ? '#006B3C' : '#999',
                                            }}>
                                                {opt.label}
                                            </Text>
                                        </TouchableOpacity>
                                    ))}
                                </View>

                                <TextInput
                                    label="Số buổi / tuần (1–7)"
                                    value={form.frequency_per_week}
                                    onChangeText={v => setForm(f => ({ ...f, frequency_per_week: v }))}
                                    keyboardType="numeric"
                                    mode="outlined"
                                    style={[G.textInput, { marginBottom: 20 }]}
                                    outlineStyle={G.textInputOutline}
                                    right={<TextInput.Affix text="buổi" />}
                                />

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
                </KeyboardAvoidingView>
            </Modal>
        </SafeScreen>
    );
};

export default WorkoutList;
