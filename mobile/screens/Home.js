import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  Modal,
  StatusBar
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useNavigation, useRoute } from '@react-navigation/native';
import { GlobalStyles } from '../styles/Styles';
import Header from '../components/Header';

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
    <View style={{ flex: 1, backgroundColor: '#FFF' }}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFF" />

      <Header />


      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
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

        <TouchableOpacity
          style={[styles.card, styles.rowBetween]}
          onPress={() => navigation.navigate('Reminders')}
        >
          <View style={styles.iconDescRow}>
            <View style={[styles.iconBg, { backgroundColor: '#E0F2FE' }]}>
              <MaterialCommunityIcons name="bell-outline" size={20} color="#3B82F6" />
            </View>
            <View>
              <Text style={styles.statLabel}>Reminders</Text>
              <Text style={styles.statValue}>Set daily goals</Text>
            </View>
          </View>
          <MaterialCommunityIcons name="chevron-right" size={20} color="#CCC" />
        </TouchableOpacity>

        <View style={[styles.card, styles.rowBetween]}>
          <View style={styles.iconDescRow}>
            <View style={[styles.iconBg, { backgroundColor: '#F1F3F5' }]}>
              <MaterialCommunityIcons name="fire" size={20} color="#999" />
            </View>
            <View>
              <Text style={styles.statLabel}>Calories Burned</Text>
              <Text style={styles.statValue}>0 <Text style={styles.statUnit}>kcal</Text></Text>
            </View>
          </View>
          <Text style={[styles.percentBadge, { color: '#999', backgroundColor: '#F1F3F5' }]}>0%</Text>
        </View>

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

        <TouchableOpacity
          style={[styles.card, styles.rowBetween]}
          onPress={() => navigation.navigate('Experts')}
        >
          <View style={styles.iconDescRow}>
            <View style={[styles.iconBg, { backgroundColor: '#E6F4EA' }]}>
              <MaterialCommunityIcons name="account-search-outline" size={22} color="#006B3C" />
            </View>
            <View>
              <Text style={styles.statLabel}>Find Experts</Text>
              <Text style={styles.statValue}>Connect with professionals</Text>
            </View>
          </View>
          <MaterialCommunityIcons name="chevron-right" size={20} color="#CCC" />
        </TouchableOpacity>

        <View style={{ height: 100 }} />
      </ScrollView>

      {/* --- BOTTOM NAV --- */}
      <View style={styles.bottomNav}>
        <TouchableOpacity style={styles.navItem}>
          <View style={styles.activeNavPill}>
            <MaterialCommunityIcons name="home" size={24} color="#006B3C" />
            <Text style={styles.activeNavText}>Home</Text>
          </View>
        </TouchableOpacity>
        <TouchableOpacity style={styles.navItem} onPress={() => navigation.navigate('WorkoutDetail')}><MaterialCommunityIcons name="dumbbell" size={24} color="#999" /><Text style={styles.navText}>Workouts</Text></TouchableOpacity>
        <TouchableOpacity style={styles.navItem} onPress={() => navigation.navigate('Meals')}><MaterialCommunityIcons name="silverware-fork-knife" size={24} color="#999" /><Text style={styles.navText}>Meals</Text></TouchableOpacity>
        <TouchableOpacity style={styles.navItem} onPress={() => navigation.navigate('Vitality')}><MaterialCommunityIcons name="chart-box-outline" size={24} color="#999" /><Text style={styles.navText}>Vitality</Text></TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  scrollContent: { padding: 20, backgroundColor: '#FAFAFA' },
  welcomeSection: { marginBottom: 20 },
  helloText: { fontSize: 26, fontWeight: 'bold' },
  subText: { fontSize: 14, color: '#666', marginTop: 4 },
  hydrationBanner: { backgroundColor: '#2CCB70', borderRadius: 16, padding: 15, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 },
  bannerLeft: { flexDirection: 'row', alignItems: 'center', flex: 1 },
  bannerTextContainer: { marginLeft: 12, flex: 1 },
  bannerTitle: { color: '#FFF', fontWeight: 'bold', fontSize: 15 },
  bannerDesc: { color: '#FFF', fontSize: 12, marginTop: 2 },
  logWaterBtnInline: { backgroundColor: '#00561B', paddingHorizontal: 12, paddingVertical: 8, borderRadius: 8 },
  logWaterBtnText: { color: '#FFF', fontWeight: 'bold', fontSize: 12 },
  card: { backgroundColor: '#FFF', borderRadius: 20, padding: 20, marginBottom: 15, elevation: 2, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.1, shadowRadius: 2 },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  iconDescRow: { flexDirection: 'row', alignItems: 'center' },
  iconBg: { width: 40, height: 40, borderRadius: 10, alignItems: 'center', justifyContent: 'center', marginRight: 15 },
  stepsContainer: { alignItems: 'center', marginVertical: 15 },
  stepsCircle: { width: 110, height: 110, borderRadius: 55, borderWidth: 8, borderColor: '#F1F3F5', alignItems: 'center', justifyContent: 'center' },
  stepsValue: { fontSize: 22, fontWeight: 'bold', color: '#1A1A1A' },
  cardTitleCentred: { fontSize: 18, fontWeight: 'bold', textAlign: 'center' },
  cardDescCentred: { fontSize: 13, color: '#666', textAlign: 'center', marginTop: 5, marginBottom: 15 },
  badgeRow: { flexDirection: 'row', justifyContent: 'center' },
  badgeActive: { paddingHorizontal: 10, paddingVertical: 5, borderRadius: 12 },
  badgeTextActive: { fontSize: 12, fontWeight: 'bold' },
  statLabel: { fontSize: 13, color: '#666' },
  statValue: { fontSize: 16, fontWeight: 'bold', color: '#1A1A1A' },
  statUnit: { fontSize: 13, fontWeight: 'normal', color: '#999' },
  percentBadge: { fontWeight: 'bold', fontSize: 12, paddingHorizontal: 6, paddingVertical: 2, borderRadius: 6 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.3)', justifyContent: 'flex-start', alignItems: 'flex-end', paddingTop: 80, paddingRight: 20 },
  menuContent: { width: 220, backgroundColor: '#FFF', borderRadius: 12, padding: 15, elevation: 5 },
  menuTitle: { fontSize: 12, fontWeight: 'bold', color: '#999', marginBottom: 10, textTransform: 'uppercase' },
  menuItem: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12 },
  menuItemText: { fontSize: 15, marginLeft: 12, color: '#333' },
  menuDivider: { height: 1, backgroundColor: '#EEE', marginVertical: 8 },
  bottomNav: { flexDirection: 'row', backgroundColor: '#FFF', paddingVertical: 12, borderTopWidth: 1, borderColor: '#EEE', justifyContent: 'space-around' },
  navItem: { alignItems: 'center', flex: 1 },
  activeNavPill: { backgroundColor: '#E6F4EA', paddingHorizontal: 15, paddingVertical: 6, borderRadius: 20, flexDirection: 'row', alignItems: 'center' },
  activeNavText: { color: '#006B3C', fontWeight: 'bold', marginLeft: 5, fontSize: 12 },
  navText: { fontSize: 10, color: '#999', marginTop: 4 }
});

export default Home;