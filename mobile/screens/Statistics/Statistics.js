import React, { useState, useEffect, useCallback, useContext } from 'react';
import {
    View, Text, ScrollView, TouchableOpacity,
    RefreshControl, ActivityIndicator as RNActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button, Chip, ActivityIndicator } from 'react-native-paper';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useNavigation, useRoute } from '@react-navigation/native';
import { MyUserContext } from '../../configs/Contexts';
import { authApis, endpoints } from '../../configs/Apis';
import G from '../../styles/Styles';
import S from './Style';

/* ── Config ── */
const PERIOD_OPTIONS = [
    { key: 'week',  label: 'Tuần',  icon: 'calendar-week',  color: '#1976D2', bg: '#E3F2FD' },
    { key: 'month', label: 'Tháng', icon: 'calendar-month', color: '#7B1FA2', bg: '#F3E5F5' },
    { key: 'year',  label: 'Năm',   icon: 'calendar',       color: '#E65100', bg: '#FFF3E0' },
];

/* ── Helpers ── */
const formatDate = (isoStr) => {
    if (!isoStr) return '';
    const d = new Date(isoStr + 'T00:00:00');
    return d.toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' });
};

const mlToL = (ml) => {
    if (!ml) return '0ml';
    return ml >= 1000 ? `${(ml / 1000).toFixed(1)}L` : `${ml}ml`;
};

