import React, { useState, useEffect, useRef, useContext } from 'react';
import {
    View, Text, TextInput, TouchableOpacity,
    FlatList, Image, KeyboardAvoidingView, Platform, ActivityIndicator,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useRoute, useNavigation } from '@react-navigation/native';
import SafeScreen from '../../components/SafeScreen';
import { authApis, endpoints } from '../../configs/Apis';
import { MyUserContext } from '../../configs/Contexts';
import S from './Style';

const Chat = () => {
    const route = useRoute();
    const navigation = useNavigation();
    const [{ token, user }] = useContext(MyUserContext);

    const { connectionId, expertName, expertAvatar } = route.params || {};

    const [messages, setMessages] = useState([]);
    const [message, setMessage]   = useState('');
    const [loading, setLoading]   = useState(false);
    const [sending, setSending]   = useState(false);
    const flatListRef = useRef();

    useEffect(() => {
        loadMessages();
    }, []);

    const loadMessages = async () => {
        if (!connectionId) return;
        setLoading(true);
        try {
            const res = await authApis(token).get(endpoints['connection_messages'](connectionId));
            setMessages(res.data);
        } catch (ex) {
            console.error(ex);
        } finally {
            setLoading(false);
        }
    };

    const handleSend = async () => {
        if (!message.trim() || sending) return;
        const text = message.trim();
        setMessage('');
        setSending(true);
        try {
            const res = await authApis(token).post(endpoints['connection_messages'](connectionId), {
                content: text,
                msg_type: 'text',
            });
            setMessages(prev => [...prev, res.data]);
            setTimeout(() => flatListRef.current?.scrollToEnd({ animated: true }), 100);
        } catch (ex) {
            console.error(ex);
        } finally {
            setSending(false);
        }
    };

    const formatTime = (dateStr) => {
        if (!dateStr) return '';
        const d = new Date(dateStr);
        return d.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });
    };

    const renderMessage = ({ item, index }) => {
        const isMe = item.sender === user?.id;
        const showAvatar = !isMe && (index === 0 || messages[index - 1]?.sender !== item.sender);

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
                    <Text style={[S.timeText, isMe && { textAlign: 'right' }]}>{formatTime(item.created_date)}</Text>
                </View>
            </View>
        );
    };

    return (
        <SafeScreen>
            {/* HEADER */}
            <View style={S.chatHeader}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={S.headerBtn}>
                    <MaterialCommunityIcons name="arrow-left" size={24} color="#333" />
                </TouchableOpacity>
                <View style={S.expertProfile}>
                    <Image
                        source={{ uri: expertAvatar || 'https://i.pravatar.cc/150?img=68' }}
                        style={S.chatAvatar}
                    />
                    <View style={S.headerInfo}>
                        <Text style={S.chatExpertName}>{expertName || 'Chuyên Gia'}</Text>
                        <Text style={S.expertRole}>Chuyên Gia Sức Khỏe</Text>
                    </View>
                </View>
                <TouchableOpacity style={S.headerBtn} onPress={loadMessages}>
                    <MaterialCommunityIcons name="refresh" size={22} color="#333" />
                </TouchableOpacity>
            </View>

            {/* MESSAGES */}
            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 45}
                style={{ flex: 1, backgroundColor: '#F0F2F5' }}
            >
                {loading ? (
                    <ActivityIndicator color="#006B3C" style={{ flex: 1 }} />
                ) : (
                    <FlatList
                        ref={flatListRef}
                        data={messages}
                        keyExtractor={item => item.id.toString()}
                        renderItem={renderMessage}
                        contentContainerStyle={S.chatContent}
                        onLayout={() => flatListRef.current?.scrollToEnd({ animated: false })}
                        ListEmptyComponent={
                            <View style={S.emptyContainer}>
                                <MaterialCommunityIcons name="chat-outline" size={50} color="#DDD" />
                                <Text style={S.emptyText}>Bắt đầu trò chuyện với {expertName}</Text>
                            </View>
                        }
                    />
                )}

                {/* INPUT */}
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
                            ? <ActivityIndicator color="#FFF" size="small" />
                            : <MaterialCommunityIcons name="send" size={20} color="#FFF" />
                        }
                    </TouchableOpacity>
                </View>
            </KeyboardAvoidingView>
        </SafeScreen>
    );
};

export default Chat;
