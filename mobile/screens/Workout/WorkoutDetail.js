import React, { useState, useContext, useCallback } from 'react';
import { View, Alert, ScrollView, TouchableOpacity } from 'react-native';
import {
    ActivityIndicator, Text, Button, IconButton,
    Divider, Portal, Modal, TextInput, Chip,
} from 'react-native-paper';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { LinearGradient } from 'expo-linear-gradient';
import { authApis, endpoints } from '../../configs/Apis';
import { MyUserContext } from '../../configs/Contexts';
import SafeScreen from '../../components/SafeScreen';
import G from '../../styles/Styles';
import { WorkoutDetailStyles as S } from './Style';

// ─── Constants ────────────────────────────────────────────────
const DAYS    = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const DAY_VN  = { Mon: 'T2', Tue: 'T3', Wed: 'T4', Thu: 'T5', Fri: 'T6', Sat: 'T7', Sun: 'CN' };

const GOAL_LABELS   = { lose: 'Giảm cân', gain: 'Tăng cơ', maintain: 'Duy trì' };
const STATUS_LABELS = { draft: 'Bản nháp', active: 'Đang thực hiện', done: 'Hoàn thành' };
const STATUS_COLORS = { draft: '#9E9E9E',  active: '#4CAF50',          done: '#2196F3'   };

const DIFF_COLORS = { easy: '#4CAF50', medium: '#FF9800', hard: '#F44336' };
const DIFF_LABELS = { easy: 'Dễ',     medium: 'T.Bình',  hard: 'Khó'    };

const fmtDate = (raw) => {
    if (!raw) return '?';
    try { return new Date(raw).toLocaleDateString('vi-VN'); }
    catch { return raw; }
};

