import { useState } from 'react';
import { Pressable, SafeAreaView, StyleSheet, Text, View } from 'react-native';

import { AuditTrailScreen } from './src/screens/AuditTrailScreen';
import { ApprovalQueueScreen } from './src/screens/ApprovalQueueScreen';
import { CaseSummaryScreen } from './src/screens/CaseSummaryScreen';
import { StatusBanner } from './src/components/StatusBanner';
import { useNetworkStatus } from './src/hooks/useNetworkStatus';
import { colors, spacing, typography } from './src/theme/tokens';

type Tab = 'aprovacoes' | 'caso' | 'auditoria';

export default function App() {
  const [tab, setTab] = useState<Tab>('aprovacoes');
  const network = useNetworkStatus();

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <View style={styles.header}>
          <View>
            <Text style={styles.eyebrow}>DZ23 JURÍDICO AI</Text>
            <Text style={styles.title}>Revisão responsável</Text>
          </View>
          <View style={[styles.connectionDot, network.status === 'online' ? styles.online : network.status === 'unknown' ? styles.unknown : styles.offline]} accessibilityLabel={network.status === 'online' ? 'Conectado' : network.status === 'unknown' ? 'Conexão não verificada' : 'Offline'} />
        </View>

        <StatusBanner status={network.status === 'online' ? 'indisponivel' : network.status === 'unknown' ? 'desconhecido' : 'offline'} />

        <View style={styles.content}>
          {tab === 'aprovacoes' && <ApprovalQueueScreen isOnline={network.isOnline === true} />}
          {tab === 'caso' && <CaseSummaryScreen isOnline={network.isOnline === true} />}
          {tab === 'auditoria' && <AuditTrailScreen isOnline={network.isOnline === true} />}
        </View>

        <View style={styles.navigation} accessibilityRole="tablist">
          <TabButton label="Aprovações" active={tab === 'aprovacoes'} onPress={() => setTab('aprovacoes')} />
          <TabButton label="Caso" active={tab === 'caso'} onPress={() => setTab('caso')} />
          <TabButton label="Auditoria" active={tab === 'auditoria'} onPress={() => setTab('auditoria')} />
        </View>
      </View>
    </SafeAreaView>
  );
}

function TabButton({ label, active, onPress }: { label: string; active: boolean; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="tab" accessibilityState={{ selected: active }} onPress={onPress} style={[styles.tab, active && styles.activeTab]}>
      <Text style={[styles.tabLabel, active && styles.activeTabLabel]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.background },
  container: { flex: 1, paddingHorizontal: spacing.lg },
  header: { paddingTop: spacing.lg, paddingBottom: spacing.md, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  eyebrow: { ...typography.eyebrow, color: colors.muted },
  title: { ...typography.title, color: colors.foreground, marginTop: spacing.xs },
  connectionDot: { width: 12, height: 12, borderRadius: 6 },
  online: { backgroundColor: colors.success },
  offline: { backgroundColor: colors.warning },
  unknown: { backgroundColor: colors.muted },
  content: { flex: 1 },
  navigation: { flexDirection: 'row', borderTopWidth: 1, borderTopColor: colors.border, paddingVertical: spacing.sm, gap: spacing.xs },
  tab: { flex: 1, alignItems: 'center', paddingVertical: spacing.md, borderRadius: 8 },
  activeTab: { backgroundColor: colors.surfaceAccent },
  tabLabel: { ...typography.caption, color: colors.muted },
  activeTabLabel: { color: colors.primary, fontWeight: '700' },
});
