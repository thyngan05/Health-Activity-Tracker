import { useSharedValue, useAnimatedScrollHandler, useAnimatedStyle, withTiming } from 'react-native-reanimated';

export const HEADER_HEIGHT = 70;

export default function useHideOnScroll() {
    const lastY    = useSharedValue(0);
    const clampVal = useSharedValue(0);

    const onScroll = useAnimatedScrollHandler({
        onScroll: (event) => {
            const y    = event.contentOffset.y;
            const diff = y - lastY.value;
            lastY.value = y;
            clampVal.value = Math.min(Math.max(clampVal.value + diff, 0), HEADER_HEIGHT);
        },
        // Snap về 0 (hiện) hoặc HEADER_HEIGHT (ẩn) khi ngón tay nhả — tránh trạng thái nửa vời
        onEndDrag: () => {
            clampVal.value = withTiming(
                clampVal.value < HEADER_HEIGHT / 2 ? 0 : HEADER_HEIGHT,
                { duration: 150 }
            );
        },
        onMomentumEnd: () => {
            clampVal.value = withTiming(
                clampVal.value < HEADER_HEIGHT / 2 ? 0 : HEADER_HEIGHT,
                { duration: 150 }
            );
        },
    });

    const headerStyle = useAnimatedStyle(() => ({
        transform: [{ translateY: -clampVal.value }],
    }));

    return { headerStyle, onScroll };
}
