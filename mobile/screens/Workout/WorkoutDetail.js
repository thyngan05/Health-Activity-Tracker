import React, { useState, useEffect, useContext } from 'react';
import { FlatList, View } from 'react-native';
import { Card, ActivityIndicator, Text, Button, Chip, IconButton } from 'react-native-paper';
import { authApis, endpoints } from '../../configs/Apis';
import { MyUserContext } from '../../configs/Contexts';
import SafeScreen from '../../components/SafeScreen';

const WorkoutDetail = ({ route }) => {
    const { planId } = route.params;
    const [planDetail, setPlanDetail] = useState(null);
    const [loading, setLoading] = useState(true);
    const [selectedDay, setSelectedDay] = useState('Mon');
    const [userState] = useContext(MyUserContext);

    useEffect(() => {
        loadPlanDetail();
    }, [planId]);

    const loadPlanDetail = async () => {
        setLoading(true);
        try {
            const res = await authApis(userState.token).get(endpoints['workout_plan_detail'](planId));
            setPlanDetail(res.data);
        } catch (ex) {
            console.error("Lỗi lấy chi tiết:", ex);
        } finally {
            setLoading(false);
        }
    };

    const startWorkoutSession = async () => {
        try {
            setLoading(true);
            await authApis(userState.token).post(endpoints['plan_sessions'](planId), {
                plan_id: planId,
                note: "Bắt đầu buổi tập từ app"
            });
            alert("Bắt đầu buổi tập thành công!");
        } catch (ex) {
            console.error("Lỗi:", ex);
            alert("Không thể bắt đầu buổi tập!");
        } finally {
            setLoading(false);
        }
    };

    const deleteExercise = async (peId) => {
        try {
            // Đảm bảo tên endpoint trong Apis.js là 'plan_exercise_detail'
            await authApis(userState.token).delete(endpoints['plan_exercise_detail'](planId, peId));
            alert("Đã xóa bài tập!");
            loadPlanDetail(); // Tự reload lại danh sách sau khi xóa
        } catch (err) {
            alert("Lỗi xóa bài tập!");
        }
    };
    const createNewPlan = async (data) => {
    // data = { "name": "...", "goal": "..." }
    await authApis(userState.token).post(endpoints['create_plan'], data);
    };
    const updateExerciseInPlan = async (planId, peId, data) => {
    // data = { "sets": 4, "reps": 12 }
    await authApis(userState.token).patch(endpoints['plan_exercise_detail'](planId, peId), data);
    };
    const loadWorkoutSessions = async () => {
    const res = await authApis(userState.token).get(endpoints['workout_sessions_list']);
    console.log("Lịch sử tập:", res.data);
    };


    const exercises = planDetail?.plan_exercises || [];
    const filteredExercises = exercises.filter(e => e.day_of_week === selectedDay);

    if (loading) return <SafeScreen><ActivityIndicator style={{marginTop: 50}} /></SafeScreen>;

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
        </SafeScreen>
    );
};

export default WorkoutDetail;