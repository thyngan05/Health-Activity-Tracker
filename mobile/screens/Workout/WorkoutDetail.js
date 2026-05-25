import React, { useState, useContext, useCallback } from 'react';
import { FlatList, View, Alert } from 'react-native';
import { Card, ActivityIndicator, Text, Button, Chip, IconButton } from 'react-native-paper';
import { authApis, endpoints } from '../../configs/Apis';
import { MyUserContext } from '../../configs/Contexts';
import SafeScreen from '../../components/SafeScreen';
import { useFocusEffect } from '@react-navigation/native';

const WorkoutDetail = ({ route, navigation }) => {
    const { planId } = route.params;
    const [planDetail, setPlanDetail] = useState(null);
    const [loading, setLoading] = useState(true);
    const [selectedDay, setSelectedDay] = useState('Mon');
    const [userState] = useContext(MyUserContext);

    // 1. Tự động load dữ liệu mỗi khi quay lại màn hình này
    useFocusEffect(
        useCallback(() => {
            loadPlanDetail();
        }, [planId])
    );

    const loadPlanDetail = async () => {
        setLoading(true);
        try {
            const res = await authApis(userState.token).get(endpoints['workout_plan_detail'](planId));
            setPlanDetail(res.data);
        } catch (ex) {
            console.error("Lỗi lấy chi tiết:", ex);
            Alert.alert("Lỗi", "Không tải được kế hoạch!");
        } finally {
            setLoading(false);
        }
    };

    const deleteExercise = async (peId) => {
        try {
            // 1. Gọi API xóa
            await authApis(userState.token).delete(endpoints['plan_exercise_detail'](planId, peId));

            // 2. CẬP NHẬT GIAO DIỆN NGAY LẬP TỨC (Không cần reload trang)
            setPlanDetail(prev => {
                if (!prev) return null;
                return {
                    ...prev,
                    plan_exercises: prev.plan_exercises.filter(ex => ex.id !== peId)
                };
            });

            Alert.alert("Thành công", "Đã xóa bài tập!");
        } catch (ex) {
            console.log("Chi tiết lỗi:", ex.response?.data);
            Alert.alert("Lỗi", "Không xóa được!");
        }
    };

    const startWorkoutSession = async () => {
        try {
            setLoading(true);
            await authApis(userState.token).post(endpoints['plan_sessions'](planId), {
                plan_id: planId,
                note: "Bắt đầu buổi tập từ app"
            });
            Alert.alert("Thành công", "Bắt đầu buổi tập thành công!");
        } catch (ex) {
            Alert.alert("Lỗi", "Không thể bắt đầu buổi tập!");
        } finally {
            setLoading(false);
        }
    };

    const exercises = planDetail?.plan_exercises || [];
    const filteredExercises = exercises.filter(e => e.day_of_week === selectedDay);

    if (loading && !planDetail) return <SafeScreen><ActivityIndicator style={{marginTop: 50}} /></SafeScreen>;

    return (
        <SafeScreen>
            <Button icon="play" mode="contained" style={{margin: 10}} onPress={startWorkoutSession}>
                Bắt đầu tập
            </Button>

            <View style={{flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', margin: 5}}>
                {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(day => (
                    <Chip key={day} selected={selectedDay === day} onPress={() => setSelectedDay(day)} style={{margin: 2}}>
                        {day}
                    </Chip>
                ))}
            </View>

            <FlatList
                data={filteredExercises}
                keyExtractor={(item) => item.id.toString()}
                renderItem={({ item }) => (
                    <Card style={{ margin: 10 }}>
                        <Card.Title
                            title={item.exercise?.name}
                            subtitle={`Hiệp: ${item.sets} | Lần: ${item.reps}`}
                            right={(props) => <IconButton {...props} icon="delete" onPress={() => deleteExercise(item.id)} />}
                        />
                        <Card.Content>
                            <Text>Thời gian: {item.duration_min} phút</Text>
                        </Card.Content>
                    </Card>
                )}
            />

            <Button
                icon="plus"
                mode="contained"
                style={{margin: 20}}
                onPress={() => navigation.navigate('AddExerciseToPlan', { planId: planId, day: selectedDay })}
            >
                Thêm bài tập vào thứ {selectedDay}
            </Button>
        </SafeScreen>
    );
};

export default WorkoutDetail;