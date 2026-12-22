import React from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Image } from 'react-native';
import { useRouter } from 'expo-router';
import { Plus, Droplets } from 'lucide-react-native';
import { usePlants } from '@/contexts/PlantContext';
import { Plant } from '@/types';
import { colors, spacing, borderRadius, typography, shadows } from '@/constants/theme';

export default function PlantsScreen() {
  const { plants, calculateHealthScore } = usePlants();
  const router = useRouter();

  const getHealthColor = (score: number) => {
    if (score >= 80) return colors.success;
    if (score >= 50) return colors.warning;
    return colors.error;
  };

  const renderPlant = ({ item }: { item: Plant }) => {
    const healthScore = calculateHealthScore(item);
    const healthColor = getHealthColor(healthScore);

    return (
      <TouchableOpacity
        style={styles.plantCard}
        onPress={() => router.push(`/plants/${item.id}` as any)}
      >
        <View style={styles.plantImageContainer}>
          {item.photoUri ? (
            <Image source={{ uri: item.photoUri }} style={styles.plantImage} />
          ) : (
            <View style={styles.plantImagePlaceholder}>
              <Droplets size={32} color={colors.primary[300]} />
            </View>
          )}
        </View>
        <View style={styles.plantInfo}>
          <Text style={styles.plantName}>{item.name}</Text>
          {item.species && <Text style={styles.plantSpecies}>{item.species}</Text>}
          <View style={styles.healthContainer}>
            <View style={[styles.healthBar, { backgroundColor: colors.neutral[200] }]}>
              <View style={[styles.healthBarFill, { width: `${healthScore}%`, backgroundColor: healthColor }]} />
            </View>
            <Text style={[styles.healthText, { color: healthColor }]}>{healthScore}%</Text>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.addButton} onPress={() => router.push('/plants/add' as any)}>
          <Plus size={24} color={colors.white} />
        </TouchableOpacity>
      </View>
      <FlatList
        data={plants}
        renderItem={renderPlant}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Droplets size={64} color={colors.neutral[300]} />
            <Text style={styles.emptyText}>Nenhuma planta cadastrada</Text>
            <TouchableOpacity style={styles.emptyButton} onPress={() => router.push('/plants/add' as any)}>
              <Text style={styles.emptyButtonText}>Adicionar Primeira Planta</Text>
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
  plantCard: { backgroundColor: colors.card, borderRadius: borderRadius.lg, padding: spacing.md, marginBottom: spacing.md, flexDirection: 'row', ...shadows.md },
  plantImageContainer: { width: 80, height: 80, borderRadius: borderRadius.md, overflow: 'hidden', marginRight: spacing.md },
  plantImage: { width: '100%', height: '100%' },
  plantImagePlaceholder: { width: '100%', height: '100%', backgroundColor: colors.primary[50], alignItems: 'center', justifyContent: 'center' },
  plantInfo: { flex: 1, justifyContent: 'center' },
  plantName: { ...typography.h4, color: colors.text.primary, marginBottom: spacing.xs },
  plantSpecies: { ...typography.bodySmall, color: colors.text.secondary, marginBottom: spacing.sm },
  healthContainer: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  healthBar: { flex: 1, height: 8, borderRadius: borderRadius.full, overflow: 'hidden' },
  healthBarFill: { height: '100%', borderRadius: borderRadius.full },
  healthText: { ...typography.caption, fontWeight: '600' as const, minWidth: 40, textAlign: 'right' },
  emptyContainer: { alignItems: 'center', justifyContent: 'center', paddingVertical: spacing.xxl * 2 },
  emptyText: { ...typography.body, color: colors.text.secondary, marginTop: spacing.md, marginBottom: spacing.lg },
  emptyButton: { backgroundColor: colors.primary[600], borderRadius: borderRadius.md, paddingHorizontal: spacing.lg, paddingVertical: spacing.md },
  emptyButtonText: { ...typography.button, color: colors.white },
});
