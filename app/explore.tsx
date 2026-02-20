import { View, Text, ScrollView, TouchableOpacity, StyleSheet, TextInput } from 'react-native';
import { useState } from 'react';
import { LinearGradient } from 'expo-linear-gradient';

export default function Explore() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');

  const categories = [
    { id: 'all', name: 'All', icon: '📚', color: '#6366f1' },
    { id: 'articles', name: 'Articles', icon: '📄', color: '#10b981' },
    { id: 'videos', name: 'Videos', icon: '🎥', color: '#f59e0b' },
    { id: 'podcasts', name: 'Podcasts', icon: '🎙️', color: '#ec4899' },
    { id: 'tools', name: 'Tools', icon: '🔧', color: '#8b5cf6' },
    { id: 'research', name: 'Research', icon: '🔬', color: '#06b6d4' },
  ];

  const featuredContent = [
    {
      id: 1,
      title: 'Latest CBT Techniques',
      category: 'articles',
      author: 'Dr. Emily Roberts',
      duration: '8 min read',
      image: '📖',
      color: '#10b981',
      rating: 4.8,
      views: '2.3k',
    },
    {
      id: 2,
      title: 'Mindfulness in Therapy',
      category: 'videos',
      author: 'Mental Health Institute',
      duration: '15 min',
      image: '🧘',
      color: '#f59e0b',
      rating: 4.9,
      views: '5.1k',
    },
    {
      id: 3,
      title: 'Managing Patient Anxiety',
      category: 'podcasts',
      author: 'Therapy Talks',
      duration: '32 min',
      image: '🎧',
      color: '#ec4899',
      rating: 4.7,
      views: '3.8k',
    },
  ];

  const resources = [
    {
      id: 1,
      title: 'CBT Worksheets Collection',
      description: 'Comprehensive set of cognitive behavioral therapy worksheets',
      category: 'tools',
      items: 45,
      icon: '📝',
      color: '#6366f1',
    },
    {
      id: 2,
      title: 'Depression Assessment Tools',
      description: 'Standardized questionnaires and evaluation forms',
      category: 'tools',
      items: 12,
      icon: '📊',
      color: '#10b981',
    },
    {
      id: 3,
      title: 'Recent PTSD Studies',
      description: 'Latest research papers on trauma treatment',
      category: 'research',
      items: 28,
      icon: '🔬',
      color: '#f59e0b',
    },
    {
      id: 4,
      title: 'Mindfulness Exercises',
      description: 'Guided meditation and breathing techniques',
      category: 'tools',
      items: 36,
      icon: '🧘',
      color: '#ec4899',
    },
    {
      id: 5,
      title: 'Group Therapy Guidelines',
      description: 'Best practices for facilitating group sessions',
      category: 'articles',
      items: 18,
      icon: '👥',
      color: '#8b5cf6',
    },
    {
      id: 6,
      title: 'Anxiety Treatment Protocols',
      description: 'Evidence-based intervention strategies',
      category: 'research',
      items: 22,
      icon: '🎯',
      color: '#06b6d4',
    },
  ];

  const trendingTopics = [
    { name: 'Trauma-Informed Care', count: 234, trending: true },
    { name: 'Telehealth Best Practices', count: 189, trending: true },
    { name: 'Burnout Prevention', count: 156, trending: false },
    { name: 'Cultural Competency', count: 142, trending: true },
    { name: 'Child Psychology', count: 128, trending: false },
  ];

  const filteredResources = resources.filter(resource => {
    const matchesSearch = resource.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         resource.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || resource.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <ScrollView style={styles.container}>
      {/* Header */}
      <LinearGradient
        colors={['#6366f1', '#8b5cf6']}
        style={styles.header}
      >
        <Text style={styles.headerTitle}>Explore Resources 🌟</Text>
        <Text style={styles.headerSubtitle}>Discover latest insights and tools</Text>
      </LinearGradient>

      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <Text style={styles.searchIcon}>🔍</Text>
        <TextInput
          style={styles.searchInput}
          placeholder="Search resources..."
          value={searchQuery}
          onChangeText={setSearchQuery}
          placeholderTextColor="#94a3b8"
        />
      </View>

      {/* Category Filters */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.categoriesScroll}>
        {categories.map((category) => {
          const isSelected = selectedCategory === category.id;
          return (
            <TouchableOpacity
              key={category.id}
              style={[
                styles.categoryChip,
                isSelected && { backgroundColor: category.color },
              ]}
              onPress={() => setSelectedCategory(category.id)}
            >
              <Text style={styles.categoryIcon}>{category.icon}</Text>
              <Text style={[
                styles.categoryName,
                isSelected && styles.categoryNameActive,
              ]}>
                {category.name}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      {/* Featured Content */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Featured Content</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {featuredContent.map((item) => (
            <TouchableOpacity key={item.id} style={styles.featuredCard}>
              <View style={[styles.featuredImage, { backgroundColor: item.color }]}>
                <Text style={styles.featuredImageIcon}>{item.image}</Text>
              </View>
              <View style={styles.featuredContent}>
                <View style={styles.categoryBadge}>
                  <Text style={styles.categoryBadgeText}>{item.category.toUpperCase()}</Text>
                </View>
                <Text style={styles.featuredTitle}>{item.title}</Text>
                <Text style={styles.featuredAuthor}>By {item.author}</Text>
                <View style={styles.featuredFooter}>
                  <View style={styles.featuredStat}>
                    <Text style={styles.statIcon}>⭐</Text>
                    <Text style={styles.statText}>{item.rating}</Text>
                  </View>
                  <View style={styles.featuredStat}>
                    <Text style={styles.statIcon}>👁️</Text>
                    <Text style={styles.statText}>{item.views}</Text>
                  </View>
                  <View style={styles.featuredStat}>
                    <Text style={styles.statIcon}>⏱️</Text>
                    <Text style={styles.statText}>{item.duration}</Text>
                  </View>
                </View>
              </View>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* Trending Topics */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Trending Topics</Text>
        <View style={styles.trendingContainer}>
          {trendingTopics.map((topic, index) => (
            <TouchableOpacity key={index} style={styles.trendingChip}>
              <View style={styles.trendingLeft}>
                {topic.trending && <Text style={styles.trendingIndicator}>🔥</Text>}
                <Text style={styles.trendingName}>{topic.name}</Text>
              </View>
              <Text style={styles.trendingCount}>{topic.count}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Resources Grid */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>
          Resources ({filteredResources.length})
        </Text>
        <View style={styles.resourcesGrid}>
          {filteredResources.map((resource) => (
            <TouchableOpacity key={resource.id} style={styles.resourceCard}>
              <View style={[styles.resourceIcon, { backgroundColor: resource.color }]}>
                <Text style={styles.resourceIconText}>{resource.icon}</Text>
              </View>
              <Text style={styles.resourceTitle}>{resource.title}</Text>
              <Text style={styles.resourceDescription}>{resource.description}</Text>
              <View style={styles.resourceFooter}>
                <View style={styles.resourceTag}>
                  <Text style={styles.resourceTagText}>{resource.category}</Text>
                </View>
                <Text style={styles.resourceItems}>{resource.items} items</Text>
              </View>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Quick Actions */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Quick Actions</Text>
        <View style={styles.quickActionsGrid}>
          <TouchableOpacity style={[styles.quickActionCard, { backgroundColor: '#6366f1' }]}>
            <Text style={styles.quickActionIcon}>📚</Text>
            <Text style={styles.quickActionText}>My Library</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.quickActionCard, { backgroundColor: '#10b981' }]}>
            <Text style={styles.quickActionIcon}>🔖</Text>
            <Text style={styles.quickActionText}>Bookmarks</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.quickActionCard, { backgroundColor: '#f59e0b' }]}>
            <Text style={styles.quickActionIcon}>📥</Text>
            <Text style={styles.quickActionText}>Downloads</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.quickActionCard, { backgroundColor: '#ec4899' }]}>
            <Text style={styles.quickActionIcon}>📝</Text>
            <Text style={styles.quickActionText}>Notes</Text>
          </TouchableOpacity>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  header: {
    padding: 24,
    paddingTop: 40,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: '700',
    color: '#fff',
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#e0e7ff',
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    margin: 16,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  searchIcon: {
    fontSize: 18,
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    color: '#1e293b',
  },
  categoriesScroll: {
    paddingHorizontal: 16,
    marginBottom: 16,
  },
  categoryChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 20,
    backgroundColor: '#f1f5f9',
    marginRight: 8,
  },
  categoryIcon: {
    fontSize: 18,
    marginRight: 6,
  },
  categoryName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#64748b',
  },
  categoryNameActive: {
    color: '#fff',
  },
  section: {
    padding: 16,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1e293b',
    marginBottom: 16,
  },
  featuredCard: {
    width: 280,
    backgroundColor: '#fff',
    borderRadius: 16,
    marginRight: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  featuredImage: {
    height: 140,
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  featuredImageIcon: {
    fontSize: 56,
  },
  featuredContent: {
    padding: 16,
  },
  categoryBadge: {
    alignSelf: 'flex-start',
    backgroundColor: '#f1f5f9',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
    marginBottom: 8,
  },
  categoryBadgeText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#6366f1',
  },
  featuredTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1e293b',
    marginBottom: 4,
  },
  featuredAuthor: {
    fontSize: 13,
    color: '#64748b',
    marginBottom: 12,
  },
  featuredFooter: {
    flexDirection: 'row',
    gap: 12,
  },
  featuredStat: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statIcon: {
    fontSize: 14,
    marginRight: 4,
  },
  statText: {
    fontSize: 12,
    color: '#64748b',
    fontWeight: '600',
  },
  trendingContainer: {
    gap: 8,
  },
  trendingChip: {
    backgroundColor: '#fff',
    padding: 14,
    borderRadius: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  trendingLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  trendingIndicator: {
    fontSize: 16,
    marginRight: 8,
  },
  trendingName: {
    fontSize: 15,
    fontWeight: '600',
    color: '#1e293b',
  },
  trendingCount: {
    fontSize: 14,
    fontWeight: '700',
    color: '#6366f1',
  },
  resourcesGrid: {
    gap: 12,
  },
  resourceCard: {
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  resourceIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  resourceIconText: {
    fontSize: 28,
  },
  resourceTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1e293b',
    marginBottom: 8,
  },
  resourceDescription: {
    fontSize: 14,
    color: '#64748b',
    marginBottom: 12,
    lineHeight: 20,
  },
  resourceFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  resourceTag: {
    backgroundColor: '#f1f5f9',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
  },
  resourceTagText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#6366f1',
  },
  resourceItems: {
    fontSize: 13,
    color: '#94a3b8',
  },
  quickActionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  quickActionCard: {
    flex: 1,
    minWidth: '45%',
    padding: 20,
    borderRadius: 16,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  quickActionIcon: {
    fontSize: 32,
    marginBottom: 8,
  },
  quickActionText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#fff',
  },
});