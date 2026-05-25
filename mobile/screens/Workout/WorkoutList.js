import React, { useState, useEffect, useContext } from 'react';
import { FlatList } from 'react-native';
import { Card, FAB, ActivityIndicator } from 'react-native-paper';
import { useNavigation } from '@react-navigation/native';
import { authApis, endpoints } from '../../configs/Apis';
import { MyUserContext } from '../../configs/Contexts';
import SafeScreen from '../../components/SafeScreen';

const WorkoutList = () => {
    const [plans, setPlans] = useState([]);
    const [loading, setLoading] = useState(true);
    const [userState] = useContext(MyUserContext);
    const navigation = useNavigation();

    useEffect(() => {
        const unsubscribe = navigation.addListener('focus', loadPlans); // Tự load lại khi quay lại trang này
        return unsubscribe;
    }, [navigation]);

    const loadPlans = async () => {
        setLoading(true);
        try {
            const res = await authApis(userState.token).get(endpoints['workout_plans']);
            setPlans(res.data.results ? res.data.results : res.data);
        } catch (ex) {
            console.error("Lỗi lấy danh sách:", ex);
        } finally {
            setLoading(false);
        }
    };

    if (loading) return <SafeScreen><ActivityIndicator style={{marginTop: 50}} /></SafeScreen>;

    return (
        <SafeScreen>
            <FlatList
                data={plans}
                keyExtractor={(item) => item.id.toString()}
                renderItem={({ item }) => (
                    <Card style={{ margin: 10 }} onPress={() => navigation.navigate('WorkoutDetail', { planId: item.id })}>
                        <Card.Title
                            title={item.plan_name}
                            subtitle={`Mục tiêu: ${item.goal} | Trạng thái: ${item.status}`}
                        />
                    </Card>
                )}
            />
            {/* Nút FAB để tạo kế hoạch mới */}
            <FAB
                style={{ position: 'absolute', margin: 16, right: 0, bottom: 0, backgroundColor: '#006B3C' }}
                icon="plus"
                color="white"
                onPress={() => alert("Chức năng tạo kế hoạch đang phát triển!")}
            />
        </SafeScreen>
    );
};
export default WorkoutList;