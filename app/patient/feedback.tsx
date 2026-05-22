import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity,
  TextInput, FlatList, Alert, ActivityIndicator, ScrollView
} from 'react-native';
import apiClient from '../../src/api/client';

export default function FeedbackScreen() {
  const [feedbacks, setFeedbacks] = useState([]);
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchFeedbacks();
  }, []);

  const fetchFeedbacks = async () => {
    setLoading(true);
    try {
      const res = await apiClient.get('/feedback/');
      setFeedbacks(res.data);
    } catch (e) {
      console.log('Error fetching feedback:', e);
    } finally {
      setLoading(false);
    }
  };

  const submitFeedback = async () => {
    if (rating === 0) {
      Alert.alert('Error', 'Please select a rating!');
      return;
    }
    if (!comment.trim()) {
      Alert.alert('Error', 'Please write a comment!');
      return;
    }
    setSubmitting(true);
    try {
      await apiClient.post('/feedback/', { rating, comment });
      Alert.alert('Success', 'Feedback submitted successfully! 🎉');
      setRating(0);
      setComment('');
      fetchFeedbacks();
    } catch (e) {
      Alert.alert('Error', 'Failed to submit feedback');
    } finally {
      setSubmitting(false);
    }
  };

  const deleteFeedback = async (id: number) => {
    Alert.alert('Delete', 'Are you sure?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete', style: 'destructive',
        onPress: async () => {
          try {
            await apiClient.delete(`/feedback/${id}/`);
            fetchFeedbacks();
          } catch (e) {
            Alert.alert('Error', 'Failed to delete');
          }
        }
      }
    ]);
  };

  const StarRating = () => (
    <View style={styles.starsRow}>
      {[1, 2, 3, 4, 5].map((star) => (
        <TouchableOpacity key={star} onPress={() => setRating(star)}>
          <Text style={[styles.star, rating >= star && styles.starSelected]}>★</Text>
        </TouchableOpacity>
      ))}
    </View>
  );

  return (
    <ScrollView style={styles.container}>
      {/* Submit Feedback */}
      <View style={styles.card}>
        <Text style={styles.title}>Share Your Feedback 🌿</Text>
        <Text style={styles.label}>Rate your experience:</Text>
        <StarRating />
        <TextInput
          style={styles.input}
          placeholder="Write your comment here..."
          multiline
          numberOfLines={4}
          value={comment}
          onChangeText={setComment}
        />
        <TouchableOpacity
          style={styles.button}
          onPress={submitFeedback}
          disabled={submitting}
        >
          {submitting
            ? <ActivityIndicator color="#fff" />
            : <Text style={styles.buttonText}>Submit Feedback</Text>
          }
        </TouchableOpacity>
      </View>

      {/* Previous Feedbacks */}
      <Text style={styles.sectionTitle}>Your Previous Feedbacks</Text>
      {loading
        ? <ActivityIndicator color="#2d6a4f" style={{ marginTop: 20 }} />
        : feedbacks.length === 0
          ? <Text style={styles.empty}>No feedback submitted yet.</Text>
          : feedbacks.map((item: any) => (
            <View key={item.id} style={styles.feedbackCard}>
              <View style={styles.feedbackHeader}>
                <Text style={styles.feedbackRating}>
                  {'★'.repeat(item.rating)}{'☆'.repeat(5 - item.rating)}
                </Text>
                <TouchableOpacity onPress={() => deleteFeedback(item.id)}>
                  <Text style={styles.deleteBtn}>🗑️</Text>
                </TouchableOpacity>
              </View>
              <Text style={styles.feedbackComment}>{item.comment}</Text>
              <Text style={styles.feedbackDate}>
                {new Date(item.created_at).toLocaleDateString()}
              </Text>
            </View>
          ))
      }
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f0f7f4', padding: 16 },
  card: { backgroundColor: '#fff', borderRadius: 12, padding: 16, marginBottom: 20, elevation: 2 },
  title: { fontSize: 20, fontWeight: 'bold', color: '#2d6a4f', marginBottom: 12 },
  label: { fontSize: 14, color: '#555', marginBottom: 8 },
  starsRow: { flexDirection: 'row', marginBottom: 16 },
  star: { fontSize: 36, color: '#ccc', marginRight: 8 },
  starSelected: { color: '#f4a261' },
  input: { borderWidth: 1, borderColor: '#ddd', borderRadius: 8, padding: 12, minHeight: 100, textAlignVertical: 'top', marginBottom: 16 },
  button: { backgroundColor: '#2d6a4f', padding: 14, borderRadius: 8, alignItems: 'center' },
  buttonText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
  sectionTitle: { fontSize: 18, fontWeight: 'bold', color: '#2d6a4f', marginBottom: 12 },
  empty: { textAlign: 'center', color: '#999', marginTop: 20 },
  feedbackCard: { backgroundColor: '#fff', borderRadius: 12, padding: 16, marginBottom: 12, elevation: 2 },
  feedbackHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  feedbackRating: { fontSize: 20, color: '#f4a261' },
  deleteBtn: { fontSize: 20 },
  feedbackComment: { fontSize: 14, color: '#333', marginBottom: 6 },
  feedbackDate: { fontSize: 12, color: '#999' },
});