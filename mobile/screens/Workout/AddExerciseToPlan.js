import React, { useState, useEffect, useContext } from 'react';
import {
    View, FlatList, Alert, TouchableOpacity,
    Modal, KeyboardAvoidingView, Platform,
} from 'react-native';
import { Text, Searchbar, ActivityIndicator, Button, TextInput } from 'react-native-paper';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { authApis, endpoints } from '../../configs/Apis';
import { MyUserContext } from '../../configs/Contexts';
import SafeScreen from '../../components/SafeScreen';
import G from '../../styles/Styles';
import { AddExerciseStyles as S } from './Style';

// ─── Constants ────────────────────────────────────────────────
const DIFF_LABELS = { easy: 'Dễ', medium: 'T.Bình', hard: 'Khó' };
const DIFF_COLORS = { easy: '#4CAF50', medium: '#FF9800', hard: '#F44336' };
const DIFF_ALL = [
    { value: null,     label: 'Tất cả' },
    { value: 'easy',   label: 'Dễ'     },
    { value: 'medium', label: 'T.Bình' },
    { value: 'hard',   label: 'Khó'    },
];
const DAY_VN = { Mon: 'Thứ 2', Tue: 'Thứ 3', Wed: 'Thứ 4', Thu: 'Thứ 5', Fri: 'Thứ 6', Sat: 'Thứ 7', Sun: 'CN' };
const INIT_FORM = { sets: '3', reps: '10', durMin: '15' };

