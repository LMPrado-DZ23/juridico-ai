import { StyleSheet, Text, View } from 'react-native';

import { colors, spacing, typography } from '../theme/tokens';
import type { BackendAvailability } from '../domain/types';

export function StatusBanner({ status }: { status: BackendAvailability }) {
  const offline = status === 'offline';
  const unknown = status === 'desconhecido';
  return (
    <View style={[styles.container, offline ? styles.offline : unknown ? styles.unknown : styles.unavailable]} accessibilityRole="alert">
      <Text style={styles.title}>{offline ? 'Você está offline' : unknown ? 'Verificando conexão' : 'Servidor indisponível'}</Text>
      <Text style={styles.body}>{offline ? 'Dados não são carregados e nenhuma aprovação pode ser enviada.' : unknown ? 'A conectividade ainda não foi confirmada.' : 'Esta versão móvel aguarda a API verificada. Nenhuma ação foi simulada.'}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { borderLeftWidth: 4, padding: spacing.md, marginBottom: spacing.md, backgroundColor: colors.surface },
  offline: { borderLeftColor: colors.warning },
  unavailable: { borderLeftColor: colors.primary },
  unknown: { borderLeftColor: colors.muted },
  title: { ...typography.body, fontWeight: '700', color: colors.foreground },
  body: { ...typography.caption, color: colors.muted, marginTop: spacing.xs },
});
