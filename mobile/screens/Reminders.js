import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Switch, TextInput } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';

const Reminders = ({ navigation }) => {
  const [reminders, setReminders] = useState([
    { id: 1, title: 'Hydration Check', time: '08:00 AM', icon: 'water', color: '#E0F2FE', active: true },
    { id: 2, title: 'Strength Training', time: '05:30 PM', icon: 'weight-lifter', color: '#FEE2E2', active: true },
  ]);

  return (
    <View style={styles.container}>
      <ScrollView style={styles.content}>
        <Text style={styles.headerTitle}>Reminders</Text>
        <Text style={styles.subTitle}>Stay on track with your daily wellness goals.</Text>

        <TouchableOpacity style={styles.addButton}>
          <MaterialCommunityIcons name="plus" size={20} color="white" />
          <Text style={styles.addButtonText}>New Reminder</Text>
        </TouchableOpacity>

        <Text style={styles.sectionTitle}>Active Reminders</Text>

        {reminders.map((item) => (
          <View key={item.id} style={styles.reminderCard}>
            <View style={[styles.iconContainer, { backgroundColor: item.color }]}>
              <MaterialCommunityIcons name={item.icon} size={24} color="#3B82F6" />
            </View>
            <View style={styles.reminderInfo}>
              <Text style={styles.reminderName}>{item.title}</Text>
              <Text style={styles.reminderTime}>{item.time}</Text>
            </View>
            <Switch value={item.active} onValueChange={() => {}} trackColor={{ true: '#22C55E' }} />
          </View>
        ))}

        <View style={styles.createContainer}>
          <Text style={styles.sectionTitle}>Create Reminder</Text>
          <Text style={styles.label}>Category</Text>
          <View style={styles.categoryRow}>
             {['Water', 'Workout', 'Sleep', 'Custom'].map((cat) => (
               <TouchableOpacity key={cat} style={styles.catItem}>
                 <Text style={styles.catText}>{cat}</Text>
               </TouchableOpacity>
             ))}
          </View>

          <Text style={styles.label}>Title</Text>
          <TextInput style={styles.input} placeholder="e.g. Drink a glass of water" />

          <TouchableOpacity style={styles.saveButton}>
            <Text style={styles.saveButtonText}>Save Reminder</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

      {/* Thanh Bottom Nav đã sửa lỗi điều hướng */}
      <View style={styles.bottomNav}>
        <TouchableOpacity
          style={styles.navItem}
          onPress={() =>
            navigation.reset({
              index: 0,
              routes: [{ name: 'Home' }],
            })
          }
        >
          <MaterialCommunityIcons name="home" size={26} color="#006B3C" />
          <Text style={[styles.navText, {color: '#006B3C', fontWeight: 'bold'}]}>Home</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.navItem} onPress={() => navigation.navigate('WorkoutDetail')}>
          <MaterialCommunityIcons name="dumbbell" size={26} color="#999" />
          <Text style={styles.navText}>Workouts</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.navItem} onPress={() => navigation.navigate('Meals')}>
          <MaterialCommunityIcons name="silverware-fork-knife" size={26} color="#999" />
          <Text style={styles.navText}>Meals</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.navItem} onPress={() => navigation.navigate('Vitality')}>
          <MaterialCommunityIcons name="chart-box-outline" size={26} color="#999" />
          <Text style={styles.navText}>Vitality</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFC' },
  content: { padding: 20 },
  headerTitle: { fontSize: 28, fontWeight: 'bold', color: '#1E293B', marginTop: 40 },
  subTitle: { color: '#64748B', marginVertical: 5 },
  addButton: { backgroundColor: '#22C55E', flexDirection: 'row', padding: 12, borderRadius: 10, width: 160, alignItems: 'center', marginTop: 10 },
  addButtonText: { color: 'white', fontWeight: 'bold', marginLeft: 5 },
  sectionTitle: { fontSize: 20, fontWeight: 'bold', marginTop: 25, marginBottom: 15 },
  reminderCard: { backgroundColor: 'white', padding: 15, borderRadius: 15, flexDirection: 'row', alignItems: 'center', marginBottom: 12, elevation: 2 },
  iconContainer: { padding: 10, borderRadius: 50, marginRight: 15 },
  reminderInfo: { flex: 1 },
  reminderName: { fontSize: 16, fontWeight: 'bold' },
  reminderTime: { fontSize: 18, color: '#1E293B', marginTop: 2 },
  createContainer: { marginTop: 20, paddingBottom: 120 },
  label: { fontWeight: 'bold', marginTop: 15, marginBottom: 5 },
  categoryRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 15 },
  catItem: { backgroundColor: 'white', padding: 10, borderRadius: 10, borderWidth: 1, borderColor: '#E2E8F0', width: '23%', alignItems: 'center' },
  catText: { fontSize: 11 },
  input: { backgroundColor: 'white', padding: 12, borderRadius: 10, borderWidth: 1, borderColor: '#E2E8F0' },
  saveButton: { backgroundColor: '#065F46', padding: 15, borderRadius: 12, alignItems: 'center', marginTop: 25 },
  saveButtonText: { color: 'white', fontWeight: 'bold', fontSize: 16 },
  bottomNav: { flexDirection: 'row', backgroundColor: '#FFF', paddingVertical: 12, borderTopWidth: 1, borderColor: '#EEE', position: 'absolute', bottom: 0, width: '100%', justifyContent: 'space-around' },
  navItem: { alignItems: 'center', flex: 1 },
  navText: { fontSize: 10, color: '#999', marginTop: 4 }
});

export default Reminders;