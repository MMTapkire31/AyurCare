import axios from 'axios';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import {
  ActivityIndicator, Platform, ScrollView, StyleSheet,
  Text, TextInput, TouchableOpacity, View
} from 'react-native';

const BASE_URL = 'http://127.0.0.1:8000/api';

const showAlert = (title: string, msg: string) => {
  if (Platform.OS === 'web') window.alert(`${title}\n\n${msg}`);
  else {
    const { Alert } = require('react-native');
    Alert.alert(title, msg);
  }
};

export default function Register() {
  const router = useRouter();
  const { role: paramRole } = useLocalSearchParams();
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [form, setForm] = useState({
    username: '', email: '', password: '',
    first_name: '', last_name: '',
    phone: '', age: '',
    blood_group: '', address: '', emergency_contact: '',
    role: (paramRole as string) || 'patient',
  });

  const isAdmin = form.role === 'admin';
  const update = (key: string, val: string) => setForm({ ...form, [key]: val });

  const handleRegister = async () => {
    if (!form.username || !form.email || !form.password || !form.first_name) {
      showAlert('Missing Fields ⚠️', 'First name, username, email and password are required');
      return;
    }
    if (form.password.length < 6) {
      showAlert('Weak Password ⚠️', 'Password must be at least 6 characters');
      return;
    }
    setLoading(true);
    try {
      await axios.post(`${BASE_URL}/auth/register/`, {
        username: form.username,
        email: form.email,
        password: form.password,
        first_name: form.first_name,
        last_name: form.last_name || '',
        phone: form.phone || '',
        age: parseInt(form.age) || 0,
        role: form.role,
      }, {
        headers: { 'Content-Type': 'application/json' },
        timeout: 10000,
      });
      showAlert(
        '🎉 Registration Successful!',
        `Welcome to AyurCare, ${form.first_name}!\n\nA welcome email has been sent to ${form.email}\n\nYou can now login.`
      );
      router.replace({ pathname: '/auth/login', params: { role: form.role } });
    } catch (err: any) {
      if (!err?.response) showAlert('Network Error ❌', `Cannot reach server.\n${err?.message}`);
      else showAlert('Registration Failed ❌', err?.response?.data?.error || JSON.stringify(err?.response?.data));
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.page}>
      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.container}>

          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.logo}>🌿</Text>
            <Text style={styles.title}>Create Account</Text>
            <Text style={styles.subtitle}>Join AyurCare today</Text>
          </View>

          <View style={styles.card}>

            {/* Role Toggle */}
            <Text style={styles.sectionLabel}>REGISTER AS</Text>
            <View style={styles.roleToggle}>
              <TouchableOpacity
                style={[styles.roleBtn, !isAdmin && styles.roleBtnGreen]}
                onPress={() => update('role', 'patient')}
              >
                <Text style={styles.roleEmoji}>🧘</Text>
                <Text style={[styles.roleBtnText, !isAdmin && styles.roleBtnTextActive]}>Patient</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.roleBtn, isAdmin && styles.roleBtnBlue]}
                onPress={() => update('role', 'admin')}
              >
                <Text style={styles.roleEmoji}>👨‍⚕️</Text>
                <Text style={[styles.roleBtnText, isAdmin && styles.roleBtnTextActive]}>Practitioner</Text>
              </TouchableOpacity>
            </View>

            {/* Personal Info */}
            <Text style={styles.sectionLabel}>PERSONAL INFORMATION</Text>
            <View style={styles.row}>
              <View style={styles.half}>
                <Text style={styles.label}>First Name *</Text>
                <TextInput style={styles.input} placeholder="First name"
                  value={form.first_name} onChangeText={v => update('first_name', v)} />
              </View>
              <View style={styles.half}>
                <Text style={styles.label}>Last Name</Text>
                <TextInput style={styles.input} placeholder="Last name"
                  value={form.last_name} onChangeText={v => update('last_name', v)} />
              </View>
            </View>

            <Text style={styles.label}>Phone Number</Text>
            <TextInput style={styles.input} placeholder="Enter phone number"
              value={form.phone} onChangeText={v => update('phone', v)} />

            {!isAdmin && (
              <>
                <View style={styles.row}>
                  <View style={styles.half}>
                    <Text style={styles.label}>Age</Text>
                    <TextInput style={styles.input} placeholder="Your age"
                      value={form.age} onChangeText={v => update('age', v)} />
                  </View>
                  <View style={styles.half}>
                    <Text style={styles.label}>Blood Group</Text>
                    <TextInput style={styles.input} placeholder="e.g. A+"
                      value={form.blood_group} onChangeText={v => update('blood_group', v)} />
                  </View>
                </View>

                <Text style={styles.label}>Address</Text>
                <TextInput style={[styles.input, styles.multiline]}
                  placeholder="Enter your address"
                  value={form.address} onChangeText={v => update('address', v)}
                  multiline numberOfLines={2} />

                <Text style={styles.label}>Emergency Contact</Text>
                <TextInput style={styles.input} placeholder="Emergency contact number"
                  value={form.emergency_contact} onChangeText={v => update('emergency_contact', v)} />
              </>
            )}

            {/* Account Info */}
            <Text style={styles.sectionLabel}>ACCOUNT INFORMATION</Text>

            <Text style={styles.label}>Username *</Text>
            <TextInput style={styles.input} placeholder="Choose a username"
              value={form.username} onChangeText={v => update('username', v)}
              autoCapitalize="none" />

            <Text style={styles.label}>Email *</Text>
            <TextInput style={styles.input} placeholder="Enter your email"
              value={form.email} onChangeText={v => update('email', v)}
              autoCapitalize="none" />

            <Text style={styles.label}>Password *</Text>
            <View style={styles.passwordRow}>
              <TextInput
                style={styles.passwordInput}
                placeholder="Minimum 6 characters"
                value={form.password} onChangeText={v => update('password', v)}
                secureTextEntry={!showPassword}
              />
              <TouchableOpacity style={styles.eyeBtn} onPress={() => setShowPassword(!showPassword)}>
                <Text>{showPassword ? '🙈' : '👁️'}</Text>
              </TouchableOpacity>
            </View>

            <TouchableOpacity
              style={[styles.btn, isAdmin && styles.btnAdmin, loading && styles.btnDisabled]}
              onPress={handleRegister}
              disabled={loading}
            >
              {loading
                ? <ActivityIndicator color="#fff" />
                : <Text style={styles.btnText}>Create Account</Text>}
            </TouchableOpacity>

            <View style={styles.divider}>
              <View style={styles.dividerLine} />
              <Text style={styles.dividerText}>or</Text>
              <View style={styles.dividerLine} />
            </View>

            <TouchableOpacity
              style={[styles.outlineBtn, isAdmin && styles.outlineBtnAdmin]}
              onPress={() => router.push({ pathname: '/auth/login', params: { role: form.role } })}
            >
              <Text style={[styles.outlineBtnText, isAdmin && styles.outlineBtnTextAdmin]}>
                Already have an account? Login
              </Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.backBtn} onPress={() => router.replace('/')}>
              <Text style={styles.backText}>← Back to role selection</Text>
            </TouchableOpacity>

          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: '#f0ebe0' },
  scroll: { alignItems: 'center', padding: 24, paddingBottom: 48 },
  container: { width: '100%', maxWidth: 500 },
  header: { alignItems: 'center', marginTop: 32, marginBottom: 24 },
  logo: { fontSize: 52, marginBottom: 6 },
  title: { fontSize: 28, fontWeight: 'bold', color: '#2e7d32' },
  subtitle: { fontSize: 13, color: '#888', marginTop: 4 },
  card: {
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 32,
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 16,
    elevation: 6,
    marginBottom: 32,
  },
  sectionLabel: {
    fontSize: 11,
    fontWeight: 'bold',
    color: '#2e7d32',
    letterSpacing: 1,
    marginTop: 20,
    marginBottom: 12,
  },
  roleToggle: { flexDirection: 'row', gap: 10, marginBottom: 4 },
  roleBtn: {
    flex: 1, padding: 14, borderRadius: 12,
    borderWidth: 1, borderColor: '#ddd',
    alignItems: 'center', backgroundColor: '#f9f9f9',
    cursor: 'pointer',
  } as any,
  roleBtnGreen: { backgroundColor: '#2e7d32', borderColor: '#2e7d32' },
  roleBtnBlue: { backgroundColor: '#1565c0', borderColor: '#1565c0' },
  roleEmoji: { fontSize: 22, marginBottom: 4 },
  roleBtnText: { color: '#555', fontWeight: '600', fontSize: 13 },
  roleBtnTextActive: { color: '#fff' },
  row: { flexDirection: 'row', gap: 12 },
  half: { flex: 1 },
  label: { fontSize: 13, color: '#555', marginBottom: 6, fontWeight: '600', marginTop: 4 },
  input: {
    backgroundColor: '#f9f9f9',
    borderRadius: 10,
    padding: 14,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: '#e0e0e0',
    fontSize: 15,
    outlineStyle: 'none',
  } as any,
  multiline: { height: 70, textAlignVertical: 'top' },
  passwordRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f9f9f9',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#e0e0e0',
    marginBottom: 14,
  },
  passwordInput: {
    flex: 1, padding: 14, fontSize: 15,
    outlineStyle: 'none',
  } as any,
  eyeBtn: { paddingHorizontal: 14 },
  btn: {
    backgroundColor: '#2e7d32',
    borderRadius: 12, padding: 16,
    alignItems: 'center',
    marginTop: 8, marginBottom: 16,
    cursor: 'pointer',
  } as any,
  btnAdmin: { backgroundColor: '#1565c0' },
  btnDisabled: { opacity: 0.6 },
  btnText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
  divider: {
    flexDirection: 'row', alignItems: 'center',
    marginBottom: 16, gap: 8,
  },
  dividerLine: { flex: 1, height: 1, backgroundColor: '#eee' },
  dividerText: { color: '#aaa', fontSize: 13 },
  outlineBtn: {
    borderRadius: 12, padding: 14,
    alignItems: 'center', marginBottom: 16,
    borderWidth: 2, borderColor: '#2e7d32',
    cursor: 'pointer',
  } as any,
  outlineBtnAdmin: { borderColor: '#1565c0' },
  outlineBtnText: { color: '#2e7d32', fontSize: 15, fontWeight: '600' },
  outlineBtnTextAdmin: { color: '#1565c0' },
  backBtn: { alignItems: 'center', marginTop: 4 },
  backText: { color: '#aaa', fontSize: 13 },
});