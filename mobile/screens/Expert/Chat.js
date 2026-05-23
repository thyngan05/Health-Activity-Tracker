import React, { useState, useEffect, useRef, useContext } from 'react';
import { View, Text, TextInput, FlatList, Image, KeyboardAvoidingView, Platform, TouchableOpacity } from 'react-native';
import { Appbar, Avatar, IconButton, ActivityIndicator } from 'react-native-paper';
import { useRoute, useNavigation } from '@react-navigation/native';
import { collection, addDoc, onSnapshot, orderBy, query, serverTimestamp } from 'firebase/firestore';
import SafeScreen from '../../components/SafeScreen';
import { db } from '../../configs/firebase';
import { MyUserContext } from '../../configs/Contexts';
import S from './Style';

const Chat = () => {
    const route = useRoute();
    const navigation = useNavigation();
    const [{ user }] = useContext(MyUserContext);
    const { connectionId, expertName, expertAvatar } = route.params || {};

    const [messages, setMessages] = useState([]);
    const [message, setMessage]   = useState('');
    const [loading, setLoading]   = useState(true);
    const [sending, setSending]   = useState(false);
    const flatListRef = useRef();

    useEffect(() => {
        if (!connectionId) return;
        const q = query(
            collection(db, 'chats', String(connectionId), 'messages'),
            orderBy('created_at', 'asc')
        );
        const unsubscribe = onSnapshot(q, (snapshot) => {
            setMessages(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
            setLoading(false);
            setTimeout(() => flatListRef.current?.scrollToEnd({ animated: true }), 100);
        });
        return () => unsubscribe();
    }, [connectionId]);

    const handleSend = async () => {
        if (!message.trim() || sending) return;
        const text = message.trim();
        setMessage('');
        setSending(true);
        try {
            await addDoc(collection(db, 'chats', String(connectionId), 'messages'), {
                content:     text,
                msg_type:    'text',
                sender_id:   user?.id,
                sender_name: user?.full_name || user?.username || 'Bạn',
                created_at:  serverTimestamp(),
            });
        } catch (ex) {
            console.error(ex);
            setMessage(text);
        } finally {
            setSending(false);
        }
    };

    const formatTime = (timestamp) => {
        if (!timestamp) return '';
        const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
        return date.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });
    };

    const renderMessage = ({ item, index }) => {
        const isMe = item.sender_id === user?.id;
        const showAvatar = !isMe && (index === 0 || messages[index - 1]?.sender_id !== item.sender_id);
        return (
            <View style={[S.msgRow, isMe ? S.msgRowMe : S.msgRowExpert]}>
                {!isMe && (
                    <Image
                        source={{ uri: expertAvatar || 'https://i.pravatar.cc/150?img=68' }}
                        style={showAvatar ? S.msgAvatar : S.msgAvatarHidden}
                    />
                )}
                <View style={{ maxWidth: '75%' }}>
                    <View style={[S.messageBubble, isMe ? S.myBubble : S.expertBubble]}>
                        <Text style={[S.messageText, isMe && S.myText]}>{item.content}</Text>
                    </View>
                    <Text style={[S.timeText, isMe && { textAlign: 'right' }]}>
                        {formatTime(item.created_at)}
                    </Text>
                </View>
            </View>
        );
    };

    return (
        <SafeScreen>
            <Appbar.Header style={{ backgroundColor: '#FFF', elevation: 1 }}>
                <Appbar.BackAction onPress={() => navigation.goBack()} />
                <Avatar.Image
                    source={{ uri: expertAvatar || 'https://i.pravatar.cc/150?img=68' }}
                    size={38}
                    style={{ marginRight: 8 }}
                />
                <Appbar.Content title={expertName || 'Chuyên Gia'} description="Chuyên Gia Sức Khỏe" />
            </Appbar.Header>

            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 45}
                style={{ flex: 1, backgroundColor: '#F0F2F5' }}
            >
                {loading ? (
                    <ActivityIndicator animating style={{ flex: 1 }} />
                ) : (
                    <FlatList
                        ref={flatListRef}
                        data={messages}
                        keyExtractor={item => item.id}
                        renderItem={renderMessage}
                        contentContainerStyle={S.chatContent}
                        onLayout={() => flatListRef.current?.scrollToEnd({ animated: false })}
                        ListEmptyComponent={
                            <View style={S.emptyContainer}>
                                <IconButton icon="chat-outline" size={50} iconColor="#DDD" />
                                <Text style={S.emptyText}>Bắt đầu trò chuyện với {expertName}</Text>
                            </View>
                        }
                    />
                )}

                <View style={S.inputArea}>
                    <View style={S.inputContainer}>
                        <TextInput
                            style={S.input}
                            placeholder="Nhập tin nhắn..."
                            value={message}
                            onChangeText={setMessage}
                            multiline
                            placeholderTextColor="#999"
                        />
                    </View>
                    <TouchableOpacity
                        style={[S.sendBtn, { backgroundColor: message.trim() ? '#006B3C' : '#CCC' }]}
                        onPress={handleSend}
                        disabled={!message.trim() || sending}
                    >
                        {sending
                            ? <ActivityIndicator animating color="#FFF" size="small" />
                            : <IconButton icon="send" size={20} iconColor="#FFF" style={{ margin: 0 }} />
                        }
                    </TouchableOpacity>
                </View>
            </KeyboardAvoidingView>
        </SafeScreen>
    );
};

export default Chat;
