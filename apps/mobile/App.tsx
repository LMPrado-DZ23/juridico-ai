import { HumanDecisionResponseSchema, type HumanDecisionResponse } from '@dz23/contracts';
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { AppState, Pressable, SafeAreaView, StyleSheet, Text, View } from 'react-native';

import { StatePanel } from './src/components/StatePanel';
import { StatusBanner } from './src/components/StatusBanner';
import { BrandMark } from './src/components/BrandMark';
import type { ApprovalDecision, ApprovalQueue, ApprovalQueueItem, AuthState, CaseSummary, CitationPage, Screen } from './src/domain/types';
import { useNetworkStatus } from './src/hooks/useNetworkStatus';
import { AuditTrailScreen } from './src/screens/AuditTrailScreen';
import { ApprovalQueueScreen } from './src/screens/ApprovalQueueScreen';
import { CaseSummaryScreen } from './src/screens/CaseSummaryScreen';
import { CitationPageScreen } from './src/screens/CitationPageScreen';
import { LoginScreen } from './src/screens/LoginScreen';
import { api, getApiError } from './src/services/api';
import { clearSession, readSession, saveSession } from './src/services/secure-session';
import { colors, spacing, typography } from './src/theme/tokens';

type LoadState = 'idle' | 'loading' | 'loaded' | 'error';

