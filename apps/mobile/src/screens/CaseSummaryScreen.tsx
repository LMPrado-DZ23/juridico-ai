import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { StatePanel } from '../components/StatePanel';
import type { CaseSummary } from '../domain/types';
import { colors, spacing, typography } from '../theme/tokens';

type CaseSummaryScreenProps = {
  isOnline: boolean | null;
  isLoading: boolean;
  hasLoaded: boolean;
  summary?: CaseSummary;
  errorMessage?: string;
  onRetry: () => void;
  onOpenCitation: () => void;
};

export function CaseSummaryScreen({
  isOnline,
  isLoading,
  hasLoaded,
  summary,
  errorMessage,
  onRetry,
  onOpenCitation,
}: CaseSummaryScreenProps) {
  return (
    <ScrollView contentContainerStyle={styles.content}>
      <Text accessibilityRole="header" style={styles.heading}>
        Resumo do caso
      </Text>
      <Text style={styles.intro}>A ficha e as páginas citadas serão carregadas sob demanda pela API autorizada.</Text>
      {isOnline === null ? (
        <StatePanel title="Verificando conexão" message="O resumo será consultado somente depois que a rede for confirmada." />
      ) : null}
      {isOnline === false ? (
        <StatePanel
          tone="warning"
          title="Resumo indisponível offline"
          message="Não há dados locais de autos. Conecte-se para consultar uma ficha autorizada."
        />
      ) : null}
      {errorMessage ? (
        <StatePanel
          tone="danger"
          title="Não foi possível carregar o caso"
          message={errorMessage}
          actionLabel={isOnline === true ? 'Tentar novamente' : undefined}
          onAction={isOnline === true ? onRetry : undefined}
        />
      ) : null}
      {isLoading ? (
        <StatePanel title="Carregando resumo" message="Buscando os contadores de completude e o estado de citação do servidor." />
      ) : null}
      {!isLoading && !errorMessage && isOnline === true && hasLoaded && !summary ? (
        <StatePanel title="Nenhum caso selecionado" message="Selecione um caso a partir de uma resposta autorizada do servidor." />
      ) : null}
      {summary ? (
        <>
          <View style={styles.notice}>
            <Text style={styles.noticeTitle}>{summary.title}</Text>
            {summary.reference ? <Text style={styles.noticeText}>{summary.reference}</Text> : null}
            {summary.pendingAttention ? <Text style={styles.attention}>{summary.pendingAttention}</Text> : null}
          </View>
          <View style={styles.completeness} accessibilityLabel="Contadores de completude dos autos">
            <Text style={styles.label}>Completude dos autos</Text>
            <View style={styles.counterRow}>
              <View style={styles.counter}>
                <Text style={styles.counterValue}>
                  {summary.completeness.filesProcessed}/{summary.completeness.filesTotal}
                </Text>
                <Text style={styles.counterLabel}>arquivos</Text>
              </View>
              <View style={styles.counter}>
                <Text style={styles.counterValue}>
                  {summary.completeness.pagesProcessed}/{summary.completeness.pagesTotal}
                </Text>
                <Text style={styles.counterLabel}>páginas</Text>
              </View>
            </View>
            <Text style={styles.value}>
              {summary.completeness.filesProcessed === summary.completeness.filesTotal &&
              summary.completeness.pagesProcessed === summary.completeness.pagesTotal
                ? 'Completude confirmada pelo servidor'
                : 'Ações finais bloqueadas enquanto houver pendências'}
            </Text>
          </View>
          <View style={styles.citationBox}>
            <Text style={styles.label}>Estado da citação</Text>
            <Text style={styles.value}>{summary.citationStatus}</Text>
            {summary.citation ? (
              <Pressable
                accessibilityRole="button"
                accessibilityHint="Consulta a página citada somente quando a conexão estiver disponível."
                accessibilityState={{ disabled: isOnline !== true }}
                disabled={isOnline !== true}
                onPress={onOpenCitation}
                style={[styles.citationButton, isOnline !== true && styles.citationButtonDisabled]}
              >
                <Text style={styles.citationButtonLabel}>Abrir página {summary.citation.page}</Text>
              </Pressable>
            ) : (
              <Text style={styles.noticeText}>Nenhuma página citada foi fornecida pelo servidor.</Text>
            )}
          </View>
        </>
      ) : null}
    </ScrollView>
  );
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
  completeness: { borderTopWidth: 1, borderTopColor: colors.border, paddingTop: spacing.md },
  counterRow: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.sm },
  counter: { flex: 1, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: 8, padding: spacing.md },
  counterValue: { ...typography.heading, color: colors.foreground },
  counterLabel: { ...typography.caption, color: colors.muted },
  label: { ...typography.caption, color: colors.muted },
  value: { ...typography.body, color: colors.warning, fontWeight: '700', marginTop: spacing.xs },
  attention: { ...typography.body, color: colors.warning, fontWeight: '700' },
  citationBox: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    borderRadius: 10,
    gap: spacing.sm,
  },
  citationButton: {
    minHeight: 48,
    borderWidth: 1,
    borderColor: colors.primary,
    borderRadius: 8,
    paddingHorizontal: spacing.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  citationButtonDisabled: { borderColor: colors.border, opacity: 0.65 },
  citationButtonLabel: { ...typography.body, color: colors.primary, fontWeight: '700' },
});
