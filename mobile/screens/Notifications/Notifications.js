import React, { useState, useEffect, useCallback, useContext } from 'react';
import {
    View, Text, FlatList, TouchableOpacity,
    RefreshControl, ActivityIndicator as RNActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button, ActivityIndicator } from 'react-native-paper';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { MyUserContext } from '../../configs/Contexts';
import { authApis, endpoints } from '../../configs/Apis';
import G from '../../styles/Styles';
import S from './Style';

/* ── Helpers ── */
const formatTime = (isoStr) => {
    if (!isoStr) return '';
    const d = new Date(isoStr);
    const now = new Date();
    const diffMins = Math.floor((now - d) / 60000);
    const diffHours = Math.floor(diffMins / 60);
    const diffDays = Math.floor(diffHours / 24);
    if (diffMins < 1)  return 'Vừa xong';
    if (diffMins < 60) return `${diffMins} phút trước`;
    if (diffHours < 24) return `${diffHours} giờ trước`;
    if (diffDays < 7)  return `${diffDays} ngày trước`;
    return d.toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' });
};

/* ── Type config ── */
const TYPE_META = {
    reminder:  { icon: 'bell-ring',    color: '#FF8F00', bg: '#FFF8E1', label: 'Nhắc Nhở'   },
    system:    { icon: 'information',  color: '#1565C0', bg: '#E3F2FD', label: 'Hệ Thống'   },
    expert:    { icon: 'account-star', color: '#6A1B9A', bg: '#F3E5F5', label: 'Chuyên Gia' },
    workout:   { icon: 'dumbbell',     color: '#2E7D32', bg: '#E8F5E9', label: 'Tập Luyện'  },
    nutrition: { icon: 'food-apple',   color: '#BF360C', bg: '#FBE9E7', label: 'Dinh Dưỡng' },
};

