import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { StatePanel } from '../components/StatePanel';
import type { AuditTrail } from '../domain/types';
import { colors, spacing, typography } from '../theme/tokens';

type AuditTrailScreenProps = {
  isOnline: boolean | null;
  isLoading: boolean;
  hasLoaded: boolean;
  trail?: AuditTrail;
  errorMessage?: string;
  onRetry: () => void;
};

export function AuditTrailScreen({ isOnline, isLoading, hasLoaded, trail, errorMessage, onRetry }: AuditTrailScreenProps) {
  return (
    <ScrollView contentContainerStyle={styles.content}>
      <Text accessibilityRole="header" style={styles.heading}>
        Trilha de auditoria
      </Text>
      <Text style={styles.intro}>Somente leitura. Cada evento deve vir do servidor com identidade, horário, hash e evento MFA.</Text>
      {isOnline === null ? (
        <StatePanel title="Verificando conexão" message="A trilha será consultada quando a rede for confirmada." />
      ) : null}
      {isOnline === false ? (
        <StatePanel
          tone="warning"
          title="Auditoria indisponível offline"
          message="O celular não cria nem altera eventos. Conecte-se para consultar a trilha autorizada."
        />
      ) : null}
      {errorMessage ? (
        <StatePanel
          tone="danger"
          title="Não foi possível carregar a trilha"
          message={errorMessage}
          actionLabel={isOnline === true ? 'Tentar novamente' : undefined}
          onAction={isOnline === true ? onRetry : undefined}
        />
      ) : null}
      {isLoading ? <StatePanel title="Carregando trilha" message="Consultando eventos somente leitura." /> : null}
      {!isLoading && !errorMessage && isOnline === true && hasLoaded && !trail ? (
        <StatePanel title="Trilha não disponível" message="Nenhuma trilha foi retornada para o caso selecionado." />
      ) : null}
      {trail?.events.map((event) => (
        <View key={event.id} style={styles.event}>
          <Text style={styles.eventType}>{event.type}</Text>
          <Text style={styles.eventMeta}>
            {event.actorLabel ?? 'Identidade autenticada'} · {formatDate(event.createdAt)}
          </Text>
          {event.detail ? <Text style={styles.noticeText}>{event.detail}</Text> : null}
        </View>
      ))}
    </ScrollView>
  );
}

function formatDate(value: string) {
  const date = new Date(value);
  return Number.isNaN(date.valueOf()) ? 'horário não informado' : date.toLocaleString('pt-BR');
}

const styles = StyleSheet.create({
  content: { paddingVertical: spacing.md, gap: spacing.md },
  heading: { ...typography.heading, color: colors.foreground },
  intro: { ...typography.body, color: colors.muted },
  notice: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    borderRadius: 10,
    gap: spacing.sm,
  },
  noticeTitle: { ...typography.body, color: colors.foreground, fontWeight: '700' },
  noticeText: { ...typography.body, color: colors.muted },
  event: { backgroundColor: colors.surface, borderLeftWidth: 3, borderLeftColor: colors.primary, padding: spacing.md, gap: spacing.xs },
  eventType: { ...typography.body, color: colors.foreground, fontWeight: '700' },
  eventMeta: { ...typography.caption, color: colors.muted },
});
