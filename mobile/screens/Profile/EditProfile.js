import React, { useState, useContext } from 'react';
import { View, Text, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { TextInput, Button, HelperText } from 'react-native-paper';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { MyUserContext } from '../../configs/Contexts';
import { authApis, endpoints } from '../../configs/Apis';
import G from '../../styles/Styles';
import S from './Style';

const EditProfile = () => {
    const navigation = useNavigation();
    const [{ user, token }, dispatch] = useContext(MyUserContext);

    const [form, setForm] = useState({
        full_name:  user?.full_name  || '',
        first_name: user?.first_name || '',
        last_name:  user?.last_name  || '',
        phone:      user?.phone      || '',
    });
    const [loading, setLoading] = useState(false);
    const [err, setErr] = useState('');

    const update = async () => {
        try {
            setLoading(true);
            setErr('');
            const res = await authApis(token).patch(endpoints['current_user'], JSON.stringify(form), {
                headers: { 'Content-Type': 'application/json' },
            });
            dispatch({ type: 'LOGIN', payload: { token, user: res.data } });
            navigation.goBack();
        } catch (ex) {
            setErr('Cập nhật thất bại, vui lòng thử lại!');
        } finally {
            setLoading(false);
        }
    };

    const fields = [
        { key: 'full_name',   label: 'Họ và tên',    icon: 'account' },
        { key: 'first_name',  label: 'Tên',           icon: 'account-outline' },
        { key: 'last_name',   label: 'Họ',            icon: 'account-outline' },
        { key: 'phone',       label: 'Số điện thoại', icon: 'phone', keyboardType: 'phone-pad' },
    ];

    return (
        <SafeAreaView style={S.screen}>
            <View style={S.header}>
                <TouchableOpacity onPress={() => navigation.goBack()}>
                    <MaterialCommunityIcons name="arrow-left" size={24} color="#333" />
                </TouchableOpacity>
                <Text style={S.title}>Chỉnh Sửa Hồ Sơ</Text>
                <View style={{ width: 24 }} />
            </View>

            <ScrollView contentContainerStyle={S.body}>
                {fields.map(f => (
                    <TextInput
                        key={f.key}
                        label={f.label}
                        value={form[f.key]}
                        onChangeText={v => setForm({ ...form, [f.key]: v })}
                        left={<TextInput.Icon icon={f.icon} />}
                        keyboardType={f.keyboardType || 'default'}
                        autoCapitalize="none"
                        mode="outlined"
                        style={G.textInput}
                        outlineStyle={G.textInputOutline}
                    />
                ))}

                <HelperText type="error" visible={!!err}>{err}</HelperText>

                <Button
                    mode="contained"
                    onPress={update}
                    loading={loading}
                    disabled={loading}
                    style={S.btn}
                    contentStyle={{ height: 50 }}
                >
                    Lưu Thay Đổi
                </Button>
            </ScrollView>
        </SafeAreaView>
    );
};

export default EditProfile;
