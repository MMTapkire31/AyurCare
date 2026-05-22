import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import {
  ActivityIndicator, Platform, StyleSheet,
  Text, TextInput, TouchableOpacity, View
} from 'react-native';

const BASE_URL = 'http://127.0.0.1:8000/api';

const showAlert = (title: string, msg: string) => {
  if (Platform.OS === 'web') window.alert(`${title}\n\n${msg}`);
  else { const { Alert } = require('react-native'); Alert.alert(title, msg); }
};

export default function Login() {
  const router = useRouter();
  const { role } = useLocalSearchParams();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const isAdmin = role === 'admin';
  const isPractitioner = role === 'practitioner';

  const getBadgeStyle = () => {
    if (isAdmin) return styles.roleBadgeRed;
    if (isPractitioner) return styles.roleBadgeBlue;
    return {};
  };

  const getBadgeTextStyle = () => {
    if (isAdmin) return styles.roleBadgeTextRed;
    if (isPractitioner) return styles.roleBadgeTextBlue;
    return {};
  };

  const getBtnStyle = () => {
    if (isAdmin) return styles.btnRed;
    if (isPractitioner) return styles.btnBlue;
    return {};
  };

  const handleLogin = async () => {
    if (!username || !password) {
      showAlert('Missing Fields', 'Please enter username and password');
      return;
    }
    setLoading(true);
    try {
      const res = await axios.post(
        `${BASE_URL}/auth/login/`,
        { username, password },
        { headers: { 'Content-Type': 'application/json' }, timeout: 10000 }
      );

      console.log('LOGIN RESPONSE ROLE:', res.data.role);

      await AsyncStorage.setItem('access_token', res.data.access);
      await AsyncStorage.setItem('refresh_token', res.data.refresh);
      await AsyncStorage.setItem('user_role', res.data.role);
      await AsyncStorage.setItem('user_name', res.data.name || username);

      showAlert('✅ Login Successful!', `Welcome back, ${res.data.name || username}!`);

      // Navigate based on ACTUAL role from Django
      if (res.data.role === 'admin') {
        router.replace('/admin/dashboard');
      } else if (res.data.role === 'practitioner') {
        router.replace('/practitioner/home');
      } else {
        router.replace('/patient/home');
      }

    } catch (err: any) {
      if (!err?.response) {
        showAlert('Network Error ❌', `Cannot reach server.\n${err?.message}`);
      } else {
        showAlert('Login Failed', err?.response?.data?.error || 'Invalid credentials');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.page}>
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.logo}>🌿</Text>
          <Text style={styles.title}>AyurCare</Text>
          <Text style={styles.subtitle}>Panchakarma Management System</Text>
        </View>

        <View style={[styles.roleBadge, getBadgeStyle()]}>
          <Text style={[styles.roleBadgeText, getBadgeTextStyle()]}>
            {isAdmin ? '🏥  Admin Login' :
             isPractitioner ? '👨‍⚕️  Practitioner Login' : '🧘  Patient Login'}
          </Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Sign In</Text>

          <Text style={styles.label}>Username</Text>
          <TextInput
            style={styles.input}
            placeholder="Enter your username"
            value={username}
            onChangeText={setUsername}
            autoCapitalize="none"
            autoCorrect={false}
          />

          <Text style={styles.label}>Password</Text>
          <View style={styles.passwordRow}>
            <TextInput
              style={styles.passwordInput}
              placeholder="Enter your password"
              value={password}
              onChangeText={setPassword}
              secureTextEntry={!showPassword}
            />
            <TouchableOpacity
              style={styles.eyeBtn}
              onPress={() => setShowPassword(!showPassword)}
            >
              <Text>{showPassword ? '🙈' : '👁️'}</Text>
            </TouchableOpacity>
          </View>

          <TouchableOpacity
            style={styles.forgotBtn}
            onPress={() => showAlert('🔑 Forgot Password', 'Please contact your administrator.')}
          >
            <Text style={[styles.forgotText, getBadgeTextStyle()]}>
              Forgot Password?
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.btn, getBtnStyle(), loading && styles.btnDisabled]}
            onPress={handleLogin}
            disabled={loading}
          >
            {loading
              ? <ActivityIndicator color="#fff" />
              : <Text style={styles.btnText}>Login</Text>}
          </TouchableOpacity>

          {role !== 'admin' && (
            <>
              <View style={styles.divider}>
                <View style={styles.dividerLine} />
                <Text style={styles.dividerText}>or</Text>
                <View style={styles.dividerLine} />
              </View>
              <TouchableOpacity
                style={[styles.outlineBtn,
                  isPractitioner && { borderColor: '#1565c0' }
                ]}
                onPress={() => router.push({
                  pathname: '/auth/register',
                  params: { role: role as string }
                })}
              >
                <Text style={[styles.outlineBtnText,
                  isPractitioner && { color: '#1565c0' }
                ]}>
                  Create New Account
                </Text>
              </TouchableOpacity>
            </>
          )}

          <TouchableOpacity style={styles.backBtn} onPress={() => router.replace('/')}>
            <Text style={styles.backText}>← Back to role selection</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: {
    flex: 1, backgroundColor: '#f0ebe0',
    alignItems: 'center', justifyContent: 'center', padding: 24,
  },
  container: { width: '100%', maxWidth: 440 },
  header: { alignItems: 'center', marginBottom: 20 },
  logo: { fontSize: 52, marginBottom: 6 },
  title: { fontSize: 32, fontWeight: 'bold', color: '#2e7d32' },
  subtitle: { fontSize: 12, color: '#888', marginTop: 4 },
  roleBadge: {
    backgroundColor: '#e8f5e9', borderRadius: 24, paddingVertical: 8,
    paddingHorizontal: 20, alignSelf: 'center', marginBottom: 16,
    borderWidth: 1, borderColor: '#a5d6a7',
  },
  roleBadgeBlue: { backgroundColor: '#e3f2fd', borderColor: '#90caf9' },
  roleBadgeRed: { backgroundColor: '#ffebee', borderColor: '#ffcdd2' },
  roleBadgeText: { fontSize: 14, fontWeight: '600', color: '#2e7d32' },
  roleBadgeTextBlue: { color: '#1565c0' },
  roleBadgeTextRed: { color: '#c62828' },
  card: {
    backgroundColor: '#fff', borderRadius: 20, padding: 32,
    shadowColor: '#000', shadowOpacity: 0.08, shadowRadius: 16, elevation: 6,
  },
  cardTitle: {
    fontSize: 22, fontWeight: 'bold', color: '#222',
    textAlign: 'center', marginBottom: 24,
  },
  label: { fontSize: 13, color: '#555', marginBottom: 6, fontWeight: '600' },
  input: {
    backgroundColor: '#f9f9f9', borderRadius: 10, padding: 14,
    marginBottom: 16, borderWidth: 1, borderColor: '#e0e0e0',
    fontSize: 15, outlineStyle: 'none',
  } as any,
  passwordRow: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#f9f9f9', borderRadius: 10,
    borderWidth: 1, borderColor: '#e0e0e0', marginBottom: 8,
  },
  passwordInput: { flex: 1, padding: 14, fontSize: 15, outlineStyle: 'none' } as any,
  eyeBtn: { paddingHorizontal: 14 },
  forgotBtn: { alignItems: 'flex-end', marginBottom: 20, marginTop: 8 },
  forgotText: { color: '#2e7d32', fontSize: 13, fontWeight: '600' },
  btn: {
    backgroundColor: '#2e7d32', borderRadius: 12, padding: 16,
    alignItems: 'center', marginBottom: 16, cursor: 'pointer',
  } as any,
  btnBlue: { backgroundColor: '#1565c0' },
  btnRed: { backgroundColor: '#c62828' },
  btnDisabled: { opacity: 0.6 },
  btnText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
  divider: { flexDirection: 'row', alignItems: 'center', marginBottom: 16, gap: 8 },
  dividerLine: { flex: 1, height: 1, backgroundColor: '#eee' },
  dividerText: { color: '#aaa', fontSize: 13 },
  outlineBtn: {
    borderRadius: 12, padding: 14, alignItems: 'center',
    marginBottom: 16, borderWidth: 2, borderColor: '#2e7d32', cursor: 'pointer',
  } as any,
  outlineBtnText: { color: '#2e7d32', fontSize: 15, fontWeight: '600' },
  backBtn: { alignItems: 'center', marginTop: 4 },
  backText: { color: '#aaa', fontSize: 13 },
});