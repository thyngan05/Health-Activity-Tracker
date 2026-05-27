import React, { useState, useEffect, useContext } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import Animated from 'react-native-reanimated';
import { Avatar, Menu, Divider } from 'react-native-paper';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { MyUserContext } from '../configs/Contexts';
import { authApis, endpoints } from '../configs/Apis';

const Header = ({ headerStyle }) => {
  const navigation = useNavigation();
  const [menuVisible,   setMenuVisible]   = useState(false);
  const [unreadCount,   setUnreadCount]   = useState(0);
  const [{ userAvatar, token }, dispatch] = useContext(MyUserContext);

  /* Load số thông báo chưa đọc */
  useEffect(() => {
    if (!token) return;
    const fetchUnread = async () => {
      try {
        const res = await authApis(token).get(
          `${endpoints['notifications']}?is_read=false`
        );
        const data = res.data.results ?? res.data;
        setUnreadCount(Array.isArray(data) ? data.length : 0);
      } catch (_) {}
    };
    fetchUnread();
  }, [token]);

  return (
    <Animated.View style={[styles.appHeader, headerStyle]}>
      <View style={styles.logoRow}>
        <MaterialCommunityIcons name="pulse" size={28} color="#006B3C" />
        <Text style={styles.logoText}>HealthTrack</Text>
      </View>

      <View style={styles.rightRow}>
        {/* Chuông thông báo */}
        <TouchableOpacity
          onPress={() => navigation.navigate('HomeTab', { screen: 'Notifications' })}
          style={styles.bellWrap}
        >
          <MaterialCommunityIcons name="bell-outline" size={26} color="#555" />
          {unreadCount > 0 && (
            <View style={styles.badge}>
              <Text style={styles.badgeText}>
                {unreadCount > 99 ? '99+' : unreadCount}
              </Text>
            </View>
          )}
        </TouchableOpacity>

      <Menu
        visible={menuVisible}
        onDismiss={() => setMenuVisible(false)}
        anchor={
          <TouchableOpacity onPress={() => setMenuVisible(true)}>
            <Avatar.Image
              source={{ uri: userAvatar || 'https://i.pravatar.cc/150?u=default' }}
              size={40}
            />
          </TouchableOpacity>
        }
        contentStyle={styles.menuContent}
      >
        <Menu.Item
          leadingIcon="account-circle-outline"
          onPress={() => { setMenuVisible(false); navigation.navigate('ProfileTab'); }}
          title="Hồ sơ người dùng"
        />
        <Menu.Item
          leadingIcon="card-account-details-star-outline"
          onPress={() => { setMenuVisible(false); navigation.navigate('HomeTab', { screen: 'ProfileHealth' }); }}
          title="Hồ sơ sức khỏe"
        />
        <Menu.Item
          leadingIcon="history"
          onPress={() => { setMenuVisible(false); navigation.navigate('HomeTab', { screen: 'HealthHistory' }); }}
          title="Lịch sử hoạt động"
        />
        <Divider />
        <Menu.Item
          leadingIcon="logout"
          onPress={() => { setMenuVisible(false); dispatch({ type: 'LOGOUT' }); }}
          title="Đăng xuất"
          titleStyle={{ color: '#D93025' }}
        />
      </Menu>
      </View>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  appHeader: {
    position:  'absolute',
    top:       0,
    left:      0,
    right:     0,
    zIndex:    10,
    flexDirection:     'row',
    justifyContent:    'space-between',
    alignItems:        'center',
    paddingHorizontal: 20,
    height:            70,
    backgroundColor:   '#FFF',
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  logoRow:     { flexDirection: 'row', alignItems: 'center' },
  logoText:    { fontSize: 22, fontWeight: 'bold', color: '#006B3C', marginLeft: 8 },
  rightRow:    { flexDirection: 'row', alignItems: 'center', gap: 8 },
  bellWrap:    { position: 'relative', padding: 4 },
  badge: {
    position: 'absolute', top: 0, right: 0,
    backgroundColor: '#D93025', borderRadius: 8,
    minWidth: 16, height: 16,
    alignItems: 'center', justifyContent: 'center',
    paddingHorizontal: 3,
  },
  badgeText:   { color: '#FFF', fontSize: 9, fontWeight: 'bold' },
  menuContent: { backgroundColor: '#FFF', borderRadius: 12 },
});

export default Header;
