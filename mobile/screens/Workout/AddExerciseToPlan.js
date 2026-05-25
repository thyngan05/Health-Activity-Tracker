import React, { useState, useEffect, useContext } from 'react';
import { FlatList } from 'react-native';
import { Card, Button, ActivityIndicator, Text } from 'react-native-paper';
import { authApis, endpoints } from '../../configs/Apis';
import { MyUserContext } from '../../configs/Contexts';
import SafeScreen from '../../components/SafeScreen';

const AddExerciseToPlan = ({ route, navigation }) => {
    const { planId, day } = route.params; // Nhận planId và Thứ cần thêm
    const [exercises, setExercises] = useState([]);
    const [loading, setLoading] = useState(true);
    const [userState] = useContext(MyUserContext);

    useEffect(() => {
        loadAllExercises();
    }, []);

   const loadAllExercises = async () => {
        try {
            const res = await authApis(userState.token).get(endpoints['exercises']);
            console.log("Dữ liệu nhận được:", res.data);

            // Sửa ở đây nè: Lấy đúng mảng nằm trong 'results'
            setExercises(res.data.results || res.data);
        } catch (ex) {
            console.error(ex);
        } finally {
            setLoading(false);
        }
    };

   const addExercise = async (exerciseId) => {
        try {
            // Gọi API POST /workouts/plans/{id}/exercises/
            await authApis(userState.token).post(endpoints['plan_exercises'](planId), {
                exercise_id: exerciseId,
                day_of_week: day, // Gắn vào thứ bà đang chọn
                sets: 3,          // Mặc định cho lẹ
                reps: 10,
                duration_min: 15
            });
            alert("Thêm bài tập thành công!");
            navigation.goBack(); // Quay lại màn hình cũ
        } catch (ex) {
            console.error(ex);
            alert("Thêm thất bại!");
        }
    };

    if (loading) return <SafeScreen><Text>Đang tải dữ liệu...</Text></SafeScreen>;

    return (
        <SafeScreen>
            {exercises.length > 0 ? (
                exercises.map(ex => (
                    <Card key={ex.id} style={{ margin: 10 }}>
                        <Card.Title title={ex.name} />
                        <Card.Actions>
                            <Button onPress={() => addExercise(ex.id)}>Thêm bài này</Button>
                        </Card.Actions>
                    </Card>
                ))
            ) : (
                <Text style={{ textAlign: 'center', marginTop: 20 }}>
                    Chưa có bài tập nào hoặc đang tải...
                </Text>
            )}
        </SafeScreen>
    );
};

export default AddExerciseToPlan;