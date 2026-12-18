import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { colors, spacing, typography } from '../theme/tokens';

export function CaseSummaryScreen({ isOnline }: { isOnline: boolean }) {
  return (
    <ScrollView contentContainerStyle={styles.content} accessible accessibilityLabel="Resumo do caso">
      <Text style={styles.heading}>Resumo do caso</Text>
      <Text style={styles.intro}>A ficha e as páginas citadas serão carregadas sob demanda pela API autorizada.</Text>
      <View style={styles.notice}>
        <Text style={styles.noticeTitle}>{isOnline ? 'Nenhum caso carregado' : 'Resumo indisponível offline'}</Text>
        <Text style={styles.noticeText}>Não há dados locais de autos. O aplicativo não armazena cópias em armazenamento comum nem apresenta dados de demonstração como reais.</Text>
      </View>
      <View style={styles.completeness}>
        <Text style={styles.label}>Completude dos autos</Text>
        <Text style={styles.value}>Não verificada pelo servidor</Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { paddingVertical: spacing.md, gap: spacing.md },
  heading: { ...typography.heading, color: colors.foreground },
  intro: { ...typography.body, color: colors.muted },
  notice: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, padding: spacing.lg, borderRadius: 10, gap: spacing.sm },
  noticeTitle: { ...typography.body, color: colors.foreground, fontWeight: '700' },
  noticeText: { ...typography.body, color: colors.muted },
  completeness: { borderTopWidth: 1, borderTopColor: colors.border, paddingTop: spacing.md },
  label: { ...typography.caption, color: colors.muted },
  value: { ...typography.body, color: colors.warning, fontWeight: '700', marginTop: spacing.xs },
});
