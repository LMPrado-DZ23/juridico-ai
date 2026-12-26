import { useEffect } from 'react';
import { AccessibilityInfo, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

import { StatePanel } from '../components/StatePanel';
import type { ApprovalDecision, ApprovalQueueItem } from '../domain/types';
import { colors, spacing, typography } from '../theme/tokens';

type DecisionOutcome = 'aprovado' | 'devolvido' | 'rejeitado' | 'pendente';

type ApprovalQueueScreenProps = {
  isOnline: boolean | null;
  isLoading: boolean;
  hasLoaded: boolean;
  items: ReadonlyArray<ApprovalQueueItem>;
  errorMessage?: string;
  selectedItem?: ApprovalQueueItem;
  mfaCode: string;
  mfaEventId?: string;
  mfaIsValid: boolean;
  mfaValidUntil?: string;
  decisionOutcome?: DecisionOutcome;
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
  mfaIsValid,
  mfaValidUntil,
  decisionOutcome,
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
  useEffect(() => {
    if (mfaErrorMessage && Platform.OS === 'ios') AccessibilityInfo.announceForAccessibility(mfaErrorMessage);
  }, [mfaErrorMessage]);

  const offline = isOnline !== true;
  const decisionDisabled = offline || !mfaIsValid || !selectedItem?.hash_canonico || isDecisionSubmitting;
  const mfaDisabled = offline || !mfaCode.trim() || isMfaLoading || isDecisionSubmitting;

  return (
    <ScrollView contentContainerStyle={styles.content}>
      <Text accessibilityRole="header" style={styles.heading}>
        Fila de aprovações
      </Text>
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
          actionLabel={isOnline === true ? 'Tentar novamente' : undefined}
          onAction={isOnline === true ? onRetry : undefined}
        />
      ) : null}
      {isLoading ? <StatePanel title="Carregando fila" message="Buscando somente itens autorizados para a sessão atual." /> : null}
      {!isLoading && !errorMessage && isOnline === true && hasLoaded && items.length === 0 ? (
        <StatePanel title="Fila vazia" message="Não há versões disponíveis para sua identidade neste momento." />
      ) : null}
      {decisionOutcome ? (
        <StatePanel
          title="Decisão registrada pelo servidor"
          message={decisionOutcomeMessage(decisionOutcome)}
        />
      ) : null}
      {isOnline === true && !errorMessage && !isLoading
        ? items.map((item) => (
            <Pressable
              accessibilityRole="button"
              accessibilityState={{
                selected: selectedItem?.minuta_id === item.minuta_id,
              }}
              key={item.minuta_id}
              accessibilityHint="Abre a ficha e os controles de decisão desta versão."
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
          {mfaIsValid && mfaValidUntil ? <Text style={styles.mfaValidity}>MFA válido até {formatDate(mfaValidUntil)}</Text> : null}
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
            accessibilityHint="Valida o código MFA com o servidor antes de liberar uma decisão."
            accessibilityState={{
              disabled: mfaDisabled,
              busy: isMfaLoading,
            }}
            disabled={mfaDisabled}
            onPress={onVerifyMfa}
            style={[styles.secondaryAction, mfaDisabled && styles.disabledAction]}
          >
            <Text style={styles.secondaryActionLabel}>
              {isMfaLoading ? 'Validando MFA…' : mfaEventId ? 'MFA validado pelo servidor' : 'Validar MFA'}
            </Text>
          </Pressable>
          {mfaErrorMessage ? (
            <Text accessibilityLiveRegion={Platform.OS === 'android' ? 'assertive' : 'none'} style={styles.errorText}>
              {mfaErrorMessage}
            </Text>
          ) : null}
          {decisionErrorMessage ? <Text style={styles.errorText}>{decisionErrorMessage}</Text> : null}
          <View style={styles.actions}>
            <Pressable
              accessibilityRole="button"
              accessibilityHint="Envia a devolução ao servidor. O controle fica bloqueado até o MFA ser validado."
              accessibilityState={{
                disabled: decisionDisabled,
                busy: isDecisionSubmitting,
              }}
              disabled={decisionDisabled}
              onPress={() => onDecision('devolver')}
              style={[styles.secondaryAction, decisionDisabled && styles.disabledAction]}
            >
              <Text style={styles.secondaryActionLabel}>Devolver</Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              accessibilityHint="Envia a aprovação ao servidor. O controle fica bloqueado até o MFA ser validado."
              accessibilityState={{
                disabled: decisionDisabled,
                busy: isDecisionSubmitting,
              }}
              disabled={decisionDisabled}
              onPress={() => onDecision('aprovar')}
              style={[styles.primaryAction, decisionDisabled && styles.disabledAction]}
            >
              <Text style={[styles.primaryActionLabel, decisionDisabled && styles.disabledActionLabel]}>
                {isDecisionSubmitting ? 'Enviando…' : 'Aprovar'}
              </Text>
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

function decisionOutcomeMessage(outcome: DecisionOutcome) {
  switch (outcome) {
    case 'aprovado':
      return 'O servidor confirmou a aprovação. A versão e o evento MFA foram removidos da sessão local para impedir repetição.';
    case 'devolvido':
      return 'O servidor confirmou a devolução. A versão e o evento MFA foram removidos da sessão local para impedir repetição.';
    case 'rejeitado':
      return 'O servidor rejeitou a decisão. Nenhuma aprovação local foi aplicada e o evento MFA não pode ser reutilizado.';
    case 'pendente':
      return 'O servidor registrou a decisão como pendente. Nenhuma aprovação local foi aplicada e o evento MFA não pode ser reutilizado.';
  }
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
  disabledActionLabel: { color: colors.foreground },
  errorText: { ...typography.caption, color: colors.danger },
  mfaValidity: { ...typography.caption, color: colors.success },
});
