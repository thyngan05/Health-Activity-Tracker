import React, { useState, useContext } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import Animated from 'react-native-reanimated';
import { Avatar, Menu, Divider } from 'react-native-paper';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { MyUserContext } from '../configs/Contexts';

const Header = ({ headerStyle }) => {
  const navigation = useNavigation();
  const [menuVisible, setMenuVisible] = useState(false);
  const [{ userAvatar }, dispatch] = useContext(MyUserContext);

  return (
    <Animated.View style={[styles.appHeader, headerStyle]}>
      <View style={styles.logoRow}>
        <MaterialCommunityIcons name="pulse" size={28} color="#006B3C" />
        <Text style={styles.logoText}>HealthTrack</Text>
      </View>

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
  menuContent: { backgroundColor: '#FFF', borderRadius: 12 },
});

export default Header;
