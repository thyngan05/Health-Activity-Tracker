import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  Platform,
  StatusBar,
  TouchableOpacity,
  Modal
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';

const Header = () => {
  const navigation = useNavigation();
  const [menuVisible, setMenuVisible] = useState(false);

  return (
    <View style={styles.appHeader}>
      <View style={styles.logoRow}>
        <MaterialCommunityIcons name="pulse" size={28} color="#006B3C" />
        <Text style={styles.logoText}>HealthTrack</Text>
      </View>

      {/* Nhấn vào Avatar là tự mở Modal nội bộ của Header */}
      <TouchableOpacity onPress={() => setMenuVisible(true)}>
        <Image
          source={{ uri: 'https://i.pravatar.cc/100?u=me' }}
          style={styles.userAvatar}
        />
      </TouchableOpacity>

      {/* MODAL MENU - Giờ nó nằm ở đây nên trang nào dùng Header cũng sẽ có nó */}
      <Modal animationType="fade" transparent={true} visible={menuVisible}>
        <TouchableOpacity
          style={styles.modalOverlay}
          onPress={() => setMenuVisible(false)}
          activeOpacity={1}
        >
          <View style={styles.menuContent}>
            <Text style={styles.menuTitle}>ACCOUNT</Text>

            <TouchableOpacity
              style={styles.menuItem}
              onPress={() => { setMenuVisible(false); navigation.navigate('ProfileHealth'); }}
            >
              <MaterialCommunityIcons name="account-cog" size={22} color="#006B3C" />
              <Text style={styles.menuItemText}>Profile Health</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.menuItem}
              onPress={() => { setMenuVisible(false); navigation.navigate('HealthHistory'); }}
            >
              <MaterialCommunityIcons name="history" size={22} color="#006B3C" />
              <Text style={styles.menuItemText}>Activity History</Text>
            </TouchableOpacity>

            <View style={styles.menuDivider} />

            <TouchableOpacity
              style={styles.menuItem}
              onPress={() => { setMenuVisible(false); navigation.navigate('Login'); }}
            >
              <MaterialCommunityIcons name="logout" size={22} color="#D93025" />
              <Text style={[styles.menuItemText, { color: '#D93025' }]}>Logout</Text>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  appHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    height: 70,
    backgroundColor: '#FFF',
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
    marginTop: Platform.OS === 'android' ? (StatusBar.currentHeight || 0) + 5 : 0,
    zIndex: 10, // Đảm bảo header luôn nằm trên các thành phần khác
  },
  logoRow: { flexDirection: 'row', alignItems: 'center' },
  logoText: { fontSize: 22, fontWeight: 'bold', color: '#006B3C', marginLeft: 8 },
  userAvatar: { width: 40, height: 40, borderRadius: 20 },

  // Styles cho Modal (bê từ Home sang)
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.3)',
    justifyContent: 'flex-start',
    alignItems: 'flex-end',
    paddingTop: 80,
    paddingRight: 20
  },
  menuContent: { width: 220, backgroundColor: '#FFF', borderRadius: 12, padding: 15, elevation: 5 },
  menuTitle: { fontSize: 12, fontWeight: 'bold', color: '#999', marginBottom: 10, textTransform: 'uppercase' },
  menuItem: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12 },
  menuItemText: { fontSize: 15, marginLeft: 12, color: '#333' },
  menuDivider: { height: 1, backgroundColor: '#EEE', marginVertical: 8 },
});

export default Header;