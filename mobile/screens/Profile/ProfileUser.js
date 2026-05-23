import React, { useContext } from 'react';
import * as ImgPicker from 'expo-image-picker';
import { View, Text, TouchableOpacity } from 'react-native';
import Animated from 'react-native-reanimated';
import { Avatar, List, Card, Divider } from 'react-native-paper';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { MyUserContext } from '../../configs/Contexts';
import { authApis, endpoints } from '../../configs/Apis';
import { useNavigation } from '@react-navigation/native';
import Header from '../../components/Header';
import SafeScreen from '../../components/SafeScreen';
import useHideOnScroll from '../../hooks/useHideOnScroll';
import S from './Style';

const ProfileUser = () => {
  const [{ user, userAvatar, token }, dispatch] = useContext(MyUserContext);
  const navigation = useNavigation();
  const { headerStyle, onScroll } = useHideOnScroll();

  const picker = async () => {
    let { status } = await ImgPicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') { alert('Quyền truy cập bị từ chối!'); return; }
    const result = await ImgPicker.launchImageLibraryAsync({ allowsEditing: true, aspect: [1, 1], quality: 0.5 });
    if (result.canceled) return;
    try {
      const img = result.assets[0];
      const form = new FormData();
      form.append('avatar', { uri: img.uri, name: 'avatar.jpg', type: 'image/jpeg' });
      const res = await authApis(token).patch(endpoints['current_user'], form, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      dispatch({ type: 'SET_AVATAR', payload: res.data.avatar });
    } catch (ex) {
      alert('Cập nhật ảnh thất bại!');
    }
  };

  const logout = () => dispatch({ type: 'LOGOUT' });

  return (
    <SafeScreen>
      <Header headerStyle={headerStyle} />
      <Animated.ScrollView style={S.container} contentContainerStyle={{ paddingTop: 70 }} onScroll={onScroll} scrollEventThrottle={16}>

        {/* --- Avatar section --- */}
        <View style={S.profileSection}>
          <View style={S.avatarWrap}>
            <Avatar.Image
              source={{ uri: userAvatar || 'https://i.pravatar.cc/150?u=default' }}
              size={100}
            />
            <TouchableOpacity style={S.editBadge} onPress={picker}>
              <MaterialCommunityIcons name="pencil" size={14} color="#FFF" />
            </TouchableOpacity>
          </View>
          <Text style={S.userName}>{user?.full_name || user?.username}</Text>
          <Text style={S.userEmail}>{user?.email}</Text>
        </View>

        {/* --- Tài khoản --- */}
        <Card style={S.sectionCard}>
          <List.Subheader style={S.sectionTitle}>TÀI KHOẢN</List.Subheader>
          <List.Item
            title="Chỉnh Sửa Hồ Sơ"
            left={() => <View style={S.iconBox}><MaterialCommunityIcons name="account-outline" size={22} color="#666" /></View>}
            right={props => <List.Icon {...props} icon="chevron-right" color="#CCC" />}
            onPress={() => navigation.navigate('EditProfile')}
          />
          <Divider />
          <List.Item
            title="Ngôn ngữ"
            description="Tiếng Việt"
            left={() => <View style={S.iconBox}><MaterialCommunityIcons name="web" size={22} color="#666" /></View>}
            right={props => <List.Icon {...props} icon="chevron-right" color="#CCC" />}
          />
        </Card>

        {/* --- Tùy chọn --- */}
        <Card style={S.sectionCard}>
          <List.Subheader style={S.sectionTitle}>TÙY CHỌN</List.Subheader>
          <List.Item
            title="Thông Báo"
            left={() => <View style={S.iconBox}><MaterialCommunityIcons name="bell-outline" size={22} color="#666" /></View>}
            right={props => <List.Icon {...props} icon="chevron-right" color="#CCC" />}
          />
          <Divider />
          <List.Item
            title="Quyền Riêng Tư & Bảo Mật"
            left={() => <View style={S.iconBox}><MaterialCommunityIcons name="shield-lock-outline" size={22} color="#666" /></View>}
            right={props => <List.Icon {...props} icon="chevron-right" color="#CCC" />}
          />
        </Card>

        {/* --- Hỗ trợ --- */}
        <Card style={[S.sectionCard, { marginBottom: 30 }]}>
          <List.Subheader style={S.sectionTitle}>HỖ TRỢ</List.Subheader>
          <List.Item
            title="Trung Tâm Trợ Giúp"
            left={() => <View style={S.iconBox}><MaterialCommunityIcons name="help-circle-outline" size={22} color="#666" /></View>}
            right={props => <List.Icon {...props} icon="chevron-right" color="#CCC" />}
          />
          <Divider />
          <List.Item
            title="Đăng Xuất"
            titleStyle={{ color: '#D32F2F' }}
            left={() => <View style={S.iconBox}><MaterialCommunityIcons name="logout" size={22} color="#D32F2F" /></View>}
            right={props => <List.Icon {...props} icon="chevron-right" color="#CCC" />}
            onPress={logout}
          />
        </Card>

      </Animated.ScrollView>
    </SafeScreen>
  );
};

export default ProfileUser;