export default function App() {
  const network = useNetworkStatus();
  const [authState, setAuthState] = useState<AuthState>('checking');
  const [sessionExpiresAt, setSessionExpiresAt] = useState<string>();
  const [loginError, setLoginError] = useState<string>();
  const [isSigningIn, setIsSigningIn] = useState(false);
  const [activeScreen, setActiveScreen] = useState<Screen>('fila');
  const [queue, setQueue] = useState<ApprovalQueue>();
  const [queueState, setQueueState] = useState<LoadState>('idle');
  const [queueError, setQueueError] = useState<string>();
  const [selectedItem, setSelectedItem] = useState<ApprovalQueueItem>();
  const [caseId, setCaseId] = useState<string>();
  const [summary, setSummary] = useState<CaseSummary>();
  const [summaryState, setSummaryState] = useState<LoadState>('idle');
  const [summaryError, setSummaryError] = useState<string>();
  const [trailState, setTrailState] = useState<LoadState>('idle');
  const [trail, setTrail] = useState<Awaited<ReturnType<typeof api.getAuditTrail>>>();
  const [trailError, setTrailError] = useState<string>();
  const [citationPage, setCitationPage] = useState<CitationPage>();
  const [citationState, setCitationState] = useState<LoadState>('idle');
  const [citationError, setCitationError] = useState<string>();
  const [isCitationOpen, setIsCitationOpen] = useState(false);
  const [mfaCode, setMfaCode] = useState('');
  const [mfaEventId, setMfaEventId] = useState<string>();
  const [mfaValidUntil, setMfaValidUntil] = useState<string>();
  const [mfaIsValid, setMfaIsValid] = useState(false);
  const [mfaState, setMfaState] = useState<LoadState>('idle');
  const [mfaError, setMfaError] = useState<string>();
  const [decisionState, setDecisionState] = useState<LoadState>('idle');
  const [decisionError, setDecisionError] = useState<string>();
  const [decisionOutcome, setDecisionOutcome] = useState<HumanDecisionResponse['status']>();
  const workspaceVersion = useRef(0);
  const caseRequestVersion = useRef(0);

  const queueItems = useMemo(() => getQueueItems(queue), [queue]);

  useEffect(() => {
    if (!mfaValidUntil) {
      setMfaIsValid(false);
      return;
    }
    const expiresAt = Date.parse(mfaValidUntil);
    const remaining = expiresAt - Date.now();
    if (!Number.isFinite(expiresAt) || remaining <= 0) {
      setMfaEventId(undefined);
      setMfaIsValid(false);
      setMfaError('A janela de MFA é inválida ou expirou. Valide um novo código antes de decidir.');
      return;
    }
    setMfaIsValid(true);
    const timeout = setTimeout(() => {
      setMfaEventId(undefined);
      setMfaIsValid(false);
      setMfaError('A janela de MFA expirou. Valide um novo código antes de decidir.');
    }, remaining);
    return () => clearTimeout(timeout);
  }, [mfaValidUntil]);

  useEffect(() => {
    if (!mfaValidUntil) return;

    const subscription = AppState.addEventListener('change', (nextAppState) => {
      if (nextAppState !== 'active') return;
      const expiresAt = Date.parse(mfaValidUntil);
      if (Number.isFinite(expiresAt) && expiresAt > Date.now()) return;

      setMfaEventId(undefined);
      setMfaIsValid(false);
      setMfaError('A janela de MFA expirou. Valide um novo código antes de decidir.');
    });

    return () => subscription.remove();
  }, [mfaValidUntil]);

  useEffect(() => {
    let mounted = true;
    readSession()
      .then((session) => {
        if (!mounted) return;
        if (session) {
          setSessionExpiresAt(session.expiresAt);
          setAuthState('authenticated');
        } else {
          setAuthState('signed_out');
        }
      })
      .catch(() => {
        if (mounted) setAuthState('signed_out');
      });
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    if (authState !== 'authenticated' || !sessionExpiresAt) return;
    const expiresIn = Date.parse(sessionExpiresAt) - Date.now();
    if (expiresIn <= 0) {
      void expireSession();
      return;
    }
    const timeout = setTimeout(() => void expireSession(), Math.min(expiresIn, 2_147_000_000));
    return () => clearTimeout(timeout);
  }, [authState, sessionExpiresAt]);

  useEffect(() => {
    if (authState !== 'authenticated' || network.isOnline !== true || queueState !== 'idle') return;
    void loadQueue();
  }, [authState, network.isOnline, queueState]);

  async function loadQueue() {
    if (network.isOnline !== true) return;
    const requestVersion = workspaceVersion.current;
    setQueueState('loading');
    setQueueError(undefined);
    try {
      const nextQueue = await api.getApprovalQueue();
      if (requestVersion !== workspaceVersion.current) return;
      setQueue(nextQueue);
      setQueueState('loaded');
    } catch (error) {
      if (requestVersion !== workspaceVersion.current) return;
      setQueueState('error');
      setQueueError(safeErrorMessage(error));
    }
  }

  async function loadCaseData(nextCaseId: string) {
    if (network.isOnline !== true) return;
    const requestVersion = ++caseRequestVersion.current;
    const requestWorkspaceVersion = workspaceVersion.current;
    setSummaryState('loading');
    setTrailState('loading');
    setSummaryError(undefined);
    setTrailError(undefined);
    const [summaryResult, trailResult] = await Promise.allSettled([api.getCaseSummary(nextCaseId), api.getAuditTrail(nextCaseId)]);
    if (requestVersion !== caseRequestVersion.current || requestWorkspaceVersion !== workspaceVersion.current) return;
    if (summaryResult.status === 'fulfilled') {
      setSummary(summaryResult.value);
      setSummaryState('loaded');
    } else {
      setSummaryState('error');
      setSummaryError(safeErrorMessage(summaryResult.reason));
    }
    if (trailResult.status === 'fulfilled') {
      setTrail(trailResult.value);
      setTrailState('loaded');
    } else {
      setTrailState('error');
      setTrailError(safeErrorMessage(trailResult.reason));
    }
  }

  async function handleSignIn(input: { email: string; password: string; mfaCode?: string }) {
    if (network.isOnline !== true) return;
    setIsSigningIn(true);
    setLoginError(undefined);
    try {
      const nextSession = await api.signIn(input);
      await saveSession(nextSession);
      setSessionExpiresAt(nextSession.expiresAt);
      setAuthState('authenticated');
    } catch (error) {
      setLoginError(safeErrorMessage(error));
    } finally {
      setIsSigningIn(false);
    }
  }

  async function expireSession() {
    await clearSession();
    resetWorkspace();
    setAuthState('session_expired');
  }

  async function signOut() {
    await clearSession();
    resetWorkspace();
    setAuthState('signed_out');
  }

  function resetWorkspace() {
    workspaceVersion.current += 1;
    caseRequestVersion.current += 1;
    setActiveScreen('fila');
    setSessionExpiresAt(undefined);
    setQueue(undefined);
    setQueueState('idle');
    setQueueError(undefined);
    setSelectedItem(undefined);
    setCaseId(undefined);
    setSummary(undefined);
    setSummaryState('idle');
    setSummaryError(undefined);
    setTrail(undefined);
    setTrailState('idle');
    setTrailError(undefined);
    setCitationPage(undefined);
    setCitationState('idle');
    setCitationError(undefined);
    setIsCitationOpen(false);
    setMfaCode('');
    setMfaEventId(undefined);
    setMfaValidUntil(undefined);
    setMfaIsValid(false);
    setMfaState('idle');
    setMfaError(undefined);
    setDecisionState('idle');
    setDecisionError(undefined);
    setDecisionOutcome(undefined);
  }

  function handleSelectItem(item: ApprovalQueueItem) {
    const nextCaseId = readCaseId(item);
    setSelectedItem(item);
    setCaseId(nextCaseId);
    setActiveScreen('caso');
    setSummary(undefined);
    setTrail(undefined);
    setMfaCode('');
    setMfaEventId(undefined);
    setMfaValidUntil(undefined);
    setMfaIsValid(false);
    setMfaError(undefined);
    setDecisionError(undefined);
    setDecisionOutcome(undefined);
    void loadCaseData(nextCaseId);
  }

  async function handleOpenCitation() {
    if (!caseId || !summary?.citation || network.isOnline !== true) return;
    setIsCitationOpen(true);
    setCitationState('loading');
    setCitationError(undefined);
    try {
      setCitationPage(await api.getCitationPage(caseId, summary.citation.reference, summary.citation.page));
      setCitationState('loaded');
    } catch (error) {
      setCitationState('error');
      setCitationError(safeErrorMessage(error));
    }
  }

  async function handleVerifyMfa() {
    if (!mfaCode.trim() || network.isOnline !== true) return;
    setMfaState('loading');
    setMfaError(undefined);
    try {
      const result = await api.verifyMfa(mfaCode.trim());
      setMfaEventId(result.mfaEventId);
      setMfaValidUntil(result.validUntil);
      setMfaState('loaded');
    } catch (error) {
      setMfaState('error');
      setMfaError(safeErrorMessage(error));
    }
  }

  async function handleDecision(decision: ApprovalDecision) {
    if (!caseId || !selectedItem?.hash_canonico || !mfaEventId || network.isOnline !== true) return;

    const mfaExpiresAt = mfaValidUntil ? Date.parse(mfaValidUntil) : Number.NaN;
    if (!mfaIsValid || !Number.isFinite(mfaExpiresAt) || mfaExpiresAt <= Date.now()) {
      setMfaEventId(undefined);
      setMfaIsValid(false);
      setMfaError('A janela de MFA é inválida ou expirou. Valide um novo código antes de decidir.');
      return;
    }
    setDecisionState('loading');
    setDecisionError(undefined);
    try {
      const result = await api.submitApprovalDecision({
        caseId,
        versionHash: selectedItem.hash_canonico,
        decision,
        mfaEventId,
      });
      const parsedResult = HumanDecisionResponseSchema.safeParse(result);
      if (!parsedResult.success) {
        setDecisionState('error');
        setDecisionError('A resposta do servidor não corresponde ao contrato de decisão. Nenhuma alteração local foi aplicada.');
        return;
      }
      setDecisionOutcome(parsedResult.data.status);
      setDecisionState('loaded');
      setSelectedItem(undefined);
      setCaseId(undefined);
      setSummary(undefined);
      setTrail(undefined);
      setMfaCode('');
      setMfaEventId(undefined);
      setMfaValidUntil(undefined);
      setMfaIsValid(false);
      setMfaError(undefined);
      await loadQueue();
    } catch (error) {
      setDecisionState('error');
      setDecisionError(safeErrorMessage(error));
    }
  }

  if (authState === 'checking') {
    return (
      <AppFrame>
        <StatePanel title="Verificando sessão" message="Consultando o armazenamento seguro do sistema." />
      </AppFrame>
    );
  }

  if (authState !== 'authenticated') {
    return (
      <AppFrame>
        <LoginScreen
          errorMessage={authState === 'session_expired' ? 'Sua sessão expirou. Entre novamente para continuar.' : loginError}
          isOnline={network.isOnline}
          isSubmitting={isSigningIn}
          onSubmit={handleSignIn}
        />
      </AppFrame>
    );
  }

  return (
    <AppFrame>
      <View style={styles.header}>
        <View style={styles.brandHeader}>
          <BrandMark size={38} />
          <View>
            <Text style={styles.eyebrow}>DZ23 Jurídico.IA</Text>
            <Text style={styles.title}>Revisão responsável</Text>
          </View>
        </View>
        <View style={styles.headerActions}>
          <View
            style={[
              styles.connectionDot,
              network.status === 'online' ? styles.online : network.status === 'unknown' ? styles.unknown : styles.offline,
            ]}
            accessibilityLabel={
              network.status === 'online' ? 'Conectado' : network.status === 'unknown' ? 'Conexão não verificada' : 'Offline'
            }
          />
          <Pressable accessibilityLabel="Encerrar sessão" accessibilityRole="button" onPress={signOut} style={styles.signOut}>
            <Text style={styles.signOutLabel}>Sair</Text>
          </Pressable>
        </View>
      </View>
      <StatusBanner status={network.status === 'online' ? 'indisponivel' : network.status === 'unknown' ? 'desconhecido' : 'offline'} />

      <View style={styles.content}>
        {isCitationOpen ? (
          <CitationPageScreen
            errorMessage={citationError}
            isLoading={citationState === 'loading'}
            isOffline={network.isOnline !== true}
            onClose={() => setIsCitationOpen(false)}
            page={citationPage}
          />
        ) : activeScreen === 'fila' ? (
          <ApprovalQueueScreen
            decisionErrorMessage={decisionError}
            isDecisionSubmitting={decisionState === 'loading'}
            isLoading={queueState === 'loading'}
            hasLoaded={queueState === 'loaded'}
            errorMessage={queueError}
            isMfaLoading={mfaState === 'loading'}
            isOnline={network.isOnline}
            items={queueItems}
            mfaCode={mfaCode}
            mfaErrorMessage={mfaError}
            mfaEventId={mfaEventId}
            mfaIsValid={mfaIsValid}
            mfaValidUntil={mfaValidUntil}
            decisionOutcome={decisionOutcome}
            onDecision={handleDecision}
            onMfaCodeChange={setMfaCode}
            onRetry={loadQueue}
            onSelect={handleSelectItem}
            onVerifyMfa={handleVerifyMfa}
            selectedItem={selectedItem}
          />
        ) : activeScreen === 'caso' ? (
          <CaseSummaryScreen
            errorMessage={summaryError}
            hasLoaded={summaryState === 'loaded'}
            isLoading={summaryState === 'loading'}
            isOnline={network.isOnline}
            onOpenCitation={handleOpenCitation}
            onRetry={() => (caseId ? loadCaseData(caseId) : undefined)}
            summary={summary}
          />
        ) : (
          <AuditTrailScreen
            errorMessage={trailError}
            hasLoaded={trailState === 'loaded'}
            isLoading={trailState === 'loading'}
            isOnline={network.isOnline}
            onRetry={() => (caseId ? loadCaseData(caseId) : undefined)}
            trail={trail}
          />
        )}
      </View>

      {!isCitationOpen ? (
        <View style={styles.navigation} accessibilityRole="tablist">
          <TabButton label="Aprovações" active={activeScreen === 'fila'} onPress={() => setActiveScreen('fila')} />
          <TabButton label="Caso" active={activeScreen === 'caso'} onPress={() => setActiveScreen('caso')} />
          <TabButton label="Trilha" active={activeScreen === 'trilha'} onPress={() => setActiveScreen('trilha')} />
        </View>
      ) : null}
    </AppFrame>
  );
}