/* ─────────────────────────────────────────────── */
const Notifications = () => {
    const navigation = useNavigation();
    const [{ token }] = useContext(MyUserContext);

    const [notifications, setNotifications] = useState([]);
    const [nextUrl,       setNextUrl]       = useState(null);
    const [loading,       setLoading]       = useState(true);
    const [loadingMore,   setLoadingMore]   = useState(false);
    const [refreshing,    setRefreshing]    = useState(false);
    const [filter,        setFilter]        = useState('all');   // 'all' | 'unread'
    const [expanded,      setExpanded]      = useState(null);    // id đang mở
    const [detailMap,     setDetailMap]     = useState({});      // id → body
    const [markingAll,    setMarkingAll]    = useState(false);

    /* ── Load list ── */
    const load = useCallback(async (reset = true) => {
        try {
            if (reset) setLoading(true);
            const url = filter === 'unread'
                ? `${endpoints['notifications']}?is_read=false`
                : endpoints['notifications'];
            const res = await authApis(token).get(url);
            const data = res.data.results ?? res.data;
            setNotifications(reset ? data : (prev) => [...prev, ...data]);
            setNextUrl(res.data.next ?? null);
        } catch (e) {
            console.error('load notifications', e);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, [token, filter]);

    useEffect(() => { load(true); }, [filter]);

    useFocusEffect(useCallback(() => {
        authApis(token).post(endpoints['notifications_mark_all_read']).catch(() => {});
        setNotifications((prev) => prev.map((n) => ({ ...n, is_read: true })));
    }, [token]));

    /* ── Load more ── */
    const loadMore = async () => {
        if (!nextUrl || loadingMore) return;
        try {
            setLoadingMore(true);
            const res = await authApis(token).get(nextUrl);
            const data = res.data.results ?? res.data;
            setNotifications((prev) => [...prev, ...data]);
            setNextUrl(res.data.next ?? null);
        } catch (e) {
            console.error('loadMore', e);
        } finally {
            setLoadingMore(false);
        }
    };

    /* ── Mark single as read ── */
    const markRead = async (id) => {
        try {
            await authApis(token).patch(endpoints['notification_detail'](id));
            setNotifications((prev) =>
                prev.map((n) => (n.id === id ? { ...n, is_read: true } : n))
            );
        } catch (e) {
            console.error('markRead', e);
        }
    };

    /* ── Mark all read ── */
    const markAllRead = async () => {
        try {
            setMarkingAll(true);
            await authApis(token).post(endpoints['notifications_mark_all_read']);
            setNotifications((prev) => prev.map((n) => ({ ...n, is_read: true })));
        } catch (e) {
            console.error('markAllRead', e);
        } finally {
            setMarkingAll(false);
        }
    };

    /* ── Tap notification — expand + fetch body + mark read ── */
    const onPress = async (item) => {
        if (expanded === item.id) { setExpanded(null); return; }
        setExpanded(item.id);
        if (!item.is_read) markRead(item.id);
        if (!detailMap[item.id]) {
            try {
                const res = await authApis(token).get(endpoints['notification_detail'](item.id));
                setDetailMap((prev) => ({ ...prev, [item.id]: res.data.body }));
            } catch (e) {
                setDetailMap((prev) => ({ ...prev, [item.id]: '(Không tải được nội dung)' }));
            }
        }
    };

    /* ── Unread count ── */
    const unreadCount = notifications.filter((n) => !n.is_read).length;

    /* ── Render item ── */
    const renderItem = ({ item }) => {
        const meta = TYPE_META[item.type] || TYPE_META['system'];
        const isOpen = expanded === item.id;
        return (
            <TouchableOpacity
                style={[S.notifCard, !item.is_read && S.notifCardUnread]}
                onPress={() => onPress(item)}
                activeOpacity={0.85}
            >
                <View style={S.notifRow}>
                    {/* Icon */}
                    <View style={[S.iconWrap, { backgroundColor: meta.bg }]}>
                        <MaterialCommunityIcons name={meta.icon} size={22} color={meta.color} />
                    </View>

                    {/* Content */}
                    <View style={S.notifContent}>
                        <View style={S.notifTitleRow}>
                            <Text style={[S.notifTitle, !item.is_read && S.notifTitleBold]} numberOfLines={isOpen ? 0 : 1}>
                                {item.title}
                            </Text>
                            {!item.is_read && <View style={S.unreadDot} />}
                        </View>
                        <View style={S.notifMeta}>
                            <View style={[S.typeBadge, { backgroundColor: meta.bg }]}>
                                <Text style={[S.typeBadgeText, { color: meta.color }]}>{meta.label}</Text>
                            </View>
                            <Text style={S.timeText}>{formatTime(item.created_date)}</Text>
                        </View>
                    </View>

                    {/* Chevron */}
                    <MaterialCommunityIcons
                        name={isOpen ? 'chevron-up' : 'chevron-down'}
                        size={20} color="#AAA"
                    />
                </View>

                {/* Body khi mở */}
                {isOpen && (
                    <View style={S.bodyWrap}>
                        {detailMap[item.id] === undefined ? (
                            <RNActivityIndicator size="small" color="#006B3C" />
                        ) : (
                            <Text style={S.bodyText}>{detailMap[item.id]}</Text>
                        )}
                    </View>
                )}
            </TouchableOpacity>
        );
    };

    /* ── Loading full ── */
    if (loading) {
        return (
            <SafeAreaView style={[G.safeArea, { justifyContent: 'center', alignItems: 'center' }]}>
                <ActivityIndicator size="large" color="#006B3C" />
                <Text style={{ marginTop: 12, color: '#666' }}>Đang tải thông báo...</Text>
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
                <Text style={S.headerTitle}>Thông Báo</Text>
                <Button
                    mode="text"
                    compact
                    loading={markingAll}
                    disabled={markingAll || unreadCount === 0}
                    onPress={markAllRead}
                    labelStyle={{ fontSize: 12, color: unreadCount > 0 ? '#006B3C' : '#CCC' }}
                >
                    Đọc tất cả
                </Button>
            </View>

            {/* ── Filter tabs ── */}
            <View style={S.filterRow}>
                {[
                    { key: 'all',    label: 'Tất Cả' },
                    { key: 'unread', label: 'Chưa Đọc' },
                ].map(({ key, label }) => (
                    <TouchableOpacity
                        key={key}
                        style={[S.filterTab, filter === key && S.filterTabActive]}
                        onPress={() => setFilter(key)}
                    >
                        <Text style={[S.filterTabText, filter === key && S.filterTabTextActive]}>
                            {label}
                            {key === 'unread' && unreadCount > 0 ? `  (${unreadCount})` : ''}
                        </Text>
                    </TouchableOpacity>
                ))}
            </View>

            {/* ── List ── */}
            <FlatList
                data={notifications}
                keyExtractor={(item) => String(item.id)}
                renderItem={renderItem}
                contentContainerStyle={notifications.length === 0 ? S.emptyContainer : { padding: 16, paddingBottom: 40 }}
                refreshControl={
                    <RefreshControl
                        refreshing={refreshing}
                        onRefresh={() => { setRefreshing(true); load(true); }}
                        colors={['#006B3C']}
                    />
                }
                onEndReached={loadMore}
                onEndReachedThreshold={0.3}
                ListFooterComponent={loadingMore ? <ActivityIndicator style={{ marginVertical: 16 }} color="#006B3C" /> : null}
                ListEmptyComponent={
                    <View style={S.emptyState}>
                        <MaterialCommunityIcons name="bell-off-outline" size={64} color="#DDD" />
                        <Text style={S.emptyTitle}>
                            {filter === 'unread' ? 'Không có thông báo chưa đọc' : 'Chưa có thông báo'}
                        </Text>
                        <Text style={S.emptyDesc}>Các thông báo sẽ hiển thị tại đây</Text>
                    </View>
                }
            />
        </SafeAreaView>
    );
};

export default Notifications;
