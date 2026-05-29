import React, { useState, useEffect, useContext } from 'react';
import { View, ScrollView, Linking, TouchableOpacity } from 'react-native';
import { Text, Chip, Button, ActivityIndicator, Divider, Card } from 'react-native-paper';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useRoute, useNavigation } from '@react-navigation/native';
import SafeScreen from '../../components/SafeScreen';
import { ExerciseDetailStyles as S } from './Style';
import { authApis, endpoints } from '../../configs/Apis';
import { MyUserContext } from '../../configs/Contexts';

const DIFF_COLORS = { easy: '#4CAF50', medium: '#FF9800', hard: '#F44336' };
const DIFF_LABELS = { easy: 'Dễ', medium: 'Trung Bình', hard: 'Khó' };

const ExerciseDetail = () => {
    const route      = useRoute();
    const navigation = useNavigation();
    const [{ token }] = useContext(MyUserContext);
    const { exerciseId } = route.params;

    const [exercise, setExercise] = useState(null);
    const [loading,  setLoading]  = useState(true);

    useEffect(() => {
        const load = async () => {
            try {
                const res = await authApis(token).get(endpoints['exercise_detail'](exerciseId));
                setExercise(res.data);
            } catch (ex) { console.error(ex); }
            finally { setLoading(false); }
        };
        load();
    }, [exerciseId]);

    if (loading) {
        return <SafeScreen><ActivityIndicator style={{ marginTop: 80 }} size="large" color="#006B3C" /></SafeScreen>;
    }

    if (!exercise) {
        return (
            <SafeScreen>
                <TouchableOpacity onPress={() => navigation.goBack()} style={{ padding: 16 }}>
                    <MaterialCommunityIcons name="arrow-left" size={24} color="#333" />
                </TouchableOpacity>
                <Text style={{ textAlign: 'center', marginTop: 40, color: '#757575' }}>Không tìm thấy bài tập.</Text>
            </SafeScreen>
        );
    }

    const diffColor = DIFF_COLORS[exercise.difficulty] || '#999';
    const descText  = exercise.description
        ? exercise.description.replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').trim()
        : '';

    return (
        <SafeScreen>
            <ScrollView contentContainerStyle={{ paddingBottom: 40 }} showsVerticalScrollIndicator={false}>

                {/* Header */}
                <View style={S.header}>
                    <TouchableOpacity onPress={() => navigation.goBack()} style={S.backBtn}>
                        <MaterialCommunityIcons name="arrow-left" size={22} color="#FFF" />
                        <Text style={S.backText}>Chi Tiết Bài Tập</Text>
                    </TouchableOpacity>
                    <Text style={S.title}>{exercise.name}</Text>
                    <View style={S.headerChipRow}>
                        {exercise.primary_muscle?.name && (
                            <View style={S.headerChip}>
                                <Text style={S.headerChipText}>{exercise.primary_muscle.name}</Text>
                            </View>
                        )}
                        {exercise.category && (
                            <View style={S.headerChip}>
                                <Text style={S.headerChipText}>{exercise.category}</Text>
                            </View>
                        )}
                    </View>
                </View>

                {/* Stats */}
                <Card style={S.statsCard}>
                    <Card.Content style={S.statsRow}>
                        <View style={S.statItem}>
                            <View style={[S.diffDot, { backgroundColor: diffColor }]} />
                            <Text style={[S.statValue, { color: diffColor }]}>
                                {DIFF_LABELS[exercise.difficulty] || exercise.difficulty}
                            </Text>
                            <Text style={S.statLabel}>Độ Khó</Text>
                        </View>
                        <Divider style={{ width: 1, height: '100%' }} />
                        <View style={S.statItem}>
                            <MaterialCommunityIcons name="timer-outline" size={22} color="#006B3C" />
                            <Text style={S.statValue}>{exercise.duration_min} phút</Text>
                            <Text style={S.statLabel}>Thời Gian</Text>
                        </View>
                        <Divider style={{ width: 1, height: '100%' }} />
                        <View style={S.statItem}>
                            <MaterialCommunityIcons name="fire" size={22} color="#FF7043" />
                            <Text style={S.statValue}>{exercise.cal_per_min}</Text>
                            <Text style={S.statLabel}>Kcal/phút</Text>
                        </View>
                    </Card.Content>
                </Card>

                {/* Nhóm cơ */}
                {(exercise.primary_muscle || exercise.secondary_muscles?.length > 0) && (
                    <View style={S.section}>
                        <Text style={S.sectionTitle}>Nhóm Cơ</Text>
                        <View style={S.chipRow}>
                            {exercise.primary_muscle && (
                                <Chip
                                    icon="arm-flex"
                                    style={{ backgroundColor: '#E3F2FD', marginBottom: 6 }}
                                    textStyle={{ color: '#1976D2', fontSize: 12 }}
                                >
                                    {exercise.primary_muscle.name} (chính)
                                </Chip>
                            )}
                            {exercise.secondary_muscles?.map(m => (
                                <Chip
                                    key={m.id}
                                    style={{ backgroundColor: '#F5F5F5', marginBottom: 6 }}
                                    textStyle={{ color: '#555', fontSize: 12 }}
                                >
                                    {m.name}
                                </Chip>
                            ))}
                        </View>
                    </View>
                )}

                {/* Hướng dẫn */}
                {descText ? (
                    <View style={S.section}>
                        <Text style={S.sectionTitle}>Hướng Dẫn</Text>
                        <Text style={S.description}>{descText}</Text>
                    </View>
                ) : null}

                {/* Video */}
                {exercise.video_url ? (
                    <View style={[S.section, { paddingTop: 0 }]}>
                        <Button
                            mode="outlined"
                            icon="play-circle-outline"
                            onPress={() => Linking.openURL(exercise.video_url)}
                            textColor="#006B3C"
                            style={{ borderColor: '#006B3C' }}
                            contentStyle={{ height: 46 }}
                        >
                            Xem Video Hướng Dẫn
                        </Button>
                    </View>
                ) : null}
            </ScrollView>
        </SafeScreen>
    );
};

export default ExerciseDetail;
