import React, { useState, useEffect, useContext, useCallback } from 'react';
import { View, Text, TouchableOpacity, RefreshControl } from 'react-native';
import Animated from 'react-native-reanimated';
import { Card, Button, Chip, TextInput, Switch, ActivityIndicator } from 'react-native-paper';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useRoute } from '@react-navigation/native';
import Header from '../../components/Header';
import SafeScreen from '../../components/SafeScreen';
import useHideOnScroll from '../../hooks/useHideOnScroll';
import { authApis, endpoints } from '../../configs/Apis';
import { MyUserContext } from '../../configs/Contexts';
import S from './Style';

const TYPE_META = {
    water:   { label: 'Nước',      icon: 'water',         color: '#E0F2FE', iconColor: '#1976D2' },
    workout: { label: 'Tập luyện', icon: 'weight-lifter', color: '#FEE2E2', iconColor: '#D32F2F' },
    rest:    { label: 'Nghỉ ngơi', icon: 'sleep',         color: '#F0FDF4', iconColor: '#2E7D32' },
    custom:  { label: 'Tùy chỉnh', icon: 'bell-outline',  color: '#FFF7ED', iconColor: '#F57C00' },
};

const DAY_KEYS   = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const DAY_LABELS = { Mon: 'T2', Tue: 'T3', Wed: 'T4', Thu: 'T5', Fri: 'T6', Sat: 'T7', Sun: 'CN' };

const parseDays = (str) => {
    if (!str) return '';
    return str.split(',').map(d => DAY_LABELS[d] || d).join(' · ');
};

