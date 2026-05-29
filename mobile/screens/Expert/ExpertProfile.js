import React, { useState, useEffect, useContext } from 'react';
import { View, Text } from 'react-native';
import Animated from 'react-native-reanimated';
import { Avatar, Card, Button, Divider, Chip, ActivityIndicator } from 'react-native-paper';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useNavigation, useRoute } from '@react-navigation/native';
import Header from '../../components/Header';
import SafeScreen from '../../components/SafeScreen';
import useHideOnScroll from '../../hooks/useHideOnScroll';
import { authApis, endpoints } from '../../configs/Apis';
import { MyUserContext } from '../../configs/Contexts';
import G from '../../styles/Styles';
import S from './Style';

const ExpertProfile = () => {
    const navigation = useNavigation();
    const route      = useRoute();
    const [{ token }] = useContext(MyUserContext);
    const { headerStyle, onScroll } = useHideOnScroll();

    const { expertId, expertData: initData, connection: initConn } = route.params || {};
    const [expert,     setExpert]     = useState(initData || null);
    const [conn,       setConn]       = useState(initConn || null);
    const [connecting, setConnecting] = useState(false);
    const [loadingEx,  setLoadingEx]  = useState(!initData);

    useEffect(() => {
        if (!expertId) return;
        const fetch = async () => {
            try {
                const res = await authApis(token).get(endpoints['expert_detail'](expertId));
                setExpert(res.data);
            } catch (ex) { console.error(ex); }
            finally { setLoadingEx(false); }
        };
        fetch();
    }, [expertId]);

    const name        = expert?.name        || expert?.user?.full_name || 'Tên Chuyên Gia';
    const role        = expert?.specialty   || 'Chuyên Gia';
    const avatar      = expert?.avatar      || expert?.user?.avatar    || `https://i.pravatar.cc/150?u=${expertId}`;
    const rating      = expert?.rating      || '5.0';
    const bio         = expert?.bio         || 'Thông tin chuyên gia đang được cập nhật...';
    const yearsExp    = expert?.years_experience ?? expert?.yearsExp ?? 0;
    const isAvailable = expert?.is_available ?? expert?.isAvailable ?? true;

    const handleConnect = async () => {
        setConnecting(true);
        try {
            const res = await authApis(token).post(endpoints['expert_connect'](expertId), {});
            setConn({ id: res.data.id, status: res.data.status });
        } catch (ex) { console.error(ex); }
        finally { setConnecting(false); }
    };

    const renderFooterButton = () => {
        if (!conn || conn.status === 'ended') {
            return (
                <Button
                    mode="contained"
                    contentStyle={{ height: 52 }}
                    style={{ borderRadius: 25 }}
                    onPress={handleConnect}
                    loading={connecting}
                    disabled={connecting || !isAvailable}
                >
                    {isAvailable ? 'Kết Nối Ngay' : 'Chuyên Gia Đang Bận'}
                </Button>
            );
        }
        if (conn.status === 'pending') {
            return (
                <Button
                    mode="contained"
                    contentStyle={{ height: 52 }}
                    style={{ borderRadius: 25, backgroundColor: '#999' }}
                    icon="clock-outline"
                    disabled
                >
                    Chờ Chuyên Gia Xác Nhận
                </Button>
            );
        }
        return (
            <Button
                mode="contained"
                contentStyle={{ height: 52 }}
                style={{ borderRadius: 25 }}
                icon="chat-outline"
                onPress={() => navigation.navigate('Chat', {
                    connectionId: conn.id,
                    expertName:   name,
                    expertAvatar: avatar,
                })}
            >
                Bắt Đầu Trò Chuyện
            </Button>
        );
    };

    if (loadingEx && !expert) {
        return <SafeScreen><ActivityIndicator style={{ marginTop: 80 }} size="large" color="#006B3C" /></SafeScreen>;
    }

    return (
        <SafeScreen>
            <Header headerStyle={headerStyle} />

            <View style={[G.subHeader, { marginTop: 70 }]}>
                <Button mode="text" icon="arrow-left" onPress={() => navigation.goBack()} textColor="#1A1A1A">
                    Hồ Sơ Chuyên Gia
                </Button>
            </View>

            <Animated.ScrollView
                showsVerticalScrollIndicator={false}
                contentContainerStyle={S.container}
                onScroll={onScroll}
                scrollEventThrottle={16}
            >
                {/* Avatar + tên + trạng thái */}
                <View style={S.profileCard}>
                    <Avatar.Image
                        source={{ uri: avatar }}
                        size={120}
                        style={{ borderWidth: 3, borderColor: '#006B3C' }}
                    />
                    <Text style={S.expertName}>{name}</Text>
                    <Text style={S.expertTitle}>{role}</Text>
                    <View style={S.profileRatingRow}>
                        <MaterialCommunityIcons name="star" size={20} color="#FFB800" />
                        <Text style={S.profileRatingText}>{rating} • {yearsExp} năm kinh nghiệm</Text>
                    </View>
                    <Chip
                        icon={isAvailable ? 'check-circle' : 'close-circle'}
                        style={{ marginTop: 10, backgroundColor: isAvailable ? '#E8F5E9' : '#FFF3E0' }}
                        textStyle={{ color: isAvailable ? '#2E7D32' : '#F57C00' }}
                    >
                        {isAvailable ? 'Đang nhận tư vấn' : 'Tạm ngưng nhận'}
                    </Chip>
                </View>

                {/* Stats */}
                <Card style={{ marginBottom: 25 }}>
                    <Card.Content style={S.statsRow}>
                        <View style={S.statItem}>
                            <Text style={S.statValue}>{rating}</Text>
                            <Text style={S.statLabel}>Đánh Giá</Text>
                        </View>
                        <Divider style={{ width: 1, height: '100%' }} />
                        <View style={S.statItem}>
                            <Text style={S.statValue}>{yearsExp}+</Text>
                            <Text style={S.statLabel}>Năm KN</Text>
                        </View>
                        <Divider style={{ width: 1, height: '100%' }} />
                        <View style={S.statItem}>
                            <MaterialCommunityIcons
                                name={isAvailable ? 'check-circle' : 'close-circle'}
                                size={22}
                                color={isAvailable ? '#2E7D32' : '#F57C00'}
                            />
                            <Text style={S.statLabel}>{isAvailable ? 'Sẵn Sàng' : 'Bận'}</Text>
                        </View>
                    </Card.Content>
                </Card>

                {/* Bio */}
                {bio ? (
                    <View style={S.section}>
                        <Text style={S.sectionTitle}>Giới Thiệu</Text>
                        <Text style={S.aboutText}>{bio}</Text>
                    </View>
                ) : null}

                <View style={{ height: 100 }} />
            </Animated.ScrollView>

            <View style={S.footerAction}>
                {renderFooterButton()}
            </View>
        </SafeScreen>
    );
};

export default ExpertProfile;
