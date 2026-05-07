import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Image,
  KeyboardAvoidingView,
  Platform,
  StatusBar,
  SafeAreaView,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useRoute, useNavigation } from '@react-navigation/native';
import SafeScreen from '../components/SafeScreen';

const Chat = () => {
  const route = useRoute();
  const navigation = useNavigation();
  const { expertName, expertAvatar } = route.params || {
    expertName: 'Dr. Sarah Jenkins',
    expertAvatar: 'https://i.pravatar.cc/150?u=sarah'
  };
  const [message, setMessage] = useState('');
  const [chatHistory, setChatHistory] = useState([]);
  const scrollViewRef = useRef();

  const handleSend = () => {
    if (message.trim().length === 0) return;
    const newMessage = {
      id: Date.now().toString(),
      sender: 'me',
      text: message,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };
    setChatHistory([...chatHistory, newMessage]);
    setMessage('');
    setTimeout(() => scrollViewRef.current?.scrollToEnd({ animated: true }), 100);
  };

  return (
    <SafeScreen>
      <StatusBar barStyle="dark-content" backgroundColor="#FFF" translucent={true} />

      <View style={styles.container}>
        {/* --- HEADER --- */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.headerBtn}>
            <MaterialCommunityIcons name="arrow-left" size={24} color="#333" />
          </TouchableOpacity>

          <View style={styles.expertProfile}>
            <Image
              source={{ uri: expertAvatar }}
              style={styles.avatar}
            />
            <View style={styles.headerInfo}>
              <Text style={styles.expertName}>{expertName}</Text>
              <Text style={styles.expertRole}>Nutritionist • Online</Text>
            </View>
          </View>

          <TouchableOpacity style={styles.headerBtn}>
            <MaterialCommunityIcons name="dots-vertical" size={24} color="#333" />
          </TouchableOpacity>
        </View>

        {/* --- CHAT CONTENT & INPUT --- */}
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 45}
          style={{ flex: 1 }}
        >
          <ScrollView
            ref={scrollViewRef}
            contentContainerStyle={styles.chatContent}
            onContentSizeChange={() => scrollViewRef.current?.scrollToEnd({ animated: true })}
          >
            {chatHistory.length === 0 ? (
              <View style={styles.emptyContainer}>
                <MaterialCommunityIcons name="chat-outline" size={50} color="#EEE" />
                <Text style={styles.emptyText}>Start chatting with {expertName}</Text>
              </View>
            ) : (
              chatHistory.map((item) => (
                <View key={item.id} style={[
                  styles.messageContainer,
                  item.sender === 'me' ? styles.myMsgContainer : styles.expertMsgContainer
                ]}>
                  <View style={[
                    styles.messageBubble,
                    item.sender === 'me' ? styles.myBubble : styles.expertBubble
                  ]}>
                    <Text style={[
                      styles.messageText,
                      item.sender === 'me' ? styles.myText : styles.expertText
                    ]}>{item.text}</Text>
                  </View>
                  <Text style={styles.timeText}>{item.time}</Text>
                </View>
              ))
            )}
          </ScrollView>

          {/* Input Area */}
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
                multiline
                placeholderTextColor="#999"
              />
            </View>
            <TouchableOpacity
              style={[styles.sendBtn, { backgroundColor: message.trim() ? '#006B3C' : '#CCC' }]}
              onPress={handleSend}
            >
              <MaterialCommunityIcons name="send" size={22} color="#FFF" />
            </TouchableOpacity>
          </View>
        </KeyboardAvoidingView>
      </View>
    </SafeScreen>
  );
};

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#FFF' },
  container: { flex: 1, backgroundColor: '#F9FAFB' },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 15,
    paddingVertical: 10,
    backgroundColor: '#FFF',
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  headerBtn: { padding: 5 },
  expertProfile: { flexDirection: 'row', alignItems: 'center', flex: 1, marginLeft: 10 },
  avatar: { width: 40, height: 40, borderRadius: 20 },
  headerInfo: { marginLeft: 10 },
  expertName: { fontSize: 16, fontWeight: 'bold' },
  expertRole: { fontSize: 12, color: '#888' },

  chatContent: { padding: 20, flexGrow: 1 },
  emptyContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', marginTop: 100 },
  emptyText: { color: '#AAA', marginTop: 10 },

  messageContainer: { marginBottom: 15, maxWidth: '80%' },
  myMsgContainer: { alignSelf: 'flex-end' },
  expertMsgContainer: { alignSelf: 'flex-start' },

  messageBubble: { padding: 12, borderRadius: 18 },
  expertBubble: { backgroundColor: '#FFF', borderTopLeftRadius: 2 },
  myBubble: { backgroundColor: '#006B3C', borderTopRightRadius: 2 },

  messageText: { fontSize: 15, color: '#333' },
  myText: { color: '#FFF' },
  timeText: { fontSize: 10, color: '#AAA', marginTop: 4, alignSelf: 'flex-end' },

  inputArea: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 10,
    backgroundColor: '#FFF',
    borderTopWidth: 1,
    borderTopColor: '#EEE',
    paddingBottom: Platform.OS === 'ios' ? 25 : 15,
  },
  inputContainer: {
    flex: 1,
    backgroundColor: '#F1F3F5',
    borderRadius: 22,
    paddingHorizontal: 15,
    marginHorizontal: 10,
    minHeight: 45,
    justifyContent: 'center'
  },
  input: { fontSize: 16, color: '#333' },
  sendBtn: {
    width: 45, height: 45, borderRadius: 22.5,
    justifyContent: 'center', alignItems: 'center'
  },
});

export default Chat;