const Reminders = () => {
    const [{ token }] = useContext(MyUserContext);
    const { headerStyle, onScroll } = useHideOnScroll();
    const route = useRoute();
    // Expert mode: clientUser = { id, full_name, email, avatar, ... }
    const clientUser = route.params?.clientUser ?? null;

    const [reminders,    setReminders]    = useState([]);
    const [loading,      setLoading]      = useState(false);
    const [refreshing,   setRefreshing]   = useState(false);
    const [formVisible,  setFormVisible]  = useState(false);
    const [newType,      setNewType]      = useState('water');
    const [newTitle,     setNewTitle]     = useState('');
    const [newTime,      setNewTime]      = useState('08:00');
    const [newDays,      setNewDays]      = useState([]);
    const [saving,       setSaving]       = useState(false);

    useEffect(() => { loadReminders(); }, [clientUser]);

    const onRefresh = useCallback(async () => {
        setRefreshing(true);
        await loadReminders();
        setRefreshing(false);
    }, [clientUser]);

    const loadReminders = async () => {
        setLoading(true);
        try {
            // Expert mode: lọc reminders của client cụ thể
            const url = clientUser
                ? `${endpoints['reminders']}?user_id=${clientUser.id}`
                : endpoints['reminders'];
            const res = await authApis(token).get(url);
            setReminders(res.data.results || res.data);
        } catch (ex) { console.error(ex); }
        finally { setLoading(false); }
    };

    // Cập nhật ngay local, sau đó đồng bộ lên server (optimistic update)
    const toggleReminder = async (item) => {
        setReminders(prev => prev.map(r => r.id === item.id ? { ...r, active: !r.active } : r));
        try {
            await authApis(token).patch(endpoints['reminder_detail'](item.id), { active: !item.active });
        } catch (ex) {
            setReminders(prev => prev.map(r => r.id === item.id ? { ...r, active: item.active } : r));
        }
    };

    const deleteReminder = async (id) => {
        try {
            await authApis(token).delete(endpoints['reminder_detail'](id));
            setReminders(prev => prev.filter(r => r.id !== id));
        } catch (ex) { console.error(ex); }
    };

    const toggleDay = (day) =>
        setNewDays(prev => prev.includes(day) ? prev.filter(d => d !== day) : [...prev, day]);

    const createReminder = async () => {
        if (!newTitle.trim()) { alert('Nhập tiêu đề nhắc nhở!'); return; }
        if (!/^\d{2}:\d{2}$/.test(newTime)) { alert('Giờ phải đúng định dạng HH:MM (vd: 08:00)'); return; }

        setSaving(true);
        try {
            const payload = {
                type:        newType,
                title:       newTitle.trim(),
                remind_time: newTime + ':00',
                repeat_days: newDays.length ? newDays.join(',') : null,
            };
            // Expert tạo nhắc nhở cho client
            if (clientUser) payload.user_id = clientUser.id;

            const res = await authApis(token).post(endpoints['reminders'], payload);
            setReminders(prev => [res.data, ...prev]);
            setNewTitle(''); setNewTime('08:00'); setNewDays([]); setNewType('water');
            setFormVisible(false);
        } catch (ex) {
            console.error(ex);
            alert('Tạo nhắc nhở thất bại!');
        } finally {
            setSaving(false);
        }
    };

    return (
        <SafeScreen>
            <Header headerStyle={headerStyle} />
            <Animated.ScrollView
                showsVerticalScrollIndicator={false}
                contentContainerStyle={S.scrollContent}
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
            >
                <Text style={S.pageTitle}>Nhắc Nhở</Text>
                <Text style={S.subTitle}>Duy trì lịch trình theo mục tiêu sức khỏe hàng ngày.</Text>

                {/* Banner expert mode */}
                {clientUser && (
                    <View style={{
                        flexDirection: 'row', alignItems: 'center',
                        backgroundColor: '#E3F2FD', borderRadius: 10,
                        padding: 10, marginBottom: 8,
                    }}>
                        <MaterialCommunityIcons name="account-supervisor-outline" size={18} color="#1976D2" />
                        <Text style={{ color: '#1565C0', fontSize: 13, marginLeft: 8, flex: 1 }}>
                            Đang thiết kế nhắc nhở cho{' '}
                            <Text style={{ fontWeight: '700' }}>
                                {clientUser.full_name || clientUser.email}
                            </Text>
                        </Text>
                    </View>
                )}

                <Button
                    mode="contained"
                    icon={formVisible ? 'minus' : 'plus'}
                    style={{ marginVertical: 12 }}
                    contentStyle={{ height: 46 }}
                    onPress={() => setFormVisible(v => !v)}
                >
                    {formVisible ? 'Đóng' : 'Nhắc Nhở Mới'}
                </Button>

                {/* --- Form tạo mới --- */}
                {formVisible && (
                    <Card style={{ marginBottom: 16 }}>
                        <Card.Content>
                            <Text style={S.sectionTitle}>Tạo Nhắc Nhở</Text>

                            <Text style={S.label}>Loại</Text>
                            <View style={S.chipRow}>
                                {Object.entries(TYPE_META).map(([key, meta]) => {
                                    const isSelected = newType === key;
                                    return (
                                        <Chip
                                            key={key}
                                            onPress={() => setNewType(key)}
                                            icon={isSelected ? 'check-circle' : meta.icon}
                                            style={[
                                                S.typeChip,
                                                isSelected && { backgroundColor: meta.color, borderColor: meta.iconColor, borderWidth: 1.5 },
                                            ]}
                                            textStyle={isSelected ? { color: meta.iconColor, fontWeight: 'bold' } : { color: '#555' }}
                                        >
                                            {meta.label}
                                        </Chip>
                                    );
                                })}
                            </View>

                            <TextInput
                                label="Tiêu Đề"
                                value={newTitle}
                                onChangeText={setNewTitle}
                                placeholder="vd. Uống một ly nước"
                                mode="outlined"
                                style={{ backgroundColor: '#FFF', marginBottom: 12 }}
                            />

                            <TextInput
                                label="Giờ Nhắc (HH:MM)"
                                value={newTime}
                                onChangeText={setNewTime}
                                placeholder="08:00"
                                keyboardType="numbers-and-punctuation"
                                mode="outlined"
                                style={{ backgroundColor: '#FFF', marginBottom: 12 }}
                            />

                            <Text style={S.label}>Lặp lại (tùy chọn)</Text>
                            <View style={S.chipRow}>
                                {DAY_KEYS.map(day => (
                                    <Chip
                                        key={day}
                                        selected={newDays.includes(day)}
                                        onPress={() => toggleDay(day)}
                                        style={{ marginRight: 6, marginBottom: 8 }}
                                        compact
                                    >
                                        {DAY_LABELS[day]}
                                    </Chip>
                                ))}
                            </View>

                            <Button
                                mode="contained"
                                onPress={createReminder}
                                loading={saving}
                                disabled={saving}
                                contentStyle={{ height: 46 }}
                            >
                                Lưu Nhắc Nhở
                            </Button>
                        </Card.Content>
                    </Card>
                )}

                {/* --- Danh sách --- */}
                <Text style={S.sectionTitle}>Nhắc Nhở Đang Hoạt Động</Text>

                {loading ? (
                    <ActivityIndicator animating style={{ marginTop: 24 }} />
                ) : reminders.length === 0 ? (
                    <Card style={{ marginBottom: 12 }}>
                        <Card.Content style={{ alignItems: 'center', paddingVertical: 32 }}>
                            <MaterialCommunityIcons name="bell-off-outline" size={48} color="#CCC" />
                            <Text style={{ color: '#999', marginTop: 12 }}>Chưa có nhắc nhở nào</Text>
                        </Card.Content>
                    </Card>
                ) : (
                    reminders.map(item => {
                        const meta = TYPE_META[item.type] || TYPE_META.custom;
                        return (
                            <Card key={item.id} style={[{ marginBottom: 12 }, !item.active && { opacity: 0.5 }]}>
                                <Card.Content style={{ flexDirection: 'row', alignItems: 'center' }}>
                                    <View style={[S.iconContainer, { backgroundColor: meta.color }]}>
                                        <MaterialCommunityIcons name={meta.icon} size={24} color={meta.iconColor} />
                                    </View>
                                    <View style={S.reminderInfo}>
                                        <Text style={S.reminderName}>{item.title}</Text>
                                        <Text style={S.reminderTime}>{item.remind_time?.slice(0, 5)}</Text>
                                        {item.repeat_days ? (
                                            <Text style={S.reminderDays}>{parseDays(item.repeat_days)}</Text>
                                        ) : null}
                                    </View>
                                    <Switch
                                        value={item.active}
                                        onValueChange={() => toggleReminder(item)}
                                    />
                                    <TouchableOpacity onPress={() => deleteReminder(item.id)} style={{ marginLeft: 10 }}>
                                        <MaterialCommunityIcons name="trash-can-outline" size={20} color="#D32F2F" />
                                    </TouchableOpacity>
                                </Card.Content>
                            </Card>
                        );
                    })
                )}

                <View style={{ height: 40 }} />
            </Animated.ScrollView>
        </SafeScreen>
    );
};

export default Reminders;
