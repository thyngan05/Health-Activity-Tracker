import React, { useState, useEffect, useContext, useCallback } from 'react';
import { View, Text, TouchableOpacity, RefreshControl } from 'react-native';
import Animated from 'react-native-reanimated';
import { Card, Button, Chip, Dialog, Portal, TextInput as PaperInput } from 'react-native-paper';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useNavigation, useRoute } from '@react-navigation/native';
import Header from '../../components/Header';
import SafeScreen from '../../components/SafeScreen';
import useHideOnScroll from '../../hooks/useHideOnScroll';
import { authApis, endpoints } from '../../configs/Apis';
import { MyUserContext } from '../../configs/Contexts';
import S from './Style';

const Home = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const [{ token, user }] = useContext(MyUserContext);
  const isExpert = user?.role === 'expert';
  const [steps, setSteps] = useState(0);
  const [caloriesBurned, setCaloriesBurned] = useState(0);
  const [waterConsumed, setWaterConsumed] = useState(0.00);

  const [stepsGoal,    setStepsGoal]    = useState(10000);
  const [waterGoal,    setWaterGoal]    = useState(2.5);
  const [caloGoal,     setCaloGoal]     = useState(500);
  const [goalsVisible, setGoalsVisible] = useState(false);
  const [goalForm,     setGoalForm]     = useState({ steps: '10000', water: '2.5', calories: '500' });
  const [savingGoals,  setSavingGoals]  = useState(false);
  const [refreshing,   setRefreshing]   = useState(false);

  const { headerStyle, onScroll } = useHideOnScroll();

  const loadTodayTracking = async () => {
    const d = new Date();
    const today = `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
    try {
      const res = await authApis(token).get(`${endpoints['daily_trackings']}?date=${today}`);
      const record = res.data.results?.[0] ?? res.data?.[0];
      if (record) {
        setSteps(record.steps ?? 0);
        setCaloriesBurned(record.calories_burned ?? 0);
        setWaterConsumed((record.water_ml ?? 0) / 1000);
      }
      else {
        setSteps(0);
        setCaloriesBurned(0);
        setWaterConsumed(0);
      }
    } catch (ex) {
      console.error(ex);
    }
  };
  const loadGoals = async () => {
    try {
      const res = await authApis(token).get(endpoints['health_profile']);
      const d = res.data;
      const sGoal = d.daily_steps_goal    ?? 10000;
      const wGoal = (d.daily_water_goal_ml ?? 2500) / 1000;
      const cGoal = d.daily_calories_goal  ?? 500;
      setStepsGoal(sGoal);
      setWaterGoal(wGoal);
      setCaloGoal(cGoal);
      setGoalForm({ steps: String(sGoal), water: String(wGoal.toFixed(1)), calories: String(cGoal) });
    } catch (ex) { console.error(ex); }
  };

  const saveGoals = async () => {
    setSavingGoals(true);
    try {
      const sGoal = parseInt(goalForm.steps)         || 10000;
      const wGoal = parseFloat(goalForm.water)        || 2.5;
      const cGoal = parseInt(goalForm.calories)       || 500;
      await authApis(token).patch(endpoints['health_profile'], {
        daily_steps_goal:    sGoal,
        daily_water_goal_ml: Math.round(wGoal * 1000),
        daily_calories_goal: cGoal,
      });
      setStepsGoal(sGoal);
      setWaterGoal(wGoal);
      setCaloGoal(cGoal);
      setGoalsVisible(false);
    } catch (ex) { console.error(ex); }
    finally { setSavingGoals(false); }
  };

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await Promise.all([loadTodayTracking(), loadGoals()]);
    setRefreshing(false);
  }, []);

  useEffect(() => {
    loadTodayTracking();
    loadGoals();
  }, []);

  useEffect(() => {
    if (route.params?.updatedWater !== undefined) {
      setWaterConsumed(route.params.updatedWater);
      navigation.setParams({ updatedWater: undefined });
    }
  }, [route.params?.updatedWater]);

  return (
    <SafeScreen>
      <Portal>
        <Dialog visible={goalsVisible} onDismiss={() => setGoalsVisible(false)}>
          <Dialog.Title>Cài Đặt Mục Tiêu</Dialog.Title>
          <Dialog.Content>
            <PaperInput
              label="Bước chân / ngày"
              value={goalForm.steps}
              onChangeText={v => setGoalForm({ ...goalForm, steps: v })}
              keyboardType="numeric"
              mode="outlined"
              style={{ marginBottom: 12 }}
            />
            <PaperInput
              label="Nước uống / ngày (L)"
              value={goalForm.water}
              onChangeText={v => setGoalForm({ ...goalForm, water: v })}
              keyboardType="decimal-pad"
              mode="outlined"
              style={{ marginBottom: 12 }}
            />
            <PaperInput
              label="Calo đốt / ngày (kcal)"
              value={goalForm.calories}
              onChangeText={v => setGoalForm({ ...goalForm, calories: v })}
              keyboardType="numeric"
              mode="outlined"
            />
          </Dialog.Content>
          <Dialog.Actions>
            <Button onPress={() => setGoalsVisible(false)}>Hủy</Button>
            <Button onPress={saveGoals} loading={savingGoals} disabled={savingGoals}>Lưu</Button>
          </Dialog.Actions>
        </Dialog>
      </Portal>

      <Header headerStyle={headerStyle} />
      <Animated.ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[S.scrollContent, { paddingTop: 70 }]}
        onScroll={onScroll}
        scrollEventThrottle={16}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={['#006B3C']}
            tintColor="#006B3C"
          />
        }
      >

        {/* --- Welcome --- */}
        <View style={S.welcomeSection}>
          <Text style={S.helloText}>Xin chào!</Text>
          <Text style={S.subText}>Sẵn sàng chinh phục mục tiêu hôm nay chưa?</Text>
          <Button
            mode="outlined"
            icon="target"
            compact
            onPress={() => setGoalsVisible(true)}
            style={{ alignSelf: 'flex-start', marginTop: 8 }}
            textColor="#006B3C"
          >
            Đặt mục tiêu
          </Button>
        </View>


        {/* --- Steps Card --- */}
        <Card style={{ marginBottom: 15 }}>
          <Card.Content>
            <View style={S.stepsContainer}>
              <View style={S.stepsCircle}>
                <MaterialCommunityIcons name="walk" size={28} color="#999" />
                <Text style={S.stepsValue}>{steps.toLocaleString()}</Text>
              </View>
            </View>
            <Text style={S.cardTitleCentred}>Bước Chân Hôm Nay</Text>
            <Text style={S.cardDescCentred}>{steps.toLocaleString()} / {stepsGoal.toLocaleString()} bước mục tiêu</Text>
            <View style={S.badgeRow}>
              <Chip compact style={{ backgroundColor: '#F1F3F5' }} textStyle={{ color: '#006B3C' }}>
                {steps === 0 ? 'Chưa hoạt động' : steps >= stepsGoal ? 'Hoàn thành!' : 'Đang tiến hành'}
              </Chip>
            </View>
          </Card.Content>
        </Card>

        {/* --- Nhắc Nhở --- */}
        <Card style={{ marginBottom: 15 }} onPress={() => navigation.navigate('Reminders')}>
          <Card.Content style={S.rowBetween}>
            <View style={S.iconDescRow}>
              <View style={[S.iconBg, { backgroundColor: '#E0F2FE' }]}>
                <MaterialCommunityIcons name="bell-outline" size={20} color="#3B82F6" />
              </View>
              <View style={{ marginLeft: 12 }}>
                <Text style={S.statLabel}>Nhắc Nhở</Text>
                <Text style={S.statValue}>Đặt mục tiêu hàng ngày</Text>
              </View>
            </View>
            <MaterialCommunityIcons name="chevron-right" size={20} color="#CCC" />
          </Card.Content>
        </Card>

        {/* --- Calo --- */}
        {(() => {
          const GOAL = caloGoal;
          const pct  = Math.min(Math.round((caloriesBurned / GOAL) * 100), 100);
          const active = caloriesBurned > 0;
          return (
            <Card style={{ marginBottom: 15 }}>
              <Card.Content style={S.rowBetween}>
                <View style={S.iconDescRow}>
                  <View style={[S.iconBg, { backgroundColor: active ? '#FFF3E0' : '#F1F3F5' }]}>
                    <MaterialCommunityIcons name="fire" size={20} color={active ? '#F57C00' : '#999'} />
                  </View>
                  <View style={{ marginLeft: 12 }}>
                    <Text style={S.statLabel}>Calo Đã Đốt</Text>
                    <Text style={S.statValue}>{caloriesBurned.toLocaleString()} <Text style={S.statUnit}>/ {GOAL} kcal</Text></Text>
                  </View>
                </View>
                <Chip
                  compact
                  style={{ backgroundColor: active ? '#FFF3E0' : '#F1F3F5' }}
                  textStyle={{ color: active ? '#F57C00' : '#999', fontSize: 12 }}
                >
                  {pct}%
                </Chip>
              </Card.Content>
            </Card>
          );
        })()}

        {/* --- Nước uống --- */}
        <Card style={{ marginBottom: 15 }} onPress={() => navigation.navigate('WaterIntake', { currentHomeWater: waterConsumed })}>
          <Card.Content style={S.rowBetween}>
            <View style={S.iconDescRow}>
              <View style={[S.iconBg, { backgroundColor: '#E3F2FD' }]}>
                <MaterialCommunityIcons name="water" size={20} color="#1976D2" />
              </View>
              <View style={{ marginLeft: 12 }}>
                <Text style={S.statLabel}>Lượng Nước Uống</Text>
                <Text style={S.statValue}>{waterConsumed.toFixed(2)} <Text style={S.statUnit}>/ {waterGoal.toFixed(1)} L</Text></Text>
              </View>
            </View>
            <MaterialCommunityIcons name="chevron-right" size={20} color="#CCC" />
          </Card.Content>
        </Card>

        {/* --- Tìm chuyên gia (chỉ hiện cho user) --- */}
        {!isExpert && (
          <Card style={{ marginBottom: 15 }} onPress={() => navigation.navigate('Experts')}>
            <Card.Content style={S.rowBetween}>
              <View style={S.iconDescRow}>
                <View style={[S.iconBg, { backgroundColor: '#E6F4EA' }]}>
                  <MaterialCommunityIcons name="account-search-outline" size={22} color="#006B3C" />
                </View>
                <View style={{ marginLeft: 12 }}>
                  <Text style={S.statLabel}>Tìm Chuyên Gia</Text>
                  <Text style={S.statValue}>Kết nối với chuyên gia</Text>
                </View>
              </View>
              <MaterialCommunityIcons name="chevron-right" size={20} color="#CCC" />
            </Card.Content>
          </Card>
        )}

      </Animated.ScrollView>
    </SafeScreen>
  );
};

export default Home;
