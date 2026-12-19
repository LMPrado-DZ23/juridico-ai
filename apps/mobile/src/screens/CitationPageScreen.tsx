import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { StatePanel } from '../components/StatePanel';
import type { CitationPage } from '../domain/types';
import { colors, spacing, typography } from '../theme/tokens';

type CitationPageScreenProps = {
  page?: CitationPage;
  isLoading: boolean;
  isOffline: boolean;
  errorMessage?: string;
  onClose: () => void;
};

export function CitationPageScreen({ page, isLoading, isOffline, errorMessage, onClose }: CitationPageScreenProps) {
  return (
    <View style={styles.container} accessibilityLabel="Página citada">
      <View style={styles.header}>
        <Pressable accessibilityLabel="Voltar ao resumo do caso" accessibilityRole="button" onPress={onClose} style={styles.backButton}>
          <Text style={styles.backLabel}>‹ Voltar</Text>
        </Pressable>
        <Text style={styles.heading}>Página citada</Text>
      </View>
      {isLoading ? <StatePanel title="Carregando página" message="A página é buscada sob demanda e não fica armazenada como cópia local." /> : null}
      {isOffline ? <StatePanel tone="warning" title="Página indisponível offline" message="Conecte-se para consultar a fonte. O aplicativo não exibe conteúdo de autos sem resposta autorizada do servidor." /> : null}
      {errorMessage ? <StatePanel tone="danger" title="Não foi possível carregar" message={errorMessage} /> : null}
      {page && !isLoading && !isOffline ? (
        <ScrollView contentContainerStyle={styles.content}>
          <View style={styles.meta}>
            <Text style={styles.citation}>{page.citation}</Text>
            <Text style={styles.metaText}>{page.sourceLabel ?? 'Fonte validada pelo servidor'} · página {page.page}{page.totalPages ? ` de ${page.totalPages}` : ''}</Text>
          </View>
          <Text selectable style={styles.pageText}>{page.text}</Text>
        </ScrollView>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, gap: spacing.md },
  header: { gap: spacing.xs },
  backButton: { alignSelf: 'flex-start', minHeight: 44, justifyContent: 'center' },
  backLabel: { ...typography.body, color: colors.primary, fontWeight: '700' },
  heading: { ...typography.heading, color: colors.foreground },
  content: { gap: spacing.lg, paddingBottom: spacing.xl },
  meta: { borderBottomWidth: 1, borderBottomColor: colors.border, paddingBottom: spacing.md, gap: spacing.xs },
  citation: { ...typography.body, color: colors.foreground, fontWeight: '700' },
  metaText: { ...typography.caption, color: colors.muted },
  pageText: { ...typography.body, color: colors.foreground },
});
