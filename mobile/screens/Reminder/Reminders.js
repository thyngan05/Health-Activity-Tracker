import React, { useState } from 'react';
import { View, Text, TouchableOpacity, ScrollView, Switch, TextInput } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import S from './Style';

const Reminders = ({ navigation }) => {
  const [reminders, setReminders] = useState([
    { id: 1, title: 'Kiểm Tra Nước',  time: '08:00', icon: 'water',          color: '#E0F2FE', active: true },
    { id: 2, title: 'Tập Sức Mạnh',   time: '17:30', icon: 'weight-lifter',  color: '#FEE2E2', active: true },
  ]);

  return (
    <View style={S.container}>
      <ScrollView style={S.content}>
        <Text style={S.headerTitle}>Nhắc Nhở</Text>
        <Text style={S.subTitle}>Duy trì lịch trình theo mục tiêu sức khỏe hàng ngày.</Text>

        <TouchableOpacity style={S.addButton}>
          <MaterialCommunityIcons name="plus" size={20} color="white" />
          <Text style={S.addButtonText}>Nhắc Nhở Mới</Text>
        </TouchableOpacity>

        <Text style={S.sectionTitle}>Nhắc Nhở Đang Hoạt Động</Text>

        {reminders.map((item) => (
          <View key={item.id} style={S.reminderCard}>
            <View style={[S.iconContainer, { backgroundColor: item.color }]}>
              <MaterialCommunityIcons name={item.icon} size={24} color="#3B82F6" />
            </View>
            <View style={S.reminderInfo}>
              <Text style={S.reminderName}>{item.title}</Text>
              <Text style={S.reminderTime}>{item.time}</Text>
            </View>
            <Switch value={item.active} onValueChange={() => {}} trackColor={{ true: '#22C55E' }} />
          </View>
        ))}

        <View style={S.createContainer}>
          <Text style={S.sectionTitle}>Tạo Nhắc Nhở</Text>
          <Text style={S.label}>Danh Mục</Text>
          <View style={S.categoryRow}>
            {['Nước', 'Tập luyện', 'Ngủ', 'Tùy chỉnh'].map((cat) => (
              <TouchableOpacity key={cat} style={S.catItem}>
                <Text style={S.catText}>{cat}</Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text style={S.label}>Tiêu Đề</Text>
          <TextInput style={S.input} placeholder="vd. Uống một ly nước" />

          <TouchableOpacity style={S.saveButton}>
            <Text style={S.saveButtonText}>Lưu Nhắc Nhở</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
};

export default Reminders;
