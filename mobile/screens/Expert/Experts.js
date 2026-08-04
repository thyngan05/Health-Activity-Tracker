import React, { useState, useEffect, useContext, useCallback } from 'react';
import { View, Text, ScrollView, RefreshControl } from 'react-native';
import Animated from 'react-native-reanimated';
import { Searchbar, Chip, Card, Avatar, Button, ActivityIndicator } from 'react-native-paper';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import Header from '../../components/Header';
import SafeScreen from '../../components/SafeScreen';
import useHideOnScroll from '../../hooks/useHideOnScroll';
import Apis, { authApis, endpoints } from '../../configs/Apis';
import { MyUserContext } from '../../configs/Contexts';
import S from './Style';

const CATEGORIES = ['Tất Cả', 'Dinh Dưỡng', 'HLV Cá Nhân', 'Vật Lý Trị Liệu', 'Sức Khỏe Tâm Thần'];

const Experts = () => {
    const navigation = useNavigation();
    const [{ token }] = useContext(MyUserContext);
    const { headerStyle, onScroll } = useHideOnScroll();

    const [experts, setExperts]       = useState([]);
    const [connMap, setConnMap]       = useState({});
    const [connecting, setConnecting] = useState(null);
    const [loading, setLoading]       = useState(false);
    const [refreshing, setRefreshing] = useState(false);
    const [query, setQuery]           = useState('');
    const [selectedCat, setSelectedCat] = useState(0);

    useEffect(() => {
        if (token)
            loadConnections();
    }, []);

    useEffect(() => {
        const timer = setTimeout(() => loadExperts(), query ? 500 : 0);
        return () => clearTimeout(timer);
    }, [query, selectedCat]);

    const loadExperts = async () => {
        setLoading(true);
        try {
            const params = new URLSearchParams();
            if (query.trim())
                params.append('q', query.trim());
            if (selectedCat > 0)
                params.append('specialty', CATEGORIES[selectedCat]);
            const url = `${endpoints['experts']}${params.toString() ? '?' + params.toString() : ''}`;
            const res = await Apis.get(url);
            setExperts(res.data.results || res.data);
        } catch (ex) { console.error(ex); }
        finally { setLoading(false); }
    };

    const loadConnections = async () => {
        try {
            const res = await authApis(token).get(endpoints['connections']);
            const map = {};
            (res.data.results || res.data).forEach(c => {
                if (c.status !== 'ended')
                map[c.expert] = { id: c.id, status: c.status };
            });
            setConnMap(map);
        } catch (ex) { console.error(ex); }
    };

    const onRefresh = useCallback(async () => {
        setRefreshing(true);
        await Promise.all([loadExperts(), token ? loadConnections() : Promise.resolve()]);
        setRefreshing(false);
    }, [query, token]);

    const handleConnect = async (expertId) => {
        setConnecting(expertId);
        try {
            const res = await authApis(token).post(endpoints['expert_connect'](expertId), {});
            setConnMap(prev => ({ ...prev, [expertId]: { id: res.data.id, status: res.data.status } }));
        } catch (ex) { console.error(ex); }
        finally { setConnecting(null); }
    };

    const renderButtons = (item) => {
        const conn = connMap[item.id];

        const profileBtn = (
            <Button
                mode="outlined"
                onPress={() => navigation.navigate('ExpertProfile', {
                    expertId: item.id,
                    expertData: {
                        name:        item.user?.full_name,
                        role:        item.specialty,
                        avatar:      item.user?.avatar,
                        rating:      item.rating,
                        bio:         item.bio,
                        yearsExp:    item.years_experience,
                        isAvailable: item.is_available,
                    },
                    connection: connMap[item.id] || null,
                })}
                style={{ flex: 1, marginRight: 6 }}
            >
                Hồ Sơ
            </Button>
        );

        if (!conn || conn.status === 'ended') {
            return (
                <Card.Actions style={{ paddingTop: 0 }}>
                    {profileBtn}
                    <Button
                        mode="contained"
                        onPress={() => handleConnect(item.id)}
                        disabled={!!connecting}
                        loading={connecting === item.id}
                        style={{ flex: 1 }}
                    >
                        Kết Nối
                    </Button>
                </Card.Actions>
            );
        }

        if (conn.status === 'pending') {
            return (
                <Card.Actions style={{ paddingTop: 0 }}>
                    {profileBtn}
                    <Button mode="contained" disabled style={{ flex: 1, backgroundColor: '#999' }} icon="clock-outline">
                        Chờ duyệt
                    </Button>
                </Card.Actions>
            );
        }

        return (
            <Card.Actions style={{ paddingTop: 0 }}>
                {profileBtn}
                <Button
                    mode="contained"
                    icon="chat-outline"
                    onPress={() => navigation.navigate('Chat', { connectionId: conn.id, expertName: item.user?.full_name, expertAvatar: item.user?.avatar })}
                    style={{ flex: 1 }}
                >
                    Chat
                </Button>
            </Card.Actions>
        );
    };

    return (
        <SafeScreen>
            <Header headerStyle={headerStyle} />
            <Animated.ScrollView
            showsVerticalScrollIndicator={false}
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
                <View style={[S.container, { paddingTop: 70 }]}>
                    <Text style={S.mainTitle}>Tìm Chuyên Gia</Text>
                    <Text style={S.subText}>Kết nối với chuyên gia được chứng nhận để đẩy nhanh hành trình của bạn.</Text>

                    <Searchbar
                        placeholder="Tìm theo chuyên môn..."
                        value={query}
                        onChangeText={setQuery}
                        style={{ marginTop: 16, marginBottom: 4, borderRadius: 12 }}
                    />

                    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginVertical: 12 }}>
                        {CATEGORIES.map((cat, i) => (
                            <Chip
                                key={cat}
                                selected={selectedCat === i}
                                onPress={() => setSelectedCat(i)}
                                style={{ marginRight: 8 }}
                            >
                                {cat}
                            </Chip>
                        ))}
                    </ScrollView>

                    {loading ? (
                        <ActivityIndicator animating style={{ marginTop: 40 }} />
                    ) : (
                        experts.map(item => (
                            <Card key={item.id} style={{ marginBottom: 16 }}>
                                <Card.Content>
                                    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                                        <Avatar.Image
                                            source={{ uri: item.user?.avatar || 'https://i.pravatar.cc/150?img=68' }}
                                            size={60}
                                        />
                                        <View style={{ marginLeft: 12, flex: 1 }}>
                                            <Text style={S.name}>{item.user?.full_name || 'Chuyên Gia'}</Text>
                                            <Text style={S.role}>{item.specialty || 'Chuyên Gia Sức Khỏe'}</Text>
                                            <View style={S.ratingRow}>
                                                <MaterialCommunityIcons name="star" size={16} color="#FFB400" />
                                                <Text style={S.ratingText}>{item.rating} • {item.years_experience} năm KN</Text>
                                            </View>
                                        </View>
                                    </View>
                                    {item.bio ? <Text style={S.bio} numberOfLines={3}>{item.bio}</Text> : null}
                                </Card.Content>
                                {renderButtons(item)}
                            </Card>
                        ))
                    )}
                </View>
            </Animated.ScrollView>
        </SafeScreen>
    );
};

export default Experts;
