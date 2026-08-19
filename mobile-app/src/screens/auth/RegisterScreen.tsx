import React, { useState } from 'react';
import { ActivityIndicator, Alert, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useAuth } from '../../context/AuthContext';
import { AuthStackParamList } from '../../navigation/types';

type Props = NativeStackScreenProps<AuthStackParamList, 'Register'>;
type Role = 'student' | 'tutor';

export default function RegisterScreen({ navigation }: Props) {
  const { register } = useAuth();
  const [role, setRole] = useState<Role>('student');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [studentNumber, setStudentNumber] = useState('');
  const [program, setProgram] = useState('');
  const [bio, setBio] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const onSubmit = async () => {
    if (!email || !password || !firstName || !lastName) {
      Alert.alert('Missing info', 'Please fill in the required fields.');
      return;
    }
    setSubmitting(true);
    try {
      await register({
        role,
        email: email.trim(),
        password,
        firstName,
        lastName,
        ...(role === 'student' ? { studentNumber, program } : { bio }),
      });
    } catch (err: any) {
      Alert.alert('Registration failed', err?.response?.data?.message ?? 'Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Create an account</Text>

      <View style={styles.roleRow}>
        {(['student', 'tutor'] as Role[]).map((r) => (
          <TouchableOpacity key={r} style={[styles.roleButton, role === r && styles.roleButtonActive]} onPress={() => setRole(r)}>
            <Text style={[styles.roleButtonText, role === r && styles.roleButtonTextActive]}>{r === 'student' ? 'Student' : 'Tutor'}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <TextInput style={styles.input} placeholder="First name" value={firstName} onChangeText={setFirstName} />
      <TextInput style={styles.input} placeholder="Last name" value={lastName} onChangeText={setLastName} />
      <TextInput
        style={styles.input}
        placeholder="Email"
        autoCapitalize="none"
        keyboardType="email-address"
        value={email}
        onChangeText={setEmail}
      />
      <TextInput style={styles.input} placeholder="Password (min 8 characters)" secureTextEntry value={password} onChangeText={setPassword} />

      {role === 'student' ? (
        <>
          <TextInput style={styles.input} placeholder="Student number" value={studentNumber} onChangeText={setStudentNumber} />
          <TextInput style={styles.input} placeholder="Program (e.g. BSIT)" value={program} onChangeText={setProgram} />
        </>
      ) : (
        <TextInput
          style={[styles.input, styles.multiline]}
          placeholder="Short bio (subjects, teaching style, etc.)"
          multiline
          value={bio}
          onChangeText={setBio}
        />
      )}

      <TouchableOpacity style={styles.button} onPress={onSubmit} disabled={submitting}>
        {submitting ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>Register</Text>}
      </TouchableOpacity>

      <TouchableOpacity onPress={() => navigation.navigate('Login')}>
        <Text style={styles.link}>Already have an account? Log in</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, justifyContent: 'center', padding: 24, backgroundColor: '#fff' },
  title: { fontSize: 22, fontWeight: '700', textAlign: 'center', marginBottom: 20 },
  roleRow: { flexDirection: 'row', marginBottom: 16, gap: 8 },
  roleButton: { flex: 1, borderWidth: 1, borderColor: '#ddd', borderRadius: 8, padding: 10, alignItems: 'center' },
  roleButtonActive: { backgroundColor: '#2563eb', borderColor: '#2563eb' },
  roleButtonText: { color: '#333', fontWeight: '600' },
  roleButtonTextActive: { color: '#fff' },
  input: { borderWidth: 1, borderColor: '#ddd', borderRadius: 8, padding: 12, marginBottom: 12 },
  multiline: { minHeight: 80, textAlignVertical: 'top' },
  button: { backgroundColor: '#2563eb', borderRadius: 8, padding: 14, alignItems: 'center', marginTop: 8 },
  buttonText: { color: '#fff', fontWeight: '600' },
  link: { color: '#2563eb', textAlign: 'center', marginTop: 16 },
});
