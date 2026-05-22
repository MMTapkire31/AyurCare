import axios from 'axios';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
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
  const params = useLocalSearchParams();
  const paramRole = Array.isArray(params.role) ? params.role[0] : params.role as string;

  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [form, setForm] = useState({
    username: '', email: '', password: '',
    first_name: '', last_name: '',
    phone: '', age: '',
    blood_group: '', address: '', emergency_contact: '',
    specialization: '',
    role: paramRole || 'patient',
  });

  useEffect(() => {
    if (paramRole) {
      setForm(prev => ({ ...prev, role: paramRole }));
    }
  }, [paramRole]);

  const isPractitioner = form.role === 'practitioner';
  const update = (key: string, val: string) => setForm(prev => ({ ...prev, [key]: val }));

  const handleRegister = async () => {
    if (!form.username || !form.email || !form.password || !form.first_name) {
      showAlert('Missing Fields ⚠️', 'First name, username, email and password are required');
      return;
    }
    if (form.password.length < 6) {
      showAlert('Weak Password ⚠️', 'Password must be at least 6 characters');
      return;
    }
    if (isPractitioner && !form.specialization) {
      showAlert('Missing Fields ⚠️', 'Please enter your specialization');
      return;
    }

    const payload: any = {
      username: form.username.trim(),
      email: form.email.trim(),
      password: form.password,
      first_name: form.first_name.trim(),
      last_name: form.last_name.trim() || '',
      phone: form.phone.trim() || '',
      role: form.role,
    };

    if (isPractitioner) {
      payload.specialization = form.specialization.trim() || 'General Ayurveda';
    } else {
      payload.age = parseInt(form.age) || 0;
    }

    console.log('=== REGISTERING ===');
    console.log('Role:', form.role);
    console.log('Payload:', JSON.stringify(payload));

    setLoading(true);
    try {
      const res = await axios.post(
        `${BASE_URL}/auth/register/`,
        payload,
        {
          headers: { 'Content-Type': 'application/json' },
          timeout: 10000,
        }
      );
      console.log('SUCCESS:', res.data);
      showAlert(
        '🎉 Registration Successful!',
        `Welcome to AyurCare, ${form.first_name}!\n\nA welcome email has been sent to ${form.email}\n\nYou can now login.`
      );
      router.replace({
        pathname: '/auth/login',
        params: { role: form.role }
      });
    } catch (err: any) {
      console.log('ERROR message:', err?.message);
      console.log('ERROR response:', JSON.stringify(err?.response?.data));
      if (!err?.response) {
        showAlert('Network Error ❌', `Cannot reach server.\n${err?.message}`);
      } else {
        const msg = err?.response?.data?.error || JSON.stringify(err?.response?.data);
        showAlert('Registration Failed ❌', msg);
      }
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

            {/* Role Badge */}
            <View style={[styles.roleBadge, isPractitioner && styles.roleBadgePractitioner]}>
              <Text style={[styles.roleBadgeText, isPractitioner && styles.roleBadgeTextPractitioner]}>
                {isPractitioner ? '👨‍⚕️  Registering as Practitioner' : '🧘  Registering as Patient'}
              </Text>
            </View>

            {/* Role Toggle */}
            <Text style={styles.sectionLabel}>REGISTER AS</Text>
            <View style={styles.roleToggle}>
              <TouchableOpacity
                style={[styles.roleBtn, !isPractitioner && styles.roleBtnGreen]}
                onPress={() => update('role', 'patient')}
              >
                <Text style={styles.roleEmoji}>🧘</Text>
                <Text style={[styles.roleBtnText, !isPractitioner && styles.roleBtnTextActive]}>
                  Patient
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.roleBtn, isPractitioner && styles.roleBtnBlue]}
                onPress={() => update('role', 'practitioner')}
              >
                <Text style={styles.roleEmoji}>👨‍⚕️</Text>
                <Text style={[styles.roleBtnText, isPractitioner && styles.roleBtnTextActive]}>
                  Practitioner
                </Text>
              </TouchableOpacity>
            </View>

            {/* Personal Info */}
            <Text style={styles.sectionLabel}>PERSONAL INFORMATION</Text>

            <View style={styles.row}>
              <View style={styles.half}>
                <Text style={styles.label}>First Name *</Text>
                <TextInput
                  style={styles.input}
                  placeholder="First name"
                  value={form.first_name}
                  onChangeText={v => update('first_name', v)}
                />
              </View>
              <View style={styles.half}>
                <Text style={styles.label}>Last Name</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Last name"
                  value={form.last_name}
                  onChangeText={v => update('last_name', v)}
                />
              </View>
            </View>

            <Text style={styles.label}>Phone Number</Text>
            <TextInput
              style={styles.input}
              placeholder="Enter phone number"
              value={form.phone}
              onChangeText={v => update('phone', v)}
              keyboardType="phone-pad"
            />

            {/* Practitioner only fields */}
            {isPractitioner && (
              <>
                <Text style={styles.label}>Specialization *</Text>
                <TextInput
                  style={styles.input}
                  placeholder="e.g. Panchakarma Specialist, General Ayurveda"
                  value={form.specialization}
                  onChangeText={v => update('specialization', v)}
                />
              </>
            )}

            {/* Patient only fields */}
            {!isPractitioner && (
              <>
                <View style={styles.row}>
                  <View style={styles.half}>
                    <Text style={styles.label}>Age</Text>
                    <TextInput
                      style={styles.input}
                      placeholder="Your age"
                      value={form.age}
                      onChangeText={v => update('age', v)}
                      keyboardType="numeric"
                    />
                  </View>
                  <View style={styles.half}>
                    <Text style={styles.label}>Blood Group</Text>
                    <TextInput
                      style={styles.input}
                      placeholder="e.g. A+"
                      value={form.blood_group}
                      onChangeText={v => update('blood_group', v)}
                    />
                  </View>
                </View>

                <Text style={styles.label}>Address</Text>
                <TextInput
                  style={[styles.input, styles.multiline]}
                  placeholder="Enter your address"
                  value={form.address}
                  onChangeText={v => update('address', v)}
                  multiline
                  numberOfLines={2}
                />

                <Text style={styles.label}>Emergency Contact</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Emergency contact number"
                  value={form.emergency_contact}
                  onChangeText={v => update('emergency_contact', v)}
                  keyboardType="phone-pad"
                />
              </>
            )}

            {/* Account Info */}
            <Text style={styles.sectionLabel}>ACCOUNT INFORMATION</Text>

            <Text style={styles.label}>Username *</Text>
            <TextInput
              style={styles.input}
              placeholder="Choose a username"
              value={form.username}
              onChangeText={v => update('username', v)}
              autoCapitalize="none"
              autoCorrect={false}
            />

            <Text style={styles.label}>Email *</Text>
            <TextInput
              style={styles.input}
              placeholder="Enter your email"
              value={form.email}
              onChangeText={v => update('email', v)}
              autoCapitalize="none"
              autoCorrect={false}
              keyboardType="email-address"
            />

            <Text style={styles.label}>Password *</Text>
            <View style={styles.passwordRow}>
              <TextInput
                style={styles.passwordInput}
                placeholder="Minimum 6 characters"
                value={form.password}
                onChangeText={v => update('password', v)}
                secureTextEntry={!showPassword}
              />
              <TouchableOpacity
                style={styles.eyeBtn}
                onPress={() => setShowPassword(!showPassword)}
              >
                <Text>{showPassword ? '🙈' : '👁️'}</Text>
              </TouchableOpacity>
            </View>

            {/* Role indicator */}
            <View style={[styles.roleIndicator, isPractitioner && styles.roleIndicatorBlue]}>
              <Text style={[styles.roleIndicatorText, isPractitioner && { color: '#1565c0' }]}>
                {isPractitioner ? '👨‍⚕️ Creating Practitioner Account' : '🧘 Creating Patient Account'}
              </Text>
            </View>

            <TouchableOpacity
              style={[
                styles.btn,
                isPractitioner && styles.btnPractitioner,
                loading && styles.btnDisabled
              ]}
              onPress={handleRegister}
              disabled={loading}
            >
              {loading
                ? <ActivityIndicator color="#fff" />
                : <Text style={styles.btnText}>
                    {isPractitioner ? '👨‍⚕️ Create Practitioner Account' : '🧘 Create Patient Account'}
                  </Text>}
            </TouchableOpacity>

            <View style={styles.divider}>
              <View style={styles.dividerLine} />
              <Text style={styles.dividerText}>or</Text>
              <View style={styles.dividerLine} />
            </View>

            <TouchableOpacity
              style={[styles.outlineBtn, isPractitioner && styles.outlineBtnPractitioner]}
              onPress={() => router.push({
                pathname: '/auth/login',
                params: { role: form.role }
              })}
            >
              <Text style={[styles.outlineBtnText, isPractitioner && styles.outlineBtnTextPractitioner]}>
                Already have an account? Login
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.backBtn}
              onPress={() => router.replace('/')}
            >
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
  roleBadge: {
    backgroundColor: '#e8f5e9',
    borderRadius: 12,
    padding: 12,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#c8e6c9',
    alignItems: 'center',
  },
  roleBadgePractitioner: {
    backgroundColor: '#e3f2fd',
    borderColor: '#bbdefb',
  },
  roleBadgeText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#2e7d32',
  },
  roleBadgeTextPractitioner: { color: '#1565c0' },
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
    flex: 1,
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#ddd',
    alignItems: 'center',
    backgroundColor: '#f9f9f9',
    cursor: 'pointer',
  } as any,
  roleBtnGreen: { backgroundColor: '#2e7d32', borderColor: '#2e7d32' },
  roleBtnBlue: { backgroundColor: '#1565c0', borderColor: '#1565c0' },
  roleEmoji: { fontSize: 22, marginBottom: 4 },
  roleBtnText: { color: '#555', fontWeight: '600', fontSize: 13 },
  roleBtnTextActive: { color: '#fff' },
  row: { flexDirection: 'row', gap: 12 },
  half: { flex: 1 },
  label: {
    fontSize: 13,
    color: '#555',
    marginBottom: 6,
    fontWeight: '600',
    marginTop: 4,
  },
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
    flex: 1,
    padding: 14,
    fontSize: 15,
    outlineStyle: 'none',
  } as any,
  eyeBtn: { paddingHorizontal: 14 },
  roleIndicator: {
    backgroundColor: '#e8f5e9',
    borderRadius: 8,
    padding: 10,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#c8e6c9',
    alignItems: 'center',
  },
  roleIndicatorBlue: {
    backgroundColor: '#e3f2fd',
    borderColor: '#bbdefb',
  },
  roleIndicatorText: {
    fontSize: 13,
    color: '#2e7d32',
    fontWeight: '600',
  },
  btn: {
    backgroundColor: '#2e7d32',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    marginTop: 8,
    marginBottom: 16,
    cursor: 'pointer',
  } as any,
  btnPractitioner: { backgroundColor: '#1565c0' },
  btnDisabled: { opacity: 0.6 },
  btnText: { color: '#fff', fontSize: 15, fontWeight: 'bold' },
  divider: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
    gap: 8,
  },
  dividerLine: { flex: 1, height: 1, backgroundColor: '#eee' },
  dividerText: { color: '#aaa', fontSize: 13 },
  outlineBtn: {
    borderRadius: 12,
    padding: 14,
    alignItems: 'center',
    marginBottom: 16,
    borderWidth: 2,
    borderColor: '#2e7d32',
    cursor: 'pointer',
  } as any,
  outlineBtnPractitioner: { borderColor: '#1565c0' },
  outlineBtnText: { color: '#2e7d32', fontSize: 15, fontWeight: '600' },
  outlineBtnTextPractitioner: { color: '#1565c0' },
  backBtn: { alignItems: 'center', marginTop: 4 },
  backText: { color: '#aaa', fontSize: 13 },
});