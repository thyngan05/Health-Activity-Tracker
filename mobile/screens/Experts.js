import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  TouchableOpacity,
  TextInput,
  SafeAreaView,
  StatusBar
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import Header from '../components/Header'; // Đã gọi đúng component dùng chung

const Experts = () => {
  const navigation = useNavigation();

  const categories = ['All Experts', 'Nutritionists', 'Personal Coaches', 'Physical Therapists', 'Mental Wellness'];

  const expertsList = [
    {
      id: '1',
      name: 'Dr. Sarah Jenkins',
      role: 'Clinical Nutritionist',
      rating: '4.9',
      reviews: '124',
      bio: 'Specializing in gut health, autoimmune diets, and sustainable weight management...',
      tags: ['Gut Health', 'Weight Loss'],
      avatar: 'https://i.pravatar.cc/150?u=sarah',
    },
    {
      id: '2',
      name: 'Marcus Chen',
      role: 'Elite Performance Coach',
      rating: '4.8',
      reviews: '89',
      bio: 'Focuses on functional hypertrophy, mobility, and athletic performance for everyday people.',
      tags: ['Strength', 'Mobility'],
      avatar: 'https://i.pravatar.cc/150?u=marcus',
    },
    {
      id: '3',
      name: 'Elena Rodriguez',
      role: 'Wellness & Mindset Coach',
      rating: '5.0',
      reviews: '210',
      bio: 'Integrating mindfulness, stress management, and holistic health practices for a balanced life.',
      tags: ['Mindfulness', 'Stress'],
      avatar: 'https://i.pravatar.cc/150?u=elena',
    }
  ];

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFF" />

      {/* 1. Header tự quản lý Menu Account, không cần thêm code gì ở đây nữa */}
      <Header />

      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.container}>
          {/* 2. Căn chỉnh lại tiêu đề cho thoáng hơn */}
          <Text style={styles.mainTitle}>Find Your Expert</Text>
          <Text style={styles.subTitle}>Connect with certified specialists to accelerate your journey.</Text>

          {/* Search Bar */}
          <View style={styles.searchContainer}>
            <MaterialCommunityIcons name="magnify" size={22} color="#999" />
            <TextInput
              placeholder="Search by name, specialty..."
              style={styles.searchInput}
              placeholderTextColor="#999"
            />
          </View>

          {/* Categories Tags */}
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.categoriesScroll}>
            {categories.map((cat, index) => (
              <TouchableOpacity key={cat} style={[styles.catTag, index === 0 && styles.catTagActive]}>
                <Text style={[styles.catTagText, index === 0 && styles.catTagTextActive]}>{cat}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

          {/* List Experts */}
          {expertsList.map((item) => (
            <View key={item.id} style={styles.expertCard}>
              <View style={styles.cardHeader}>
                <Image source={{ uri: item.avatar }} style={styles.avatar} />
                <View style={styles.info}>
                  <Text style={styles.name}>{item.name}</Text>
                  <Text style={styles.role}>{item.role}</Text>
                  <View style={styles.ratingRow}>
                    <MaterialCommunityIcons name="star" size={16} color="#FFB400" />
                    <Text style={styles.ratingText}>{item.rating} ({item.reviews} reviews)</Text>
                  </View>
                </View>
              </View>

              <Text style={styles.bio} numberOfLines={3}>{item.bio}</Text>

              <View style={styles.tagRow}>
                {item.tags.map(tag => (
                  <View key={tag} style={styles.tag}><Text style={styles.tagText}>{tag}</Text></View>
                ))}
              </View>

              <View style={styles.buttonRow}>
                <TouchableOpacity style={styles.btnOutline}>
                  <Text style={styles.btnTextOutline}>Profile</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.btnFilled}
                  onPress={() => navigation.navigate('Chat', { expertName: item.name })}
                >
                  <MaterialCommunityIcons name="chat-outline" size={18} color="#FFF" style={{marginRight: 6}} />
                  <Text style={styles.btnTextFilled}>Chat</Text>
                </TouchableOpacity>
              </View>
            </View>
          ))}
        </View>
        <View style={{ height: 40 }} />
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#FFF' },
  container: { padding: 20 },
  mainTitle: { fontSize: 28, fontWeight: 'bold', color: '#1A1A1A' }, // Giảm size một chút cho thanh thoát
  subTitle: { fontSize: 15, color: '#666', marginTop: 8, lineHeight: 22 },
  searchContainer: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#F8F9FA', borderRadius: 12, paddingHorizontal: 15, height: 50, marginTop: 20, borderWidth: 1, borderColor: '#EEE' },
  searchInput: { flex: 1, marginLeft: 10, fontSize: 15, color: '#333' },
  categoriesScroll: { marginTop: 20, marginBottom: 10 },
  catTag: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20, backgroundColor: '#FFF', borderWidth: 1, borderColor: '#EEE', marginRight: 10 },
  catTagActive: { backgroundColor: '#E8F5E9', borderColor: '#006B3C' },
  catTagText: { color: '#666', fontWeight: '500', fontSize: 13 },
  catTagTextActive: { color: '#006B3C', fontWeight: 'bold' },
  expertCard: { backgroundColor: '#FFF', borderRadius: 16, padding: 16, marginBottom: 16, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 10, elevation: 3, borderWidth: 1, borderColor: '#F0F0F0' },
  cardHeader: { flexDirection: 'row', alignItems: 'center' },
  avatar: { width: 60, height: 60, borderRadius: 30 },
  info: { marginLeft: 12, flex: 1 },
  name: { fontSize: 17, fontWeight: 'bold', color: '#1A1A1A' },
  role: { color: '#006B3C', fontSize: 13, fontWeight: '600', marginTop: 2 },
  ratingRow: { flexDirection: 'row', alignItems: 'center', marginTop: 4 },
  ratingText: { marginLeft: 4, color: '#888', fontSize: 12 },
  bio: { color: '#555', fontSize: 14, marginTop: 12, lineHeight: 20 },
  tagRow: { flexDirection: 'row', flexWrap: 'wrap', marginTop: 12, marginBottom: 16 },
  tag: { backgroundColor: '#F5F5F5', paddingHorizontal: 10, paddingVertical: 5, borderRadius: 6, marginRight: 8, marginBottom: 6 },
  tagText: { fontSize: 11, color: '#777', fontWeight: '500' },
  buttonRow: { flexDirection: 'row', gap: 10 }, // Dùng gap cho hiện đại
  btnOutline: { flex: 1, height: 48, borderRadius: 12, borderWidth: 1.5, borderColor: '#006B3C', justifyContent: 'center', alignItems: 'center' },
  btnFilled: { flex: 1, height: 48, borderRadius: 12, backgroundColor: '#006B3C', flexDirection: 'row', justifyContent: 'center', alignItems: 'center' },
  btnTextOutline: { color: '#006B3C', fontWeight: 'bold', fontSize: 16 },
  btnTextFilled: { color: '#FFF', fontWeight: 'bold', fontSize: 16 },
});

export default Experts;