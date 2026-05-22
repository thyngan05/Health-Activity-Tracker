import React, { useContext } from 'react';
import { View, Text, Image, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { MyUserContext } from '../../configs/Contexts';
import Header from '../../components/Header';
import SafeScreen from '../../components/SafeScreen';
import S from './Style';

const ProfileUser = () => {
  const [{ userAvatar }, dispatch] = useContext(MyUserContext);

  const userData = {
    name: 'Sarah Jenkins',
    email: 'sarah.jenkins@example.com',
    level: 12,
    streak: 45
  };

  const handleChangeAvatar = () => {
    const randomId = Math.floor(Math.random() * 1000);
    const newAvatar = `https://i.pravatar.cc/150?u=${randomId}`;
    dispatch({ type: 'SET_AVATAR', payload: newAvatar });
    Alert.alert("Thông báo", "Đã cập nhật ảnh đại diện mới!");
  };

  const SettingItem = ({ icon, label, rightText, isLast, color = '#333' }) => (
    <TouchableOpacity style={[S.item, isLast && { borderBottomWidth: 0 }]}>
      <View style={S.itemLeft}>
        <View style={S.iconBox}>
          <MaterialCommunityIcons name={icon} size={22} color="#666" />
        </View>
        <Text style={[S.itemLabel, { color }]}>{label}</Text>
      </View>
      <View style={S.itemRight}>
        {rightText && <Text style={S.rightText}>{rightText}</Text>}
        <MaterialCommunityIcons name="chevron-right" size={20} color="#CCC" />
      </View>
    </TouchableOpacity>
  );

  return (
    <SafeScreen>
      <Header />
      <ScrollView style={S.container}>
        <View style={S.profileSection}>
          <View style={S.avatarContainer}>
            <Image source={{ uri: userAvatar }} style={S.mainAvatar} />
            <TouchableOpacity style={S.editBadge} onPress={handleChangeAvatar}>
              <MaterialCommunityIcons name="pencil" size={14} color="#FFF" />
            </TouchableOpacity>
          </View>
          <Text style={S.userName}>{userData.name}</Text>
          <Text style={S.userEmail}>{userData.email}</Text>
        </View>

        <View style={S.statsRow}>
          <View style={S.statCard}>
            <Text style={S.statLabel}>CẤP ĐỘ</Text>
            <Text style={[S.statValue, { color: '#006B3C' }]}>{userData.level}</Text>
          </View>
          <View style={S.statCard}>
            <Text style={S.statLabel}>CHUỖI NGÀY</Text>
            <Text style={S.statValue}>{userData.streak}<Text style={S.statUnit}> ng</Text></Text>
          </View>
        </View>

        <View style={S.sectionCard}>
          <Text style={S.sectionTitle}>TÀI KHOẢN</Text>
          <SettingItem icon="account-outline" label="Chỉnh Sửa Hồ Sơ" />
          <SettingItem icon="web" label="Ngôn ngữ" rightText="Tiếng Việt" isLast />
        </View>

        <View style={S.sectionCard}>
          <Text style={S.sectionTitle}>TÙY CHỌN</Text>
          <SettingItem icon="bell-outline" label="Thông Báo" />
          <SettingItem icon="shield-lock-outline" label="Quyền Riêng Tư & Bảo Mật" isLast />
        </View>

        <View style={S.sectionCard}>
          <Text style={S.sectionTitle}>HỖ TRỢ</Text>
          <SettingItem icon="help-circle-outline" label="Trung Tâm Trợ Giúp" />
          <SettingItem icon="logout" label="Đăng Xuất" color="#D32F2F" isLast />
        </View>
      </ScrollView>
    </SafeScreen>
  );
};

export default ProfileUser;
