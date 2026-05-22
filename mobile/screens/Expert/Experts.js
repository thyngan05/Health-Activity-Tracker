import React, { useState, useEffect, useContext } from 'react';
import { View, Text, ScrollView, Image, TouchableOpacity, TextInput, ActivityIndicator } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import Header from '../../components/Header';
import SafeScreen from '../../components/SafeScreen';
import Apis, { authApis, endpoints } from '../../configs/Apis';
import { MyUserContext } from '../../configs/Contexts';
import S from './Style';

const CATEGORIES = ['Tất Cả', 'Dinh Dưỡng', 'HLV Cá Nhân', 'Vật Lý Trị Liệu', 'Sức Khỏe Tâm Thần'];

const Experts = () => {
    const navigation = useNavigation();
    const [{ token }] = useContext(MyUserContext);

    const [experts, setExperts]       = useState([]);
    const [connMap, setConnMap]       = useState({}); // { expertProfileId: { id, status } }
    const [connecting, setConnecting] = useState(null);
    const [loading, setLoading]       = useState(false);

    useEffect(() => {
        loadExperts();
        if (token) loadConnections();
    }, []);

    const loadExperts = async () => {
        setLoading(true);
        try {
            const res = await Apis.get(endpoints['experts']);
            setExperts(res.data.results || res.data);
        } catch (ex) {
            console.error(ex);
        } finally {
            setLoading(false);
        }
    };

    const loadConnections = async () => {
        try {
            const res = await authApis(token).get(endpoints['connections']);
            const map = {};
            (res.data.results || res.data).forEach(c => {
                if (c.status !== 'ended') map[c.expert] = { id: c.id, status: c.status };
            });
            setConnMap(map);
        } catch (ex) {
            console.error(ex);
        }
    };

    const handleConnect = async (expertId) => {
        setConnecting(expertId);
        try {
            const res = await authApis(token).post(endpoints['expert_connect'](expertId), {});
            setConnMap(prev => ({ ...prev, [expertId]: { id: res.data.id, status: res.data.status } }));
        } catch (ex) {
            console.error(ex);
        } finally {
            setConnecting(null);
        }
    };

    const renderButtons = (item) => {
        const conn = connMap[item.id];

        const profileBtn = (
            <TouchableOpacity
                style={S.btnOutline}
                onPress={() => navigation.navigate('ExpertProfile', {
                    expertData: {
                        name: item.user?.full_name,
                        role: item.specialty,
                        avatar: item.user?.avatar,
                        rating: item.rating,
                        bio: item.bio,
                    }
                })}
            >
                <Text style={S.btnTextOutline}>Hồ Sơ</Text>
            </TouchableOpacity>
        );

        // Chưa kết nối hoặc đã kết thúc
        if (!conn || conn.status === 'ended') {
            return (
                <View style={S.buttonRow}>
                    {profileBtn}
                    <TouchableOpacity
                        style={[S.btnFilled, connecting === item.id && { opacity: 0.7 }]}
                        onPress={() => handleConnect(item.id)}
                        disabled={!!connecting}
                    >
                        {connecting === item.id
                            ? <ActivityIndicator color="#FFF" size="small" />
                            : <Text style={S.btnTextFilled}>Kết Nối</Text>
                        }
                    </TouchableOpacity>
                </View>
            );
        }

        // Đã gửi yêu cầu, chờ chuyên gia chấp nhận
        if (conn.status === 'pending') {
            return (
                <View style={S.buttonRow}>
                    {profileBtn}
                    <View style={[S.btnFilled, { backgroundColor: '#999' }]}>
                        <MaterialCommunityIcons name="clock-outline" size={16} color="#FFF" style={{ marginRight: 6 }} />
                        <Text style={S.btnTextFilled}>Chờ duyệt</Text>
                    </View>
                </View>
            );
        }

        // status === 'active' → được chat
        return (
            <View style={S.buttonRow}>
                {profileBtn}
                <TouchableOpacity
                    style={S.btnFilled}
                    onPress={() => navigation.navigate('Chat', {
                        connectionId: conn.id,
                        expertName: item.user?.full_name,
                        expertAvatar: item.user?.avatar,
                    })}
                >
                    <MaterialCommunityIcons name="chat-outline" size={18} color="#FFF" style={{ marginRight: 6 }} />
                    <Text style={S.btnTextFilled}>Chat</Text>
                </TouchableOpacity>
            </View>
        );
    };

    return (
        <SafeScreen>
            <Header />

            <ScrollView showsVerticalScrollIndicator={false}>
                <View style={S.container}>
                    <Text style={S.mainTitle}>Tìm Chuyên Gia Của Bạn</Text>
                    <Text style={S.subText}>Kết nối với chuyên gia được chứng nhận để đẩy nhanh hành trình của bạn.</Text>

                    <View style={S.searchContainer}>
                        <MaterialCommunityIcons name="magnify" size={22} color="#999" />
                        <TextInput
                            placeholder="Tìm theo tên, chuyên môn..."
                            style={S.searchInput}
                            placeholderTextColor="#999"
                        />
                    </View>

                    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={S.categoriesScroll}>
                        {CATEGORIES.map((cat, index) => (
                            <TouchableOpacity key={cat} style={[S.catTag, index === 0 && S.catTagActive]}>
                                <Text style={[S.catTagText, index === 0 && S.catTagTextActive]}>{cat}</Text>
                            </TouchableOpacity>
                        ))}
                    </ScrollView>

                    {loading ? (
                        <ActivityIndicator color="#006B3C" style={{ marginTop: 40 }} />
                    ) : (
                        experts.map(item => (
                            <View key={item.id} style={S.expertCard}>
                                <View style={S.cardHeader}>
                                    <Image
                                        source={{ uri: item.user?.avatar || 'https://i.pravatar.cc/150?img=68' }}
                                        style={S.avatar}
                                    />
                                    <View style={S.info}>
                                        <Text style={S.name}>{item.user?.full_name || 'Chuyên Gia'}</Text>
                                        <Text style={S.role}>{item.specialty || 'Chuyên Gia Sức Khỏe'}</Text>
                                        <View style={S.ratingRow}>
                                            <MaterialCommunityIcons name="star" size={16} color="#FFB400" />
                                            <Text style={S.ratingText}>{item.rating} • {item.years_experience} năm KN</Text>
                                        </View>
                                    </View>
                                </View>

                                {item.bio ? <Text style={S.bio} numberOfLines={3}>{item.bio}</Text> : null}

                                {renderButtons(item)}
                            </View>
                        ))
                    )}
                </View>
            </ScrollView>
        </SafeScreen>
    );
};

export default Experts;