// ─── AddExerciseToPlan ────────────────────────────────────────
const AddExerciseToPlan = ({ route, navigation }) => {
    const { planId, day } = route.params;
    const [userState] = useContext(MyUserContext);

    // List
    const [exercises, setExercises] = useState([]);
    const [loading, setLoading]     = useState(false);
    const [q, setQ]                 = useState('');
    const [diffFilter, setDiffFilter]   = useState(null);
    const [muscleFilter, setMuscleFilter] = useState(null);
    const [page, setPage]           = useState(1);
    const [hasMore, setHasMore]     = useState(true);

    // Muscle groups
    const [muscles, setMuscles] = useState([]);

    // Modal
    const [selected, setSelected] = useState(null);
    const [showModal, setShowModal] = useState(false);
    const [adding, setAdding]     = useState(false);
    const [form, setForm]         = useState(INIT_FORM);

    // Set nav title
    useEffect(() => {
        navigation.setOptions({ title: `Thêm bài tập · ${DAY_VN[day] || day}` });
    }, [day]);

    // Load muscle groups once
    useEffect(() => {
        authApis(userState.token).get(endpoints['muscle_groups'])
            .then(res => setMuscles(res.data.results || res.data))
            .catch(() => {});
    }, []);

    // Debounce + reset khi filter thay đổi
    useEffect(() => {
        const timer = setTimeout(() => {
            setExercises([]);
            setHasMore(true);
            loadEx(1, q, diffFilter, muscleFilter);
            setPage(1);
        }, 350);
        return () => clearTimeout(timer);
    }, [q, diffFilter, muscleFilter]);

    // Load thêm khi scroll
    useEffect(() => {
        if (page > 1 && hasMore) loadEx(page, q, diffFilter, muscleFilter);
    }, [page]);

    const loadEx = async (p, query, diff, muscle) => {
        if (loading) return;
        setLoading(true);
        try {
            let url = `${endpoints['exercises']}?page=${p}`;
            if (query?.trim()) url += `&search=${encodeURIComponent(query.trim())}`;
            if (diff)   url += `&difficulty=${diff}`;
            if (muscle) url += `&muscle=${muscle}`;
            const res  = await authApis(userState.token).get(url);
            const data = res.data.results || res.data;
            if (p === 1) setExercises(data);
            else setExercises(prev => [...prev, ...data]);
            if (!res.data.next) setHasMore(false);
        } catch (ex) { console.error(ex); }
        finally { setLoading(false); }
    };

    const loadMore = () => { if (!loading && hasMore) setPage(p => p + 1); };

    const openModal = (ex) => {
        setSelected(ex);
        setForm({ sets: '3', reps: '10', durMin: String(ex.duration_min || 15) });
        setShowModal(true);
    };

    const confirmAdd = async () => {
        const s = parseInt(form.sets, 10);
        const r = parseInt(form.reps, 10);
        const d = parseInt(form.durMin, 10);
        if (!s || !r || !d || s < 1 || r < 1 || d < 1) {
            Alert.alert('Lỗi', 'Vui lòng nhập số hiệp, lần và thời gian hợp lệ (> 0)!');
            return;
        }
        setAdding(true);
        try {
            await authApis(userState.token).post(endpoints['plan_exercises'](planId), {
                exercise_id: selected.id, day_of_week: day,
                sets: s, reps: r, duration_min: d,
            });
            setShowModal(false);
            Alert.alert(
                'Thêm thành công',
                `"${selected.name}" → ${DAY_VN[day] || day}`,
                [
                    { text: 'Tiếp tục chọn' },
                    { text: 'Quay lại', onPress: () => navigation.goBack() },
                ]
            );
        } catch { Alert.alert('Lỗi', 'Không thể thêm bài tập, thử lại!'); }
        finally { setAdding(false); }
    };

    // ── Render 1 bài tập ─────────────────────────────────────
    const renderExercise = ({ item }) => {
        const diffColor = DIFF_COLORS[item.difficulty] || '#9E9E9E';
        return (
            <TouchableOpacity style={S.card} onPress={() => openModal(item)} activeOpacity={0.75}>
                <View style={[S.stripe, { backgroundColor: diffColor }]} />
                <View style={S.cardBody}>
                    <View style={S.cardTop}>
                        <Text style={S.cardTitle} numberOfLines={1}>{item.name}</Text>
                        <View style={[S.diffPill, { backgroundColor: diffColor + '22', borderColor: diffColor + '55' }]}>
                            <Text style={[S.diffLabel, { color: diffColor }]}>
                                {DIFF_LABELS[item.difficulty] || item.difficulty}
                            </Text>
                        </View>
                    </View>

                    <View style={S.metaRow}>
                        {item.primary_muscle?.name && (
                            <View style={S.metaItem}>
                                <MaterialCommunityIcons name="arm-flex" size={12} color="#006B3C" />
                                <Text style={[S.metaText, { color: '#006B3C', fontWeight: '600' }]}>
                                    {item.primary_muscle.name}
                                </Text>
                            </View>
                        )}
                        {item.duration_min != null && (
                            <View style={S.metaItem}>
                                <MaterialCommunityIcons name="timer-outline" size={12} color="#666" />
                                <Text style={S.metaText}>{item.duration_min}ph</Text>
                            </View>
                        )}
                        {parseFloat(item.cal_per_min) > 0 && (
                            <View style={S.metaItem}>
                                <MaterialCommunityIcons name="fire" size={12} color="#FF7043" />
                                <Text style={[S.metaText, { color: '#FF7043' }]}>{item.cal_per_min}kcal/ph</Text>
                            </View>
                        )}
                    </View>

                    {item.secondary_muscles?.length > 0 && (
                        <View style={S.tagRow}>
                            {item.secondary_muscles.slice(0, 3).map(m => (
                                <View key={m.id} style={S.tag}>
                                    <Text style={S.tagText}>{m.name}</Text>
                                </View>
                            ))}
                        </View>
                    )}
                </View>
                <View style={S.addBtn}>
                    <MaterialCommunityIcons name="plus" size={18} color="#006B3C" />
                </View>
            </TouchableOpacity>
        );
    };

    // ─── Render ───────────────────────────────────────────────
    return (
        <SafeScreen>
            {/* ── Searchbar ───────────────────────────────── */}
            <View style={S.searchWrap}>
                <Searchbar
                    placeholder="Tìm bài tập, nhóm cơ..."
                    value={q}
                    onChangeText={setQ}
                    style={S.searchBar}
                    inputStyle={{ fontSize: 14 }}
                    elevation={0}
                    autoCapitalize="none"
                    autoCorrect={false}
                />
            </View>

            {/* ── Difficulty chips ─────────────────────────── */}
            <View style={S.filterSection}>
                <Text style={S.sectionLabel}>Độ khó</Text>
                <View style={S.chipRow}>
                    {DIFF_ALL.map(opt => {
                        const active = diffFilter === opt.value;
                        const color  = opt.value ? DIFF_COLORS[opt.value] : '#006B3C';
                        return (
                            <TouchableOpacity
                                key={String(opt.value)}
                                style={[
                                    S.chip,
                                    opt.value && { borderColor: DIFF_COLORS[opt.value] + '88' },
                                    active && { backgroundColor: color, borderColor: color },
                                ]}
                                onPress={() => setDiffFilter(opt.value)}
                            >
                                {opt.value && !active && (
                                    <View style={[S.dot, { backgroundColor: DIFF_COLORS[opt.value] }]} />
                                )}
                                <Text style={[S.chipText, active && S.chipTextActive]}>
                                    {opt.label}
                                </Text>
                            </TouchableOpacity>
                        );
                    })}
                </View>
            </View>

            {/* ── Muscle group chips ───────────────────────── */}
            {muscles.length > 0 && (
                <View style={S.filterSection}>
                    <Text style={S.sectionLabel}>Nhóm cơ</Text>
                    <FlatList
                        horizontal
                        data={[{ id: null, name: 'Tất cả' }, ...muscles]}
                        keyExtractor={m => m.id === null ? 'all' : String(m.id)}
                        showsHorizontalScrollIndicator={false}
                        contentContainerStyle={{ gap: 7 }}
                        renderItem={({ item }) => {
                            const active = muscleFilter === item.id;
                            return (
                                <TouchableOpacity
                                    style={[S.chip, active && S.chipActive]}
                                    onPress={() => setMuscleFilter(item.id)}
                                >
                                    <Text style={[S.chipText, active && S.chipTextActive]}>
                                        {item.name}
                                    </Text>
                                </TouchableOpacity>
                            );
                        }}
                    />
                </View>
            )}

            {/* ── Exercise list ─────────────────────────────── */}
            <FlatList
                data={exercises}
                keyExtractor={item => item.id.toString()}
                renderItem={renderExercise}
                onEndReached={loadMore}
                onEndReachedThreshold={0.5}
                contentContainerStyle={{ paddingHorizontal: 12, paddingTop: 6, paddingBottom: 24 }}
                ListFooterComponent={loading && (
                    <ActivityIndicator style={{ margin: 16 }} color="#006B3C" />
                )}
                ListEmptyComponent={
                    !loading && (
                        <View style={S.empty}>
                            <MaterialCommunityIcons name="dumbbell" size={52} color="#E0E0E0" />
                            <Text style={S.emptyText}>
                                {q || diffFilter || muscleFilter
                                    ? 'Không tìm thấy bài tập phù hợp'
                                    : 'Chưa có bài tập nào'}
                            </Text>
                        </View>
                    )
                }
            />

            {/* ── Modal nhập sets / reps / duration ─────────── */}
            <Modal
                visible={showModal}
                transparent
                animationType="slide"
                onRequestClose={() => setShowModal(false)}
            >
                <TouchableOpacity
                    style={S.overlay}
                    activeOpacity={1}
                    onPress={() => setShowModal(false)}
                />
                <KeyboardAvoidingView
                    behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                    style={S.sheetWrap}
                >
                    <View style={S.sheet}>
                        <View style={S.handle} />

                        {/* Preview */}
                        <View style={S.previewRow}>
                            <View style={[
                                S.previewIcon,
                                { backgroundColor: (DIFF_COLORS[selected?.difficulty] || '#9E9E9E') + '22' },
                            ]}>
                                <MaterialCommunityIcons
                                    name="dumbbell"
                                    size={22}
                                    color={DIFF_COLORS[selected?.difficulty] || '#9E9E9E'}
                                />
                            </View>
                            <View style={{ flex: 1 }}>
                                <Text style={S.previewName} numberOfLines={1}>{selected?.name}</Text>
                                <Text style={S.previewSub}>
                                    Thêm vào {DAY_VN[day] || day}
                                    {selected?.primary_muscle?.name ? `  ·  ${selected.primary_muscle.name}` : ''}
                                </Text>
                            </View>
                        </View>

                        <Text style={S.sheetSectionLabel}>Thiết lập thông số</Text>

                        {/* Inputs: hiệp / lần / phút */}
                        <View style={S.inputRow}>
                            {[
                                { key: 'sets',   label: 'Số hiệp'  },
                                { key: 'reps',   label: 'Lần/hiệp' },
                                { key: 'durMin', label: 'Phút'     },
                            ].map(({ key, label }) => (
                                <View key={key} style={S.inputBox}>
                                    <Text style={S.inputLabel}>{label}</Text>
                                    <TextInput
                                        value={form[key]}
                                        onChangeText={v => setForm(f => ({ ...f, [key]: v }))}
                                        mode="outlined"
                                        keyboardType="numeric"
                                        textAlign="center"
                                        style={[G.textInput, { width: '100%' }]}
                                        outlineStyle={G.textInputOutline}
                                        autoCapitalize="none"
                                        autoCorrect={false}
                                    />
                                </View>
                            ))}
                        </View>

                        <View style={S.sheetActions}>
                            <Button
                                mode="outlined"
                                onPress={() => setShowModal(false)}
                                style={{ flex: 1 }}
                            >
                                Hủy
                            </Button>
                            <Button
                                mode="contained"
                                onPress={confirmAdd}
                                loading={adding}
                                disabled={adding}
                                style={{ flex: 1, backgroundColor: '#006B3C' }}
                            >
                                Thêm vào plan
                            </Button>
                        </View>
                    </View>
                </KeyboardAvoidingView>
            </Modal>
        </SafeScreen>
    );
};

export default AddExerciseToPlan;