function AppFrame({ children }: { children: ReactNode }) {
  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>{children}</View>
    </SafeAreaView>
  );
}

function TabButton({ label, active, onPress }: { label: string; active: boolean; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="tab"
      accessibilityState={{ selected: active }}
      onPress={onPress}
      style={[styles.tab, active && styles.activeTab]}
    >
      <Text style={[styles.tabLabel, active && styles.activeTabLabel]}>{label}</Text>
    </Pressable>
  );
}

function getQueueItems(queue?: ApprovalQueue): ReadonlyArray<ApprovalQueueItem> {
  if (!queue) return [];
  return Array.isArray(queue) ? queue : queue.items;
}

function readCaseId(item: ApprovalQueueItem) {
  const record = item as ApprovalQueueItem & {
    caso_id?: unknown;
    case_id?: unknown;
  };
  if (typeof record.caso_id === 'string' && record.caso_id.length > 0) return record.caso_id;
  if (typeof record.case_id === 'string' && record.case_id.length > 0) return record.case_id;
  return item.minuta_id;
}

function safeErrorMessage(error: unknown) {
  const kind = getApiError(error).kind;
  switch (kind) {
    case 'offline':
      return 'Sem conexão. Tente novamente quando a rede estiver disponível.';
    case 'unauthorized':
      return 'Sua sessão não está autorizada. Entre novamente.';
    case 'forbidden':
      return 'Sua identidade não tem permissão para esta ação.';
    case 'invalid_response':
      return 'O servidor retornou uma resposta inválida. Nenhuma alteração local foi aplicada.';
    default:
      return 'O servidor do piloto está indisponível. Nenhuma ação foi executada.';
  }
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.background },
  container: { flex: 1, paddingHorizontal: spacing.lg },
  header: {
    paddingTop: spacing.lg,
    paddingBottom: spacing.md,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  brandHeader: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  headerActions: { alignItems: 'flex-end', gap: spacing.sm },
  eyebrow: { ...typography.eyebrow, color: colors.muted },
  title: {
    ...typography.title,
    color: colors.foreground,
    marginTop: spacing.xs,
  },
  connectionDot: { width: 12, height: 12, borderRadius: 6 },
  online: { backgroundColor: colors.success },
  offline: { backgroundColor: colors.warning },
  unknown: { backgroundColor: colors.muted },
  content: { flex: 1 },
  navigation: {
    flexDirection: 'row',
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingVertical: spacing.sm,
    gap: spacing.xs,
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: spacing.md,
    borderRadius: 8,
    minHeight: 48,
    justifyContent: 'center',
  },
  activeTab: { backgroundColor: colors.surfaceAccent },
  tabLabel: { ...typography.caption, color: colors.muted },
  activeTabLabel: { color: colors.primary, fontWeight: '700' },
  signOut: {
    minHeight: 44,
    justifyContent: 'center',
    paddingHorizontal: spacing.sm,
  },
  signOutLabel: {
    ...typography.caption,
    color: colors.primary,
    fontWeight: '700',
  },
});
