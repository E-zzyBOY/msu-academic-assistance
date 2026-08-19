import React, { useState } from 'react';
import { ActivityIndicator, Alert, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useAuth } from '../../context/AuthContext';
import { AuthStackParamList } from '../../navigation/types';

type Props = NativeStackScreenProps<AuthStackParamList, 'Login'>;

export default function LoginScreen({ navigation }: Props) {
  const { login, previewAs } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const onSubmit = async () => {
    if (!email || !password) {
      Alert.alert('Missing info', 'Enter your email and password.');
      return;
    }
    setSubmitting(true);
    try {
      await login({ email: email.trim(), password });
    } catch (err: any) {
      Alert.alert('Login failed', err?.response?.data?.message ?? 'Please check your credentials.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>MSU Academic Assistance</Text>
      <Text style={styles.subtitle}>Sign in to continue</Text>

      <TextInput
        style={styles.input}
        placeholder="Email"
        autoCapitalize="none"
        keyboardType="email-address"
        value={email}
        onChangeText={setEmail}
      />
      <TextInput style={styles.input} placeholder="Password" secureTextEntry value={password} onChangeText={setPassword} />

      <TouchableOpacity style={styles.button} onPress={onSubmit} disabled={submitting}>
        {submitting ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>Log In</Text>}
      </TouchableOpacity>

      <TouchableOpacity onPress={() => navigation.navigate('Register')}>
        <Text style={styles.link}>Don't have an account? Register</Text>
      </TouchableOpacity>

      {__DEV__ && (
        <View style={styles.devBox}>
          <Text style={styles.devLabel}>Dev preview (no backend needed)</Text>
          <View style={styles.devRow}>
            <TouchableOpacity style={styles.devButton} onPress={() => previewAs('student')}>
              <Text style={styles.devButtonText}>Student UI</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.devButton} onPress={() => previewAs('tutor')}>
              <Text style={styles.devButtonText}>Tutor UI</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.devButton} onPress={() => previewAs('admin')}>
              <Text style={styles.devButtonText}>Admin UI</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', padding: 24, backgroundColor: '#fff' },
  title: { fontSize: 24, fontWeight: '700', textAlign: 'center', marginBottom: 4 },
  subtitle: { fontSize: 14, color: '#666', textAlign: 'center', marginBottom: 24 },
  input: { borderWidth: 1, borderColor: '#ddd', borderRadius: 8, padding: 12, marginBottom: 12 },
  button: { backgroundColor: '#2563eb', borderRadius: 8, padding: 14, alignItems: 'center', marginTop: 8 },
  buttonText: { color: '#fff', fontWeight: '600' },
  link: { color: '#2563eb', textAlign: 'center', marginTop: 16 },
  devBox: { marginTop: 32, borderTopWidth: 1, borderTopColor: '#eee', paddingTop: 16 },
  devLabel: { textAlign: 'center', color: '#999', fontSize: 12, marginBottom: 8 },
  devRow: { flexDirection: 'row', gap: 8, justifyContent: 'center' },
  devButton: { borderWidth: 1, borderColor: '#999', borderRadius: 8, paddingVertical: 8, paddingHorizontal: 12 },
  devButtonText: { color: '#666', fontSize: 12, fontWeight: '600' },
});
