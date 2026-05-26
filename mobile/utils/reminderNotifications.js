/**
 * Tiện ích lên lịch / huỷ local notification cho Reminders.
 * Dùng expo-notifications — hiện banner ngay cả khi app đóng.
 *
 * weekday (iOS/Android): Sunday=1, Monday=2, ..., Saturday=7
 */
import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

// Hiển thị notification ở foreground luôn
Notifications.setNotificationHandler({
    handleNotification: async () => ({
        shouldShowAlert: true,
        shouldPlaySound: true,
        shouldSetBadge:  false,
    }),
});

// ── Map từ key repeat_days → weekday number (Sunday=1)
const DAY_TO_WEEKDAY = {
    Sun: 1, Mon: 2, Tue: 3, Wed: 4, Thu: 5, Fri: 6, Sat: 7,
};

// ── Nội dung body theo loại
const TYPE_BODY = {
    water:   'Đến giờ uống nước rồi! Hãy uống 1 ly nước để giữ sức khỏe.',
    workout: 'Đến giờ tập luyện rồi! Hãy vận động để đạt mục tiêu.',
    rest:    'Đến giờ nghỉ ngơi rồi! Hãy thư giãn và nạp lại năng lượng.',
};

/**
 * Tạo Android notification channel (bắt buộc trên Android 8+).
 * Gọi 1 lần lúc khởi động app hoặc trước khi schedule.
 */
export const setupAndroidChannel = async () => {
    if (Platform.OS === 'android') {
        await Notifications.setNotificationChannelAsync('reminders', {
            name: 'Nhắc Nhở',
            importance: Notifications.AndroidImportance.HIGH,
            vibrationPattern: [0, 250, 250, 250],
            lightColor: '#006B3C',
            sound: true,
        });
    }
};

/**
 * Xin quyền notification. Trả về true nếu được cấp.
 */
export const requestNotificationPermission = async () => {
    await setupAndroidChannel();
    const { status: existing } = await Notifications.getPermissionsAsync();
    if (existing === 'granted') return true;
    const { status } = await Notifications.requestPermissionsAsync();
    return status === 'granted';
};

/**
 * Huỷ tất cả local notifications của reminder theo id.
 */
export const cancelReminderNotification = async (reminderId) => {
    try {
        const scheduled = await Notifications.getAllScheduledNotificationsAsync();
        const prefix    = `reminder_${reminderId}_`;
        await Promise.all(
            scheduled
                .filter(n => n.identifier.startsWith(prefix))
                .map(n  => Notifications.cancelScheduledNotificationAsync(n.identifier))
        );
    } catch (e) {
        console.warn('cancelReminderNotification:', e);
    }
};

/**
 * Lên lịch local notification cho 1 reminder.
 * - Không có repeat_days → nhắc mỗi ngày (DAILY trigger).
 * - Có repeat_days       → nhắc đúng những ngày đó (WEEKLY trigger).
 *
 * @param {object} reminder  — object từ API: { id, type, title, remind_time, repeat_days }
 */
export const scheduleReminderNotification = async (reminder) => {
    // Huỷ lịch cũ trước
    await cancelReminderNotification(reminder.id);

    const [hourStr, minuteStr] = (reminder.remind_time || '08:00').split(':');
    const hour   = parseInt(hourStr, 10);
    const minute = parseInt(minuteStr, 10);

    const body  = TYPE_BODY[reminder.type] || `Nhắc nhở: ${reminder.title}.`;
    const channelId = Platform.OS === 'android' ? 'reminders' : undefined;

    if (reminder.repeat_days) {
        // Lên lịch từng ngày trong tuần riêng biệt (WEEKLY)
        const days = reminder.repeat_days.split(',').map(d => d.trim());

        for (const day of days) {
            const weekday = DAY_TO_WEEKDAY[day];
            if (!weekday) continue;

            await Notifications.scheduleNotificationAsync({
                identifier: `reminder_${reminder.id}_${day}`,
                content:    {
                    title:    reminder.title,
                    body,
                    data:     { reminderId: reminder.id, type: reminder.type },
                    ...(channelId ? { android: { channelId } } : {}),
                },
                trigger: {
                    type:    Notifications.SchedulableTriggerInputTypes.WEEKLY,
                    weekday,
                    hour,
                    minute,
                    ...(channelId ? { channelId } : {}),
                },
            });
        }
    } else {
        // Nhắc mỗi ngày (DAILY)
        await Notifications.scheduleNotificationAsync({
            identifier: `reminder_${reminder.id}_daily`,
            content:    {
                title:    reminder.title,
                body,
                data:     { reminderId: reminder.id, type: reminder.type },
                ...(channelId ? { android: { channelId } } : {}),
            },
            trigger: {
                type:   Notifications.SchedulableTriggerInputTypes.DAILY,
                hour,
                minute,
                ...(channelId ? { channelId } : {}),
            },
        });
    }
};

/**
 * Đồng bộ toàn bộ danh sách reminders với local notifications.
 * Active → schedule lại; Inactive → cancel.
 * Gọi khi mở màn hình Reminders.
 *
 * @param {Array} reminders  — danh sách reminder từ API
 */
export const syncAllReminderNotifications = async (reminders) => {
    for (const r of reminders) {
        if (r.active) {
            await scheduleReminderNotification(r);
        } else {
            await cancelReminderNotification(r.id);
        }
    }
};
