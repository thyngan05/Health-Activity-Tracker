import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useNavigation, useRoute } from '@react-navigation/native';


import Header from '../../components/Header';
import SafeScreen from '../../components/SafeScreen';
import S from './Style';

const Home = () => {
  const navigation = useNavigation();
  const route = useRoute();

  const [waterConsumed, setWaterConsumed] = useState(0.00);

  useEffect(() => {
    if (route.params?.updatedWater !== undefined) {
      setWaterConsumed(route.params.updatedWater);
      navigation.setParams({ updatedWater: undefined });
    }
  }, [route.params?.updatedWater]);

  return (
    <SafeScreen>
      <Header />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={S.scrollContent}
      >
        {/* --- WELCOME --- */}
        <View style={S.welcomeSection}>
          <Text style={S.helloText}>Xin chào, Alex!</Text>
          <Text style={S.subText}>Sẵn sàng chinh phục mục tiêu hôm nay chưa?</Text>
        </View>

        {/* --- HYDRATION BANNER --- */}
        <TouchableOpacity
          style={S.hydrationBanner}
          onPress={() => navigation.navigate('WaterIntake', { currentHomeWater: waterConsumed })}
        >
          <View style={S.bannerLeft}>
            <MaterialCommunityIcons name="water-check" size={28} color="#FFF" />
            <View style={S.bannerTextContainer}>
              <Text style={S.bannerTitle}>Kiểm Tra Nước</Text>
              <Text style={S.bannerDesc}>Theo dõi lượng nước uống để duy trì đủ nước nhé!</Text>
            </View>
          </View>
          <View style={S.logWaterBtnInline}>
            <Text style={S.logWaterBtnText}>Ghi Nước</Text>
          </View>
        </TouchableOpacity>

        {/* --- STAT CARDS --- */}
        <View style={S.card}>
          <View style={S.stepsContainer}>
            <View style={[S.stepsCircle, { borderTopColor: '#E9ECEF' }]}>
              <MaterialCommunityIcons name="walk" size={28} color="#999" />
              <Text style={S.stepsValue}>0</Text>
            </View>
          </View>
          <Text style={S.cardTitleCentred}>Bước Chân Hôm Nay</Text>
          <Text style={S.cardDescCentred}>0 / 10.000 bước mục tiêu</Text>
          <View style={S.badgeRow}>
            <View style={[S.badgeActive, { backgroundColor: '#F1F3F5' }]}>
              <Text style={[S.badgeTextActive, { color: '#999' }]}>Chưa hoạt động</Text>
            </View>
          </View>
        </View>

        <TouchableOpacity
          style={[S.card, S.rowBetween]}
          onPress={() => navigation.navigate('Reminders')}
        >
          <View style={S.iconDescRow}>
            <View style={[S.iconBg, { backgroundColor: '#E0F2FE' }]}>
              <MaterialCommunityIcons name="bell-outline" size={20} color="#3B82F6" />
            </View>
            <View>
              <Text style={S.statLabel}>Nhắc Nhở</Text>
              <Text style={S.statValue}>Đặt mục tiêu hàng ngày</Text>
            </View>
          </View>
          <MaterialCommunityIcons name="chevron-right" size={20} color="#CCC" />
        </TouchableOpacity>

        <View style={[S.card, S.rowBetween]}>
          <View style={S.iconDescRow}>
            <View style={[S.iconBg, { backgroundColor: '#F1F3F5' }]}>
              <MaterialCommunityIcons name="fire" size={20} color="#999" />
            </View>
            <View>
              <Text style={S.statLabel}>Calo Đã Đốt</Text>
              <Text style={S.statValue}>0 <Text style={S.statUnit}>kcal</Text></Text>
            </View>
          </View>
          <Text style={[S.percentBadge, { color: '#999', backgroundColor: '#F1F3F5' }]}>0%</Text>
        </View>

        <TouchableOpacity
          style={[S.card, S.rowBetween]}
          onPress={() => navigation.navigate('WaterIntake', { currentHomeWater: waterConsumed })}
        >
          <View style={S.iconDescRow}>
            <View style={[S.iconBg, { backgroundColor: '#E3F2FD' }]}>
              <MaterialCommunityIcons name="water" size={20} color="#1976D2" />
            </View>
            <View>
              <Text style={S.statLabel}>Lượng Nước Uống</Text>
              <Text style={S.statValue}>
                {waterConsumed.toFixed(2)} <Text style={S.statUnit}>/ 2,5 L</Text>
              </Text>
            </View>
          </View>
          <MaterialCommunityIcons name="chevron-right" size={20} color="#CCC" />
        </TouchableOpacity>

        <TouchableOpacity
          style={[S.card, S.rowBetween]}
          onPress={() => navigation.navigate('Experts')}
        >
          <View style={S.iconDescRow}>
            <View style={[S.iconBg, { backgroundColor: '#E6F4EA' }]}>
              <MaterialCommunityIcons name="account-search-outline" size={22} color="#006B3C" />
            </View>
            <View>
              <Text style={S.statLabel}>Tìm Chuyên Gia</Text>
              <Text style={S.statValue}>Kết nối với chuyên gia</Text>
            </View>
          </View>
          <MaterialCommunityIcons name="chevron-right" size={20} color="#CCC" />
        </TouchableOpacity>

      </ScrollView>
    </SafeScreen>
  );
};

export default Home;
