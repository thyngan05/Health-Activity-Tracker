import React, { useState, useEffect, useContext, useCallback } from 'react';
import { View, Text, RefreshControl } from 'react-native';
import Animated from 'react-native-reanimated';
import { Card, Button, Avatar, Chip, ActivityIndicator, Divider } from 'react-native-paper';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import Header from '../../components/Header';
import SafeScreen from '../../components/SafeScreen';
import useHideOnScroll from '../../hooks/useHideOnScroll';
import { authApis, endpoints } from '../../configs/Apis';
import { MyUserContext } from '../../configs/Contexts';

const ExpertDashboard = () => {
    const navigation = useNavigation();
    const [{ token }] = useContext(MyUserContext);
    const { headerStyle, onScroll } = useHideOnScroll();
    const [connections,   setConnections]   = useState([]);
    const [expertProfile, setExpertProfile] = useState(null);
    const [loading,    setLoading]    = useState(false);
    const [refreshing, setRefreshing] = useState(false);
    const [updating,   setUpdating]   = useState(null);

    const loadData = async () => {
        setLoading(true);
        try {
            const [connRes, profileRes] = await Promise.all([
                authApis(token).get(endpoints['connections']),
                authApis(token).get(endpoints['expert_me']),
            ]);
            setConnections(connRes.data.results || connRes.data);
            setExpertProfile(profileRes.data);
        } catch (ex) { console.error(ex); }
        finally { setLoading(false); }
    };

    useEffect(() => { loadData(); }, []);

    const onRefresh = useCallback(async () => {
        setRefreshing(true);
        await loadData();
        setRefreshing(false);
    }, []);

    const updateStatus = async (connId, newStatus) => {
        setUpdating(connId + newStatus);
        try {
            await authApis(token).patch(endpoints['connection_detail'](connId), { status: newStatus });
            setConnections(prev =>
                newStatus === 'ended'
                    ? prev.filter(c => c.id !== connId)
                    : prev.map(c => c.id === connId ? { ...c, status: newStatus } : c)
            );
        } catch (ex) { console.error(ex); }
        finally { setUpdating(null); }
    };

    const pending = connections.filter(c => c.status === 'pending');
    const active  = connections.filter(c => c.status === 'active');

    return (
        <SafeScreen>
            <Header headerStyle={headerStyle} />
            <Animated.ScrollView
                showsVerticalScrollIndicator={false}
                contentContainerStyle={{ padding: 16, paddingTop: 80 }}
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
                {/* Expert profile card */}
                {expertProfile && (
                    <Card style={{ marginBottom: 20, elevation: 2 }}>
                        <Card.Content style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
                            <Avatar.Image
                                source={{ uri: expertProfile.user?.avatar || `https://i.pravatar.cc/150?u=${expertProfile.id}` }}
                                size={64}
                                style={{ borderWidth: 2, borderColor: '#006B3C' }}
                            />
                            <View style={{ flex: 1 }}>
                                <Text style={{ fontSize: 17, fontWeight: '700', color: '#1A1A1A' }}>
                                    {expertProfile.user?.full_name || expertProfile.user?.username}
                                </Text>
                                {expertProfile.specialty ? (
                                    <Text style={{ fontSize: 13, color: '#006B3C', fontWeight: '500', marginTop: 2 }}>
                                        {expertProfile.specialty}
                                    </Text>
                                ) : null}
                                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 6 }}>
                                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 3 }}>
                                        <MaterialCommunityIcons name="star" size={14} color="#FFB800" />
                                        <Text style={{ fontSize: 12, color: '#555' }}>{expertProfile.rating}</Text>
                                    </View>
                                    <Divider style={{ width: 1, height: 12 }} />
                                    <Text style={{ fontSize: 12, color: '#555' }}>
                                        {expertProfile.years_experience} năm KN
                                    </Text>
                                    <Divider style={{ width: 1, height: 12 }} />
                                    <Chip
                                        compact
                                        style={{ backgroundColor: expertProfile.is_available ? '#E8F5E9' : '#FFF3E0', height: 22 }}
                                        textStyle={{ fontSize: 10, color: expertProfile.is_available ? '#2E7D32' : '#F57C00' }}
                                    >
                                        {expertProfile.is_available ? 'Sẵn sàng' : 'Bận'}
                                    </Chip>
                                </View>
                            </View>
                        </Card.Content>
                    </Card>
                )}

                <Text style={{ fontSize: 22, fontWeight: '700', color: '#1A1A1A', marginBottom: 4 }}>
                    Dashboard Chuyên Gia
                </Text>
                <Text style={{ color: '#757575', marginBottom: 20 }}>
                    Quản lý kết nối và tư vấn
                </Text>

                {loading ? (
                    <ActivityIndicator animating style={{ marginTop: 40 }} />
                ) : (
                    <View>
                        <Text style={{ fontSize: 16, fontWeight: '600', color: '#1A1A1A', marginBottom: 12 }}>
                            Yêu Cầu Kết Nối ({pending.length})
                        </Text>

                        {pending.length === 0 ? (
                            <Card style={{ marginBottom: 20 }}>
                                <Card.Content>
                                    <Text style={{ color: '#757575', textAlign: 'center', paddingVertical: 12 }}>
                                        Không có yêu cầu mới
                                    </Text>
                                </Card.Content>
                            </Card>
                        ) : pending.map(conn => (
                            <Card key={conn.id} style={{ marginBottom: 12 }}>
                                <Card.Content style={{ flexDirection: 'row', alignItems: 'center' }}>
                                    <Avatar.Image
                                        source={{ uri: conn.user?.avatar || `https://i.pravatar.cc/150?u=${conn.user?.id}` }}
                                        size={50}
                                    />
                                    <View style={{ marginLeft: 12, flex: 1 }}>
                                        <Text style={{ fontWeight: '600', fontSize: 15, color: '#1A1A1A' }}>
                                            {conn.user?.full_name || 'Người dùng'}
                                        </Text>
                                        {conn.note ? (
                                            <Text style={{ color: '#757575', fontSize: 13, marginTop: 2 }} numberOfLines={2}>
                                                {conn.note}
                                            </Text>
                                        ) : null}
                                    </View>
                                </Card.Content>
                                <View style={{ flexDirection: 'row', padding: 8, paddingTop: 0 }}>
                                    <Button
                                        mode="outlined"
                                        textColor="#C62828"
                                        onPress={() => updateStatus(conn.id, 'ended')}
                                        disabled={!!updating}
                                        loading={updating === conn.id + 'ended'}
                                        style={{ flex: 1, marginRight: 6 }}
                                    >
                                        Từ Chối
                                    </Button>
                                    <Button
                                        mode="contained"
                                        onPress={() => updateStatus(conn.id, 'active')}
                                        disabled={!!updating}
                                        loading={updating === conn.id + 'active'}
                                        style={{ flex: 1 }}
                                    >
                                        Chấp Nhận
                                    </Button>
                                </View>
                            </Card>
                        ))}

                        <Text style={{ fontSize: 16, fontWeight: '600', color: '#1A1A1A', marginBottom: 12, marginTop: 8 }}>
                            Đang Tư Vấn ({active.length})
                        </Text>

                        {active.length === 0 ? (
                            <Card>
                                <Card.Content>
                                    <Text style={{ color: '#757575', textAlign: 'center', paddingVertical: 12 }}>
                                        Chưa có kết nối nào
                                    </Text>
                                </Card.Content>
                            </Card>
                        ) : active.map(conn => (
                            <Card key={conn.id} style={{ marginBottom: 12 }}>
                                <Card.Content style={{ flexDirection: 'row', alignItems: 'center' }}>
                                    <Avatar.Image
                                        source={{ uri: conn.user?.avatar || `https://i.pravatar.cc/150?u=${conn.user?.id}` }}
                                        size={50}
                                    />
                                    <View style={{ marginLeft: 12, flex: 1 }}>
                                        <Text style={{ fontWeight: '600', fontSize: 15, color: '#1A1A1A' }}>
                                            {conn.user?.full_name || 'Người dùng'}
                                        </Text>
                                        <Chip
                                            style={{ marginTop: 4, alignSelf: 'flex-start', backgroundColor: '#E8F5E9' }}
                                            textStyle={{ color: '#2E7D32', fontSize: 11 }}
                                        >
                                            Đang kết nối
                                        </Chip>
                                    </View>
                                </Card.Content>

                                {/* Hàng 1: Chat + Kết Thúc */}
                                <View style={{ flexDirection: 'row', paddingHorizontal: 8, paddingBottom: 4 }}>
                                    <Button
                                        mode="contained"
                                        icon="chat-outline"
                                        onPress={() => navigation.navigate('Chat', {
                                            connectionId: conn.id,
                                            expertName:   conn.user?.full_name,
                                            expertAvatar: conn.user?.avatar,
                                        })}
                                        style={{ flex: 1, marginRight: 6 }}
                                    >
                                        Chat
                                    </Button>
                                    <Button
                                        mode="outlined"
                                        textColor="#C62828"
                                        onPress={() => updateStatus(conn.id, 'ended')}
                                        disabled={!!updating}
                                        loading={updating === conn.id + 'ended'}
                                        style={{ flex: 1 }}
                                    >
                                        Kết Thúc
                                    </Button>
                                </View>

                                {/* Hàng 2: Lịch tập + Thực đơn */}
                                <View style={{ flexDirection: 'row', paddingHorizontal: 8, paddingBottom: 4 }}>
                                    <Button
                                        mode="outlined"
                                        icon="dumbbell"
                                        textColor="#006B3C"
                                        style={{ flex: 1, marginRight: 6, borderColor: '#006B3C' }}
                                        onPress={() => navigation.navigate('WorkoutList', {
                                            preselectedClient: conn,
                                        })}
                                    >
                                        Lịch Tập
                                    </Button>
                                    <Button
                                        mode="outlined"
                                        icon="food-apple-outline"
                                        textColor="#006B3C"
                                        style={{ flex: 1, borderColor: '#006B3C' }}
                                        onPress={() => navigation.navigate('NutritionPlans', {
                                            preselectedClient: conn,
                                        })}
                                    >
                                        Thực Đơn
                                    </Button>
                                </View>

                                {/* Hàng 3: Nhắc nhở + Thống kê */}
                                <View style={{ flexDirection: 'row', paddingHorizontal: 8, paddingBottom: 8 }}>
                                    <Button
                                        mode="outlined"
                                        icon="bell-outline"
                                        textColor="#1976D2"
                                        style={{ flex: 1, marginRight: 6, borderColor: '#1976D2' }}
                                        onPress={() => navigation.navigate('Reminders', {
                                            clientUser: conn.user,
                                        })}
                                    >
                                        Nhắc Nhở
                                    </Button>
                                    <Button
                                        mode="outlined"
                                        icon="chart-bar"
                                        textColor="#7B1FA2"
                                        style={{ flex: 1, borderColor: '#7B1FA2' }}
                                        onPress={() => navigation.navigate('Statistics', {
                                            connection: conn,
                                        })}
                                    >
                                        Thống Kê
                                    </Button>
                                </View>
                            </Card>
                        ))}
                    </View>
                )}
            </Animated.ScrollView>
        </SafeScreen>
    );
};

export default ExpertDashboard;
