import React from 'react';
import { View, Text, ScrollView, TouchableOpacity, Image } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useNavigation, useRoute } from '@react-navigation/native';
import Header from '../../components/Header';
import SafeScreen from '../../components/SafeScreen';
import G from '../../styles/Styles';
import S from './Style';

const ExpertProfile = () => {
    const navigation = useNavigation();
    const route = useRoute();

    const { expertData } = route.params || {};
    const name    = expertData?.name    || "Tên Chuyên Gia";
    const role    = expertData?.role    || "Chuyên Gia";
    const avatar  = expertData?.avatar  || 'https://i.pravatar.cc/150?img=68';
    const rating  = expertData?.rating  || "5.0";
    const reviews = expertData?.reviews || "100";
    const bio     = expertData?.bio     || "Thông tin chuyên gia đang được cập nhật...";

    return (
        <SafeScreen>
            <Header />

            <View style={G.subHeader}>
                <TouchableOpacity onPress={() => navigation.goBack()}>
                    <MaterialCommunityIcons name="arrow-left" size={28} color="#1A1A1A" />
                </TouchableOpacity>
                <Text style={S.subHeaderTitle}>Hồ Sơ Chuyên Gia</Text>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={S.container}>
                <View style={S.profileCard}>
                    <Image source={{ uri: avatar }} style={S.expertImage} />
                    <Text style={S.expertName}>{name}</Text>
                    <Text style={S.expertTitle}>{role}</Text>
                    <View style={S.profileRatingRow}>
                        <MaterialCommunityIcons name="star" size={20} color="#FFB800" />
                        <Text style={S.profileRatingText}>{rating} ({reviews}+ Reviews)</Text>
                    </View>
                </View>

                <View style={S.statsRow}>
                    <View style={S.statItem}>
                        <Text style={S.statValue}>142</Text>
                        <Text style={S.statLabel}>Khách Hàng</Text>
                    </View>
                    <View style={[S.statItem, S.borderLeft]}>
                        <Text style={S.statValue}>87%</Text>
                        <Text style={S.statLabel}>Tỷ Lệ Thành Công</Text>
                    </View>
                    <View style={[S.statItem, S.borderLeft]}>
                        <Text style={S.statValue}>5+</Text>
                        <Text style={S.statLabel}>Năm KN</Text>
                    </View>
                </View>

                <View style={S.section}>
                    <Text style={S.sectionTitle}>Giới Thiệu</Text>
                    <Text style={S.aboutText}>{bio}</Text>
                </View>

                <Text style={S.sectionTitle}>Chương Trình Có Sẵn</Text>

                <TouchableOpacity style={S.protocolCard}>
                    <View style={S.protocolIcon}>
                        <MaterialCommunityIcons name="arm-flex" size={24} color="#006B3C" />
                    </View>
                    <View style={{ flex: 1 }}>
                        <Text style={S.protocolName}>Tăng Cơ & Sức Mạnh</Text>
                        <Text style={S.protocolDesc}>Lộ trình 12 tuần tăng cơ giảm mỡ.</Text>
                    </View>
                    <Text style={S.protocolPrice}>$49</Text>
                </TouchableOpacity>

                <TouchableOpacity style={S.protocolCard}>
                    <View style={[S.protocolIcon, { backgroundColor: '#E3F2FD' }]}>
                        <MaterialCommunityIcons name="run" size={24} color="#1976D2" />
                    </View>
                    <View style={{ flex: 1 }}>
                        <Text style={S.protocolName}>Nền Tảng Sức Bền</Text>
                        <Text style={S.protocolDesc}>Tăng sức bền cho người chạy bộ.</Text>
                    </View>
                    <Text style={S.protocolPrice}>$35</Text>
                </TouchableOpacity>

                <View style={{ height: 120 }} />
            </ScrollView>

            <View style={S.footerAction}>
                <TouchableOpacity style={S.bookBtn}>
                    <Text style={S.bookBtnText}>Đặt Lịch Tư Vấn</Text>
                </TouchableOpacity>
            </View>
        </SafeScreen>
    );
};

export default ExpertProfile;