/* ─────────────────────────────────────────────── */
const Statistics = () => {
    const navigation        = useNavigation();
    const route             = useRoute();
    const [{ token }]       = useContext(MyUserContext);

    const connection = route.params?.connection ?? null;
    const clientName = connection?.user?.full_name || connection?.user?.username || null;

    const [reports,     setReports]     = useState([]);
    const [loading,     setLoading]     = useState(true);
    const [refreshing,  setRefreshing]  = useState(false);
    const [filter,      setFilter]      = useState('all');
    const [expanded,    setExpanded]    = useState(null);
    const [detailMap,   setDetailMap]   = useState({});
    const [formVisible, setFormVisible] = useState(false);
    const [newPeriod,   setNewPeriod]   = useState('week');
    const [creating,    setCreating]    = useState(false);

    /* ── Load list ── */
    const load = useCallback(async () => {
        try {
            setLoading(true);
            const params = [];
            if (connection) params.push(`connection_id=${connection.id}`);
            if (filter !== 'all') params.push(`period_type=${filter}`);
            const url = endpoints['statistics'] + (params.length ? '?' + params.join('&') : '');
            const res = await authApis(token).get(url);
            setReports(res.data.results ?? res.data);
        } catch (e) {
            console.error('load statistics', e);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, [token, filter, connection]);

    useEffect(() => { load(); }, [filter]);

    const onRefresh = useCallback(async () => {
        setRefreshing(true);
        await load();
    }, [load]);

    /* ── Expand + lazy fetch detail ── */
    const onPress = async (item) => {
        if (expanded === item.id) { setExpanded(null); return; }
        setExpanded(item.id);
        if (detailMap[item.id] === undefined) {
            try {
                const res = await authApis(token).get(endpoints['statistics_detail'](item.id));
                setDetailMap(prev => ({ ...prev, [item.id]: res.data }));
            } catch (e) {
                setDetailMap(prev => ({ ...prev, [item.id]: null }));
            }
        }
    };

    /* ── Create report ── */
    const createReport = async () => {
        setCreating(true);
        try {
            const res = await authApis(token).post(endpoints['statistics'], { period_type: newPeriod });
            const newReport = res.data;
            setReports(prev => [newReport, ...prev]);
            setDetailMap(prev => ({ ...prev, [newReport.id]: newReport }));
            setFormVisible(false);
            setExpanded(newReport.id);
        } catch (e) {
            console.error('create report', e);
            alert('Tạo báo cáo thất bại!');
        } finally {
            setCreating(false);
        }
    };

    /* ── Metric row component ── */
    const MetricBar = ({ icon, color, bg, label, display, value, max }) => {
        const pct = max ? Math.min((value / max) * 100, 100) : 0;
        return (
            <View style={S.metricRow}>
                <View style={[S.metricIcon, { backgroundColor: bg }]}>
                    <MaterialCommunityIcons name={icon} size={18} color={color} />
                </View>
                <View style={S.metricInfo}>
                    <View style={S.metricLabelRow}>
                        <Text style={S.metricLabel}>{label}</Text>
                        <Text style={[S.metricValue, { color }]}>{display}</Text>
                    </View>
                    {max ? (
                        <View style={S.barBg}>
                            <View style={[S.barFill, { width: `${pct}%`, backgroundColor: color }]} />
                        </View>
                    ) : null}
                </View>
            </View>
        );
    };

    /* ── Render single report card ── */
    const renderCard = (item) => {
        const meta   = PERIOD_OPTIONS.find(p => p.key === item.period_type) || PERIOD_OPTIONS[0];
        const isOpen = expanded === item.id;
        const detail = detailMap[item.id];

        return (
            <TouchableOpacity
                key={item.id}
                style={S.card}
                onPress={() => onPress(item)}
                activeOpacity={0.85}
            >
                {/* ── Card header ── */}
                <View style={S.cardHeader}>
                    <View style={[S.periodBadge, { backgroundColor: meta.bg }]}>
                        <MaterialCommunityIcons name={meta.icon} size={13} color={meta.color} />
                        <Text style={[S.periodBadgeText, { color: meta.color }]}>{meta.label}</Text>
                    </View>
                    <Text style={S.dateRange}>
                        {formatDate(item.period_start)} – {formatDate(item.period_end)}
                    </Text>
                    <MaterialCommunityIcons
                        name={isOpen ? 'chevron-up' : 'chevron-down'}
                        size={20} color="#AAA"
                    />
                </View>

                {/* ── Detail khi mở ── */}
                {isOpen && (
                    <View style={S.detailWrap}>
                        {detail === undefined ? (
                            <RNActivityIndicator size="small" color="#006B3C" style={{ marginVertical: 12 }} />
                        ) : detail === null ? (
                            <Text style={S.errorText}>Không tải được chi tiết</Text>
                        ) : (
                            <>
                                <MetricBar
                                    icon="dumbbell"
                                    color="#D32F2F" bg="#FFEBEE"
                                    label="Thời gian tập (tổng)"
                                    value={detail.total_workout_min}
                                    display={`${detail.total_workout_min} phút`}
                                    max={null}
                                />
                                <MetricBar
                                    icon="fire"
                                    color="#E65100" bg="#FFF3E0"
                                    label="Calo đốt (tổng)"
                                    value={detail.total_cal_burned}
                                    display={`${detail.total_cal_burned} kcal`}
                                    max={null}
                                />
                                <MetricBar
                                    icon="shoe-print"
                                    color="#1565C0" bg="#E3F2FD"
                                    label="TB bước chân / ngày"
                                    value={detail.avg_steps}
                                    display={`${(detail.avg_steps || 0).toLocaleString()} bước`}
                                    max={10000}
                                />
                                <MetricBar
                                    icon="water"
                                    color="#0288D1" bg="#E1F5FE"
                                    label="TB nước / ngày"
                                    value={detail.avg_water_ml}
                                    display={mlToL(detail.avg_water_ml)}
                                    max={2500}
                                />
                                <MetricBar
                                    icon="sleep"
                                    color="#5E35B1" bg="#EDE7F6"
                                    label="TB giấc ngủ / đêm"
                                    value={parseFloat(detail.avg_sleep_hours) || 0}
                                    display={detail.avg_sleep_hours
                                        ? `${parseFloat(detail.avg_sleep_hours).toFixed(1)}h`
                                        : '—'}
                                    max={8}
                                />
                                {detail.avg_bmi ? (
                                    <MetricBar
                                        icon="scale-bathroom"
                                        color="#2E7D32" bg="#E8F5E9"
                                        label="BMI trung bình"
                                        value={parseFloat(detail.avg_bmi)}
                                        display={parseFloat(detail.avg_bmi).toFixed(1)}
                                        max={null}
                                    />
                                ) : null}
                            </>
                        )}
                    </View>
                )}
            </TouchableOpacity>
        );
    };

    /* ── Full loading ── */
    if (loading) {
        return (
            <SafeAreaView style={[G.safeArea, { justifyContent: 'center', alignItems: 'center' }]}>
                <ActivityIndicator size="large" color="#006B3C" />
                <Text style={{ marginTop: 12, color: '#666' }}>Đang tải thống kê...</Text>
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView style={G.safeArea}>
            {/* ── Header ── */}
            <View style={S.header}>
                <TouchableOpacity onPress={() => navigation.goBack()}>
                    <MaterialCommunityIcons name="chevron-left" size={30} color="#1A1A1A" />
                </TouchableOpacity>
                <Text style={S.headerTitle} numberOfLines={1}>
                    {clientName ? `Thống kê: ${clientName}` : 'Thống Kê Sức Khỏe'}
                </Text>
                <View style={{ width: 30 }} />
            </View>

            <ScrollView
                showsVerticalScrollIndicator={false}
                contentContainerStyle={{ padding: 16, paddingBottom: 40 }}
                refreshControl={
                    <RefreshControl
                        refreshing={refreshing}
                        onRefresh={onRefresh}
                        colors={['#006B3C']}
                        tintColor="#006B3C"
                    />
                }
            >
                {/* ── Tạo báo cáo (chỉ hiện khi xem của chính mình) ── */}
                {!connection && (
                    <Button
                        mode="contained"
                        icon={formVisible ? 'minus' : 'chart-bar'}
                        style={{ marginBottom: 16 }}
                        contentStyle={{ height: 46 }}
                        onPress={() => setFormVisible(v => !v)}
                    >
                        {formVisible ? 'Đóng' : 'Tạo Báo Cáo Mới'}
                    </Button>
                )}

                {!connection && formVisible && (
                    <View style={S.formCard}>
                        <Text style={S.formTitle}>Chọn khoảng thời gian</Text>
                        <View style={S.chipRow}>
                            {PERIOD_OPTIONS.map(opt => (
                                <Chip
                                    key={opt.key}
                                    selected={newPeriod === opt.key}
                                    onPress={() => setNewPeriod(opt.key)}
                                    icon={newPeriod === opt.key ? 'check-circle' : opt.icon}
                                    style={[
                                        S.periodChip,
                                        newPeriod === opt.key && {
                                            backgroundColor: opt.bg,
                                            borderColor: opt.color,
                                            borderWidth: 1.5,
                                        },
                                    ]}
                                    textStyle={
                                        newPeriod === opt.key
                                            ? { color: opt.color, fontWeight: 'bold' }
                                            : { color: '#555' }
                                    }
                                >
                                    {opt.label}
                                </Chip>
                            ))}
                        </View>
                        <Button
                            mode="contained"
                            onPress={createReport}
                            loading={creating}
                            disabled={creating}
                            contentStyle={{ height: 44 }}
                        >
                            Tạo Ngay
                        </Button>
                    </View>
                )}

                {/* ── Filter tabs ── */}
                <View style={S.filterRow}>
                    {[
                        { key: 'all',   label: 'Tất Cả' },
                        { key: 'week',  label: 'Tuần'   },
                        { key: 'month', label: 'Tháng'  },
                        { key: 'year',  label: 'Năm'    },
                    ].map(({ key, label }) => (
                        <TouchableOpacity
                            key={key}
                            style={[S.filterTab, filter === key && S.filterTabActive]}
                            onPress={() => setFilter(key)}
                        >
                            <Text style={[S.filterTabText, filter === key && S.filterTabTextActive]}>
                                {label}
                            </Text>
                        </TouchableOpacity>
                    ))}
                </View>

                {/* ── Danh sách báo cáo ── */}
                {reports.length === 0 ? (
                    <View style={S.emptyState}>
                        <MaterialCommunityIcons name="chart-bar-stacked" size={64} color="#DDD" />
                        <Text style={S.emptyTitle}>Chưa có báo cáo nào</Text>
                        <Text style={S.emptyDesc}>
                            Nhấn "Tạo Báo Cáo Mới" để xem thống kê sức khỏe theo tuần, tháng hoặc năm
                        </Text>
                    </View>
                ) : (
                    reports.map(renderCard)
                )}
            </ScrollView>
        </SafeAreaView>
    );
};

export default Statistics;
