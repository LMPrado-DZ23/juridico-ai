import { useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

import { StatePanel } from '../components/StatePanel';
import { BrandMark } from '../components/BrandMark';
import { colors, spacing, typography } from '../theme/tokens';

type LoginScreenProps = {
  isOnline: boolean | null;
  isSubmitting: boolean;
  errorMessage?: string;
  onSubmit: (input: { email: string; password: string; mfaCode?: string }) => void;
};

export function LoginScreen({ isOnline, isSubmitting, errorMessage, onSubmit }: LoginScreenProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [mfaCode, setMfaCode] = useState('');
  const canSubmit = isOnline === true && email.trim().length > 0 && password.length > 0 && !isSubmitting;

  function submit() {
    if (!canSubmit) return;
    onSubmit({ email: email.trim(), password, mfaCode: mfaCode.trim() || undefined });
  }

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.brandBlock}>
          <BrandMark size={64} />
          <Text style={styles.eyebrow}>DZ23 Jurídico.IA</Text>
          <Text style={styles.title}>Acesso seguro</Text>
          <Text style={styles.intro}>
            Entre para revisar aprovações com a identidade autenticada. A senha nunca é armazenada
            no celular.
          </Text>
        </View>

        {isOnline === null ? (
          <StatePanel
            title="Verificando conexão"
            message="Aguarde a confirmação da rede para iniciar uma sessão segura."
          />
        ) : isOnline === false ? (
          <StatePanel
            tone="warning"
            title="Você está offline"
            message="O login exige comunicação com o servidor. Nenhuma sessão ou aprovação é criada sem confirmação."
          />
        ) : null}

        {errorMessage ? (
          <StatePanel tone="danger" title="Não foi possível entrar" message={errorMessage} />
        ) : null}

        <View style={styles.form}>
          <TextInput
            autoCapitalize="none"
            autoComplete="email"
            accessibilityLabel="E-mail profissional"
            editable={!isSubmitting}
            keyboardType="email-address"
            onChangeText={setEmail}
            placeholder="E-mail profissional"
            placeholderTextColor={colors.muted}
            style={styles.input}
            textContentType="emailAddress"
            value={email}
          />
          <TextInput
            accessibilityLabel="Senha"
            editable={!isSubmitting}
            onChangeText={setPassword}
            placeholder="Senha"
            placeholderTextColor={colors.muted}
            secureTextEntry
            style={styles.input}
            textContentType="password"
            value={password}
          />
          <TextInput
            accessibilityLabel="Código MFA opcional"
            editable={!isSubmitting}
            keyboardType="number-pad"
            maxLength={8}
            onChangeText={setMfaCode}
            placeholder="Código MFA, se solicitado"
            placeholderTextColor={colors.muted}
            style={styles.input}
            value={mfaCode}
          />
          <Pressable
            accessibilityRole="button"
            accessibilityState={{ disabled: !canSubmit, busy: isSubmitting }}
            disabled={!canSubmit}
            onPress={submit}
            style={[styles.submit, !canSubmit && styles.submitDisabled]}
          >
            <Text style={[styles.submitLabel, !canSubmit && styles.submitDisabledLabel]}>
              {isSubmitting ? 'Entrando…' : 'Entrar com segurança'}
            </Text>
          </Pressable>
        </View>
        <Text style={styles.footnote}>
          A sessão é mantida somente no armazenamento seguro do sistema e expira conforme o servidor.
        </Text>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { flexGrow: 1, justifyContent: 'center', gap: spacing.lg, paddingVertical: spacing.lg },
  brandBlock: { gap: spacing.sm },
  eyebrow: { ...typography.eyebrow, color: colors.muted },
  title: { ...typography.title, color: colors.foreground },
  intro: { ...typography.body, color: colors.muted },
  form: { gap: spacing.md },
  input: {
    minHeight: 52,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    paddingHorizontal: spacing.md,
    color: colors.foreground,
    backgroundColor: colors.surface,
    ...typography.body,
  },
  submit: {
    minHeight: 52,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primary,
    paddingHorizontal: spacing.md,
  },
  submitDisabled: { backgroundColor: colors.border },
  submitLabel: { ...typography.body, color: colors.onPrimary, fontWeight: '700' },
  submitDisabledLabel: { color: colors.foreground },
  footnote: { ...typography.caption, color: colors.muted },
});
