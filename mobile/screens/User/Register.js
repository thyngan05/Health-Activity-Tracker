import React, { useState } from 'react';
import { View, Text, TouchableOpacity, KeyboardAvoidingView, Platform, ScrollView, TouchableWithoutFeedback, Keyboard, Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { TextInput, Button, HelperText, Surface } from 'react-native-paper';
import { useNavigation } from '@react-navigation/native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import * as ImgPicker from 'expo-image-picker';
import GradientBackground from '../../components/GradientBackground';
import S from './Style';
import Apis, { endpoints } from '../../configs/Apis';

const Register = () => {
    const userInfo = [
        { field: 'first_name', label: 'Tên',                icon: 'account',        placeholder: 'e.g. An' },
        { field: 'last_name',  label: 'Họ và tên lót',      icon: 'account',        placeholder: 'e.g. Nguyễn Văn' },
        { field: 'username',   label: 'Tên đăng nhập',      icon: 'account-circle', placeholder: 'e.g. nguyenvana99' },
        { field: 'email',      label: 'Email',              icon: 'email',          keyboardType: 'email-address' },
        { field: 'phone',      label: 'Số điện thoại',      icon: 'phone',          keyboardType: 'phone-pad' },
        { field: 'password',   label: 'Mật khẩu',           icon: 'lock',           secureTextEntry: true },
        { field: 'confirm',    label: 'Xác nhận mật khẩu', icon: 'lock-check',     secureTextEntry: true },
    ];

    const [user, setUser] = useState({});
    const [err, setErr] = useState('');
    const [loading, setLoading] = useState(false);
    const [secureFields, setSecureFields] = useState({ password: true, confirm: true });
    const nav = useNavigation();

    const picker = async () => {
        let { status } = await ImgPicker.requestMediaLibraryPermissionsAsync();
        if (status !== 'granted') { alert('Quyền truy cập bị từ chối!'); return; }
        const result = await ImgPicker.launchImageLibraryAsync({ allowsEditing: true, aspect: [1, 1], quality: 0.5 });
        if (!result.canceled) setUser({ ...user, avatar: result.assets[0] });
    };

    const validate = () => {
        for (var i of userInfo)
            if (!(i.field in user) || !user[i.field])
            {
                setErr(`Vui lòng nhập ${i.label}!`);
                return false;
            }
        if (user.password !== user.confirm) { setErr('Mật khẩu không khớp!'); return false; }
        return true;
    };

    const register = async () => {
        if (!validate()) return;
        setErr('');
        try {
            setLoading(true);
            let form = new FormData();
            for (let key of Object.keys(user)) {
                if (key !== 'confirm') {
                    if (key === 'avatar') {
                        form.append('avatar', { uri: user.avatar.uri, name: user.avatar.fileName || 'avatar.jpg', type: 'image/jpeg' });
                    } else {
                        form.append(key, user[key]);
                    }
                }
            }
            let res = await Apis.post(endpoints['register'], form, { headers: { 'Content-Type': 'multipart/form-data' } });
            if (res.status === 201) nav.navigate('Login');
        } catch (ex) {
            const data = ex.response?.data;
            if (data) {
                const firstField = Object.keys(data)[0];
                setErr(Array.isArray(data[firstField]) ? data[firstField][0] : JSON.stringify(data));
            } else if (!ex.response) {
                setErr('Không thể kết nối đến server!');
            } else {
                setErr('Đăng ký thất bại, vui lòng thử lại!');
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <GradientBackground>
            <SafeAreaView style={S.container}>
                <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
                    <View style={{ flex: 1 }}>
                        <KeyboardAvoidingView
                            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                            style={{ flex: 1 }}
                            keyboardVerticalOffset={Platform.OS === 'android' ? -50 : 0}
                        >
                            <ScrollView
                                contentContainerStyle={S.scrollContent}
                                showsVerticalScrollIndicator={false}
                                keyboardShouldPersistTaps="handled"
                                bounces={false}
                            >
                                <View style={S.centerContainer}>
                                    <View style={S.headerSection}>
                                        <Text style={S.welcomeText}>Tạo Tài Khoản</Text>
                                        <Text style={S.subText}>Tham gia HealthTrack ngay hôm nay</Text>
                                    </View>

                                    <Surface style={S.form} elevation={2}>
                                        <TouchableOpacity style={S.avatarContainer} onPress={picker}>
                                            {user.avatar ? (
                                                <Image source={{ uri: user.avatar.uri }} style={S.avatarImg} />
                                            ) : (
                                                <View style={S.avatarPlaceholder}>
                                                    <MaterialCommunityIcons name="camera-plus" size={32} color="#999" />
                                                    <Text style={S.avatarHint}>Tải ảnh lên</Text>
                                                </View>
                                            )}
                                        </TouchableOpacity>

                                        {userInfo.map((item) => (
                                            <TextInput
                                                key={item.field}
                                                label={item.label}
                                                value={user[item.field] || ''}
                                                onChangeText={v => setUser({ ...user, [item.field]: v })}
                                                left={<TextInput.Icon icon={item.icon} />}
                                                right={item.secureTextEntry
                                                    ? <TextInput.Icon
                                                        icon={secureFields[item.field] ? 'eye-off' : 'eye'}
                                                        onPress={() => setSecureFields(p => ({ ...p, [item.field]: !p[item.field] }))}
                                                    />
                                                    : null
                                                }
                                                secureTextEntry={item.secureTextEntry ? secureFields[item.field] : false}
                                                keyboardType={item.keyboardType || 'default'}
                                                autoCapitalize="none"
                                                mode="outlined"
                                                style={S.input}
                                            />
                                        ))}

                                        <HelperText type="error" visible={!!err}>{err}</HelperText>

                                        <Button
                                            mode="contained"
                                            onPress={register}
                                            loading={loading}
                                            disabled={loading}
                                            style={S.loginBtn}
                                            contentStyle={{ height: 52 }}
                                        >
                                            Đăng Ký
                                        </Button>
                                    </Surface>

                                    <View style={S.footer}>
                                        <Text style={S.footerText}>Đã có tài khoản? </Text>
                                        <TouchableOpacity onPress={() => nav.navigate('Login')}>
                                            <Text style={S.signUpText}>Đăng Nhập</Text>
                                        </TouchableOpacity>
                                    </View>
                                </View>
                            </ScrollView>
                        </KeyboardAvoidingView>
                    </View>
                </TouchableWithoutFeedback>
            </SafeAreaView>
        </GradientBackground>
    );
};

export default Register;
