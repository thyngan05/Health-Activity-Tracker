import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  TouchableOpacity,
  SafeAreaView,
  Platform,
  Modal,
  ImageBackground
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useNavigation, useRoute } from '@react-navigation/native';
import { GlobalStyles } from '../styles/Styles';

const Home = () => {
  const navigation = useNavigation();
  const route = useRoute();

  // --- State ---
  const [waterConsumed, setWaterConsumed] = useState(0.00);
  const [menuVisible, setMenuVisible] = useState(false);

  // --- Effects ---
  useEffect(() => {
    if (route.params?.updatedWater !== undefined) {
      setWaterConsumed(route.params.updatedWater);
      // Reset params để tránh trigger lại khi re-render không cần thiết
      navigation.setParams({ updatedWater: undefined });
    }
  }, [route.params?.updatedWater]);

  return (
    <SafeAreaView style={GlobalStyles.safeArea}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* --- HEADER --- */}
        <View style={styles.header}>
          <View style={styles.logoContainer}>
            <MaterialCommunityIcons name="heart-pulse" size={24} color="#006B3C" />
            <Text style={styles.logoText}>HealthTrack</Text>
          </View>
          <TouchableOpacity onPress={() => setMenuVisible(true)}>
            <Image
              source={{ uri: 'https://i.pravatar.cc/100?img=11' }}
              style={styles.avatar}
            />
          </TouchableOpacity>
        </View>

        {/* --- WELCOME --- */}
        <View style={styles.welcomeSection}>
          <Text style={styles.helloText}>Hello, Alex!</Text>
          <Text style={styles.subText}>Ready to crush your goals today?</Text>
        </View>

        {/* --- HYDRATION BANNER --- */}
        <TouchableOpacity
          style={styles.hydrationBanner}
          onPress={() => navigation.navigate('WaterIntake', { currentHomeWater: waterConsumed })}
        >
          <View style={styles.bannerLeft}>
            <MaterialCommunityIcons name="water-check" size={28} color="#FFF" />
            <View style={styles.bannerTextContainer}>
              <Text style={styles.bannerTitle}>Hydration Check</Text>
              <Text style={styles.bannerDesc}>Track your water intake now to stay hydrated!</Text>
            </View>
          </View>
          <View style={styles.logWaterBtnInline}>
            <Text style={styles.logWaterBtnText}>Log Water</Text>
          </View>
        </TouchableOpacity>

        {/* --- STAT CARDS --- */}

        {/* 1. Daily Steps */}
        <View style={styles.card}>
          <View style={styles.stepsContainer}>
            <View style={[styles.stepsCircle, { borderTopColor: '#E9ECEF' }]}>
              <MaterialCommunityIcons name="walk" size={28} color="#999" />
              <Text style={styles.stepsValue}>0</Text>
            </View>
          </View>
          <Text style={styles.cardTitleCentred}>Daily Steps</Text>
          <Text style={styles.cardDescCentred}>0 / 10,000 steps goal</Text>
          <View style={styles.badgeRow}>
            <View style={[styles.badgeActive, { backgroundColor: '#F1F3F5' }]}>
              <Text style={[styles.badgeTextActive, { color: '#999' }]}>Inactive</Text>
            </View>
          </View>
        </View>

        {/* 2. Calories Burned */}
        <View style={[styles.card, styles.rowBetween]}>
          <View style={styles.iconDescRow}>
            <View style={[styles.iconBg, { backgroundColor: '#F1F3F5' }]}>
              <MaterialCommunityIcons name="fire" size={20} color="#999" />
            </View>
            <View>
              <Text style={styles.statLabel}>Calories Burned</Text>
              <Text style={styles.statValue}>
                0 <Text style={styles.statUnit}>kcal</Text>
              </Text>
            </View>
          </View>
          <Text style={[styles.percentBadge, { color: '#999', backgroundColor: '#F1F3F5' }]}>0%</Text>
        </View>

        {/* 3. Water Intake */}
        <TouchableOpacity
          style={[styles.card, styles.rowBetween]}
          onPress={() => navigation.navigate('WaterIntake', { currentHomeWater: waterConsumed })}
        >
          <View style={styles.iconDescRow}>
            <View style={[styles.iconBg, { backgroundColor: '#E3F2FD' }]}>
              <MaterialCommunityIcons name="water" size={20} color="#1976D2" />
            </View>
            <View>
              <Text style={styles.statLabel}>Water Intake</Text>
              <Text style={styles.statValue}>
                {waterConsumed.toFixed(2)} <Text style={styles.statUnit}>/ 2.5 L</Text>
              </Text>
            </View>
          </View>
          <MaterialCommunityIcons name="chevron-right" size={20} color="#CCC" />
        </TouchableOpacity>

        {/* 4. Heart Rate */}
        <View style={[styles.card, styles.rowBetween]}>
          <View style={styles.iconDescRow}>
            <View style={[styles.iconBg, { backgroundColor: '#F1F3F5' }]}>
              <MaterialCommunityIcons name="heart-pulse" size={20} color="#999" />
            </View>
            <View>
              <Text style={styles.statLabel}>Avg Heart Rate</Text>
              <Text style={styles.statValue}>-- <Text style={styles.statUnit}>bpm</Text></Text>
            </View>
          </View>
          <View style={[styles.statusBadge, { backgroundColor: '#F1F3F5' }]}>
            <Text style={[styles.statusBadgeText, { color: '#999' }]}>No Data</Text>
          </View>
        </View>

        {/* --- UP NEXT SECTION --- */}
        <View style={styles.upNextSection}>
          <Text style={styles.sectionTitle}>Up Next</Text>
          <TouchableOpacity style={styles.workoutCard}>
            <ImageBackground
              source={{ uri: 'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?q=80&w=400' }}
              style={styles.workoutImage}
            >
              <View style={styles.workoutBadge}>
                <Text style={styles.workoutBadgeText}>Cardio</Text>
              </View>
            </ImageBackground>
            <View style={styles.workoutInfo}>
              <Text style={styles.workoutTitle}>Morning HIIT Run</Text>
              <Text style={styles.workoutDesc}>High intensity intervals to boost metabolism.</Text>
            </View>
          </TouchableOpacity>
        </View>

        <View style={{ height: 100 }} />
      </ScrollView>

      {/* --- MODAL MENU --- */}
      <Modal
        animationType="fade"
        transparent={true}
        visible={menuVisible}
        onRequestClose={() => setMenuVisible(false)}
      >
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setMenuVisible(false)}
        >
          <View style={styles.menuContent}>
            <Text style={styles.menuTitle}>Settings</Text>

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
              <Text style={styles.menuItemText}>History</Text>
            </TouchableOpacity>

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

      {/* --- BOTTOM NAV --- */}
      <View style={styles.bottomNav}>
        <TouchableOpacity style={styles.navItem}>
          <View style={styles.activeNavPill}>
            <MaterialCommunityIcons name="home" size={24} color="#006B3C" />
            <Text style={styles.activeNavText}>Home</Text>
          </View>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.navItem}
          onPress={() => navigation.navigate('WorkoutDetail')}
        >
          <MaterialCommunityIcons name="dumbbell" size={24} color="#999" />
          <Text style={styles.navText}>Workouts</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.navItem}
          onPress={() => navigation.navigate('Meals', { waterValue: waterConsumed })}
        >
          <MaterialCommunityIcons name="silverware-fork-knife" size={24} color="#999" />
          <Text style={styles.navText}>Meals</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.navItem}
          onPress={() => navigation.navigate('Vitality')}
        >
          <MaterialCommunityIcons name="chart-box-outline" size={24} color="#999" />
          <Text style={styles.navText}>Vitality</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  scrollContent: {
    padding: 20,
    backgroundColor: '#FAFAFA'
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20
  },
  logoContainer: {
    flexDirection: 'row',
    alignItems: 'center'
  },
  logoText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#006B3C',
    marginLeft: 5
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#DDD'
  },
  welcomeSection: {
    marginBottom: 20
  },
  helloText: {
    fontSize: 26,
    fontWeight: 'bold',
    color: '#1A1A1A'
  },
  subText: {
    fontSize: 14,
    color: '#666',
    marginTop: 4
  },
  hydrationBanner: {
    backgroundColor: '#2CCB70',
    borderRadius: 16,
    padding: 15,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 20
  },
  bannerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1
  },
  bannerTextContainer: {
    marginLeft: 12,
    flex: 1
  },
  bannerTitle: {
    color: '#FFF',
    fontWeight: 'bold',
    fontSize: 15
  },
  bannerDesc: {
    color: '#FFF',
    fontSize: 12,
    marginTop: 2
  },
  logWaterBtnInline: {
    backgroundColor: '#00561B',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8
  },
  logWaterBtnText: {
    color: '#FFF',
    fontWeight: 'bold',
    fontSize: 12
  },
  card: {
    backgroundColor: '#FFF',
    borderRadius: 20,
    padding: 20,
    marginBottom: 15,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  rowBetween: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center'
  },
  iconDescRow: {
    flexDirection: 'row',
    alignItems: 'center'
  },
  iconBg: {
    width: 40,
    height: 40,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 15
  },
  stepsContainer: {
    alignItems: 'center',
    marginVertical: 15
  },
  stepsCircle: {
    width: 110,
    height: 110,
    borderRadius: 55,
    borderWidth: 8,
    borderColor: '#F1F3F5',
    alignItems: 'center',
    justifyContent: 'center'
  },
  stepsValue: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#1A1A1A'
  },
  cardTitleCentred: {
    fontSize: 18,
    fontWeight: 'bold',
    textAlign: 'center'
  },
  cardDescCentred: {
    fontSize: 13,
    color: '#666',
    textAlign: 'center',
    marginTop: 5,
    marginBottom: 15
  },
  badgeRow: {
    flexDirection: 'row',
    justifyContent: 'center'
  },
  badgeActive: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12
  },
  badgeTextActive: {
    fontSize: 12,
    fontWeight: 'bold'
  },
  statLabel: {
    fontSize: 13,
    color: '#666'
  },
  statValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1A1A1A'
  },
  statUnit: {
    fontSize: 13,
    fontWeight: 'normal',
    color: '#999'
  },
  percentBadge: {
    fontWeight: 'bold',
    fontSize: 12,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6
  },
  statusBadgeText: {
    fontSize: 12,
    fontWeight: 'bold'
  },
  upNextSection: {
    marginTop: 10
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 15
  },
  workoutCard: {
    backgroundColor: '#FFF',
    borderRadius: 16,
    overflow: 'hidden',
    elevation: 2
  },
  workoutImage: {
    height: 150,
    padding: 15,
    justifyContent: 'flex-end'
  },
  workoutBadge: {
    backgroundColor: '#1976D2',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    alignSelf: 'flex-start'
  },
  workoutBadgeText: {
    color: '#FFF',
    fontSize: 11,
    fontWeight: 'bold'
  },
  workoutInfo: {
    padding: 15
  },
  workoutTitle: {
    fontSize: 16,
    fontWeight: 'bold'
  },
  workoutDesc: {
    fontSize: 12,
    color: '#666',
    marginTop: 4
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.3)',
    justifyContent: 'flex-start',
    alignItems: 'flex-end',
    paddingTop: 80,
    paddingRight: 20
  },
  menuContent: {
    width: 200,
    backgroundColor: '#FFF',
    borderRadius: 12,
    padding: 15,
    elevation: 5
  },
  menuTitle: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#CCC',
    marginBottom: 10,
    textTransform: 'uppercase'
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10
  },
  menuItemText: {
    fontSize: 15,
    marginLeft: 10
  },
  bottomNav: {
    flexDirection: 'row',
    backgroundColor: '#FFF',
    paddingVertical: 12,
    borderTopWidth: 1,
    borderColor: '#EEE',
    justifyContent: 'space-around'
  },
  navItem: {
    alignItems: 'center',
    flex: 1
  },
  activeNavPill: {
    backgroundColor: '#E6F4EA',
    paddingHorizontal: 15,
    paddingVertical: 6,
    borderRadius: 20,
    flexDirection: 'row',
    alignItems: 'center'
  },
  activeNavText: {
    color: '#006B3C',
    fontWeight: 'bold',
    marginLeft: 5,
    fontSize: 12
  },
  navText: {
    fontSize: 10,
    color: '#999',
    marginTop: 4
  }
});

export default Home;