// ─── WorkoutDetail ────────────────────────────────────────────
const WorkoutDetail = ({ route, navigation }) => {
    const { planId } = route.params;
    const [userState] = useContext(MyUserContext);

    const [plan, setPlan]               = useState(null);
    const [loading, setLoading]         = useState(true);
    const [selectedDay, setSelectedDay] = useState('Mon');

    const [sessions, setSessions]       = useState([]);
    const [sessLoading, setSessLoading] = useState(false);

    // Modal ghi buổi tập (tạo mới)
    const [showModal, setShowModal]     = useState(false);
    const [saving, setSaving]           = useState(false);
    const [duration, setDuration]       = useState('');
    const [calories, setCalories]       = useState('');
    const [sessionNote, setSessionNote] = useState('');

    // Modal xem/sửa buổi tập (chi tiết)
    const [selectedSess,   setSelectedSess]   = useState(null);
    const [showSessDetail, setShowSessDetail] = useState(false);
    const [editDur,        setEditDur]        = useState('');
    const [editCal,        setEditCal]        = useState('');
    const [editNote,       setEditNote]       = useState('');
    const [savingSess,     setSavingSess]     = useState(false);

    // ── Load ──────────────────────────────────────────────────
    useFocusEffect(
        useCallback(() => { loadPlan(); loadSessions(); }, [planId])
    );

    const loadPlan = async () => {
        setLoading(true);
        try {
            const res = await authApis(userState.token).get(endpoints['workout_plan_detail'](planId));
            setPlan(res.data);
        } catch { Alert.alert('Lỗi', 'Không tải được kế hoạch!'); }
        finally { setLoading(false); }
    };

    const loadSessions = async () => {
        setSessLoading(true);
        try {
            const res = await authApis(userState.token).get(endpoints['plan_sessions'](planId));
            setSessions(res.data.results || res.data);
        } catch (ex) { console.error(ex); }
        finally { setSessLoading(false); }
    };

    // ── Xóa bài tập ──────────────────────────────────────────
    const deleteExercise = (peId, name) => {
        Alert.alert('Xóa bài tập', `Xóa "${name}" khỏi kế hoạch?`, [
            { text: 'Hủy', style: 'cancel' },
            {
                text: 'Xóa', style: 'destructive',
                onPress: async () => {
                    try {
                        await authApis(userState.token).delete(
                            endpoints['plan_exercise_detail'](planId, peId)
                        );
                        setPlan(prev => ({
                            ...prev,
                            plan_exercises: prev.plan_exercises.filter(e => e.id !== peId),
                        }));
                    } catch { Alert.alert('Lỗi', 'Không xóa được!'); }
                },
            },
        ]);
    };

    // ── Đổi trạng thái ───────────────────────────────────────
    const changeStatus = async (newStatus) => {
        try {
            await authApis(userState.token).patch(endpoints['workout_plan_detail'](planId), { status: newStatus });
            setPlan(prev => ({ ...prev, status: newStatus }));
        } catch { Alert.alert('Lỗi', 'Không cập nhật được trạng thái!'); }
    };

    // ── Ghi buổi tập ─────────────────────────────────────────
    const openModal = () => {
        const suggestDur = filtered.reduce((sum, pe) => sum + (pe.duration_min || 0), 0);
        const suggestCal = Math.round(
            filtered.reduce((sum, pe) =>
                sum + (pe.duration_min || 0) * parseFloat(pe.exercise?.cal_per_min || 0), 0)
        );
        setDuration(suggestDur > 0 ? String(suggestDur) : '');
        setCalories(suggestCal > 0 ? String(suggestCal) : '');
        setSessionNote('');
        setShowModal(true);
    };;

    const logSession = async () => {
        const dur = parseInt(duration, 10);
        if (!dur || dur < 1) { Alert.alert('Lỗi', 'Nhập thời gian tập (phút)!'); return; }
        setSaving(true);
        try {
            await authApis(userState.token).post(endpoints['plan_sessions'](planId), {
                duration_min:    dur,
                calories_burned: parseInt(calories, 10) || 0,
                note:            sessionNote.trim() || null,
                status:          'done',
            });
            setShowModal(false);
            Alert.alert('✅ Tuyệt vời!', 'Đã ghi nhận buổi tập!');
            loadSessions();
        } catch { Alert.alert('Lỗi', 'Không thể ghi buổi tập!'); }
        finally { setSaving(false); }
    };

    // ── Xem/sửa buổi tập ─────────────────────────────────────
    const openSessDetail = (s) => {
        setSelectedSess(s);
        setEditDur(String(s.duration_min));
        setEditCal(String(s.calories_burned));
        setEditNote(s.note || '');
        setShowSessDetail(true);
    };

    const saveSessDetail = async () => {
        const dur = parseInt(editDur, 10);
        if (!dur || dur < 1) { Alert.alert('Lỗi', 'Thời gian không hợp lệ!'); return; }
        setSavingSess(true);
        try {
            await authApis(userState.token).patch(
                endpoints['workout_session_detail'](selectedSess.id),
                {
                    duration_min:    dur,
                    calories_burned: parseInt(editCal, 10) || 0,
                    note:            editNote.trim() || null,
                }
            );
            setSessions(prev => prev.map(s =>
                s.id === selectedSess.id
                    ? { ...s, duration_min: dur, calories_burned: parseInt(editCal, 10) || 0, note: editNote.trim() || null }
                    : s
            ));
            setShowSessDetail(false);
        } catch { Alert.alert('Lỗi', 'Không thể cập nhật buổi tập!'); }
        finally { setSavingSess(false); }
    };

    const deleteSess = (sessId) => {
        Alert.alert('Xóa buổi tập', 'Bạn chắc chắn muốn xóa buổi tập này?', [
            { text: 'Hủy', style: 'cancel' },
            {
                text: 'Xóa', style: 'destructive',
                onPress: async () => {
                    try {
                        await authApis(userState.token).delete(endpoints['workout_session_detail'](sessId));
                        setSessions(prev => prev.filter(s => s.id !== sessId));
                        setShowSessDetail(false);
                    } catch { Alert.alert('Lỗi', 'Không thể xóa buổi tập!'); }
                },
            },
        ]);
    };

    // ── Loading ───────────────────────────────────────────────
    if (loading && !plan) {
        return <SafeScreen><ActivityIndicator style={{ marginTop: 60 }} size="large" /></SafeScreen>;
    }

    const status      = plan?.status || 'draft';
    const statusColor = STATUS_COLORS[status] || '#9E9E9E';
    const exercises   = plan?.plan_exercises || [];
    const filtered    = exercises.filter(e => e.day_of_week === selectedDay);

    // Đếm bài tập theo từng ngày cho badge
    const countByDay = DAYS.reduce((acc, d) => {
        acc[d] = exercises.filter(e => e.day_of_week === d).length;
        return acc;
    }, {});

    return (
        <SafeScreen>
            <ScrollView contentContainerStyle={{ paddingBottom: 40 }} showsVerticalScrollIndicator={false}>

                {/* ── Gradient header ── */}
                <LinearGradient
                    colors={['#006B3C', '#1B5E20']}
                    style={S.header}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                >
                    <View style={[G.rowBetween, { marginBottom: 12 }]}>
                        <Text style={S.headerTitle} numberOfLines={2}>{plan?.plan_name}</Text>
                        <View style={[S.statusPill, { backgroundColor: statusColor + '33' }]}>
                            <View style={[S.statusDot, { backgroundColor: statusColor }]} />
                            <Text style={[S.statusText, { color: '#FFF' }]}>{STATUS_LABELS[status]}</Text>
                        </View>
                    </View>

                    <View style={[G.row, { gap: 20 }]}>
                        <View style={G.rowCenter}>
                            <MaterialCommunityIcons name="flag-outline" size={15} color="rgba(255,255,255,0.8)" />
                            <Text style={S.headerMeta}>{GOAL_LABELS[plan?.goal] || plan?.goal}</Text>
                        </View>
                        <View style={G.rowCenter}>
                            <MaterialCommunityIcons name="calendar-sync" size={15} color="rgba(255,255,255,0.8)" />
                            <Text style={S.headerMeta}>{plan?.frequency_per_week}x / tuần</Text>
                        </View>
                        <View style={G.rowCenter}>
                            <MaterialCommunityIcons name="dumbbell" size={15} color="rgba(255,255,255,0.8)" />
                            <Text style={S.headerMeta}>{exercises.length} bài tập</Text>
                        </View>
                    </View>

                    {plan?.expert && (
                        <View style={[G.rowCenter, { marginTop: 8, gap: 5 }]}>
                            <MaterialCommunityIcons name="account-tie" size={14} color="rgba(255,255,255,0.8)" />
                            <Text style={[S.headerMeta, { fontSize: 12 }]}>
                                Chuyên gia: {plan.expert.name}
                            </Text>
                        </View>
                    )}
                </LinearGradient>

                {/* ── Action buttons ── */}
                <View style={S.actionBar}>
                    {status === 'draft' && (
                        <Button
                            mode="contained"
                            icon="play-circle"
                            style={{ backgroundColor: '#4CAF50', flex: 1 }}
                            onPress={() => changeStatus('active')}
                        >
                            Kích hoạt kế hoạch
                        </Button>
                    )}
                    {status === 'active' && (
                        <>
                            <Button
                                mode="contained"
                                icon="dumbbell"
                                style={{ backgroundColor: '#006B3C', flex: 1 }}
                                onPress={openModal}
                            >
                                Ghi buổi tập
                            </Button>
                            <Button
                                mode="outlined"
                                icon="check-circle-outline"
                                style={{ flex: 1 }}
                                onPress={() => Alert.alert(
                                    'Hoàn thành?',
                                    'Đánh dấu kế hoạch đã hoàn thành. Bạn sẽ không ghi thêm buổi tập mới.',
                                    [
                                        { text: 'Hủy', style: 'cancel' },
                                        { text: 'Hoàn thành', onPress: () => changeStatus('done') },
                                    ]
                                )}
                            >
                                Hoàn thành
                            </Button>
                        </>
                    )}
                    {status === 'done' && (
                        <View style={S.doneBanner}>
                            <MaterialCommunityIcons name="trophy" size={20} color="#1565C0" />
                            <Text style={S.doneBannerText}>Kế hoạch đã hoàn thành! 🎉</Text>
                        </View>
                    )}
                </View>

                {/* ── Chọn ngày ── */}
                <View style={S.dayRow}>
                    {DAYS.map(day => {
                        const active = selectedDay === day;
                        const count  = countByDay[day];
                        return (
                            <TouchableOpacity
                                key={day}
                                style={[S.dayPill, active && S.dayPillActive]}
                                onPress={() => setSelectedDay(day)}
                            >
                                <Text style={[S.dayText, active && S.dayTextActive]}>{DAY_VN[day]}</Text>
                                {count > 0 && (
                                    <View style={[S.dayBadge, active && S.dayBadgeActive]}>
                                        <Text style={[S.dayBadgeText, active && { color: '#006B3C' }]}>{count}</Text>
                                    </View>
                                )}
                            </TouchableOpacity>
                        );
                    })}
                </View>

                {/* ── Danh sách bài tập ── */}
                <View style={S.section}>
                    <View style={[G.rowBetween, { marginBottom: 12 }]}>
                        <Text style={S.sectionTitle}>
                            Bài tập ngày {DAY_VN[selectedDay]}
                        </Text>
                        <TouchableOpacity
                            style={S.addBtn}
                            onPress={() => navigation.navigate('AddExerciseToPlan', { planId, day: selectedDay })}
                        >
                            <MaterialCommunityIcons name="plus" size={14} color="#006B3C" />
                            <Text style={S.addBtnText}>Thêm</Text>
                        </TouchableOpacity>
                    </View>

                    {filtered.length === 0 ? (
                        <View style={S.emptyDay}>
                            <MaterialCommunityIcons name="plus-circle-outline" size={36} color="#DDD" />
                            <Text style={S.emptyDayText}>Chưa có bài tập ngày {DAY_VN[selectedDay]}</Text>
                        </View>
                    ) : (
                        filtered.map((item, idx) => (
                            <TouchableOpacity
                                key={item.id}
                                style={S.exerciseCard}
                                activeOpacity={0.85}
                                onPress={() => item.exercise?.id && navigation.navigate('ExerciseDetail', { exerciseId: item.exercise.id })}
                            >
                                {/* Số thứ tự */}
                                <View style={S.exerciseNum}>
                                    <Text style={S.exerciseNumText}>{idx + 1}</Text>
                                </View>

                                <View style={{ flex: 1 }}>
                                    <Text style={S.exerciseName}>{item.exercise?.name}</Text>
                                    <View style={[G.row, { gap: 6, marginTop: 5, flexWrap: 'wrap' }]}>
                                        {item.exercise?.difficulty && (
                                            <View style={[S.tag, { backgroundColor: (DIFF_COLORS[item.exercise.difficulty] || '#999') + '22' }]}>
                                                <Text style={[S.tagText, { color: DIFF_COLORS[item.exercise.difficulty] || '#999' }]}>
                                                    {DIFF_LABELS[item.exercise.difficulty] || item.exercise.difficulty}
                                                </Text>
                                            </View>
                                        )}
                                        {item.exercise?.primary_muscle?.name && (
                                            <View style={[S.tag, { backgroundColor: '#E3F2FD' }]}>
                                                <Text style={[S.tagText, { color: '#1976D2' }]}>
                                                    {item.exercise.primary_muscle.name}
                                                </Text>
                                            </View>
                                        )}
                                    </View>
                                    <View style={[G.row, { gap: 14, marginTop: 8 }]}>
                                        <View style={G.rowCenter}>
                                            <MaterialCommunityIcons name="repeat" size={13} color="#888" />
                                            <Text style={S.statText}>{item.sets ?? '-'} hiệp × {item.reps ?? '-'} lần</Text>
                                        </View>
                                        <View style={G.rowCenter}>
                                            <MaterialCommunityIcons name="timer-outline" size={13} color="#888" />
                                            <Text style={S.statText}>{item.duration_min ?? '-'} phút</Text>
                                        </View>
                                    </View>
                                </View>

                                <IconButton
                                    icon="delete-outline"
                                    iconColor="#EF9A9A"
                                    size={20}
                                    onPress={() => deleteExercise(item.id, item.exercise?.name)}
                                    style={{ margin: 0 }}
                                />
                            </TouchableOpacity>
                        ))
                    )}
                </View>

                <Divider style={{ marginVertical: 8 }} />

                {/* ── Lịch sử buổi tập ── */}
                <View style={S.section}>
                    <Text style={[S.sectionTitle, { marginBottom: 14 }]}>
                        Lịch sử buổi tập
                        <Text style={{ color: '#888', fontWeight: '400' }}> ({sessions.length})</Text>
                    </Text>

                    {sessLoading ? (
                        <ActivityIndicator style={{ marginVertical: 16 }} />
                    ) : sessions.length === 0 ? (
                        <View style={S.emptyDay}>
                            <MaterialCommunityIcons name="clipboard-text-outline" size={36} color="#DDD" />
                            <Text style={S.emptyDayText}>Chưa có buổi tập nào</Text>
                        </View>
                    ) : (
                        sessions.map(s => (
                            <TouchableOpacity
                                key={s.id}
                                style={S.sessionCard}
                                activeOpacity={0.85}
                                onPress={() => openSessDetail(s)}
                            >
                                <View style={[S.sessionIcon, { backgroundColor: s.status === 'done' ? '#E8F5E9' : '#FFF3E0' }]}>
                                    <MaterialCommunityIcons
                                        name={s.status === 'done' ? 'check-circle' : 'close-circle'}
                                        size={22}
                                        color={s.status === 'done' ? '#4CAF50' : '#FF9800'}
                                    />
                                </View>
                                <View style={{ flex: 1 }}>
                                    <Text style={S.sessionDate}>{fmtDate(s.session_date)}</Text>
                                    <View style={[G.row, { gap: 16, marginTop: 4 }]}>
                                        <View style={G.rowCenter}>
                                            <MaterialCommunityIcons name="timer-outline" size={13} color="#888" />
                                            <Text style={S.sessionMeta}> {s.duration_min} phút</Text>
                                        </View>
                                        <View style={G.rowCenter}>
                                            <MaterialCommunityIcons name="fire" size={13} color="#FF7043" />
                                            <Text style={S.sessionMeta}> {s.calories_burned} kcal</Text>
                                        </View>
                                    </View>
                                    {s.note ? (
                                        <Text style={S.sessionNote} numberOfLines={2}>{s.note}</Text>
                                    ) : null}
                                </View>
                                <MaterialCommunityIcons name="chevron-right" size={16} color="#CCC" />
                            </TouchableOpacity>
                        ))
                    )}
                </View>
            </ScrollView>

            {/* ── Modal ghi buổi tập ── */}
            <Portal>
                <Modal
                    visible={showModal}
                    onDismiss={() => setShowModal(false)}
                    contentContainerStyle={S.modal}
                >
                    <Text style={S.modalTitle}>🏋️  Ghi buổi tập</Text>

                    {filtered.length > 0 && (
                        <View style={S.hintRow}>
                            <MaterialCommunityIcons name="calculator-variant-outline" size={14} color="#006B3C" />
                            <Text style={S.hintText}>
                                Tự tính từ {filtered.length} bài tập ngày {DAY_VN[selectedDay]} — bạn có thể chỉnh lại
                            </Text>
                        </View>
                    )}

                    <View style={[G.row, { gap: 10, marginBottom: 12 }]}>
                        <TextInput
                            label="Thời gian (phút) *"
                            value={duration}
                            onChangeText={setDuration}
                            mode="outlined"
                            keyboardType="numeric"
                            left={<TextInput.Icon icon="timer-outline" />}
                            style={[G.textInput, { flex: 1 }]}
                            outlineStyle={G.textInputOutline}
                        />
                        <TextInput
                            label="Calories (kcal)"
                            value={calories}
                            onChangeText={setCalories}
                            mode="outlined"
                            keyboardType="numeric"
                            left={<TextInput.Icon icon="fire" />}
                            style={[G.textInput, { flex: 1 }]}
                            outlineStyle={G.textInputOutline}
                        />
                    </View>

                    <TextInput
                        label="Ghi chú (tùy chọn)"
                        value={sessionNote}
                        onChangeText={setSessionNote}
                        mode="outlined"
                        multiline
                        numberOfLines={3}
                        autoCapitalize="none"
                        autoCorrect={false}
                        left={<TextInput.Icon icon="note-text-outline" />}
                        style={[G.textInput, { marginBottom: 24 }]}
                        outlineStyle={G.textInputOutline}
                    />

                    <View style={[G.row, { gap: 10 }]}>
                        <Button mode="outlined" onPress={() => setShowModal(false)} style={{ flex: 1 }}>Hủy</Button>
                        <Button
                            mode="contained"
                            onPress={logSession}
                            loading={saving}
                            disabled={saving}
                            style={{ flex: 1, backgroundColor: '#006B3C' }}
                        >
                            Lưu
                        </Button>
                    </View>
                </Modal>
            </Portal>

            {/* ── Modal xem/sửa buổi tập ── */}
            <Portal>
                <Modal
                    visible={showSessDetail}
                    onDismiss={() => setShowSessDetail(false)}
                    contentContainerStyle={S.modal}
                >
                    <Text style={S.modalTitle}>Chi tiết buổi tập</Text>
                    {selectedSess && (
                        <Text style={{ color: '#888', fontSize: 12, marginBottom: 14 }}>
                            {fmtDate(selectedSess.session_date)} · {selectedSess.status === 'done' ? '✅ Hoàn thành' : '⏭ Bỏ qua'}
                        </Text>
                    )}

                    <View style={[G.row, { gap: 10, marginBottom: 12 }]}>
                        <TextInput
                            label="Thời gian (phút) *"
                            value={editDur}
                            onChangeText={setEditDur}
                            mode="outlined"
                            keyboardType="numeric"
                            left={<TextInput.Icon icon="timer-outline" />}
                            style={[G.textInput, { flex: 1 }]}
                            outlineStyle={G.textInputOutline}
                        />
                        <TextInput
                            label="Calories (kcal)"
                            value={editCal}
                            onChangeText={setEditCal}
                            mode="outlined"
                            keyboardType="numeric"
                            left={<TextInput.Icon icon="fire" />}
                            style={[G.textInput, { flex: 1 }]}
                            outlineStyle={G.textInputOutline}
                        />
                    </View>

                    <TextInput
                        label="Ghi chú (tùy chọn)"
                        value={editNote}
                        onChangeText={setEditNote}
                        mode="outlined"
                        multiline
                        numberOfLines={3}
                        autoCapitalize="none"
                        autoCorrect={false}
                        left={<TextInput.Icon icon="note-text-outline" />}
                        style={[G.textInput, { marginBottom: 16 }]}
                        outlineStyle={G.textInputOutline}
                    />

                    <View style={[G.row, { gap: 10, marginBottom: 10 }]}>
                        <Button mode="outlined" onPress={() => setShowSessDetail(false)} style={{ flex: 1 }}>Hủy</Button>
                        <Button
                            mode="contained"
                            onPress={saveSessDetail}
                            loading={savingSess}
                            disabled={savingSess}
                            style={{ flex: 1, backgroundColor: '#006B3C' }}
                        >
                            Lưu
                        </Button>
                    </View>
                    <Button
                        mode="text"
                        textColor="#C62828"
                        icon="delete-outline"
                        onPress={() => deleteSess(selectedSess?.id)}
                        disabled={savingSess}
                    >
                        Xóa buổi tập này
                    </Button>
                </Modal>
            </Portal>
        </SafeScreen>
    );
};

export default WorkoutDetail;
