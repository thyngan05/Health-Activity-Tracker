import { StyleSheet } from 'react-native';

export default StyleSheet.create({
    // ── Header
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 12,
        paddingVertical: 8,
        backgroundColor: '#FFF',
        borderBottomWidth: 1,
        borderBottomColor: '#F1F3F5',
    },
    headerTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#1A1A1A',
    },

    // ── Create form card
    formCard: {
        backgroundColor: '#FFF',
        borderRadius: 16,
        padding: 16,
        marginBottom: 16,
        elevation: 2,
        borderWidth: 1,
        borderColor: '#E0E0E0',
    },
    formTitle: {
        fontSize: 15,
        fontWeight: '600',
        color: '#333',
        marginBottom: 12,
    },
    chipRow: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 8,
        marginBottom: 16,
    },
    periodChip: {
        borderRadius: 20,
        backgroundColor: '#F5F5F5',
    },

    // ── Filter tabs
    filterRow: {
        flexDirection: 'row',
        marginBottom: 16,
        gap: 8,
        flexWrap: 'wrap',
    },
    filterTab: {
        paddingVertical: 6,
        paddingHorizontal: 14,
        borderRadius: 20,
        borderWidth: 1.5,
        borderColor: '#E0E0E0',
        backgroundColor: '#FAFAFA',
    },
    filterTabActive: {
        borderColor: '#006B3C',
        backgroundColor: '#E6F4EA',
    },
    filterTabText: {
        fontSize: 13,
        color: '#666',
        fontWeight: '500',
    },
    filterTabTextActive: {
        color: '#006B3C',
        fontWeight: '700',
    },

    // ── Report card
    card: {
        backgroundColor: '#FFF',
        borderRadius: 16,
        padding: 14,
        marginBottom: 12,
        elevation: 2,
        borderWidth: 1,
        borderColor: '#F0F0F0',
    },
    cardHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    periodBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 12,
        gap: 4,
    },
    periodBadgeText: {
        fontSize: 12,
        fontWeight: '700',
    },
    dateRange: {
        flex: 1,
        fontSize: 13,
        color: '#555',
        fontWeight: '500',
    },

    // ── Detail area (expanded)
    detailWrap: {
        marginTop: 14,
        paddingTop: 14,
        borderTopWidth: 1,
        borderTopColor: '#F0F0F0',
        gap: 12,
    },

    // ── Metric row
    metricRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
    },
    metricIcon: {
        width: 36,
        height: 36,
        borderRadius: 18,
        alignItems: 'center',
        justifyContent: 'center',
    },
    metricInfo: {
        flex: 1,
    },
    metricLabelRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 5,
    },
    metricLabel: {
        fontSize: 13,
        color: '#555',
    },
    metricValue: {
        fontSize: 13,
        fontWeight: '700',
    },
    barBg: {
        height: 5,
        backgroundColor: '#F0F0F0',
        borderRadius: 3,
        overflow: 'hidden',
    },
    barFill: {
        height: 5,
        borderRadius: 3,
    },

    // ── Error
    errorText: {
        fontSize: 13,
        color: '#D32F2F',
        textAlign: 'center',
        paddingVertical: 8,
    },

    // ── Empty state
    emptyState: {
        alignItems: 'center',
        paddingTop: 60,
        paddingHorizontal: 30,
    },
    emptyTitle: {
        fontSize: 16,
        fontWeight: '600',
        color: '#999',
        marginTop: 16,
        textAlign: 'center',
    },
    emptyDesc: {
        fontSize: 13,
        color: '#BBB',
        marginTop: 6,
        textAlign: 'center',
        lineHeight: 20,
    },
});
