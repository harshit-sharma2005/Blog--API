import { useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Helmet } from 'react-helmet-async';
import { Calendar, BookOpen } from 'lucide-react';
import { usersApi } from '../api/users';
import { postsApi } from '../api/posts';
import Avatar from '../components/ui/Avatar';
import PostCard from '../components/posts/PostCard';
import { PostCardSkeleton } from '../components/ui/Skeleton';
import Skeleton from '../components/ui/Skeleton';
import { formatDate } from '../utils/helpers';

export default function Profile() {
  const { username } = useParams();

  const { data: profile, isLoading: profileLoading, error } = useQuery({
    queryKey: ['profile', username],
    queryFn: () => usersApi.getProfile(username),
    enabled: !!username,
  });

  const { data: postsData, isLoading: postsLoading } = useQuery({
    queryKey: ['userPosts', username],
    queryFn: () => postsApi.getByUser(username, 0, 20),
    enabled: !!username,
  });

  const posts = postsData?.content || [];

  if (error) {
    return (
      <div className="container py-24 text-center">
        <h2 className="text-2xl font-bold mb-2" style={{ fontFamily: 'var(--font-display)' }}>
          User not found
        </h2>
        <p style={{ color: 'var(--color-text-secondary)' }}>
          The user @{username} doesn't exist or their profile is unavailable.
        </p>
      </div>
    );
  }

  return (
    <>
      <Helmet>
        <title>{profileLoading ? 'Profile' : `${profile?.firstName} ${profile?.lastName}`} — Inkwell</title>
      </Helmet>

      {/* Profile hero */}
      <section
        className="border-b"
        style={{
          background: 'linear-gradient(180deg, var(--color-bg-alt) 0%, var(--color-bg) 100%)',
          borderColor: 'var(--color-border)',
        }}
      >
        <div className="container py-16 flex flex-col items-center text-center">
          {profileLoading ? (
            <>
              <Skeleton className="rounded-full mb-4" style={{ width: '80px', height: '80px' }} />
              <Skeleton className="mb-2" style={{ width: '180px', height: '28px' }} />
              <Skeleton style={{ width: '120px', height: '16px' }} />
            </>
          ) : (
            <>
              <Avatar
                firstName={profile?.firstName}
                lastName={profile?.lastName}
                size="lg"
                className="mb-4"
              />
              <h1
                className="text-3xl font-bold mb-1"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                {profile?.firstName} {profile?.lastName}
              </h1>
              <p className="text-sm mb-4" style={{ color: 'var(--color-text-secondary)' }}>
                @{profile?.username || username}
              </p>

              {/* Stats */}
              <div className="flex items-center gap-6 mt-2">
                <div className="flex items-center gap-1.5 text-sm" style={{ color: 'var(--color-text-secondary)' }}>
                  <BookOpen size={16} />
                  {postsData?.totalElements ?? '–'} posts
                </div>
                {profile?.joinedAt && (
                  <div className="flex items-center gap-1.5 text-sm" style={{ color: 'var(--color-text-secondary)' }}>
                    <Calendar size={16} />
                    Joined {formatDate(profile.joinedAt)}
                  </div>
                )}
              </div>

              {/* Bio / website if available */}
              {profile?.website && (
                <a
                  href={profile.website}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-3 text-sm font-medium transition-colors hover:underline"
                  style={{ color: 'var(--color-accent)' }}
                >
                  {profile.website}
                </a>
              )}
            </>
          )}
        </div>
      </section>

      {/* Posts by this user */}
      <section className="py-12">
        <div className="container">
          <h2
            className="text-2xl font-bold mb-8"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            Posts by {profileLoading ? '…' : profile?.firstName}
          </h2>

          {postsLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3].map((i) => (
                <PostCardSkeleton key={i} />
              ))}
            </div>
          ) : posts.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {posts.map((post) => (
                <PostCard key={post.id} post={post} />
              ))}
            </div>
          ) : (
            <div className="text-center py-16">
              <BookOpen size={48} className="mx-auto mb-4" style={{ color: 'var(--color-text-tertiary)' }} />
              <h3 className="text-xl font-semibold mb-2" style={{ fontFamily: 'var(--font-display)' }}>
                No posts yet
              </h3>
              <p style={{ color: 'var(--color-text-secondary)' }}>
                This user hasn't published any posts.
              </p>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
