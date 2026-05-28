import React, { useState, useEffect, useCallback, useContext } from 'react';
import { View, Text, TouchableOpacity, Alert, Modal, ScrollView, RefreshControl } from 'react-native';
import Animated from 'react-native-reanimated';
import { Card, Button, TextInput, ActivityIndicator, IconButton } from 'react-native-paper';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import Header from '../../components/Header';
import SafeScreen from '../../components/SafeScreen';
import useHideOnScroll from '../../hooks/useHideOnScroll';
import { MyUserContext } from '../../configs/Contexts';
import { authApis, endpoints } from '../../configs/Apis';
import S from './Style';

/* ─── Mood config ─── */
const MOODS = [
    { id: 'bad',     label: 'Tệ',         emoji: 'emoticon-sad',     color: '#FFB74D', energy: 2 },
    { id: 'neutral', label: 'Bình thường', emoji: 'emoticon-neutral', color: '#FFF176', energy: 5 },
    { id: 'good',    label: 'Tốt',         emoji: 'emoticon-happy',   color: '#81C784', energy: 7 },
    { id: 'great',   label: 'Tuyệt vời',   emoji: 'emoticon-excited', color: '#4DB6AC', energy: 9 },
];
const MOOD_MAP = {};
MOODS.forEach(m => { MOOD_MAP[m.id] = m; });

/* ─── Helpers ─── */
const getTodayStr = () => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

const formatDate = (dateStr) => {
    try {
        const d = new Date(dateStr + 'T00:00:00');
        return d.toLocaleDateString('vi-VN', { day: '2-digit', month: 'long', year: 'numeric' });
    } catch {
        return dateStr;
    }
};

const formatDateTime = (isoStr) => {
    try {
        const d = new Date(isoStr);
        return d.toLocaleString('vi-VN', {
            day: '2-digit', month: '2-digit', year: 'numeric',
            hour: '2-digit', minute: '2-digit',
        });
    } catch {
        return isoStr;
    }
};

