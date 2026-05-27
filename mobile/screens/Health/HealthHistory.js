import React, { useState, useEffect, useCallback, useContext } from 'react';
import { View, Text, ScrollView, TouchableOpacity, RefreshControl } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ActivityIndicator } from 'react-native-paper';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { MyUserContext } from '../../configs/Contexts';
import { authApis, endpoints } from '../../configs/Apis';
import G from '../../styles/Styles';
import S from './Style';

/* ── Helpers ── */
const toISO = (d) =>
    `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

const addDays = (d, n) => { const r = new Date(d); r.setDate(r.getDate() + n); return r; };

const formatHeader = (d) =>
    d.toLocaleDateString('vi-VN', { weekday: 'long', day: '2-digit', month: 'long', year: 'numeric' });

const formatShort = (isoDate) => {
    const d = new Date(isoDate + 'T00:00:00');
    return d.toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit' });
};

const mlToL = (ml) => ((ml || 0) / 1000).toFixed(1);

const sleepText = (hours) => {
    if (!hours) return null;
    const h = Math.floor(hours);
    const m = Math.round((hours - h) * 60);
    return m > 0 ? `${h}h ${m}m` : `${h}h`;
};

/* ─────────────────────────────────────────────── */
const HealthHistory = () => {
    const navigation       = useNavigation();
    const [{ token }]      = useContext(MyUserContext);

    const TODAY            = new Date();
    TODAY.setHours(0, 0, 0, 0);

    const [currentDate,    setCurrentDate]    = useState(TODAY);          // ngày đang xem
    const [dateMap,        setDateMap]        = useState({});             // ISO → tracking
    const [detail,         setDetail]         = useState(null);           // heart_rate cho ngày đang xem
    const [profile,        setProfile]        = useState(null);           // goals
    const [loadingList,    setLoadingList]    = useState(true);
    const [loadingDetail,  setLoadingDetail]  = useState(false);
    const [refreshing,     setRefreshing]     = useState(false);

    /* ── Tải toàn bộ list + health profile ── */
    const loadData = useCallback(async (silent = false) => {
        if (!silent) setLoadingList(true);
        try {
            const [listRes, profileRes] = await Promise.all([
                authApis(token).get(endpoints['daily_trackings']),
                authApis(token).get(endpoints['health_profile']),
            ]);
            const items = listRes.data.results ?? listRes.data;
            const map = {};
            items.forEach(t => { map[t.date] = t; });
            setDateMap(map);
            setProfile(profileRes.data);
        } catch (e) {
            console.error('HealthHistory load', e);
        } finally {
            setLoadingList(false);
        }
    }, [token]);

    useEffect(() => { loadData(); }, []);

    const onRefresh = useCallback(async () => {
        setRefreshing(true);
        await loadData(true);
        setRefreshing(false);
    }, [loadData]);

    /* ── Fetch detail (heart_rate) khi đổi ngày ── */
    const fetchDetail = useCallback(async (trackingId) => {
        if (!trackingId) { setDetail(null); return; }
        try {
            setLoadingDetail(true);
            const res = await authApis(token).get(endpoints['daily_tracking_detail'](trackingId));
            setDetail(res.data);
        } catch (e) {
            setDetail(null);
        } finally {
            setLoadingDetail(false);
        }
    }, [token]);

    useEffect(() => {
        const iso     = toISO(currentDate);
        const tracked = dateMap[iso];
        fetchDetail(tracked?.id ?? null);
    }, [currentDate, dateMap]);

    /* ── Navigation ── */
    const goOlder  = () => setCurrentDate(d => addDays(d, -1));
    const goNewer  = () => {
        if (currentDate < TODAY) setCurrentDate(d => addDays(d, 1));
    };
    const isToday  = toISO(currentDate) === toISO(TODAY);

    /* ── Data cho ngày đang xem ── */
    const currentISO  = toISO(currentDate);
    const tracking    = dateMap[currentISO] || null;
    const waterMl     = tracking?.water_ml        || 0;
    const steps       = tracking?.steps           || 0;
    const calories    = tracking?.calories_burned || 0;
    const sleepHours  = tracking?.sleep_hours     || null;
    const hrAvg       = detail?.heart_rate_avg    || null;
    const hrMax       = detail?.heart_rate_max    || null;

    const waterGoalMl  = profile?.daily_water_goal_ml || 2500;
    const stepsGoal    = profile?.daily_steps_goal    || 10000;
    const waterPercent = Math.min(Math.round((waterMl / waterGoalMl) * 100), 100);

    /* ── 7 ngày gần nhất để vẽ bar chart (kết thúc ở TODAY) ── */
    const last7 = Array.from({ length: 7 }, (_, i) => toISO(addDays(TODAY, i - 6)));
    const maxSteps = Math.max(...last7.map(d => dateMap[d]?.steps || 0), 1);

    /* ── Loading ── */
    if (loadingList) {
        return (
            <SafeAreaView style={[G.safeArea, { justifyContent: 'center', alignItems: 'center' }]}>
                <ActivityIndicator size="large" color="#006B3C" />
                <Text style={{ marginTop: 12, color: '#666' }}>Đang tải dữ liệu...</Text>
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView style={G.safeArea}>
            <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={S.scrollContent}
            refreshControl={
                <RefreshControl
                    refreshing={refreshing}
                    onRefresh={onRefresh}
                    colors={['#006B3C']}
                    tintColor="#006B3C"
                />
            }
        >

                {/* ── Header ── */}
                <View style={S.historyHeader}>
                    <TouchableOpacity onPress={() => navigation.goBack()}>
                        <MaterialCommunityIcons name="chevron-left" size={32} color="#1A1A1A" />
                    </TouchableOpacity>
                    <Text style={S.historyTitle}>Theo Dõi Hàng Ngày</Text>
                    <View style={{ width: 35 }} />
                </View>

                {/* ── Date selector ── */}
                <View style={S.dateSelector}>
                    {/* ← Ngày cũ hơn */}
                    <TouchableOpacity onPress={goOlder} hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}>
                        <MaterialCommunityIcons name="chevron-left" size={30} color="#555" />
                    </TouchableOpacity>

                    <View style={S.titleSection}>
                        <Text style={S.overviewTitle}>Tổng Quan</Text>
                        <Text style={S.dateText}>{formatHeader(currentDate)}</Text>
                        {isToday && (
                            <View style={{ backgroundColor: '#006B3C', borderRadius: 10, paddingHorizontal: 8, paddingVertical: 2, marginTop: 4, alignSelf: 'center' }}>
                                <Text style={{ color: '#FFF', fontSize: 11, fontWeight: '600' }}>Hôm nay</Text>
                            </View>
                        )}
                    </View>

                    {/* → Ngày mới hơn — mờ khi đang ở hôm nay */}
                    <TouchableOpacity onPress={goNewer} disabled={isToday} hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}>
                        <MaterialCommunityIcons name="chevron-right" size={30} color={isToday ? '#DDD' : '#555'} />
                    </TouchableOpacity>
                </View>

                {/* ── Không có data ngày này ── */}
                {!tracking && (
                    <View style={{ backgroundColor: '#FFF8E1', borderRadius: 16, padding: 20, marginBottom: 16, alignItems: 'center' }}>
                        <MaterialCommunityIcons name="calendar-remove" size={40} color="#F9A825" />
                        <Text style={{ color: '#795548', fontWeight: '600', marginTop: 8 }}>Chưa có dữ liệu ngày này</Text>
                        <Text style={{ color: '#A1887F', fontSize: 13, marginTop: 4, textAlign: 'center' }}>
                            Hãy dùng app để ghi lại nước uống, bước chân trong ngày.
                        </Text>
                    </View>
                )}

                {/* ── 1. Nước ── */}
                <View style={S.card}>
                    <View style={S.cardHeaderRow}>
                        <Text style={S.cardHeaderTitle}>Lượng Nước</Text>
                        <MaterialCommunityIcons name="water" size={22} color="#0056D2" />
                    </View>
                    <View style={S.hydrationCenter}>
                        <View style={[S.hydrationCircle, { borderColor: waterPercent >= 100 ? '#006B3C' : '#0056D2' }]}>
                            <MaterialCommunityIcons name="water" size={28} color="#0056D2" />
                            <Text style={S.hydrationValue}>{mlToL(waterMl)}L</Text>
                            <Text style={S.hydrationSub}>/ {mlToL(waterGoalMl)}L</Text>
                        </View>
                    </View>
                    <View style={{ height: 6, backgroundColor: '#E0E0E0', borderRadius: 3, marginHorizontal: 4, marginBottom: 6 }}>
                        <View style={{
                            height: 6, borderRadius: 3,
                            width: `${waterPercent}%`,
                            backgroundColor: waterPercent >= 100 ? '#006B3C' : '#0056D2',
                        }} />
                    </View>
                    <View style={S.statusLabel}>
                        <Text style={S.statusText}>
                            {waterPercent >= 100 ? '🎉 Đã đạt mục tiêu!' : `Đạt ${waterPercent}% mục tiêu (${mlToL(waterGoalMl)}L)`}
                        </Text>
                    </View>
                </View>

                {/* ── 2. Bước chân + bar chart 7 ngày ── */}
                <View style={S.card}>
                    <View style={S.cardHeaderRow}>
                        <Text style={S.cardHeaderTitle}>Bước Chân</Text>
                        <MaterialCommunityIcons name="walk" size={24} color="#006B3C" />
                    </View>
                    <Text style={S.bigValue}>
                        {steps.toLocaleString('vi-VN')} <Text style={S.unit}>bước</Text>
                    </Text>
                    <Text style={[S.subText, { marginBottom: 12 }]}>
                        Mục tiêu: {stepsGoal.toLocaleString('vi-VN')} bước{steps >= stepsGoal && steps > 0 ? '  ✅' : ''}
                    </Text>

                    {/* Bars */}
                    <View style={{ flexDirection: 'row', alignItems: 'flex-end', height: 56, gap: 3 }}>
                        {last7.map((isoDate) => {
                            const s   = dateMap[isoDate]?.steps || 0;
                            const h   = Math.max(Math.round((s / maxSteps) * 52), 4);
                            const sel = isoDate === currentISO;
                            return (
                                <TouchableOpacity
                                    key={isoDate}
                                    style={{ flex: 1 }}
                                    onPress={() => setCurrentDate(new Date(isoDate + 'T00:00:00'))}
                                >
                                    <View style={{
                                        height: h,
                                        borderRadius: 4,
                                        backgroundColor: sel ? '#006B3C' : (s > 0 ? '#88E09D' : '#E0E0E0'),
                                    }} />
                                </TouchableOpacity>
                            );
                        })}
                    </View>
                    {/* Date labels */}
                    <View style={{ flexDirection: 'row', marginTop: 5, gap: 3 }}>
                        {last7.map((isoDate) => {
                            const sel = isoDate === currentISO;
                            return (
                                <Text key={isoDate} style={{
                                    flex: 1, textAlign: 'center', fontSize: 9,
                                    color: sel ? '#006B3C' : '#AAA',
                                    fontWeight: sel ? '700' : '400',
                                }}>
                                    {formatShort(isoDate)}
                                </Text>
                            );
                        })}
                    </View>

                    {calories > 0 && (
                        <View style={[S.rowBetween, { marginTop: 10 }]}>
                            <Text style={S.subText}>Calo đã tiêu hôm nay</Text>
                            <Text style={{ fontWeight: 'bold', color: '#D93025' }}>{calories} kcal</Text>
                        </View>
                    )}
                </View>

                {/* ── 3. Nhịp tim ── */}
                <View style={S.card}>
                    <View style={S.cardHeaderRow}>
                        <Text style={S.cardHeaderTitle}>Nhịp Tim</Text>
                        <MaterialCommunityIcons name="heart" size={22} color="#D93025" />
                    </View>
                    {loadingDetail ? (
                        <ActivityIndicator size="small" color="#D93025" style={{ marginVertical: 12 }} />
                    ) : hrAvg ? (
                        <>
                            <Text style={S.bigValue}>
                                {hrAvg} <Text style={S.unit}>bpm</Text>
                            </Text>
                            <Text style={S.subText}>Nhịp trung bình</Text>
                            {hrMax && (
                                <>
                                    <View style={S.divider} />
                                    <View style={S.rowBetween}>
                                        <Text style={S.subText}>Nhịp tối đa</Text>
                                        <Text style={S.rangeValue}>{hrMax} bpm</Text>
                                    </View>
                                </>
                            )}
                        </>
                    ) : (
                        <Text style={[S.subText, { marginVertical: 12, textAlign: 'center', fontStyle: 'italic' }]}>
                            Chưa có dữ liệu nhịp tim
                        </Text>
                    )}
                </View>

                {/* ── 4. Giấc ngủ ── */}
                <View style={S.card}>
                    <View style={S.cardHeaderRow}>
                        <Text style={S.cardHeaderTitle}>Giấc Ngủ</Text>
                        <MaterialCommunityIcons name="moon-waning-crescent" size={22} color="#5C6BC0" />
                    </View>
                    {sleepHours ? (
                        <>
                            <View style={S.sleepRow}>
                                <Text style={S.bigValue}>{sleepText(sleepHours)}</Text>
                                <View style={[
                                    S.badgeGood,
                                    sleepHours < 6
                                        ? { backgroundColor: '#FFCDD2' }
                                        : sleepHours < 7
                                            ? { backgroundColor: '#FFF9C4' }
                                            : { backgroundColor: '#C8E6C9' },
                                ]}>
                                    <Text style={[
                                        S.badgeText,
                                        sleepHours < 6
                                            ? { color: '#C62828' }
                                            : sleepHours < 7
                                                ? { color: '#F57F17' }
                                                : { color: '#2E7D32' },
                                    ]}>
                                        {sleepHours >= 7 ? 'Tốt' : sleepHours >= 6 ? 'Đủ' : 'Thiếu'}
                                    </Text>
                                </View>
                            </View>
                            <View style={{ height: 8, backgroundColor: '#E8EAF6', borderRadius: 4, overflow: 'hidden', marginBottom: 8 }}>
                                <View style={{
                                    height: '100%',
                                    width: `${Math.min((sleepHours / 8) * 100, 100)}%`,
                                    backgroundColor: sleepHours >= 7 ? '#5C6BC0' : sleepHours >= 6 ? '#9FA8DA' : '#EF9A9A',
                                    borderRadius: 4,
                                }} />
                            </View>
                            <View style={S.rowBetween}>
                                <Text style={S.subText}>Mục tiêu 8 tiếng</Text>
                                <Text style={S.rangeValue}>{Math.min(Math.round((sleepHours / 8) * 100), 100)}%</Text>
                            </View>
                        </>
                    ) : (
                        <Text style={[S.subText, { marginVertical: 12, textAlign: 'center', fontStyle: 'italic' }]}>
                            Chưa có dữ liệu giấc ngủ
                        </Text>
                    )}
                </View>

            </ScrollView>
        </SafeAreaView>
    );
};

export default HealthHistory;
