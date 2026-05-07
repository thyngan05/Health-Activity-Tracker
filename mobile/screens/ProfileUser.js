import React, { useContext } from 'react';
import { View, Text, StyleSheet, Image, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { UserContext } from '../context/UserContext';
import Header from '../components/Header';
import SafeScreen from '../components/SafeScreen';
import Footer from '../components/Footer';

// Sửa tên thành ProfileUser cho đồng bộ với App.js
const ProfileUser = () => {
  const { userAvatar, setUserAvatar } = useContext(UserContext);

  const userData = {
    name: 'Sarah Jenkins',
    email: 'sarah.jenkins@example.com',
    level: 12,
    streak: 45
  };

  const handleChangeAvatar = () => {
    const randomId = Math.floor(Math.random() * 1000);
    const newAvatar = `https://i.pravatar.cc/150?u=${randomId}`;
    setUserAvatar(newAvatar);
    Alert.alert("Thông báo", "Đã cập nhật ảnh đại diện mới!");
  };

  const SettingItem = ({ icon, label, rightText, isLast, color = '#333' }) => (
    <TouchableOpacity style={[styles.item, isLast && { borderBottomWidth: 0 }]}>
      <View style={styles.itemLeft}>
        <View style={styles.iconBox}>
          <MaterialCommunityIcons name={icon} size={22} color="#666" />
        </View>
        <Text style={[styles.itemLabel, { color }]}>{label}</Text>
      </View>
      <View style={styles.itemRight}>
        {rightText && <Text style={styles.rightText}>{rightText}</Text>}
        <MaterialCommunityIcons name="chevron-right" size={20} color="#CCC" />
      </View>
    </TouchableOpacity>
  );

  return (
    <SafeScreen>
      <Header />
      <ScrollView style={styles.container}>
        <View style={styles.profileSection}>
          <View style={styles.avatarContainer}>
            <Image source={{ uri: userAvatar }} style={styles.mainAvatar} />
            <TouchableOpacity style={styles.editBadge} onPress={handleChangeAvatar}>
              <MaterialCommunityIcons name="pencil" size={14} color="#FFF" />
            </TouchableOpacity>
          </View>
          <Text style={styles.userName}>{userData.name}</Text>
          <Text style={styles.userEmail}>{userData.email}</Text>
        </View>

        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <Text style={styles.statLabel}>LEVEL</Text>
            <Text style={[styles.statValue, { color: '#006B3C' }]}>{userData.level}</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statLabel}>STREAK</Text>
            <Text style={styles.statValue}>{userData.streak}<Text style={styles.statUnit}>d</Text></Text>
          </View>
        </View>

        <View style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>ACCOUNT</Text>
          <SettingItem icon="account-outline" label="Edit Profile" />
          <SettingItem icon="web" label="Language" rightText="English" isLast />
        </View>

        <View style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>PREFERENCES</Text>
          <SettingItem icon="bell-outline" label="Notifications" />
          <SettingItem icon="shield-lock-outline" label="Privacy & Security" isLast />
        </View>

        <View style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>SUPPORT</Text>
          <SettingItem icon="help-circle-outline" label="Help Center" />
          <SettingItem icon="logout" label="Logout" color="#D32F2F" isLast />
        </View>

        <View style={{ height: 100 }} />
      </ScrollView>
      {/* Bà check xem tab này tên gì để icon nó sáng lên đúng nhen */}
      <Footer activeTab="Profile" />
    </SafeScreen>
  );
};
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8F9FB' },
  profileSection: { alignItems: 'center', marginTop: 30 },
  avatarContainer: { position: 'relative' },
  mainAvatar: { width: 100, height: 100, borderRadius: 50 },
  editBadge: { position: 'absolute', bottom: 0, right: 0, backgroundColor: '#006B3C', padding: 6, borderRadius: 15, borderWidth: 2, borderColor: '#FFF' },
  userName: { fontSize: 22, fontWeight: 'bold', marginTop: 15, color: '#1A1A1A' },
  userEmail: { fontSize: 14, color: '#666', marginTop: 5 },

  statsRow: { flexDirection: 'row', justifyContent: 'center', gap: 15, marginTop: 25 },
  statCard: { backgroundColor: '#FFF', paddingVertical: 15, paddingHorizontal: 25, borderRadius: 15, alignItems: 'center', elevation: 2, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 4 },
  statLabel: { fontSize: 10, color: '#999', fontWeight: 'bold' },
  statValue: { fontSize: 24, fontWeight: 'bold', color: '#1E88E5' },
  statUnit: { fontSize: 14, fontWeight: 'normal' },

  sectionCard: { backgroundColor: '#FFF', marginHorizontal: 20, marginTop: 20, borderRadius: 15, padding: 15 },
  sectionTitle: { fontSize: 12, fontWeight: 'bold', color: '#999', marginBottom: 10, marginLeft: 10 },
  item: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: '#F0F0F0' },
  itemLeft: { flexDirection: 'row', alignItems: 'center' },
  iconBox: { width: 40, height: 40, backgroundColor: '#F0F2F5', borderRadius: 20, justifyContent: 'center', alignItems: 'center' },
  itemLabel: { marginLeft: 15, fontSize: 16, fontWeight: '500' },
  itemRight: { flexDirection: 'row', alignItems: 'center' },
  rightText: { color: '#999', marginRight: 5 }
});

export default ProfileUser;