/* ─── Component ─── */
const Vitality = () => {
    const [user] = useContext(MyUserContext);
    const token = user?.token;
    const { headerStyle, onScroll } = useHideOnScroll();

    /* Form state */
    const [todayEntry,   setTodayEntry]   = useState(null);
    const [selectedMood, setSelectedMood] = useState('good');
    const [energyLevel,  setEnergyLevel]  = useState(7);
    const [note,         setNote]         = useState('');
    const [saving,       setSaving]       = useState(false);

    /* Session picker */
    const [selectedSession,      setSelectedSession]      = useState(null);
    const [sessions,             setSessions]             = useState([]);
    const [sessionPickerVisible, setSessionPickerVisible] = useState(false);
    const [loadingSessions,      setLoadingSessions]      = useState(false);

    /* List state */
    const [entries,    setEntries]    = useState([]);
    const [loading,    setLoading]    = useState(false);
    const [refreshing, setRefreshing] = useState(false);
    const [page,       setPage]       = useState(1);
    const [hasMore,    setHasMore]    = useState(true);

    /* ── Load danh sách nhật ký ── */
    const loadEntries = useCallback(async (pageNum) => {
        try {
            setLoading(true);
            const res   = await authApis(token).get(`${endpoints['journals']}?page=${pageNum}`);
            const data  = res.data;
            const items = data.results || [];
            const today = getTodayStr();

            if (pageNum === 1) {
                /* Tìm entry hôm nay để prefill form */
                const todayItem = items.find(e => e.entry_date === today);
                if (todayItem) {
                    const detRes = await authApis(token).get(endpoints['journal_detail'](todayItem.id));
                    const det    = detRes.data;
                    setTodayEntry(det);
                    setSelectedMood(det.mood);
                    setEnergyLevel(det.energy_level);
                    setNote(det.content || '');
                    setSelectedSession(det.session ?? null);
                } else {
                    setTodayEntry(null);
                    setSelectedMood('good');
                    setEnergyLevel(7);
                    setNote('');
                    setSelectedSession(null);
                }
                setEntries(items);
            } else {
                setEntries(prev => [...prev, ...items]);
            }

            setHasMore(!!data.next);
        } catch (ex) {
            console.error('loadEntries:', ex);
        } finally {
            setLoading(false);
        }
    }, [token]);

    useEffect(() => {
        loadEntries(1);
        loadSessions();
    }, []);

    /* ── Load danh sách buổi tập để chọn ── */
    const loadSessions = useCallback(async () => {
        try {
            setLoadingSessions(true);
            const res = await authApis(token).get(endpoints['workout_sessions_list']);
            setSessions(res.data.results ?? res.data ?? []);
        } catch (ex) {
            console.error('loadSessions:', ex);
        } finally {
            setLoadingSessions(false);
        }
    }, [token]);

    /* ── Pull-to-refresh ── */
    const onRefresh = useCallback(async () => {
        setRefreshing(true);
        setPage(1);
        await Promise.all([loadEntries(1), loadSessions()]);
        setRefreshing(false);
    }, [loadEntries, loadSessions]);

    /* ── Load more khi scroll gần cuối (JS-side, tách khỏi worklet onScroll) ── */
    const handleScrollEnd = useCallback((e) => {
        if (!hasMore || loading) return;
        const { layoutMeasurement, contentOffset, contentSize } = e.nativeEvent;
        const nearBottom = layoutMeasurement.height + contentOffset.y >= contentSize.height - 300;
        if (nearBottom) {
            const next = page + 1;
            setPage(next);
            loadEntries(next);
        }
    }, [hasMore, loading, page, loadEntries]);

    /* ── Lưu nhật ký ── */
    const saveJournal = useCallback(async () => {
        if (!note.trim()) {
            Alert.alert('Thiếu nội dung', 'Vui lòng nhập ghi chú trước khi lưu.');
            return;
        }
        setSaving(true);
        try {
            const payload = {
                mood:         selectedMood,
                energy_level: energyLevel,
                content:      note.trim(),
                entry_date:   getTodayStr(),
                session_id:   selectedSession?.id ?? null,
            };
            if (todayEntry) {
                await authApis(token).patch(endpoints['journal_detail'](todayEntry.id), payload);
                Alert.alert('Đã cập nhật', 'Nhật ký hôm nay đã được cập nhật.');
            } else {
                const res = await authApis(token).post(endpoints['journals'], payload);
                setTodayEntry(res.data);
                Alert.alert('Đã lưu', 'Nhật ký hôm nay đã được lưu.');
            }
            setPage(1);
            loadEntries(1);
        } catch (ex) {
            console.error('saveJournal:', ex);
            Alert.alert('Lỗi', 'Không thể lưu nhật ký. Vui lòng thử lại.');
        } finally {
            setSaving(false);
        }
    }, [token, todayEntry, selectedMood, energyLevel, note, selectedSession, loadEntries]);

    /* ── Xóa entry ── */
    const deleteEntry = useCallback((id) => {
        Alert.alert(
            'Xóa nhật ký',
            'Bạn có chắc muốn xóa mục này?',
            [
                { text: 'Hủy', style: 'cancel' },
                {
                    text: 'Xóa', style: 'destructive',
                    onPress: async () => {
                        try {
                            await authApis(token).delete(endpoints['journal_detail'](id));
                            setEntries(prev => prev.filter(e => e.id !== id));
                        } catch {
                            Alert.alert('Lỗi', 'Không thể xóa. Vui lòng thử lại.');
                        }
                    },
                },
            ],
        );
    }, [token]);

    return (
        <SafeScreen>
            <Header headerStyle={headerStyle} />
            <Animated.ScrollView
                keyboardShouldPersistTaps="handled"
                showsVerticalScrollIndicator={false}
                contentContainerStyle={[S.scrollContent, { paddingTop: 70 }]}
                onScroll={onScroll}
                onMomentumScrollEnd={handleScrollEnd}
                onScrollEndDrag={handleScrollEnd}
                scrollEventThrottle={16}
                refreshControl={
                    <RefreshControl
                        refreshing={refreshing}
                        onRefresh={onRefresh}
                        colors={['#006B3C']}
                        tintColor="#006B3C"
                    />
                }
            >
                {/* ── Title ── */}
                <View style={S.titleSection}>
                    <Text style={S.mainTitle}>Nhật Ký Sức Khỏe</Text>
                    <Text style={S.subTitle}>Ghi lại tâm trạng và mức năng lượng hàng ngày.</Text>
                </View>

                {/* ── Mood Selector ── */}
                <Card style={{ marginBottom: 16 }}>
                    <Card.Content>
                        <Text style={S.sectionLabel}>
                            {todayEntry ? 'Chỉnh sửa nhật ký hôm nay' : 'Hôm nay bạn cảm thấy thế nào?'}
                        </Text>
                        <View style={S.moodRow}>
                            {MOODS.map((m) => (
                                <TouchableOpacity
                                    key={m.id}
                                    style={S.moodItem}
                                    onPress={() => {
                                        setSelectedMood(m.id);
                                        setEnergyLevel(m.energy);
                                    }}
                                >
                                    <View style={[
                                        S.moodIconBg,
                                        { backgroundColor: m.color },
                                        selectedMood === m.id && S.moodIconSelected,
                                    ]}>
                                        <MaterialCommunityIcons name={m.emoji} size={32} color="#FFF" />
                                    </View>
                                    <Text style={[S.moodLabel, selectedMood === m.id && S.moodLabelActive]}>
                                        {m.label}
                                    </Text>
                                </TouchableOpacity>
                            ))}
                        </View>
                    </Card.Content>
                </Card>

                {/* ── Energy Level ── */}
                <Card style={{ marginBottom: 16 }}>
                    <Card.Content>
                        <View style={S.rowBetween}>
                            <Text style={S.sectionLabel}>Mức Năng Lượng</Text>
                            <Text style={S.energyPercent}>{energyLevel * 10}%</Text>
                        </View>
                        <View style={S.sliderContainer}>
                            <View style={S.sliderTrack}>
                                <View style={[S.sliderFill, { width: `${energyLevel * 10}%` }]} />
                            </View>
                        </View>
                        <View style={[S.rowBetween, { paddingHorizontal: 4, marginTop: 4 }]}>
                            <IconButton
                                icon="minus-circle-outline"
                                size={28}
                                iconColor="#006B3C"
                                onPress={() => setEnergyLevel(prev => Math.max(1, prev - 1))}
                                style={{ margin: 0 }}
                            />
                            <Text style={{ color: '#555', fontSize: 14 }}>{energyLevel} / 10</Text>
                            <IconButton
                                icon="plus-circle-outline"
                                size={28}
                                iconColor="#006B3C"
                                onPress={() => setEnergyLevel(prev => Math.min(10, prev + 1))}
                                style={{ margin: 0 }}
                            />
                        </View>
                        <View style={S.rowBetween}>
                            <Text style={S.sliderLimitText}>Kiệt sức</Text>
                            <Text style={S.sliderLimitText}>Tràn đầy năng lượng</Text>
                        </View>
                    </Card.Content>
                </Card>

                {/* ── Ghi chú ── */}
                <Card style={{ marginBottom: 16 }}>
                    <Card.Content>
                        <TextInput
                            label="Ghi Chú"
                            value={note}
                            onChangeText={setNote}
                            placeholder="Bạn đang nghĩ gì hôm nay?"
                            multiline
                            numberOfLines={4}
                            mode="outlined"
                            style={{ backgroundColor: '#FFF', marginBottom: 12 }}
                        />

                        {/* ── Liên kết buổi tập ── */}
                        <Text style={{ fontSize: 13, color: '#666', marginBottom: 8 }}>
                            Buổi tập liên kết <Text style={{ color: '#AAA' }}>(tùy chọn)</Text>
                        </Text>
                        {selectedSession ? (
                            <View style={{
                                flexDirection: 'row', alignItems: 'center',
                                backgroundColor: '#F0FFF4', borderRadius: 10,
                                padding: 10, marginBottom: 12,
                                borderWidth: 1, borderColor: '#006B3C',
                            }}>
                                <MaterialCommunityIcons name="dumbbell" size={18} color="#006B3C" />
                                <View style={{ flex: 1, marginLeft: 10 }}>
                                    <Text style={{ fontWeight: 'bold', color: '#1A1A1A', fontSize: 13 }}>
                                        {formatDateTime(selectedSession.session_date)}
                                    </Text>
                                    <Text style={{ fontSize: 12, color: '#555', marginTop: 2 }}>
                                        {selectedSession.duration_min} phút
                                        {'  ·  '}
                                        {selectedSession.calories_burned} kcal
                                        {'  ·  '}
                                        {selectedSession.status === 'done' ? '✅ Hoàn thành' : '⏭ Bỏ qua'}
                                    </Text>
                                </View>
                                <TouchableOpacity onPress={() => setSelectedSession(null)}>
                                    <MaterialCommunityIcons name="close-circle" size={20} color="#C62828" />
                                </TouchableOpacity>
                            </View>
                        ) : (
                            <TouchableOpacity
                                onPress={() => setSessionPickerVisible(true)}
                                style={{
                                    flexDirection: 'row', alignItems: 'center',
                                    borderWidth: 1, borderColor: '#DDD', borderStyle: 'dashed',
                                    borderRadius: 10, padding: 10, marginBottom: 12,
                                }}
                            >
                                <MaterialCommunityIcons name="dumbbell" size={18} color="#999" />
                                <Text style={{ marginLeft: 8, color: '#999', fontSize: 13 }}>
                                    Chọn buổi tập...
                                </Text>
                            </TouchableOpacity>
                        )}

                        <Button
                            mode="contained"
                            icon={todayEntry ? 'content-save-edit' : 'content-save'}
                            onPress={saveJournal}
                            loading={saving}
                            disabled={saving}
                            contentStyle={{ height: 46 }}
                        >
                            {todayEntry ? 'Cập Nhật Nhật Ký' : 'Lưu Nhật Ký'}
                        </Button>
                    </Card.Content>
                </Card>

                {/* ── Danh sách nhật ký ── */}
                <Text style={S.recentTitle}>Lịch Sử Nhật Ký</Text>

                {entries.length === 0 && !loading && (
                    <Text style={{ textAlign: 'center', color: '#999', marginVertical: 16 }}>
                        Chưa có nhật ký nào. Hãy lưu nhật ký đầu tiên của bạn!
                    </Text>
                )}

                {entries.map((item) => {
                    const m       = MOOD_MAP[item.mood] || MOOD_MAP.neutral;
                    const isToday = item.entry_date === getTodayStr();
                    return (
                        <Card key={item.id} style={{ marginBottom: 12 }}>
                            <Card.Content>
                                <View style={S.entryHeader}>
                                    {/* <View style={[S.entryMoodIcon, { backgroundColor: m.color }]}>
                                        <MaterialCommunityIcons name={m.emoji} size={20} color="#FFF" />
                                    </View> */}
                                    <View style={{ flex: 1 }}>
                                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                                            <Text style={S.entryTime}>{formatDate(item.entry_date)}</Text>
                                            {isToday && (
                                                <View style={{ backgroundColor: '#006B3C', borderRadius: 4, paddingHorizontal: 6, paddingVertical: 1 }}>
                                                    <Text style={{ color: '#FFF', fontSize: 10, fontWeight: 'bold' }}>Hôm nay</Text>
                                                </View>
                                            )}
                                        </View>
                                        <Text style={{ fontSize: 12, color: '#888', marginTop: 2 }}>{m.label}</Text>
                                    </View>
                                    <View style={[S.entryEnergyRow,{marginTop: -20}]} height={25} width={60}>
                                        <MaterialCommunityIcons name="lightning-bolt" size={14} color="#1976D2" />
                                        <Text style={[S.entryEnergyText,{fontSize:12}]}>{item.energy_level * 10}%</Text>
                                    </View>
                                    <IconButton
                                        icon="trash-can-outline"
                                        size={20}
                                        iconColor="#C62828"
                                        onPress={() => deleteEntry(item.id)}
                                        style={{ margin: 0, marginTop: -20}}
                                    />
                                </View>
                                {!!item.content && (
                                    <Text style={S.entryNote} numberOfLines={3}>
                                        {item.content}
                                    </Text>
                                )}
                            </Card.Content>
                        </Card>
                    );
                })}

                {/* ── Footer ── */}
                <View style={{ paddingBottom: 40, alignItems: 'center', marginTop: 8 }}>
                    {loading && <ActivityIndicator animating color="#006B3C" />}
                    {!loading && !hasMore && entries.length > 0 && (
                        <Text style={{ color: '#999', fontSize: 13 }}>Đã hiển thị tất cả nhật ký</Text>
                    )}
                </View>
            </Animated.ScrollView>
            {/* ── Session Picker Modal ── */}
            <Modal
                visible={sessionPickerVisible}
                transparent
                animationType="slide"
                onRequestClose={() => setSessionPickerVisible(false)}
            >
                <View style={{ flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.45)' }}>
                    <View style={{
                        backgroundColor: '#FFF',
                        borderTopLeftRadius: 20, borderTopRightRadius: 20,
                        padding: 20, maxHeight: '65%',
                    }}>
                        {/* Header */}
                        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                            <Text style={{ fontSize: 18, fontWeight: 'bold' }}>Chọn buổi tập</Text>
                            <TouchableOpacity onPress={() => setSessionPickerVisible(false)}>
                                <MaterialCommunityIcons name="close" size={22} color="#666" />
                            </TouchableOpacity>
                        </View>

                        {loadingSessions ? (
                            <ActivityIndicator color="#006B3C" style={{ marginVertical: 20 }} />
                        ) : sessions.length === 0 ? (
                            <Text style={{ textAlign: 'center', color: '#999', marginVertical: 20 }}>
                                Chưa có buổi tập nào.
                            </Text>
                        ) : (
                            <ScrollView showsVerticalScrollIndicator={false}>
                                {/* Bỏ chọn */}
                                <TouchableOpacity
                                    onPress={() => { setSelectedSession(null); setSessionPickerVisible(false); }}
                                    style={{
                                        flexDirection: 'row', alignItems: 'center',
                                        padding: 12, borderRadius: 10, marginBottom: 8,
                                        backgroundColor: !selectedSession ? '#E8F5E9' : '#F5F5F5',
                                    }}
                                >
                                    <MaterialCommunityIcons
                                        name="close-circle-outline" size={22}
                                        color={!selectedSession ? '#006B3C' : '#999'}
                                    />
                                    <Text style={{ marginLeft: 10, color: !selectedSession ? '#006B3C' : '#666', fontWeight: '500' }}>
                                        Không liên kết
                                    </Text>
                                    {!selectedSession && (
                                        <MaterialCommunityIcons name="check-circle" size={18} color="#006B3C" style={{ marginLeft: 'auto' }} />
                                    )}
                                </TouchableOpacity>

                                {sessions.map(s => {
                                    const isSelected = selectedSession?.id === s.id;
                                    return (
                                        <TouchableOpacity
                                            key={s.id}
                                            onPress={() => { setSelectedSession(s); setSessionPickerVisible(false); }}
                                            style={{
                                                flexDirection: 'row', alignItems: 'center',
                                                padding: 12, borderRadius: 10, marginBottom: 8,
                                                backgroundColor: isSelected ? '#E8F5E9' : '#F5F5F5',
                                            }}
                                        >
                                            <MaterialCommunityIcons
                                                name="dumbbell" size={22}
                                                color={isSelected ? '#006B3C' : '#666'}
                                            />
                                            <View style={{ flex: 1, marginLeft: 10 }}>
                                                <Text style={{ fontWeight: '600', fontSize: 14, color: isSelected ? '#006B3C' : '#1A1A1A' }}>
                                                    {formatDateTime(s.session_date)}
                                                </Text>
                                                <Text style={{ fontSize: 12, color: '#888', marginTop: 2 }}>
                                                    {s.duration_min} phút
                                                    {'  ·  '}
                                                    {s.calories_burned} kcal
                                                    {'  ·  '}
                                                    {s.status === 'done' ? '✅ Hoàn thành' : '⏭ Bỏ qua'}
                                                </Text>
                                            </View>
                                            {isSelected && (
                                                <MaterialCommunityIcons name="check-circle" size={20} color="#006B3C" />
                                            )}
                                        </TouchableOpacity>
                                    );
                                })}
                            </ScrollView>
                        )}
                    </View>
                </View>
            </Modal>
        </SafeScreen>
    );
};

export default Vitality;
