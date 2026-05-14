import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Image } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useNavigation, useRoute } from '@react-navigation/native'; // Gom import lại cho gọn
import Header from '../components/Header';
import SafeScreen from '../components/SafeScreen';
import Footer from '../components/Footer';

const ExpertProfile = () => {
    const navigation = useNavigation();
    const route = useRoute();

    // Lấy dữ liệu được truyền sang
    const { expertData } = route.params || {};

    // Gán dữ liệu động (Nếu không có thì mới dùng mặc định)
    const name = expertData?.name || "Expert Name";
    const role = expertData?.role || "Specialist";
    const avatar = expertData?.avatar || 'https://i.pravatar.cc/150?img=68';
    const rating = expertData?.rating || "5.0";
    const reviews = expertData?.reviews || "100";
    const bio = expertData?.bio || "Thông tin chuyên gia đang được cập nhật...";

    return (
        <SafeScreen>
            <Header />

            {/* Nút quay lại */}
            <View style={styles.subHeader}>
                <TouchableOpacity onPress={() => navigation.goBack()}>
                    <MaterialCommunityIcons name="arrow-left" size={28} color="#1A1A1A" />
                </TouchableOpacity>
                <Text style={styles.subHeaderTitle}>Expert Profile</Text>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.container}>

                {/* --- THÔNG TIN CHÍNH (ĐÃ ĐỔI THÀNH DỮ LIỆU ĐỘNG) --- */}
                <View style={styles.profileCard}>
                    <Image
                        source={{ uri: avatar }}
                        style={styles.expertImage}
                    />
                    <Text style={styles.expertName}>{name}</Text>
                    <Text style={styles.expertTitle}>{role}</Text>

                    <View style={styles.ratingRow}>
                        <MaterialCommunityIcons name="star" size={20} color="#FFB800" />
                        <Text style={styles.ratingText}>{rating} ({reviews}+ Reviews)</Text>
                    </View>
                </View>

                {/* --- CHỈ SỐ UY TÍN --- */}
                <View style={styles.statsRow}>
                    <View style={styles.statItem}>
                        <Text style={styles.statValue}>142</Text>
                        <Text style={styles.statLabel}>Clients</Text>
                    </View>
                    <View style={[styles.statItem, styles.borderLeft]}>
                        <Text style={styles.statValue}>87%</Text>
                        <Text style={styles.statLabel}>Success Rate</Text>
                    </View>
                    <View style={[styles.statItem, styles.borderLeft]}>
                        <Text style={styles.statValue}>5+</Text>
                        <Text style={styles.statLabel}>Exp. Years</Text>
                    </View>
                </View>

                {/* --- GIỚI THIỆU (DỮ LIỆU ĐỘNG) --- */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>About</Text>
                    <Text style={styles.aboutText}>{bio}</Text>
                </View>

                {/* --- CÁC GÓI LỘ TRÌNH --- */}
                <Text style={styles.sectionTitle}>Available Protocols</Text>

                <TouchableOpacity style={styles.protocolCard}>
                    <View style={styles.protocolIcon}>
                        <MaterialCommunityIcons name="arm-flex" size={24} color="#006B3C" />
                    </View>
                    <View style={{ flex: 1 }}>
                        <Text style={styles.protocolName}>Strength & Muscle Gain</Text>
                        <Text style={styles.protocolDesc}>Lộ trình 12 tuần tăng cơ giảm mỡ.</Text>
                    </View>
                    <Text style={styles.protocolPrice}>$49</Text>
                </TouchableOpacity>

                <TouchableOpacity style={styles.protocolCard}>
                    <View style={[styles.protocolIcon, { backgroundColor: '#E3F2FD' }]}>
                        <MaterialCommunityIcons name="run" size={24} color="#1976D2" />
                    </View>
                    <View style={{ flex: 1 }}>
                        <Text style={styles.protocolName}>Endurance Base</Text>
                        <Text style={styles.protocolDesc}>Tăng sức bền cho người chạy bộ.</Text>
                    </View>
                    <Text style={styles.protocolPrice}>$35</Text>
                </TouchableOpacity>

                <View style={{ height: 120 }} />
            </ScrollView>

            {/* --- NÚT ĐẶT LỊCH --- */}
            <View style={styles.footerAction}>
                <TouchableOpacity style={styles.bookBtn}>
                    <Text style={styles.bookBtnText}>Book Consultation</Text>
                </TouchableOpacity>
            </View>

            <Footer activeTab="Experts" />
        </SafeScreen>
    );
};

const styles = StyleSheet.create({
    container: { padding: 20 },
    subHeader: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, paddingVertical: 10 },
    subHeaderTitle: { fontSize: 18, fontWeight: 'bold', marginLeft: 10 },

    profileCard: { alignItems: 'center', marginBottom: 25 },
    expertImage: { width: 120, height: 120, borderRadius: 60, marginBottom: 15, borderWidth: 3, borderColor: '#006B3C' },
    expertName: { fontSize: 24, fontWeight: 'bold', color: '#1A1A1A' },
    expertTitle: { fontSize: 16, color: '#666', marginTop: 5 },
    ratingRow: { flexDirection: 'row', alignItems: 'center', marginTop: 10 },
    ratingText: { marginLeft: 5, color: '#666', fontWeight: '500' },

    statsRow: { flexDirection: 'row', backgroundColor: '#F8F9FA', borderRadius: 20, padding: 20, marginBottom: 25 },
    statItem: { flex: 1, alignItems: 'center' },
    borderLeft: { borderLeftWidth: 1, borderLeftColor: '#DDD' },
    statValue: { fontSize: 20, fontWeight: 'bold', color: '#1A1A1A' },
    statLabel: { fontSize: 12, color: '#999', marginTop: 5 },

    section: { marginBottom: 25 },
    sectionTitle: { fontSize: 18, fontWeight: 'bold', color: '#1A1A1A', marginBottom: 12 },
    aboutText: { fontSize: 15, color: '#666', lineHeight: 22 },

    protocolCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFF', padding: 15, borderRadius: 20, marginBottom: 12, elevation: 2, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 5 },
    protocolIcon: { width: 45, height: 45, borderRadius: 12, backgroundColor: '#E8F5E9', alignItems: 'center', justifyContent: 'center', marginRight: 15 },
    protocolName: { fontSize: 16, fontWeight: 'bold', color: '#1A1A1A' },
    protocolDesc: { fontSize: 13, color: '#999', marginTop: 2 },
    protocolPrice: { fontSize: 16, fontWeight: 'bold', color: '#006B3C' },

    footerAction: { position: 'absolute', bottom: 90, left: 20, right: 20 },
    bookBtn: { backgroundColor: '#006B3C', height: 55, borderRadius: 25, alignItems: 'center', justifyContent: 'center', elevation: 5 },
    bookBtnText: { color: '#FFF', fontSize: 18, fontWeight: 'bold' }
});

export default ExpertProfile;