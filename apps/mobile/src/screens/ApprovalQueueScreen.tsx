import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

import { StatePanel } from '../components/StatePanel';
import type { ApprovalDecision, ApprovalQueueItem } from '../domain/types';
import { colors, spacing, typography } from '../theme/tokens';

type ApprovalQueueScreenProps = {
  isOnline: boolean | null;
  isLoading: boolean;
  hasLoaded: boolean;
  items: ReadonlyArray<ApprovalQueueItem>;
  errorMessage?: string;
  selectedItem?: ApprovalQueueItem;
  mfaCode: string;
  mfaEventId?: string;
  mfaValidUntil?: string;
  isMfaLoading: boolean;
  isDecisionSubmitting: boolean;
  mfaErrorMessage?: string;
  decisionErrorMessage?: string;
  onRetry: () => void;
  onSelect: (item: ApprovalQueueItem) => void;
  onMfaCodeChange: (value: string) => void;
  onVerifyMfa: () => void;
  onDecision: (decision: ApprovalDecision) => void;
};

export function ApprovalQueueScreen({
  isOnline,
  isLoading,
  hasLoaded,
  items,
  errorMessage,
  selectedItem,
  mfaCode,
  mfaEventId,
  mfaValidUntil,
  isMfaLoading,
  isDecisionSubmitting,
  mfaErrorMessage,
  decisionErrorMessage,
  onRetry,
  onSelect,
  onMfaCodeChange,
  onVerifyMfa,
  onDecision,
}: ApprovalQueueScreenProps) {
  return (
    <ScrollView contentContainerStyle={styles.content} accessible accessibilityLabel="Fila de aprovações">
      <Text style={styles.heading}>Fila de aprovações</Text>
      <Text style={styles.intro}>Versões com hash e trilha de deliberação ficam disponíveis somente após resposta do servidor.</Text>
      {isOnline === null ? (
        <StatePanel title="Verificando conexão" message="A fila só pode ser consultada após confirmar a conectividade." />
      ) : null}
      {isOnline === false ? (
        <StatePanel
          tone="warning"
          title="Fila indisponível offline"
          message="Aprovar ou devolver exige confirmação do servidor. Nenhuma ação é enfileirada ou concluída localmente."
        />
      ) : null}
      {errorMessage ? (
        <StatePanel
          tone="danger"
          title="Não foi possível carregar a fila"
          message={errorMessage}
          actionLabel="Tentar novamente"
          onAction={onRetry}
        />
      ) : null}
      {isLoading ? <StatePanel title="Carregando fila" message="Buscando somente itens autorizados para a sessão atual." /> : null}
      {!isLoading && !errorMessage && isOnline === true && hasLoaded && items.length === 0 ? (
        <StatePanel title="Fila vazia" message="Não há versões disponíveis para sua identidade neste momento." />
      ) : null}
      {isOnline === true && !errorMessage && !isLoading
        ? items.map((item) => (
            <Pressable
              accessibilityRole="button"
              accessibilityState={{
                selected: selectedItem?.minuta_id === item.minuta_id,
              }}
              key={item.minuta_id}
              onPress={() => onSelect(item)}
              style={[styles.item, selectedItem?.minuta_id === item.minuta_id && styles.itemSelected]}
            >
              <Text style={styles.itemTitle}>{item.titulo ?? `Minuta ${item.minuta_id}`}</Text>
              <Text style={styles.itemMeta}>
                Versão {item.versao_exata ?? 'não informada'} · hash {item.hash_canonico ? 'recebido' : 'não recebido'}
              </Text>
              {item.alcada ? <Text style={styles.itemMeta}>Alçada: {item.alcada}</Text> : null}
            </Pressable>
          ))
        : null}
      {selectedItem ? (
        <View style={styles.detail} accessibilityLabel="Detalhes da versão selecionada">
          <Text style={styles.detailTitle}>Versão selecionada</Text>
          <Text style={styles.detailText}>{selectedItem.titulo ?? selectedItem.minuta_id}</Text>
          <Text style={styles.hashLabel}>Hash canônico</Text>
          <Text selectable style={styles.hash}>
            {selectedItem.hash_canonico ?? 'Não recebido; aprovação bloqueada'}
          </Text>
          <Text style={styles.detailText}>A decisão exige um evento MFA válido emitido pelo servidor para esta sessão.</Text>
          {mfaEventId && mfaValidUntil ? <Text style={styles.mfaValidity}>MFA válido até {formatDate(mfaValidUntil)}</Text> : null}
          <TextInput
            accessibilityLabel="Código MFA para validar"
            editable={!isMfaLoading && !isDecisionSubmitting}
            keyboardType="number-pad"
            maxLength={8}
            onChangeText={onMfaCodeChange}
            placeholder="Código MFA"
            placeholderTextColor={colors.muted}
            secureTextEntry
            style={styles.input}
            value={mfaCode}
          />
          <Pressable
            accessibilityRole="button"
            accessibilityState={{
              disabled: !mfaCode.trim() || isMfaLoading || isDecisionSubmitting,
              busy: isMfaLoading,
            }}
            disabled={!mfaCode.trim() || isMfaLoading || isDecisionSubmitting}
            onPress={onVerifyMfa}
            style={[styles.secondaryAction, (!mfaCode.trim() || isMfaLoading || isDecisionSubmitting) && styles.disabledAction]}
          >
            <Text style={styles.secondaryActionLabel}>
              {isMfaLoading ? 'Validando MFA…' : mfaEventId ? 'MFA validado pelo servidor' : 'Validar MFA'}
            </Text>
          </Pressable>
          {mfaErrorMessage ? <Text style={styles.errorText}>{mfaErrorMessage}</Text> : null}
          {decisionErrorMessage ? <Text style={styles.errorText}>{decisionErrorMessage}</Text> : null}
          <View style={styles.actions}>
            <Pressable
              accessibilityRole="button"
              accessibilityState={{
                disabled: !mfaEventId || !selectedItem.hash_canonico || isDecisionSubmitting,
                busy: isDecisionSubmitting,
              }}
              disabled={!mfaEventId || !selectedItem.hash_canonico || isDecisionSubmitting}
              onPress={() => onDecision('devolver')}
              style={[
                styles.secondaryAction,
                (!mfaEventId || !selectedItem.hash_canonico || isDecisionSubmitting) && styles.disabledAction,
              ]}
            >
              <Text style={styles.secondaryActionLabel}>Devolver</Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              accessibilityState={{
                disabled: !mfaEventId || !selectedItem.hash_canonico || isDecisionSubmitting,
                busy: isDecisionSubmitting,
              }}
              disabled={!mfaEventId || !selectedItem.hash_canonico || isDecisionSubmitting}
              onPress={() => onDecision('aprovar')}
              style={[styles.primaryAction, (!mfaEventId || !selectedItem.hash_canonico || isDecisionSubmitting) && styles.disabledAction]}
            >
              <Text style={styles.primaryActionLabel}>{isDecisionSubmitting ? 'Enviando…' : 'Aprovar'}</Text>
            </Pressable>
          </View>
        </View>
      ) : null}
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
  item: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    borderRadius: 10,
    gap: spacing.xs,
  },
  itemSelected: {
    borderColor: colors.primary,
    backgroundColor: colors.surfaceAccent,
  },
  itemTitle: {
    ...typography.body,
    color: colors.foreground,
    fontWeight: '700',
  },
  itemMeta: { ...typography.caption, color: colors.muted },
  detail: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    borderRadius: 10,
    gap: spacing.sm,
  },
  detailTitle: {
    ...typography.body,
    color: colors.foreground,
    fontWeight: '700',
  },
  detailText: { ...typography.body, color: colors.muted },
  hashLabel: {
    ...typography.caption,
    color: colors.muted,
    marginTop: spacing.sm,
  },
  hash: { ...typography.caption, color: colors.foreground },
  input: {
    minHeight: 48,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    paddingHorizontal: spacing.md,
    color: colors.foreground,
    backgroundColor: colors.background,
  },
  actions: { flexDirection: 'row', gap: spacing.sm },
  primaryAction: {
    flex: 1,
    minHeight: 48,
    borderRadius: 8,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.md,
  },
  primaryActionLabel: {
    ...typography.caption,
    color: colors.onPrimary,
    fontWeight: '700',
  },
  secondaryAction: {
    minHeight: 48,
    borderWidth: 1,
    borderColor: colors.primary,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.md,
  },
  secondaryActionLabel: {
    ...typography.caption,
    color: colors.primary,
    fontWeight: '700',
  },
  disabledAction: {
    borderColor: colors.border,
    backgroundColor: colors.background,
    opacity: 0.65,
  },
  errorText: { ...typography.caption, color: colors.danger },
  mfaValidity: { ...typography.caption, color: colors.success },
});
