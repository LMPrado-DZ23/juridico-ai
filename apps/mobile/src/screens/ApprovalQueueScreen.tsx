import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { colors, spacing, typography } from '../theme/tokens';

export function ApprovalQueueScreen({ isOnline }: { isOnline: boolean }) {
  return (
    <ScrollView contentContainerStyle={styles.content} accessible accessibilityLabel="Fila de aprovações">
      <Text style={styles.heading}>Fila de aprovações</Text>
      <Text style={styles.intro}>Versões com hash e trilha de deliberação ficam disponíveis somente após resposta do servidor.</Text>
      <View style={styles.empty}>
        <Text style={styles.emptyTitle}>{isOnline ? 'Aguardando conexão com a API' : 'Fila indisponível offline'}</Text>
        <Text style={styles.emptyText}>Aprovar, devolver ou abrir uma versão exige confirmação do servidor. Nenhuma aprovação é feita neste estado.</Text>
        <Pressable disabled accessibilityRole="button" accessibilityState={{ disabled: true }} accessibilityLabel="Aprovar versão indisponível" style={styles.disabledAction}>
          <Text style={styles.disabledActionLabel}>Aprovar versão — indisponível</Text>
        </Pressable>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { paddingVertical: spacing.md, gap: spacing.md },
  heading: { ...typography.heading, color: colors.foreground },
  intro: { ...typography.body, color: colors.muted },
  empty: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, padding: spacing.lg, borderRadius: 10, gap: spacing.sm },
  emptyTitle: { ...typography.body, color: colors.foreground, fontWeight: '700' },
  emptyText: { ...typography.body, color: colors.muted },
  disabledAction: { borderWidth: 1, borderColor: colors.border, borderRadius: 8, padding: spacing.md, alignItems: 'center', opacity: 0.65 },
  disabledActionLabel: { ...typography.caption, color: colors.muted, fontWeight: '700' },
});
