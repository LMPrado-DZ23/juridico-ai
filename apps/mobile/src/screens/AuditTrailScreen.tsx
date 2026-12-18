import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { colors, spacing, typography } from '../theme/tokens';

export function AuditTrailScreen({ isOnline }: { isOnline: boolean }) {
  return (
    <ScrollView contentContainerStyle={styles.content} accessible accessibilityLabel="Trilha de auditoria">
      <Text style={styles.heading}>Trilha de auditoria</Text>
      <View style={styles.notice}>
        <Text style={styles.noticeTitle}>{isOnline ? 'Aguardando API de auditoria' : 'Auditoria indisponível offline'}</Text>
        <Text style={styles.noticeText}>A trilha somente leitura deve vir do servidor com identidade, horário, hash e evento MFA. O celular não cria nem altera eventos.</Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { paddingVertical: spacing.md, gap: spacing.md },
  heading: { ...typography.heading, color: colors.foreground },
  notice: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, padding: spacing.lg, borderRadius: 10, gap: spacing.sm },
  noticeTitle: { ...typography.body, color: colors.foreground, fontWeight: '700' },
  noticeText: { ...typography.body, color: colors.muted },
});
