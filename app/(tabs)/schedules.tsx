import React from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Switch } from 'react-native';
import { useRouter } from 'expo-router';
import { Plus, Calendar, Clock } from 'lucide-react-native';
import { usePlants } from '@/contexts/PlantContext';
import { Schedule } from '@/types';
import { colors, spacing, borderRadius, typography, shadows } from '@/constants/theme';

export default function SchedulesScreen() {
  const { schedules, plants, updateSchedule } = usePlants();
  const router = useRouter();

  const renderSchedule = ({ item }: { item: Schedule }) => {
    const plant = plants.find(p => p.id === item.plantId);
    const days = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
    
    return (
      <View style={styles.scheduleCard}>
        <View style={styles.scheduleHeader}>
          <View style={styles.scheduleInfo}>
            <Text style={styles.schedulePlant}>{plant?.name || 'Planta não encontrada'}</Text>
            <View style={styles.scheduleTime}>
              <Clock size={16} color={colors.text.secondary} />
              <Text style={styles.scheduleTimeText}>{item.time}</Text>
              <Text style={styles.scheduleDuration}>• {item.durationSeconds}s</Text>
            </View>
          </View>
          <Switch
            value={item.enabled}
            onValueChange={(value) => updateSchedule(item.id, { enabled: value })}
            trackColor={{ false: colors.neutral[300], true: colors.primary[300] }}
            thumbColor={item.enabled ? colors.primary[600] : colors.neutral[500]}
          />
        </View>
        <View style={styles.scheduleDays}>
          {days.map((day, index) => (
            <View
              key={index}
              style={[
                styles.dayBadge,
                item.daysOfWeek.includes(index) && styles.dayBadgeActive
              ]}
            >
              <Text style={[
                styles.dayText,
                item.daysOfWeek.includes(index) && styles.dayTextActive
              ]}>
                {day}
              </Text>
            </View>
          ))}
        </View>
        {item.skipIfRain && (
          <Text style={styles.rainNote}>☔ Cancela se houver previsão de chuva</Text>
        )}
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.addButton} onPress={() => router.push('/schedules/add' as any)}>
          <Plus size={24} color={colors.white} />
        </TouchableOpacity>
      </View>
      <FlatList
        data={schedules}
        renderItem={renderSchedule}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Calendar size={64} color={colors.neutral[300]} />
            <Text style={styles.emptyText}>Nenhum agendamento configurado</Text>
            <TouchableOpacity style={styles.emptyButton} onPress={() => router.push('/schedules/add' as any)}>
              <Text style={styles.emptyButtonText}>Criar Agendamento</Text>
            </TouchableOpacity>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: { flexDirection: 'row', justifyContent: 'flex-end', alignItems: 'center', padding: spacing.md },
  addButton: { backgroundColor: colors.primary[600], width: 48, height: 48, borderRadius: borderRadius.full, alignItems: 'center', justifyContent: 'center', ...shadows.md },
  list: { padding: spacing.md },
  scheduleCard: { backgroundColor: colors.card, borderRadius: borderRadius.lg, padding: spacing.md, marginBottom: spacing.md, ...shadows.md },
  scheduleHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: spacing.md },
  scheduleInfo: { flex: 1 },
  schedulePlant: { ...typography.h4, color: colors.text.primary, marginBottom: spacing.xs },
  scheduleTime: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  scheduleTimeText: { ...typography.body, color: colors.text.secondary },
  scheduleDuration: { ...typography.bodySmall, color: colors.text.secondary },
  scheduleDays: { flexDirection: 'row', gap: spacing.xs, marginBottom: spacing.sm, flexWrap: 'wrap' },
  dayBadge: { paddingHorizontal: spacing.sm, paddingVertical: spacing.xs, borderRadius: borderRadius.sm, backgroundColor: colors.neutral[100], borderWidth: 1, borderColor: colors.neutral[200] },
  dayBadgeActive: { backgroundColor: colors.primary[100], borderColor: colors.primary[300] },
  dayText: { ...typography.caption, color: colors.text.secondary },
  dayTextActive: { color: colors.primary[700], fontWeight: '600' as const },
  rainNote: { ...typography.caption, color: colors.secondary[600], marginTop: spacing.xs },
  emptyContainer: { alignItems: 'center', justifyContent: 'center', paddingVertical: spacing.xxl * 2 },
  emptyText: { ...typography.body, color: colors.text.secondary, marginTop: spacing.md, marginBottom: spacing.lg },
  emptyButton: { backgroundColor: colors.primary[600], borderRadius: borderRadius.md, paddingHorizontal: spacing.lg, paddingVertical: spacing.md },
  emptyButtonText: { ...typography.button, color: colors.white },
});
