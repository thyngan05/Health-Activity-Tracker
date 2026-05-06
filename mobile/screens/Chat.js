import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Image,
  SafeAreaView,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useRoute, useNavigation } from '@react-navigation/native';

const Chat = () => {
  const route = useRoute();
  const navigation = useNavigation();
  const { expertName } = route.params || { expertName: 'Expert' }; // Nhận tên từ trang Experts
  const [message, setMessage] = useState('');

  // Dữ liệu tin nhắn giả lập để giống hình mẫu
  const [chatHistory] = useState([
    {
      id: 1,
      sender: 'expert',
      text: 'Hello! I reviewed your latest meal logs. Your protein intake looks great, but we might want to adjust your carbs for workout days.',
      time: '10:02 AM',
    },
    {
      id: 2,
      sender: 'me',
      text: 'Hi Dr. Jenkins! Thanks for checking. What kind of carbs would you recommend before my morning runs?',
      time: '10:05 AM',
    },
    {
      id: 3,
      sender: 'expert',
      text: 'For early runs, easily digestible carbs are best. Try half a banana or a slice of sourdough toast with a little jam about 30 minutes before you head out.',
      time: '10:08 AM',
    },
    {
      id: 4,
      sender: 'expert',
      file: 'Pre-Workout_Snacks.pdf',
      fileSize: '1.2 MB',
      time: '10:08 AM',
    },
  ]);

  return (
    <SafeAreaView style={styles.container}>
      {/* Header Chuyên Gia */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <MaterialCommunityIcons name="arrow-left" size={24} color="#333" />
        </TouchableOpacity>

        <View style={styles.expertProfile}>
          <View>
            <Image
              source={{ uri: 'https://i.pravatar.cc/150?u=sarah' }}
              style={styles.avatar}
            />
            <View style={styles.onlineStatus} />
          </View>
          <View style={styles.headerInfo}>
            <Text style={styles.expertName}>{expertName}</Text>
            <Text style={styles.expertRole}>Nutritionist • Online</Text>
          </View>
        </View>

        <TouchableOpacity>
          <MaterialCommunityIcons name="dots-vertical" size={24} color="#333" />
        </TouchableOpacity>
      </View>

      {/* Nội dung Chat */}
      <ScrollView contentContainerStyle={styles.chatContent}>
        <View style={styles.dateLabel}>
          <Text style={styles.dateText}>Today</Text>
        </View>

        {chatHistory.map((item) => (
          <View key={item.id} style={[
            styles.messageWrapper,
            item.sender === 'me' ? styles.myMessageWrapper : styles.expertMessageWrapper
          ]}>
            {item.text && (
              <View style={[
                styles.messageBubble,
                item.sender === 'me' ? styles.myBubble : styles.expertBubble
              ]}>
                <Text style={[
                  styles.messageText,
                  item.sender === 'me' ? styles.myText : styles.expertText
                ]}>{item.text}</Text>
              </View>
            )}

            {item.file && (
              <View style={styles.fileBubble}>
                <View style={styles.fileIconBox}>
                  <MaterialCommunityIcons name="file-document" size={24} color="#FFF" />
                </View>
                <View style={styles.fileInfo}>
                  <Text style={styles.fileName}>{item.file}</Text>
                  <Text style={styles.fileSize}>{item.fileSize}</Text>
                </View>
              </View>
            )}

            <Text style={styles.timeText}>{item.time}</Text>
          </View>
        ))}
      </ScrollView>

      {/* Ô nhập tin nhắn */}
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={90}
      >
        <View style={styles.inputArea}>
          <TouchableOpacity style={styles.attachBtn}>
            <MaterialCommunityIcons name="paperclip" size={24} color="#666" />
          </TouchableOpacity>

          <View style={styles.inputContainer}>
            <TextInput
              style={styles.input}
              placeholder="Type a message..."
              value={message}
              onChangeText={setMessage}
            />
          </View>

          <TouchableOpacity style={styles.sendBtn}>
            <MaterialCommunityIcons name="send" size={24} color="#FFF" />
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8F9FA' },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 15,
    backgroundColor: '#FFF',
    borderBottomWidth: 1,
    borderBottomColor: '#EEE',
    justifyContent: 'space-between',
  },
  expertProfile: { flexDirection: 'row', alignItems: 'center', flex: 1, marginLeft: 15 },
  avatar: { width: 40, height: 40, borderRadius: 20 },
  onlineStatus: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#4CAF50',
    position: 'absolute',
    bottom: 0,
    right: 0,
    borderWidth: 2,
    borderColor: '#FFF',
  },
  headerInfo: { marginLeft: 10 },
  expertName: { fontSize: 16, fontWeight: 'bold' },
  expertRole: { fontSize: 12, color: '#888' },

  chatContent: { padding: 15 },
  dateLabel: { alignSelf: 'center', backgroundColor: '#EEE', paddingHorizontal: 12, paddingVertical: 4, borderRadius: 10, marginBottom: 20 },
  dateText: { fontSize: 12, color: '#888' },

  messageWrapper: { marginBottom: 15, maxWidth: '80%' },
  myMessageWrapper: { alignSelf: 'flex-end' },
  expertMessageWrapper: { alignSelf: 'flex-start' },

  messageBubble: { padding: 12, borderRadius: 15 },
  expertBubble: { backgroundColor: '#FFF', borderBottomLeftRadius: 0 },
  myBubble: { backgroundColor: '#006B3C', borderBottomRightRadius: 0 },

  messageText: { fontSize: 15, lineHeight: 20 },
  expertText: { color: '#333' },
  myText: { color: '#FFF' },

  timeText: { fontSize: 10, color: '#AAA', marginTop: 5, alignSelf: 'flex-end' },

  fileBubble: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF',
    padding: 12,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: '#EEE',
    marginTop: 5,
  },
  fileIconBox: { backgroundColor: '#4285F4', padding: 8, borderRadius: 8 },
  fileInfo: { marginLeft: 10 },
  fileName: { fontWeight: 'bold', fontSize: 14 },
  fileSize: { fontSize: 12, color: '#888' },

  inputArea: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 10,
    backgroundColor: '#FFF',
    borderTopWidth: 1,
    borderTopColor: '#EEE',
  },
  attachBtn: { padding: 10 },
  inputContainer: {
    flex: 1,
    backgroundColor: '#F1F3F5',
    borderRadius: 25,
    paddingHorizontal: 15,
    height: 45,
    justifyContent: 'center',
  },
  input: { fontSize: 16 },
  sendBtn: {
    backgroundColor: '#006B3C',
    width: 45,
    height: 45,
    borderRadius: 22.5,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 10,
  },
});

export default Chat;